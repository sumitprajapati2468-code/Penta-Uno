-- ============================================
-- Check and Fix Customers Table RLS Policies
-- ============================================

-- First, check existing policies on customers table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'customers';

-- Drop all existing policies on customers
DROP POLICY IF EXISTS "Allow anon read for customers" ON customers;
DROP POLICY IF EXISTS "Allow anon insert for customer signup" ON customers;
DROP POLICY IF EXISTS "Allow anon update for customers via service" ON customers;
DROP POLICY IF EXISTS "Customers can view own profile" ON customers;
DROP POLICY IF EXISTS "Customers can update own profile" ON customers;
DROP POLICY IF EXISTS "Anyone can signup as customer" ON customers;

-- Create comprehensive policies for customers with anon access
CREATE POLICY "customers_select_anon"
  ON customers
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "customers_insert_anon"
  ON customers
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "customers_update_anon"
  ON customers
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "customers_delete_anon"
  ON customers
  FOR DELETE
  TO anon
  USING (true);

-- Also ensure authenticated users can access
CREATE POLICY "customers_select_authenticated"
  ON customers
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "customers_insert_authenticated"
  ON customers
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "customers_update_authenticated"
  ON customers
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Verify RLS is enabled
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions to anon and authenticated roles
GRANT SELECT, INSERT, UPDATE ON customers TO anon;
GRANT SELECT, INSERT, UPDATE ON customers TO authenticated;

-- Also check shop_owners table
DROP POLICY IF EXISTS "Allow anon read for active shops" ON shop_owners;
DROP POLICY IF EXISTS "Allow anon insert for shop signup" ON shop_owners;
DROP POLICY IF EXISTS "Allow anon update for own profile via service" ON shop_owners;
DROP POLICY IF EXISTS "Shop owners can view own profile" ON shop_owners;
DROP POLICY IF EXISTS "Shop owners can update own profile" ON shop_owners;
DROP POLICY IF EXISTS "Anyone can signup as shop owner" ON shop_owners;
DROP POLICY IF EXISTS "Public can view active verified shops" ON shop_owners;

-- Create comprehensive policies for shop_owners
CREATE POLICY "shop_owners_select_anon"
  ON shop_owners
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "shop_owners_insert_anon"
  ON shop_owners
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "shop_owners_update_anon"
  ON shop_owners
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "shop_owners_delete_anon"
  ON shop_owners
  FOR DELETE
  TO anon
  USING (true);

CREATE POLICY "shop_owners_select_authenticated"
  ON shop_owners
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "shop_owners_insert_authenticated"
  ON shop_owners
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "shop_owners_update_authenticated"
  ON shop_owners
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Enable RLS on shop_owners
ALTER TABLE shop_owners ENABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON shop_owners TO anon;
GRANT SELECT, INSERT, UPDATE ON shop_owners TO authenticated;

COMMENT ON TABLE customers IS 'RLS policies updated - separate login for customers and shop owners';
COMMENT ON TABLE shop_owners IS 'RLS policies updated - separate login for customers and shop owners';
