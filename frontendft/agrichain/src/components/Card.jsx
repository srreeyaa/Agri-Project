import React from 'react';
import '../App.css';

const Card = ({
    children,
    variant = 'default',
    className = '',
    hover = true,
    ...props
}) => {
    const baseClass = 'card';
    const variantClass = variant !== 'default' ? `card-${variant}` : '';
    const hoverClass = hover ? 'hover-lift' : '';
    const classes = [baseClass, variantClass, hoverClass, className].filter(Boolean).join(' ');

    return (
        <div className={classes} {...props}>
            {children}
        </div>
    );
};

export default Card;
