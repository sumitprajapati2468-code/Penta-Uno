-- ============================================
-- Penta Uno - Additional Features Tables
-- ============================================
-- This file contains notifications, coupons, analytics, and other feature tables

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Recipient
  recipient_id UUID NOT NULL,
  recipient_type VARCHAR(20) NOT NULL, -- 'shop_owner', 'customer'
  
  -- Notification Content
  type VARCHAR(50) NOT NULL, -- 'order_placed', 'order_status', 'payment_received', 'new_review', etc.
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  
  -- Action/Link
  action_url VARCHAR(500),
  action_label VARCHAR(100),
  
  -- Reference
  reference_type VARCHAR(50), -- 'order', 'product', 'review'
  reference_id UUID,
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  
  -- Channel
  channel VARCHAR(20) DEFAULT 'in_app', -- 'in_app', 'email', 'sms', 'push'
  
  -- Priority
  priority VARCHAR(20) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT valid_recipient_type CHECK (recipient_type IN ('shop_owner', 'customer')),
  CONSTRAINT valid_channel CHECK (channel IN ('in_app', 'email', 'sms', 'push')),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'normal', 'high', 'urgent'))
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, recipient_type);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_type ON notifications(type);

-- ============================================
-- COUPONS/DISCOUNTS TABLE
-- ============================================
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE NOT NULL,
  
  -- Coupon Details
  code VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Discount Type
  discount_type VARCHAR(20) NOT NULL, -- 'percentage', 'fixed_amount', 'free_shipping'
  discount_value DECIMAL(10, 2) NOT NULL,
  
  -- Conditions
  minimum_purchase_amount DECIMAL(10, 2) DEFAULT 0,
  maximum_discount_amount DECIMAL(10, 2), -- For percentage discounts
  
  -- Usage Limits
  usage_limit INTEGER, -- Total uses allowed
  usage_limit_per_customer INTEGER DEFAULT 1,
  current_usage_count INTEGER DEFAULT 0,
  
  -- Applicable Products
  applicable_to VARCHAR(20) DEFAULT 'all', -- 'all', 'specific_products', 'specific_categories'
  applicable_product_ids UUID[],
  applicable_category_ids UUID[],
  
  -- Validity
  starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_public BOOLEAN DEFAULT true, -- If false, code needs to be shared manually
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_discount_type CHECK (discount_type IN ('percentage', 'fixed_amount', 'free_shipping')),
  CONSTRAINT valid_applicable_to CHECK (applicable_to IN ('all', 'specific_products', 'specific_categories'))
);

CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_shop_owner ON coupons(shop_owner_id);
CREATE INDEX idx_coupons_is_active ON coupons(is_active);
CREATE INDEX idx_coupons_dates ON coupons(starts_at, expires_at);

-- ============================================
-- COUPON USAGE TABLE
-- ============================================
CREATE TABLE coupon_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  coupon_id UUID REFERENCES coupons(id) ON DELETE CASCADE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  
  discount_amount DECIMAL(10, 2) NOT NULL,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_coupon_usage_coupon ON coupon_usage(coupon_id);
CREATE INDEX idx_coupon_usage_customer ON coupon_usage(customer_id);
CREATE INDEX idx_coupon_usage_order ON coupon_usage(order_id);

-- ============================================
-- SHOP FOLLOWERS TABLE
-- ============================================
CREATE TABLE shop_followers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(shop_owner_id, customer_id)
);

CREATE INDEX idx_shop_followers_shop ON shop_followers(shop_owner_id);
CREATE INDEX idx_shop_followers_customer ON shop_followers(customer_id);

-- ============================================
-- ANALYTICS EVENTS TABLE
-- ============================================
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Event Info
  event_type VARCHAR(50) NOT NULL, -- 'page_view', 'product_view', 'add_to_cart', 'purchase', etc.
  event_category VARCHAR(50), -- 'engagement', 'ecommerce', 'navigation'
  
  -- User Info
  user_id UUID,
  user_type VARCHAR(20), -- 'shop_owner', 'customer', 'guest'
  
  -- Reference
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE SET NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  
  -- Event Data (flexible JSON)
  event_data JSONB,
  
  -- Session Info
  session_id VARCHAR(255),
  ip_address VARCHAR(45),
  user_agent TEXT,
  
  -- Location
  country VARCHAR(100),
  city VARCHAR(100),
  
  -- Referrer
  referrer_url TEXT,
  landing_page_url TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_shop_owner ON analytics_events(shop_owner_id);
