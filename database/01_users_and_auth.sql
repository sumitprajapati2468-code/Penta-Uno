-- ============================================
-- Penta Uno - Users and Authentication Tables
-- ============================================
-- This file contains all user authentication related tables for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable cube and earthdistance extensions for geographic queries
CREATE EXTENSION IF NOT EXISTS cube;
CREATE EXTENSION IF NOT EXISTS earthdistance;

-- ============================================
-- SHOP OWNERS TABLE
-- ============================================
CREATE TABLE shop_owners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  
  -- Personal Information
  full_name VARCHAR(255),
  phone VARCHAR(20),
  
  -- Shop Information
  shop_name VARCHAR(255) NOT NULL,
  shop_description TEXT,
  shop_logo_url TEXT,
  shop_banner_url TEXT,
  
  -- Shop Location
  shop_address TEXT,
  shop_city VARCHAR(100),
  shop_state VARCHAR(100),
  shop_zipcode VARCHAR(20),
  shop_country VARCHAR(100) DEFAULT 'USA',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Business Information
  business_type VARCHAR(100), -- 'Retail', 'Restaurant', 'Services', 'Grocery', etc.
  tax_id VARCHAR(50),
  business_license VARCHAR(100),
  
  -- Shop Hours (JSON format)
  shop_hours JSONB DEFAULT '{
    "monday": {"open": "09:00", "close": "18:00", "isOpen": true},
    "tuesday": {"open": "09:00", "close": "18:00", "isOpen": true},
    "wednesday": {"open": "09:00", "close": "18:00", "isOpen": true},
    "thursday": {"open": "09:00", "close": "18:00", "isOpen": true},
    "friday": {"open": "09:00", "close": "18:00", "isOpen": true},
    "saturday": {"open": "10:00", "close": "17:00", "isOpen": true},
    "sunday": {"open": "10:00", "close": "17:00", "isOpen": false}
  }'::jsonb,
  
  -- Account Status
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  phone_verified BOOLEAN DEFAULT false,
  profile_completed BOOLEAN DEFAULT false,
  
  -- Ratings and Stats
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(12, 2) DEFAULT 0.00,
  average_rating DECIMAL(3, 2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  
  -- Soft Delete
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  CONSTRAINT valid_rating CHECK (average_rating >= 0 AND average_rating <= 5)
);

