-- CABevo Ride Database Schema
-- Run this in PostgreSQL to create the database and tables

-- Create database (run this separately if needed)
-- CREATE DATABASE cabevo;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'customer',
  profile_photo VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  license_number VARCHAR(100) UNIQUE,
  license_photo VARCHAR(500),
  rc_number VARCHAR(100) UNIQUE,
  rc_photo VARCHAR(500),
  insurance_number VARCHAR(100),
  insurance_photo VARCHAR(500),
  id_proof_number VARCHAR(100),
  id_proof_photo VARCHAR(500),
  vehicle_type VARCHAR(50),
  vehicle_number VARCHAR(50) UNIQUE,
  vehicle_model VARCHAR(100),
  is_online BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  current_latitude DECIMAL(10, 8),
  current_longitude DECIMAL(11, 8),
  rating DECIMAL(3, 2) DEFAULT 5.00,
  total_rides INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Saved Addresses table
CREATE TABLE IF NOT EXISTS saved_addresses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100),
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rides table
CREATE TABLE IF NOT EXISTS rides (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  driver_id INTEGER REFERENCES drivers(id),
  pickup_latitude DECIMAL(10, 8) NOT NULL,
  pickup_longitude DECIMAL(11, 8) NOT NULL,
  pickup_address TEXT NOT NULL,
  drop_latitude DECIMAL(10, 8) NOT NULL,
  drop_longitude DECIMAL(11, 8) NOT NULL,
  drop_address TEXT NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  distance_km DECIMAL(10, 2),
  duration_minutes INTEGER,
  fare DECIMAL(10, 2),
  base_fare DECIMAL(10, 2),
  per_km_fare DECIMAL(10, 2),
  per_minute_fare DECIMAL(10, 2),
  payment_method VARCHAR(50),
  payment_status VARCHAR(50) DEFAULT 'pending',
  coupon_code VARCHAR(50),
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  cancelled_at TIMESTAMP,
  cancellation_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  driver_id INTEGER REFERENCES drivers(id) ON DELETE CASCADE,
  balance DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, driver_id)
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  ride_id INTEGER REFERENCES rides(id),
  user_id INTEGER REFERENCES users(id),
  driver_id INTEGER REFERENCES drivers(id),
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_status VARCHAR(50) DEFAULT 'pending',
  transaction_id VARCHAR(255),
  commission DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  ride_id INTEGER REFERENCES rides(id),
  user_id INTEGER REFERENCES users(id),
  driver_id INTEGER REFERENCES drivers(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Support Tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  driver_id INTEGER REFERENCES drivers(id),
  ride_id INTEGER REFERENCES rides(id),
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'open',
  priority VARCHAR(50) DEFAULT 'medium',
  assigned_to INTEGER REFERENCES users(id),
  response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_type VARCHAR(50) NOT NULL,
  discount_value DECIMAL(10, 2) NOT NULL,
  min_fare DECIMAL(10, 2) DEFAULT 0,
  max_discount DECIMAL(10, 2),
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMP,
  valid_until TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pricing Settings table
CREATE TABLE IF NOT EXISTS pricing_settings (
  id SERIAL PRIMARY KEY,
  vehicle_type VARCHAR(50) UNIQUE NOT NULL,
  base_fare DECIMAL(10, 2) NOT NULL,
  per_km_fare DECIMAL(10, 2) NOT NULL,
  per_minute_fare DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default pricing settings
INSERT INTO pricing_settings (vehicle_type, base_fare, per_km_fare, per_minute_fare) VALUES
('bike', 20, 8, 1),
('auto', 30, 12, 1.5),
('mini', 50, 15, 2),
('sedan', 70, 18, 2.5),
('suv', 100, 25, 3)
ON CONFLICT (vehicle_type) DO NOTHING;

-- Insert default admin user
-- Password: admin123 (hashed with bcrypt, salt rounds: 10)
INSERT INTO users (name, email, phone, password, role) VALUES
('Admin', 'admin@cabevo.com', '0000000000', '$2a$10$XJ3J3J3J3J3J3J3J3J3J3uXJ3J3J3J3J3J3J3J3J3J3J3J3J3J3J3J3J3', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Note: The bcrypt hash above is a placeholder. 
-- To get the actual hash for 'admin123', run this in Node.js:
-- const bcrypt = require('bcryptjs');
-- const hash = bcrypt.hash('admin123', 10);
-- console.log(hash);
-- Then replace the placeholder hash above with the actual hash.

-- Or use the backend server to create the admin user automatically by running:
-- node index.js
-- The server will hash the password and create the admin user automatically.
