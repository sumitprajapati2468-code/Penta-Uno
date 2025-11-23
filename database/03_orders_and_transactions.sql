-- ============================================
-- Penta Uno - Orders and Transactions Tables
-- ============================================
-- This file contains all order, payment, and transaction related tables

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., ORD-1234
  
  -- Relationships
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE SET NULL NOT NULL,
  
  -- Order Status
  status VARCHAR(50) DEFAULT 'pending' NOT NULL,
  -- Status values: pending, confirmed, processing, ready, out_for_delivery, delivered, cancelled, refunded
  
  -- Pricing
  subtotal DECIMAL(10, 2) NOT NULL,
  tax_amount DECIMAL(10, 2) DEFAULT 0.00,
  delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
  discount_amount DECIMAL(10, 2) DEFAULT 0.00,
  total_amount DECIMAL(10, 2) NOT NULL,
  
  -- Delivery Information
  delivery_type VARCHAR(50) DEFAULT 'delivery', -- delivery, pickup
  delivery_address JSONB, -- Full address object
  delivery_instructions TEXT,
  
  -- Estimated delivery
  estimated_delivery_at TIMESTAMP WITH TIME ZONE,
  actual_delivery_at TIMESTAMP WITH TIME ZONE,
  
  -- Payment
  payment_status VARCHAR(50) DEFAULT 'pending',
  -- Payment status: pending, paid, failed, refunded, partially_refunded
  payment_method VARCHAR(50), -- cash, card, upi, wallet
  
  -- Customer Info
  customer_name VARCHAR(255),
  customer_email VARCHAR(255),
  customer_phone VARCHAR(20),
  
  -- Notes
  customer_notes TEXT,
  shop_notes TEXT, -- Internal notes for shop owner
  
  -- Coupon/Discount
  coupon_code VARCHAR(50),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  
  CONSTRAINT valid_status CHECK (status IN ('pending', 'confirmed', 'processing', 'ready', 'out_for_delivery', 'delivered', 'cancelled', 'refunded')),
  CONSTRAINT valid_payment_status CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded', 'partially_refunded')),
  CONSTRAINT valid_amounts CHECK (subtotal >= 0 AND total_amount >= 0)
);

-- Create indexes for orders
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_shop_owner ON orders(shop_owner_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_delivery_date ON orders(estimated_delivery_at);

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  
  -- Product snapshot (in case product is deleted later)
  product_name VARCHAR(255) NOT NULL,
  product_sku VARCHAR(100),
  variant_name VARCHAR(255),
  
  -- Pricing at time of order
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal DECIMAL(10, 2) NOT NULL,
  
  -- Product image at time of order
  product_image_url TEXT,
  
  -- Custom options or notes
  options JSONB,
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- ============================================
-- ORDER STATUS HISTORY TABLE
-- ============================================
CREATE TABLE order_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  
  from_status VARCHAR(50),
  to_status VARCHAR(50) NOT NULL,
  
  notes TEXT,
  changed_by UUID, -- Could be shop owner or system
  changed_by_type VARCHAR(20), -- 'shop_owner', 'customer', 'system'
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_order_status_history_order ON order_status_history(order_id);
CREATE INDEX idx_order_status_history_created_at ON order_status_history(created_at);

-- ============================================
-- PAYMENTS TABLE
-- ============================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  
  -- Payment Info
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_provider VARCHAR(100), -- 'razorpay', 'stripe', 'paytm', etc.
  
  -- External references
  transaction_id VARCHAR(255) UNIQUE,
  provider_transaction_id VARCHAR(255),
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending',
  -- Status: pending, processing, completed, failed, cancelled, refunded
  
  -- Payment metadata
  payment_details JSONB, -- Store provider-specific details
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  failed_at TIMESTAMP WITH TIME ZONE,
  failure_reason TEXT,
  
  CONSTRAINT valid_payment_status CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'))
);

CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================
-- REFUNDS TABLE
-- ============================================
CREATE TABLE refunds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  payment_id UUID REFERENCES payments(id) ON DELETE SET NULL,
  
  -- Refund Info
  amount DECIMAL(10, 2) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending',
  -- Status: pending, processing, completed, failed
  
  -- Processing
  refund_method VARCHAR(50), -- 'original_payment', 'store_credit', 'cash'
  processed_by UUID REFERENCES shop_owners(id) ON DELETE SET NULL,
  
  -- External references
  provider_refund_id VARCHAR(255),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT valid_refund_status CHECK (status IN ('pending', 'processing', 'completed', 'failed'))
);

