import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { listingsAPI } from '../api/listings';
import { ordersAPI } from '../api/orders';
import { produceAPI } from '../api/produce';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Input from '../components/Input';
import '../App.css';

const FarmerDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [listings, setListings] = useState([]);
    const [orders, setOrders] = useState([]);
    const [produceList, setProduceList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newListing, setNewListing] = useState({
        produce_name: '',
        available_qty: '',
        product_category: 'VEGETABLE',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [listingsData, ordersData, produceData] = await Promise.all([
                listingsAPI.getListings({ farmer_id: user.id }),
                ordersAPI.getFarmerOrders(user.id),
                produceAPI.getAllProduce(),
            ]);
            setListings(listingsData);
            setOrders(ordersData);
            setProduceList(produceData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateListing = async (e) => {
        e.preventDefault();
        try {
            await listingsAPI.createListing({
                farmer_id: user.id,
                ...newListing,
                available_qty: parseInt(newListing.available_qty),
            });
            setShowCreateModal(false);
            setNewListing({ produce_name: '', available_qty: '', product_category: 'VEGETABLE' });
            fetchData();
        } catch (error) {
            console.error('Error creating listing:', error);
            alert(error.response?.data?.error || 'Failed to create listing');
        }
    };

    const handleConfirmOrder = async (orderId) => {
        try {
            await ordersAPI.confirmOrder(orderId, user.id);
            fetchData();
        } catch (error) {
            console.error('Error confirming order:', error);
            alert(error.response?.data?.error || 'Failed to confirm order');
        }
    };

    const handleMarkDelivered = async (orderId) => {
        try {
            await ordersAPI.markDelivered(orderId, user.id);
            fetchData();
        } catch (error) {
            console.error('Error marking delivered:', error);
            alert(error.response?.data?.error || 'Failed to mark as delivered');
        }
    };

    const activeListings = listings.filter(l => l.is_active);
    const totalRevenue = orders
        .filter(o => o.status === 'DELIVERED')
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
                            {user.base_location} • Farmer Dashboard
                        </p>
                    </div>
                    <Button variant="secondary" onClick={logout}>
                        Logout
                    </Button>
                </div>
            </div>

            <div className="container">
                {/* Stats Cards */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-3 animate-fade-in" style={{ marginBottom: 'var(--space-2xl)' }}>
                        <Card className="hover-lift">
                            <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                                {activeListings.length}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Active Listings</div>
                        </Card>
                        <Card className="hover-lift">
                            <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                                {orders.filter(o => o.status === 'PENDING').length}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Pending Orders</div>
                        </Card>
                        <Card className="hover-lift">
                            <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                                ₹{totalRevenue.toFixed(2)}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Total Revenue</div>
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
                    {['overview', 'listings', 'orders'].map(tab => (
                        <button
                            key={tab}
                            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Content */}
                {activeTab === 'overview' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: 'var(--space-lg)' }}>Quick Actions</h2>
                        <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-2xl)' }}>
                            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                                + Create New Listing
                            </Button>
                            <Button variant="secondary" onClick={() => setActiveTab('orders')}>
                                View Orders
                            </Button>
                        </div>

                        <h3 style={{ marginBottom: 'var(--space-lg)' }}>Recent Activity</h3>
                        <div className="grid grid-cols-1" style={{ gap: 'var(--space-md)' }}>
                            {orders.slice(0, 5).map(order => (
                                <Card key={order.id} className="hover-lift">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-xs)' }}>
                                                {order.produce_name} - {order.quantity} {order.produce_unit}
                                            </div>
                                            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                Buyer: {order.buyer_name} • ₹{parseFloat(order.total_price).toFixed(2)}
                                            </div>
                                        </div>
                                        <span className={`badge badge-${order.status === 'DELIVERED' ? 'success' :
                                                order.status === 'CONFIRMED' ? 'info' :
                                                    order.status === 'CANCELLED' ? 'error' : 'warning'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'listings' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                            <h2>My Listings</h2>
                            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                                + Create Listing
                            </Button>
                        </div>

                        {listings.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">📦</div>
                                <div className="empty-state-title">No listings yet</div>
                                <div className="empty-state-description">Create your first listing to start selling</div>
                                <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                                    Create Listing
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2">
                                {listings.map(listing => (
                                    <Card key={listing.id} className="hover-lift">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 'var(--space-md)' }}>
                                            <div>
                                                <h3 style={{ marginBottom: 'var(--space-xs)' }}>{listing.produce_name}</h3>
                                                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                    {listing.produce_category}
                                                </div>
                                            </div>
                                            <span className={`badge ${listing.is_active ? 'badge-success' : 'badge-neutral'}`}>
                                                {listing.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        <div style={{ marginBottom: 'var(--space-md)' }}>
                                            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--primary-400)' }}>
                                                ₹{parseFloat(listing.listing_price).toFixed(2)}/{listing.produce_unit}
                                            </div>
                                            <div style={{ color: 'var(--text-secondary)' }}>
                                                Available: {listing.available_qty} {listing.produce_unit}
                                            </div>
                                        </div>
                                        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                                            Listed: {new Date(listing.created_at).toLocaleDateString()}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: 'var(--space-lg)' }}>Orders</h2>

                        {orders.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">📋</div>
                                <div className="empty-state-title">No orders yet</div>
                                <div className="empty-state-description">Orders will appear here when buyers place them</div>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Produce</th>
                                            <th>Buyer</th>
                                            <th>Quantity</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map(order => (
                                            <tr key={order.id}>
                                                <td>#{order.id}</td>
                                                <td>{order.produce_name}</td>
                                                <td>{order.buyer_name}</td>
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
                                                <td>
                                                    {order.status === 'PENDING' && (
                                                        <Button size="sm" variant="primary" onClick={() => handleConfirmOrder(order.id)}>
                                                            Confirm
                                                        </Button>
                                                    )}
                                                    {order.status === 'CONFIRMED' && (
                                                        <Button size="sm" variant="accent" onClick={() => handleMarkDelivered(order.id)}>
                                                            Mark Delivered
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

            {/* Create Listing Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Create New Listing"
            >
                <form onSubmit={handleCreateListing}>
                    <div className="input-group">
                        <label className="input-label">Select Produce</label>
                        <select
                            className="input"
                            value={newListing.produce_name}
                            onChange={(e) => setNewListing({ ...newListing, produce_name: e.target.value })}
                            required
                        >
                            <option value="">Choose produce...</option>
                            {produceList.map(produce => (
                                <option key={produce.id} value={produce.id}>
                                    {produce.name} ({produce.category})
                                </option>
                            ))}
                        </select>
                    </div>

                    <Input
                        label="Quantity"
                        type="number"
                        placeholder="Enter quantity"
                        value={newListing.available_qty}
                        onChange={(e) => setNewListing({ ...newListing, available_qty: e.target.value })}
                        required
                    />

                    <div className="input-group">
                        <label className="input-label">Category</label>
                        <select
                            className="input"
                            value={newListing.product_category}
                            onChange={(e) => setNewListing({ ...newListing, product_category: e.target.value })}
                            required
                        >
                            <option value="VEGETABLE">Vegetable</option>
                            <option value="FRUIT">Fruit</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
                        <Button type="submit" variant="primary" style={{ flex: 1 }}>
                            Create Listing
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} style={{ flex: 1 }}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default FarmerDashboard;
