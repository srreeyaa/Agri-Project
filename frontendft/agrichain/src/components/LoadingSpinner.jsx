import React from 'react';
import '../App.css';

const LoadingSpinner = ({ size = 'md', overlay = false }) => {
    const spinner = <div className={`spinner spinner-${size}`}></div>;

    if (overlay) {
        return (
            <div style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
            }}>
                {spinner}
            </div>
        );
    }

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
        }}>
            {spinner}
        </div>
    );
};

export default LoadingSpinner;