CREATE INDEX idx_refunds_order ON refunds(order_id);
CREATE INDEX idx_refunds_payment ON refunds(payment_id);
CREATE INDEX idx_refunds_status ON refunds(status);

-- ============================================
-- SHOPPING CART TABLE
-- ============================================
CREATE TABLE shopping_cart (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE NOT NULL,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(customer_id, shop_owner_id)
);

CREATE INDEX idx_shopping_cart_customer ON shopping_cart(customer_id);
CREATE INDEX idx_shopping_cart_shop_owner ON shopping_cart(shop_owner_id);

-- ============================================
-- CART ITEMS TABLE
-- ============================================
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cart_id UUID REFERENCES shopping_cart(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  
  -- Custom options
  options JSONB,
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(cart_id, product_id, variant_id)
);

CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);
CREATE INDEX idx_cart_items_product ON cart_items(product_id);

-- ============================================
-- DELIVERY ADDRESSES TABLE
-- ============================================
CREATE TABLE delivery_addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  
  label VARCHAR(50), -- 'Home', 'Work', 'Other'
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  zipcode VARCHAR(20) NOT NULL,
  country VARCHAR(100) DEFAULT 'USA',
  
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  is_default BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_delivery_addresses_customer ON delivery_addresses(customer_id);
CREATE INDEX idx_delivery_addresses_is_default ON delivery_addresses(is_default);

-- ============================================
-- TRIGGERS
-- ============================================

-- Update orders updated_at
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update shopping_cart updated_at
CREATE TRIGGER update_shopping_cart_updated_at
  BEFORE UPDATE ON shopping_cart
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update cart_items updated_at
CREATE TRIGGER update_cart_items_updated_at
  BEFORE UPDATE ON cart_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update delivery_addresses updated_at
CREATE TRIGGER update_delivery_addresses_updated_at
  BEFORE UPDATE ON delivery_addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to generate unique order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS VARCHAR(50) AS $$
DECLARE
  new_number VARCHAR(50);
  counter INTEGER;
BEGIN
  counter := (SELECT COUNT(*) FROM orders) + 1;
  new_number := 'ORD-' || LPAD(counter::TEXT, 6, '0');
  
  -- Ensure uniqueness
  WHILE EXISTS (SELECT 1 FROM orders WHERE order_number = new_number) LOOP
    counter := counter + 1;
    new_number := 'ORD-' || LPAD(counter::TEXT, 6, '0');
  END LOOP;
  
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Auto-generate order number if not provided
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION set_order_number();

-- Log status changes
CREATE OR REPLACE FUNCTION log_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO order_status_history (order_id, from_status, to_status, changed_by_type)
    VALUES (NEW.id, OLD.status, NEW.status, 'system');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_log_order_status_change
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION log_order_status_change();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_cart ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_addresses ENABLE ROW LEVEL SECURITY;

-- Orders policies
CREATE POLICY "Customers can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY "Shop owners can view their shop orders"
  ON orders FOR SELECT
  USING (auth.uid() = shop_owner_id);

CREATE POLICY "Shop owners can update their shop orders"
  ON orders FOR UPDATE
  USING (auth.uid() = shop_owner_id);

-- Shopping cart policies
CREATE POLICY "Customers can manage own cart"
  ON shopping_cart FOR ALL
  USING (auth.uid() = customer_id);

-- Delivery addresses policies
CREATE POLICY "Customers can manage own addresses"
  ON delivery_addresses FOR ALL
  USING (auth.uid() = customer_id);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE orders IS 'Main orders table with status and payment tracking';
COMMENT ON TABLE order_items IS 'Individual items in each order';
COMMENT ON TABLE order_status_history IS 'Audit log for order status changes';
COMMENT ON TABLE payments IS 'Payment transactions for orders';
COMMENT ON TABLE refunds IS 'Refund requests and processing';
COMMENT ON TABLE shopping_cart IS 'Customer shopping carts';
COMMENT ON TABLE cart_items IS 'Items in shopping cart';
COMMENT ON TABLE delivery_addresses IS 'Customer saved delivery addresses';
