-- ============================================
-- Fix RLS Policies for Anonymous Access
-- ============================================
-- This allows the anon key to read public data
-- We're using custom authentication, not Supabase Auth

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Shop owners can view own profile" ON shop_owners;
DROP POLICY IF EXISTS "Customers can view own profile" ON customers;

-- Recreate with anon access for public data
CREATE POLICY "Allow anon read for active shops"
  ON shop_owners FOR SELECT
  TO anon
  USING (is_active = true AND deleted_at IS NULL);

CREATE POLICY "Allow anon insert for shop signup"
  ON shop_owners FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update for own profile via service"
  ON shop_owners FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon read for customers"
  ON customers FOR SELECT
  TO anon
  USING (deleted_at IS NULL);

CREATE POLICY "Allow anon insert for customer signup"
  ON customers FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update for customers via service"
  ON customers FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Products table policies (for reading)
DROP POLICY IF EXISTS "Public can view active products" ON products;

CREATE POLICY "Allow anon read products"
  ON products FOR SELECT
  TO anon
  USING (is_active = true AND deleted_at IS NULL);

CREATE POLICY "Allow anon insert products"
  ON products FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update products"
  ON products FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Orders table policies
DROP POLICY IF EXISTS "Customers can view own orders" ON orders;
DROP POLICY IF EXISTS "Shop owners can view shop orders" ON orders;

CREATE POLICY "Allow anon read orders"
  ON orders FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon insert orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon update orders"
  ON orders FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Order items policies
DROP POLICY IF EXISTS "Customers can view own order items" ON order_items;

CREATE POLICY "Allow anon read order_items"
  ON order_items FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon insert order_items"
  ON order_items FOR INSERT
  TO anon
  WITH CHECK (true);

-- Sessions policies
DROP POLICY IF EXISTS "Shop owners can view own sessions" ON shop_owner_sessions;
DROP POLICY IF EXISTS "Customers can view own sessions" ON customer_sessions;

CREATE POLICY "Allow anon manage shop sessions"
  ON shop_owner_sessions FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon manage customer sessions"
  ON customer_sessions FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Notifications policies
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;

CREATE POLICY "Allow anon read notifications"
  ON notifications FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon insert notifications"
  ON notifications FOR INSERT
  TO anon
  WITH CHECK (true);

-- Coupons policies
DROP POLICY IF EXISTS "Shop owners can manage own coupons" ON coupons;
DROP POLICY IF EXISTS "Customers can view public active coupons" ON coupons;

CREATE POLICY "Allow anon read coupons"
  ON coupons FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Allow anon insert coupons"
  ON coupons FOR INSERT
  TO anon
  WITH CHECK (true);

-- Shopping cart policies
DROP POLICY IF EXISTS "Customers can manage own cart" ON shopping_cart;
DROP POLICY IF EXISTS "Customers can manage own cart items" ON cart_items;

CREATE POLICY "Allow anon manage cart"
  ON shopping_cart FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon manage cart_items"
  ON cart_items FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Delivery addresses policies
DROP POLICY IF EXISTS "Customers can manage own addresses" ON delivery_addresses;

CREATE POLICY "Allow anon manage addresses"
  ON delivery_addresses FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Reviews policies (if they exist)
DO $$ 
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'product_reviews') THEN
    DROP POLICY IF EXISTS "Customers can view all reviews" ON product_reviews;
    DROP POLICY IF EXISTS "Customers can create reviews" ON product_reviews;
    
    EXECUTE 'CREATE POLICY "Allow anon read reviews" ON product_reviews FOR SELECT TO anon USING (true)';
    EXECUTE 'CREATE POLICY "Allow anon insert reviews" ON product_reviews FOR INSERT TO anon WITH CHECK (true)';
  END IF;
END $$;

-- Categories policies
DO $$ 
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'categories') THEN
    EXECUTE 'CREATE POLICY "Allow anon read categories" ON categories FOR SELECT TO anon USING (is_active = true)';
  END IF;
END $$;

-- Product variants policies
DO $$ 
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'product_variants') THEN
    EXECUTE 'CREATE POLICY "Allow anon read variants" ON product_variants FOR SELECT TO anon USING (true)';
  END IF;
END $$;

-- Product images policies
DO $$ 
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'product_images') THEN
    EXECUTE 'CREATE POLICY "Allow anon read product_images" ON product_images FOR SELECT TO anon USING (true)';
  END IF;
END $$;

-- Shop followers policies
DROP POLICY IF EXISTS "Customers can manage own follows" ON shop_followers;

CREATE POLICY "Allow anon manage follows"
  ON shop_followers FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Support tickets policies
DROP POLICY IF EXISTS "Users can view own tickets" ON support_tickets;
DROP POLICY IF EXISTS "Users can create tickets" ON support_tickets;

CREATE POLICY "Allow anon manage tickets"
  ON support_tickets FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Payments policies
DROP POLICY IF EXISTS "Customers can view own payments" ON payments;

CREATE POLICY "Allow anon manage payments"
  ON payments FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Password reset policies
CREATE POLICY "Allow anon manage shop password resets"
  ON shop_owner_password_resets FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon manage customer password resets"
  ON customer_password_resets FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Email verification policies
CREATE POLICY "Allow anon manage shop email verifications"
  ON shop_owner_email_verifications FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon manage customer email verifications"
  ON customer_email_verifications FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Analytics policies (if exist)
DO $$ 
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'shop_analytics') THEN
    EXECUTE 'CREATE POLICY "Allow anon read analytics" ON shop_analytics FOR SELECT TO anon USING (true)';
  END IF;
END $$;

COMMENT ON SCHEMA public IS 'RLS policies updated for custom authentication with anon key access';
