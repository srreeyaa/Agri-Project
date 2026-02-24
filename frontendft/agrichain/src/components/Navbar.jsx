import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1.5rem 3rem',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
    }}>
      {/* Logo/Brand */}
      <div style={{
        fontSize: 'var(--font-size-xl)',
        fontWeight: 'var(--font-weight-bold)',
        fontFamily: 'var(--font-display)',
        background: 'linear-gradient(135deg, #fff, var(--primary-300))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        cursor: 'pointer',
      }}
        onClick={() => navigate('/')}>
        AgriChain
      </div>

      {/* Center Navigation */}
      <div className="glass" style={{
        borderRadius: 'var(--radius-full)',
        padding: '0.5rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
      }}>
        <span
          style={{
            color: 'var(--text-primary)',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-medium)',
            cursor: 'pointer',
            transition: 'color var(--transition-fast)',
          }}
          onMouseEnter={(e) => e.target.style.color = 'var(--primary-300)'}
          onMouseLeave={(e) => e.target.style.color = 'var(--text-primary)'}
          onClick={() => navigate('/')}
        >
          Home
        </span>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
        >
          How It Works
        </button>
      </div>

      {/* Right Login Button */}
      <button
        className="btn btn-secondary"
        onClick={() => navigate('/login')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
        }}
      >
        <span>Log In</span>
        <div style={{
          background: 'var(--primary-500)',
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="white" viewBox="0 0 16 16">
            <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
          </svg>
        </div>
      </button>
    </nav>
  );
};

export default Navbar;