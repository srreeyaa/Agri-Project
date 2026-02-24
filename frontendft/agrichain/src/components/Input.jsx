import React, { useState } from 'react';
import '../App.css';

const Input = ({
    label,
    error,
    type = 'text',
    className = '',
    ...props
}) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <div className="input-group">
            {label && (
                <label className={`input-label ${isFocused ? 'text-primary' : ''}`}>
                    {label}
                </label>
            )}
            <input
                type={type}
                className={`input ${error ? 'input-error' : ''} ${className}`}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                {...props}
            />
            {error && <div className="error-message">{error}</div>}
        </div>
    );
};

export default Input;