-- Create indexes for shop_owners
CREATE INDEX idx_shop_owners_email ON shop_owners(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_shop_owners_shop_name ON shop_owners(shop_name) WHERE deleted_at IS NULL;
CREATE INDEX idx_shop_owners_city ON shop_owners(shop_city) WHERE deleted_at IS NULL;
CREATE INDEX idx_shop_owners_location ON shop_owners(latitude, longitude) WHERE deleted_at IS NULL AND latitude IS NOT NULL;
CREATE INDEX idx_shop_owners_business_type ON shop_owners(business_type) WHERE deleted_at IS NULL;
CREATE INDEX idx_shop_owners_is_active ON shop_owners(is_active) WHERE deleted_at IS NULL;
CREATE INDEX idx_shop_owners_created_at ON shop_owners(created_at);

-- ============================================
-- CUSTOMERS TABLE
-- ============================================
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  
  -- Personal Information
  full_name VARCHAR(255),
  phone VARCHAR(20),
  date_of_birth DATE,
  gender VARCHAR(20),
  
  -- Profile
  profile_picture_url TEXT,
  bio TEXT,
  
  -- Default Location
  default_address TEXT,
  default_city VARCHAR(100),
  default_state VARCHAR(100),
  default_zipcode VARCHAR(20),
  default_country VARCHAR(100) DEFAULT 'USA',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Preferences
  preferred_categories TEXT[], -- Array of preferred shopping categories
  notification_preferences JSONB DEFAULT '{
    "email": true,
    "sms": false,
    "push": true,
    "orderUpdates": true,
    "promotions": true,
    "newShops": false
  }'::jsonb,
  
  -- Account Status
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  phone_verified BOOLEAN DEFAULT false,
  profile_completed BOOLEAN DEFAULT false,
  
  -- Customer Stats
  total_orders INTEGER DEFAULT 0,
  total_spent DECIMAL(12, 2) DEFAULT 0.00,
  loyalty_points INTEGER DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  
  -- Soft Delete
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT valid_customer_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Create indexes for customers
CREATE INDEX idx_customers_email ON customers(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_phone ON customers(phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_location ON customers(latitude, longitude) WHERE deleted_at IS NULL AND latitude IS NOT NULL;
CREATE INDEX idx_customers_is_active ON customers(is_active) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_created_at ON customers(created_at);

-- ============================================
-- SESSION MANAGEMENT TABLES
-- ============================================

-- Shop Owner Sessions
CREATE TABLE shop_owner_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE,
  token VARCHAR(500) UNIQUE NOT NULL,
  refresh_token VARCHAR(500) UNIQUE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  device_info JSONB,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_shop_owner_sessions_token ON shop_owner_sessions(token);
CREATE INDEX idx_shop_owner_sessions_shop_owner_id ON shop_owner_sessions(shop_owner_id);
CREATE INDEX idx_shop_owner_sessions_expires_at ON shop_owner_sessions(expires_at);

-- Customer Sessions
CREATE TABLE customer_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  token VARCHAR(500) UNIQUE NOT NULL,
  refresh_token VARCHAR(500) UNIQUE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  device_info JSONB,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_customer_sessions_token ON customer_sessions(token);
CREATE INDEX idx_customer_sessions_customer_id ON customer_sessions(customer_id);
CREATE INDEX idx_customer_sessions_expires_at ON customer_sessions(expires_at);

-- ============================================
-- PASSWORD RESET TABLES
-- ============================================

-- Shop Owner Password Resets
CREATE TABLE shop_owner_password_resets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_shop_owner_password_resets_token ON shop_owner_password_resets(token);
CREATE INDEX idx_shop_owner_password_resets_shop_owner_id ON shop_owner_password_resets(shop_owner_id);
CREATE INDEX idx_shop_owner_password_resets_expires_at ON shop_owner_password_resets(expires_at);

-- Customer Password Resets
CREATE TABLE customer_password_resets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_customer_password_resets_token ON customer_password_resets(token);
CREATE INDEX idx_customer_password_resets_customer_id ON customer_password_resets(customer_id);
CREATE INDEX idx_customer_password_resets_expires_at ON customer_password_resets(expires_at);

-- ============================================
-- EMAIL VERIFICATION TABLES
-- ============================================

-- Shop Owner Email Verifications
CREATE TABLE shop_owner_email_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_shop_owner_email_verifications_token ON shop_owner_email_verifications(token);

-- Customer Email Verifications
CREATE TABLE customer_email_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_customer_email_verifications_token ON customer_email_verifications(token);

-- ============================================
-- TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to shop_owners
CREATE TRIGGER update_shop_owners_updated_at
  BEFORE UPDATE ON shop_owners
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply triggers to customers
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE shop_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_owner_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_owner_password_resets ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_password_resets ENABLE ROW LEVEL SECURITY;

-- Shop Owners RLS Policies
CREATE POLICY "Shop owners can view own profile"
  ON shop_owners FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Shop owners can update own profile"
  ON shop_owners FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Anyone can signup as shop owner"
  ON shop_owners FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can view active verified shops"
  ON shop_owners FOR SELECT
  USING (is_active = true AND is_verified = true AND deleted_at IS NULL);

-- Customers RLS Policies
CREATE POLICY "Customers can view own profile"
  ON customers FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Customers can update own profile"
  ON customers FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Anyone can signup as customer"
  ON customers FOR INSERT
  WITH CHECK (true);

-- Sessions RLS Policies
CREATE POLICY "Shop owners can view own sessions"
  ON shop_owner_sessions FOR SELECT
  USING (auth.uid() = shop_owner_id);

CREATE POLICY "Shop owners can delete own sessions"
  ON shop_owner_sessions FOR DELETE
  USING (auth.uid() = shop_owner_id);

CREATE POLICY "Customers can view own sessions"
  ON customer_sessions FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY "Customers can delete own sessions"
  ON customer_sessions FOR DELETE
  USING (auth.uid() = customer_id);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE shop_owners IS 'Stores shop owner account information and business details';
COMMENT ON TABLE customers IS 'Stores customer account information and preferences';
COMMENT ON TABLE shop_owner_sessions IS 'Manages active sessions for shop owners';
COMMENT ON TABLE customer_sessions IS 'Manages active sessions for customers';
COMMENT ON TABLE shop_owner_password_resets IS 'Handles password reset requests for shop owners';
COMMENT ON TABLE customer_password_resets IS 'Handles password reset requests for customers';
