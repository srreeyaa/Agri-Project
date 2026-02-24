-- AgriChain Database Initialization Script
-- Run this script to set up the complete database

-- Create database (run this separately if database doesn't exist)
-- CREATE DATABASE ft_db;

-- Connect to ft_db database before running the rest
-- \c ft_db

-- ============================================
-- DROP EXISTING TABLES (Clean slate)
-- ============================================

DROP TABLE IF EXISTS warehouse_bookings CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS listings CASCADE;
DROP TABLE IF EXISTS warehouses CASCADE;
DROP TABLE IF EXISTS produce CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- TABLES
-- ============================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('FARMER', 'BUYER', 'WAREHOUSE_OWNER')),
    region_id INTEGER,
    base_location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Produce table
CREATE TABLE IF NOT EXISTS produce (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('VEGETABLE', 'FRUIT', 'GRAIN', 'SPICE')),
    unit VARCHAR(20) NOT NULL,
    market_price DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listings table
CREATE TABLE IF NOT EXISTS listings (
    id SERIAL PRIMARY KEY,
    farmer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    produce_name VARCHAR(255) NOT NULL,
    available_qty INTEGER NOT NULL,
    listing_price DECIMAL(10, 2) NOT NULL,
    produce_unit VARCHAR(20) NOT NULL,
    produce_category VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELLED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Warehouses table
CREATE TABLE IF NOT EXISTS warehouses (
    id SERIAL PRIMARY KEY,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    total_capacity INTEGER NOT NULL,
    available_capacity INTEGER NOT NULL,
    price_per_kg_per_day DECIMAL(10, 2) NOT NULL,
    has_cold_storage BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Warehouse bookings table
CREATE TABLE IF NOT EXISTS warehouse_bookings (
    id SERIAL PRIMARY KEY,
    warehouse_id INTEGER REFERENCES warehouses(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    quantity_kg INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_cost DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_listings_farmer ON listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_listings_active ON listings(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_listing ON orders(listing_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_warehouses_owner ON warehouses(owner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_warehouse ON warehouse_bookings(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON warehouse_bookings(user_id);

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Insert test users (IDs will be 1, 2, 3, 4)
INSERT INTO users (name, role, region_id, base_location) VALUES
('Rajesh Kumar', 'FARMER', 1, 'Punjab'),
('Priya Sharma', 'BUYER', 1, 'Delhi'),
('Amit Patel', 'WAREHOUSE_OWNER', 1, 'Gujarat'),
('Sunita Devi', 'FARMER', 2, 'Haryana'),
('Vikram Singh', 'BUYER', 2, 'Mumbai')
ON CONFLICT DO NOTHING;

-- Insert sample produce
INSERT INTO produce (name, category, unit, market_price) VALUES
('Tomato', 'VEGETABLE', 'kg', 40.00),
('Potato', 'VEGETABLE', 'kg', 25.00),
('Onion', 'VEGETABLE', 'kg', 30.00),
('Carrot', 'VEGETABLE', 'kg', 35.00),
('Cabbage', 'VEGETABLE', 'kg', 20.00),
('Apple', 'FRUIT', 'kg', 120.00),
('Mango', 'FRUIT', 'kg', 80.00),
('Banana', 'FRUIT', 'dozen', 50.00),
('Orange', 'FRUIT', 'kg', 60.00),
('Wheat', 'GRAIN', 'quintal', 2000.00),
('Rice', 'GRAIN', 'quintal', 3000.00),
('Corn', 'GRAIN', 'quintal', 1800.00),
('Turmeric', 'SPICE', 'kg', 200.00),
('Chili', 'SPICE', 'kg', 150.00)
ON CONFLICT DO NOTHING;

-- Insert sample listings (farmer_id = 1 and 4)
INSERT INTO listings (farmer_id, produce_name, available_qty, listing_price, produce_unit, produce_category, is_active) VALUES
(1, 'Tomato', 500, 42.00, 'kg', 'VEGETABLE', true),
(1, 'Potato', 1000, 26.00, 'kg', 'VEGETABLE', true),
(1, 'Onion', 750, 32.00, 'kg', 'VEGETABLE', true),
(4, 'Wheat', 50, 2100.00, 'quintal', 'GRAIN', true),
(4, 'Rice', 30, 3100.00, 'quintal', 'GRAIN', true),
(4, 'Carrot', 300, 37.00, 'kg', 'VEGETABLE', true)
ON CONFLICT DO NOTHING;

-- Insert sample warehouses (owner_id = 3)
INSERT INTO warehouses (owner_id, name, location, total_capacity, available_capacity, price_per_kg_per_day, has_cold_storage) VALUES
(3, 'Gujarat Cold Storage', 'Ahmedabad, Gujarat', 100000, 75000, 0.50, true),
(3, 'Delhi Warehouse', 'New Delhi', 50000, 45000, 0.30, false),
(3, 'Mumbai Storage Facility', 'Mumbai, Maharashtra', 75000, 60000, 0.40, true)
ON CONFLICT DO NOTHING;

-- Insert sample orders (buyer_id = 2 and 5)
INSERT INTO orders (buyer_id, listing_id, quantity, total_price, status) VALUES
(2, 1, 50, 2100.00, 'PENDING'),
(2, 2, 100, 2600.00, 'CONFIRMED'),
(5, 3, 75, 2400.00, 'DELIVERED'),
(2, 4, 5, 10500.00, 'PENDING')
ON CONFLICT DO NOTHING;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check if data was inserted correctly
SELECT 'Users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'Produce', COUNT(*) FROM produce
UNION ALL
SELECT 'Listings', COUNT(*) FROM listings
UNION ALL
SELECT 'Orders', COUNT(*) FROM orders
UNION ALL
SELECT 'Warehouses', COUNT(*) FROM warehouses;

-- Show test user credentials
SELECT id, name, role, base_location FROM users ORDER BY id;
