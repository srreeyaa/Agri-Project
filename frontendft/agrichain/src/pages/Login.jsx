import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { authAPI } from '../api/auth';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import '../App.css';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!userId || isNaN(userId)) {
            setError('Please enter a valid user ID');
            return;
        }

        setLoading(true);
        console.log('Attempting login with user ID:', userId);

        try {
            console.log('Calling authAPI.login...');
            const response = await authAPI.login(parseInt(userId));
            console.log('Login response:', response);
            login(response.user);

            // Redirect based on role
            switch (response.user.role) {
                case 'FARMER':
                    navigate('/farmer/dashboard');
                    break;
                case 'BUYER':
                    navigate('/buyer/dashboard');
                    break;
                case 'WAREHOUSE_OWNER':
                    navigate('/warehouse/dashboard');
                    break;
                default:
                    navigate('/');
            }
        } catch (err) {
            console.error('Login error:', err);
            console.error('Error response:', err.response);
            console.error('Error message:', err.message);

            let errorMessage = 'Login failed. ';
            if (err.response) {
                errorMessage += err.response.data?.error || `Server error: ${err.response.status}`;
            } else if (err.request) {
                errorMessage += 'Cannot connect to server. Please check if the backend is running on port 5000.';
            } else {
                errorMessage += err.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const farmBg = "https://images.pexels.com/photos/29294543/pexels-photo-29294543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1";

    return (
        <div
            style={{
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url(${farmBg})`,
                minHeight: '100vh',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--space-lg)',
            }}
        >
            <Card
                className="glass-strong animate-scale-in"
                style={{
                    maxWidth: '450px',
                    width: '100%',
                    padding: 'var(--space-2xl)',
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
                    <h1 style={{
                        fontSize: 'var(--font-size-3xl)',
                        marginBottom: 'var(--space-sm)',
                        background: 'linear-gradient(135deg, #fff, var(--primary-200))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>
                        Welcome Back
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Sign in to access your AgriChain account
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="User ID"
                        type="number"
                        placeholder="Enter your user ID"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        error={error}
                        autoFocus
                    />

                    <div style={{ marginTop: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                        <p style={{
                            fontSize: 'var(--font-size-sm)',
                            color: 'var(--text-tertiary)',
                            textAlign: 'center',
                        }}>
                            Demo IDs: Farmer (4), Buyer (5), Warehouse Owner (3)
                        </p>
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        loading={loading}
                        style={{ width: '100%' }}
                        className="hover-glow"
                    >
                        Sign In
                    </Button>
                </form>

                <div style={{
                    marginTop: 'var(--space-xl)',
                    textAlign: 'center',
                    paddingTop: 'var(--space-lg)',
                    borderTop: '1px solid var(--surface-glass-border)',
                }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                        Don't have an account?{' '}
                        <a
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                navigate('/');
                            }}
                            style={{
                                color: 'var(--primary-400)',
                                fontWeight: 'var(--font-weight-semibold)',
                            }}
                        >
                            Go back to home
                        </a>
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default Login;