CREATE INDEX idx_analytics_events_user ON analytics_events(user_id, user_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX idx_analytics_events_session ON analytics_events(session_id);

-- ============================================
-- SHOP BANNERS/PROMOTIONS TABLE
-- ============================================
CREATE TABLE shop_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE NOT NULL,
  
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  image_url TEXT NOT NULL,
  link_url TEXT,
  
  -- Display Settings
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  
  -- Validity
  starts_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  
  -- Stats
  view_count INTEGER DEFAULT 0,
  click_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_shop_banners_shop_owner ON shop_banners(shop_owner_id);
CREATE INDEX idx_shop_banners_is_active ON shop_banners(is_active);
CREATE INDEX idx_shop_banners_display_order ON shop_banners(display_order);

-- ============================================
-- FAQ TABLE
-- ============================================
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_owner_id UUID REFERENCES shop_owners(id) ON DELETE CASCADE NOT NULL,
  
  question VARCHAR(500) NOT NULL,
  answer TEXT NOT NULL,
  
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_faqs_shop_owner ON faqs(shop_owner_id);
CREATE INDEX idx_faqs_display_order ON faqs(display_order);

-- ============================================
-- SUPPORT TICKETS TABLE
-- ============================================
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number VARCHAR(50) UNIQUE NOT NULL,
  
  -- Requester
  requester_id UUID NOT NULL,
  requester_type VARCHAR(20) NOT NULL, -- 'shop_owner', 'customer'
  requester_email VARCHAR(255),
  
  -- Ticket Details
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50), -- 'account', 'order', 'payment', 'technical', 'other'
  priority VARCHAR(20) DEFAULT 'normal',
  
  -- Status
  status VARCHAR(50) DEFAULT 'open', -- 'open', 'in_progress', 'resolved', 'closed'
  
  -- Assignment
  assigned_to UUID, -- Admin/support staff (future)
  
  -- Reference
  reference_type VARCHAR(50),
  reference_id UUID,
  
  -- Resolution
  resolution TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_requester_type CHECK (requester_type IN ('shop_owner', 'customer')),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  CONSTRAINT valid_status CHECK (status IN ('open', 'in_progress', 'resolved', 'closed'))
);

CREATE INDEX idx_support_tickets_requester ON support_tickets(requester_id, requester_type);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
CREATE INDEX idx_support_tickets_created_at ON support_tickets(created_at DESC);

-- ============================================
-- SUPPORT TICKET MESSAGES TABLE
-- ============================================
CREATE TABLE support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id UUID REFERENCES support_tickets(id) ON DELETE CASCADE NOT NULL,
  
  sender_id UUID NOT NULL,
  sender_type VARCHAR(20) NOT NULL, -- 'shop_owner', 'customer', 'admin'
  
  message TEXT NOT NULL,
  attachments TEXT[], -- URLs to attachments
  
  is_internal BOOLEAN DEFAULT false, -- Internal notes not visible to requester
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_support_ticket_messages_ticket ON support_ticket_messages(ticket_id);
CREATE INDEX idx_support_ticket_messages_created_at ON support_ticket_messages(created_at);

-- ============================================
-- TRIGGERS
-- ============================================

CREATE TRIGGER update_coupons_updated_at
  BEFORE UPDATE ON coupons
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shop_banners_updated_at
  BEFORE UPDATE ON shop_banners
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_faqs_updated_at
  BEFORE UPDATE ON faqs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_tickets_updated_at
  BEFORE UPDATE ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNCTIONS
-- ============================================

-- Generate support ticket number
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS VARCHAR(50) AS $$
DECLARE
  new_number VARCHAR(50);
  counter INTEGER;
BEGIN
  counter := (SELECT COUNT(*) FROM support_tickets) + 1;
  new_number := 'TKT-' || LPAD(counter::TEXT, 6, '0');
  
  WHILE EXISTS (SELECT 1 FROM support_tickets WHERE ticket_number = new_number) LOOP
    counter := counter + 1;
    new_number := 'TKT-' || LPAD(counter::TEXT, 6, '0');
  END LOOP;
  
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION set_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
    NEW.ticket_number := generate_ticket_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_ticket_number
  BEFORE INSERT ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION set_ticket_number();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

-- Notifications policies
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = recipient_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = recipient_id);

-- Coupons policies
CREATE POLICY "Shop owners can manage own coupons"
  ON coupons FOR ALL
  USING (auth.uid() = shop_owner_id);

CREATE POLICY "Customers can view public active coupons"
  ON coupons FOR SELECT
  USING (is_public = true AND is_active = true);

-- Shop followers policies
CREATE POLICY "Customers can manage own follows"
  ON shop_followers FOR ALL
  USING (auth.uid() = customer_id);

-- Support tickets policies
CREATE POLICY "Users can view own tickets"
  ON support_tickets FOR SELECT
  USING (auth.uid() = requester_id);

CREATE POLICY "Users can create tickets"
  ON support_tickets FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE notifications IS 'In-app and push notifications for users';
COMMENT ON TABLE coupons IS 'Discount coupons and promotional codes';
COMMENT ON TABLE coupon_usage IS 'Tracks coupon redemptions';
COMMENT ON TABLE shop_followers IS 'Customers following shops';
COMMENT ON TABLE analytics_events IS 'Analytics and tracking events';
COMMENT ON TABLE shop_banners IS 'Promotional banners for shop pages';
COMMENT ON TABLE faqs IS 'Frequently asked questions for shops';
COMMENT ON TABLE support_tickets IS 'Customer and shop owner support requests';
COMMENT ON TABLE support_ticket_messages IS 'Messages in support ticket conversations';
