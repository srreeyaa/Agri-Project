import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { warehouseAPI } from '../api/warehouse';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import '../App.css';

const WarehouseOwnerDashboard = () => {
    const { user, logout } = useAuth();
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const fetchWarehouses = async () => {
        try {
            setLoading(true);
            const data = await warehouseAPI.getWarehouses({ owner_id: user.id });
            setWarehouses(data);
        } catch (error) {
            console.error('Error fetching warehouses:', error);
        } finally {
            setLoading(false);
        }
    };

    const totalCapacity = warehouses.reduce((sum, w) => sum + parseFloat(w.total_capacity_kg), 0);
    const availableCapacity = warehouses.reduce((sum, w) => sum + parseFloat(w.available_capacity_kg), 0);
    const utilizationRate = totalCapacity > 0 ? ((totalCapacity - availableCapacity) / totalCapacity * 100).toFixed(1) : 0;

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
                            {user.base_location} • Warehouse Owner Dashboard
                        </p>
                    </div>
                    <Button variant="secondary" onClick={logout}>
                        Logout
                    </Button>
                </div>
            </div>

            <div className="container">
                {/* Stats Cards */}
                <div className="grid grid-cols-4 animate-fade-in" style={{ marginBottom: 'var(--space-2xl)' }}>
                    <Card className="hover-lift">
                        <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                            {warehouses.length}
                        </div>
                        <div style={{ color: 'var(--text-secondary)' }}>Total Warehouses</div>
                    </Card>
                    <Card className="hover-lift">
                        <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                            {totalCapacity.toFixed(0)} kg
                        </div>
                        <div style={{ color: 'var(--text-secondary)' }}>Total Capacity</div>
                    </Card>
                    <Card className="hover-lift">
                        <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                            {availableCapacity.toFixed(0)} kg
                        </div>
                        <div style={{ color: 'var(--text-secondary)' }}>Available Capacity</div>
                    </Card>
                    <Card className="hover-lift">
                        <div style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-sm)' }}>
                            {utilizationRate}%
                        </div>
                        <div style={{ color: 'var(--text-secondary)' }}>Utilization Rate</div>
                    </Card>
                </div>

                {/* Warehouses */}
                <div>
                    <h2 style={{ marginBottom: 'var(--space-lg)' }}>My Warehouses</h2>

                    {warehouses.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">🏭</div>
                            <div className="empty-state-title">No warehouses yet</div>
                            <div className="empty-state-description">
                                Contact admin to add warehouses to your account
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2">
                            {warehouses.map(warehouse => {
                                const utilization = ((parseFloat(warehouse.total_capacity_kg) - parseFloat(warehouse.available_capacity_kg)) / parseFloat(warehouse.total_capacity_kg) * 100).toFixed(1);

                                return (
                                    <Card key={warehouse.id} className="hover-lift">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 'var(--space-md)' }}>
                                            <div>
                                                <h3 style={{ marginBottom: 'var(--space-xs)' }}>{warehouse.name}</h3>
                                                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                    📍 {warehouse.location}
                                                </div>
                                            </div>
                                            <span className={`badge ${warehouse.is_active ? 'badge-success' : 'badge-neutral'}`}>
                                                {warehouse.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>

                                        <div style={{ marginBottom: 'var(--space-md)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Capacity</span>
                                                <span>{parseFloat(warehouse.total_capacity_kg).toFixed(0)} kg</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Available</span>
                                                <span>{parseFloat(warehouse.available_capacity_kg).toFixed(0)} kg</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
                                                <span style={{ color: 'var(--text-secondary)' }}>Utilization</span>
                                                <span className={`badge ${utilization > 80 ? 'badge-error' :
                                                        utilization > 50 ? 'badge-warning' : 'badge-success'
                                                    }`}>
                                                    {utilization}%
                                                </span>
                                            </div>

                                            {/* Progress Bar */}
                                            <div style={{
                                                width: '100%',
                                                height: '8px',
                                                background: 'var(--surface-glass)',
                                                borderRadius: 'var(--radius-full)',
                                                overflow: 'hidden',
                                            }}>
                                                <div style={{
                                                    width: `${utilization}%`,
                                                    height: '100%',
                                                    background: utilization > 80 ? 'var(--error)' : utilization > 50 ? 'var(--warning)' : 'var(--success)',
                                                    transition: 'width var(--transition-base)',
                                                }} />
                                            </div>
                                        </div>

                                        <div style={{
                                            paddingTop: 'var(--space-md)',
                                            borderTop: '1px solid var(--surface-glass-border)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                        }}>
                                            <div>
                                                <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--primary-400)' }}>
                                                    ₹{parseFloat(warehouse.price_per_kg_per_day).toFixed(2)}/kg/day
                                                </div>
                                                {warehouse.is_cold_storage && (
                                                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--info)' }}>
                                                        ❄️ Cold Storage
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WarehouseOwnerDashboard;
