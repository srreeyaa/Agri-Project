import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { listingsAPI } from '../api/listings';
import { ordersAPI } from '../api/orders';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Input from '../components/Input';
import '../App.css';

const BuyerDashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('browse');
    const [listings, setListings] = useState([]);
    const [myOrders, setMyOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedListing, setSelectedListing] = useState(null);
    const [orderQuantity, setOrderQuantity] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [listingsData, ordersData] = await Promise.all([
                listingsAPI.getListings({ region_id: user.region_id }),
                ordersAPI.getOrders({ buyer_id: user.id }),
            ]);
            setListings(listingsData);
            setMyOrders(ordersData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        try {
            await ordersAPI.createOrder({
                buyer_id: user.id,
                listing_id: selectedListing.id,
                quantity: parseInt(orderQuantity),
            });
            setSelectedListing(null);
            setOrderQuantity('');
            fetchData();
            alert('Order placed successfully!');
        } catch (error) {
            console.error('Error placing order:', error);
            alert(error.response?.data?.error || 'Failed to place order');
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this order?')) return;
        try {
            await ordersAPI.cancelOrder(orderId);
            fetchData();
        } catch (error) {
            console.error('Error cancelling order:', error);
            alert(error.response?.data?.error || 'Failed to cancel order');
        }
    };

    const filteredListings = listings.filter(listing =>
        listing.produce_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.farmer_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalSpent = myOrders
        .filter(o => o.status !== 'CANCELLED')
        .reduce((sum, o) => sum + parseFloat(o.total_price), 0);

    if (loading) {
        return <LoadingSpinner overlay />;
    }

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Header */}
            <div className="glass" style={{
                padding: 'var(--space-lg) var(--space-xl)',
                marginBottom: 'var(--space-xl)',
            }}>
                <div className="container" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div>
                        <h1 style={{ marginBottom: 'var(--space-xs)' }}>
                            Welcome, {user.name}
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                            {user.base_location} • Buyer Dashboard
                        </p>
                    </div>
                    <Button variant="secondary" onClick={logout}>
                        Logout
                    </Button>
                </div>
            </div>

            <div className="container">
                {/* Stats Cards */}
                {activeTab === 'browse' && (
                    <div className="grid grid-cols-3 animate-fade-in" style={{ marginBottom: 'var(--space-2xl)' }}>
                        <Card className="hover-lift">
                            <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                                {listings.length}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Available Listings</div>
                        </Card>
                        <Card className="hover-lift">
                            <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                                {myOrders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED').length}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Active Orders</div>
                        </Card>
                        <Card className="hover-lift">
                            <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                                ₹{totalSpent.toFixed(2)}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Total Spent</div>
                        </Card>
                    </div>
                )}

                {/* Tabs */}
                <div className="glass" style={{
                    padding: 'var(--space-md)',
                    marginBottom: 'var(--space-xl)',
                    display: 'flex',
                    gap: 'var(--space-md)',
                    borderRadius: 'var(--radius-lg)',
                }}>
                    {['browse', 'orders'].map(tab => (
                        <button
                            key={tab}
                            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab === 'browse' ? 'Browse Listings' : 'My Orders'}
                        </button>
                    ))}
                </div>

                {/* Content */}
                {activeTab === 'browse' && (
                    <div className="animate-fade-in">
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <Input
                                placeholder="Search by produce or farmer name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {filteredListings.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">🔍</div>
                                <div className="empty-state-title">No listings found</div>
                                <div className="empty-state-description">
                                    {searchTerm ? 'Try a different search term' : 'No produce available in your region'}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-3">
                                {filteredListings.map(listing => (
                                    <Card key={listing.id} className="hover-lift">
                                        <div style={{ marginBottom: 'var(--space-md)' }}>
                                            <h3 style={{ marginBottom: 'var(--space-xs)' }}>{listing.produce_name}</h3>
                                            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                {listing.produce_category}
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: 'var(--space-md)' }}>
                                            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--primary-400)' }}>
                                                ₹{parseFloat(listing.listing_price).toFixed(2)}/{listing.produce_unit}
                                            </div>
                                            <div style={{ color: 'var(--text-secondary)' }}>
                                                Available: {listing.available_qty} {listing.produce_unit}
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: 'var(--space-md)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--surface-glass-border)' }}>
                                            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                <div>Farmer: {listing.farmer_name}</div>
                                                <div>Location: {listing.farmer_location}</div>
                                            </div>
                                        </div>

                                        <Button
                                            variant="primary"
                                            style={{ width: '100%' }}
                                            onClick={() => {
                                                setSelectedListing(listing);
                                                setOrderQuantity('');
                                            }}
                                        >
                                            Place Order
                                        </Button>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: 'var(--space-lg)' }}>My Orders</h2>

                        {myOrders.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">📋</div>
                                <div className="empty-state-title">No orders yet</div>
                                <div className="empty-state-description">Browse listings to place your first order</div>
                                <Button variant="primary" onClick={() => setActiveTab('browse')}>
                                    Browse Listings
                                </Button>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Produce</th>
                                            <th>Farmer</th>
                                            <th>Quantity</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myOrders.map(order => (
                                            <tr key={order.id}>
                                                <td>#{order.id}</td>
                                                <td>{order.produce_name}</td>
                                                <td>{order.farmer_name}</td>
                                                <td>{order.quantity} {order.produce_unit}</td>
                                                <td>₹{parseFloat(order.total_price).toFixed(2)}</td>
                                                <td>
                                                    <span className={`badge badge-${order.status === 'DELIVERED' ? 'success' :
                                                            order.status === 'CONFIRMED' ? 'info' :
                                                                order.status === 'CANCELLED' ? 'error' : 'warning'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                                <td>
                                                    {order.status === 'PENDING' && (
                                                        <Button size="sm" variant="outline" onClick={() => handleCancelOrder(order.id)}>
                                                            Cancel
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Place Order Modal */}
            <Modal
                isOpen={!!selectedListing}
                onClose={() => setSelectedListing(null)}
                title="Place Order"
            >
                {selectedListing && (
                    <form onSubmit={handlePlaceOrder}>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h3>{selectedListing.produce_name}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Price: ₹{parseFloat(selectedListing.listing_price).toFixed(2)}/{selectedListing.produce_unit}
                            </p>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Available: {selectedListing.available_qty} {selectedListing.produce_unit}
                            </p>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Farmer: {selectedListing.farmer_name} ({selectedListing.farmer_location})
                            </p>
                        </div>

                        <Input
                            label="Quantity"
                            type="number"
                            placeholder="Enter quantity"
                            value={orderQuantity}
                            onChange={(e) => setOrderQuantity(e.target.value)}
                            max={selectedListing.available_qty}
                            min="1"
                            required
                        />

                        {orderQuantity && (
                            <div style={{
                                padding: 'var(--space-md)',
                                background: 'var(--surface-glass)',
                                borderRadius: 'var(--radius-md)',
                                marginTop: 'var(--space-md)',
                            }}>
                                <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)' }}>
                                    Total: ₹{(parseFloat(selectedListing.listing_price) * parseInt(orderQuantity || 0)).toFixed(2)}
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
                            <Button type="submit" variant="primary" style={{ flex: 1 }}>
                                Confirm Order
                            </Button>
                            <Button type="button" variant="secondary" onClick={() => setSelectedListing(null)} style={{ flex: 1 }}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>
        </div>
    );
};

export default BuyerDashboard;
