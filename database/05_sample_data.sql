-- ============================================
-- Penta Uno - Sample Data for Testing
-- ============================================
-- This file contains sample data to populate the database for testing

-- ============================================
-- SAMPLE PRODUCT CATEGORIES
-- ============================================
INSERT INTO product_categories (name, slug, description, icon_name, display_order) VALUES
('Electronics', 'electronics', 'Electronic devices and accessories', 'phone', 1),
('Clothing', 'clothing', 'Fashion and apparel', 'shirt', 2),
('Groceries', 'groceries', 'Food and daily essentials', 'shopping-cart', 3),
('Home & Garden', 'home-garden', 'Home decor and garden supplies', 'home', 4),
('Sports', 'sports', 'Sports equipment and fitness gear', 'activity', 5),
('Books', 'books', 'Books and educational materials', 'book', 6),
('Beauty', 'beauty', 'Cosmetics and personal care', 'star', 7),
('Toys', 'toys', 'Toys and games for kids', 'gift', 8);

-- ============================================
-- SAMPLE SHOP OWNERS
-- ============================================
-- Password for all sample users: "password123" (hashed with bcrypt)
-- NOTE: Replace with actual bcrypt hashes in production

INSERT INTO shop_owners (
  email, 
  password_hash, 
  full_name, 
  phone, 
  shop_name, 
  shop_description,
  shop_address,
  shop_city,
  shop_state,
  shop_zipcode,
  business_type,
  is_verified,
  is_active,
  email_verified,
  profile_completed,
  latitude,
  longitude
) VALUES 
(
  'owner1@pentauno.com',
  '$2b$10$YourBcryptHashHere1234567890123456789012345678901234',
  'John Smith',
  '+1-555-0101',
  'Tech Haven',
  'Your one-stop shop for the latest electronics and gadgets',
  '123 Main Street',
  'New York',
  'NY',
  '10001',
  'Electronics',
  true,
  true,
  true,
  true,
  40.7128,
  -74.0060
),
(
  'owner2@pentauno.com',
  '$2b$10$YourBcryptHashHere1234567890123456789012345678901234',
  'Sarah Johnson',
  '+1-555-0102',
  'Fresh Market',
  'Farm-fresh groceries and organic produce',
  '456 Oak Avenue',
  'Los Angeles',
  'CA',
  '90001',
  'Grocery',
  true,
  true,
  true,
  true,
  34.0522,
  -118.2437
),
(
  'owner3@pentauno.com',
  '$2b$10$YourBcryptHashHere1234567890123456789012345678901234',
  'Mike Chen',
  '+1-555-0103',
  'Style Corner',
  'Trendy fashion and accessories',
  '789 Fashion Blvd',
  'Chicago',
  'IL',
  '60601',
  'Retail',
  true,
  true,
  true,
  true,
  41.8781,
  -87.6298
);

-- ============================================
-- SAMPLE CUSTOMERS
-- ============================================
INSERT INTO customers (
  email,
  password_hash,
  full_name,
  phone,
  default_address,
  default_city,
  default_state,
  default_zipcode,
  is_active,
  email_verified,
  profile_completed,
  latitude,
  longitude
) VALUES
(
  'customer1@pentauno.com',
  '$2b$10$YourBcryptHashHere1234567890123456789012345678901234',
  'Emily Davis',
  '+1-555-0201',
  '321 Maple Street',
  'New York',
  'NY',
  '10002',
  true,
  true,
  true,
  40.7150,
  -74.0050
),
(
  'customer2@pentauno.com',
  '$2b$10$YourBcryptHashHere1234567890123456789012345678901234',
  'James Wilson',
  '+1-555-0202',
  '654 Pine Road',
  'Los Angeles',
  'CA',
  '90002',
  true,
  true,
  true,
  34.0550,
  -118.2400
);

-- ============================================
-- SAMPLE PRODUCTS
-- ============================================
-- Get shop owner IDs for foreign key references
DO $$
DECLARE
  shop1_id UUID;
  shop2_id UUID;
  shop3_id UUID;
  cat_electronics UUID;
  cat_groceries UUID;
  cat_clothing UUID;
BEGIN
  -- Get shop owner IDs
  SELECT id INTO shop1_id FROM shop_owners WHERE email = 'owner1@pentauno.com';
  SELECT id INTO shop2_id FROM shop_owners WHERE email = 'owner2@pentauno.com';
  SELECT id INTO shop3_id FROM shop_owners WHERE email = 'owner3@pentauno.com';
  
  -- Get category IDs
  SELECT id INTO cat_electronics FROM product_categories WHERE slug = 'electronics';
  SELECT id INTO cat_groceries FROM product_categories WHERE slug = 'groceries';
  SELECT id INTO cat_clothing FROM product_categories WHERE slug = 'clothing';
  
  -- Insert products for Tech Haven
  INSERT INTO products (
    shop_owner_id, category_id, name, slug, description,
    price, compare_at_price, stock_quantity, is_active, is_featured
  ) VALUES
  (
    shop1_id, cat_electronics,
    'Wireless Bluetooth Headphones',
    'wireless-bluetooth-headphones',
    'Premium noise-cancelling wireless headphones with 30-hour battery life',
    79.99, 99.99, 50, true, true
  ),
  (
    shop1_id, cat_electronics,
    'Smartphone Stand',
    'smartphone-stand',
    'Adjustable aluminum stand for phones and tablets',
    24.99, 34.99, 100, true, false
  ),
  (
    shop1_id, cat_electronics,
    'USB-C Fast Charger',
    'usbc-fast-charger',
    '65W fast charging adapter with multiple ports',
    39.99, 49.99, 75, true, true
  );
  
  -- Insert products for Fresh Market
  INSERT INTO products (
    shop_owner_id, category_id, name, slug, description,
    price, stock_quantity, is_active, is_featured
  ) VALUES
  (
    shop2_id, cat_groceries,
    'Organic Apples (1kg)',
    'organic-apples-1kg',
    'Fresh organic apples from local farms',
    4.99, 200, true, true
  ),
  (
    shop2_id, cat_groceries,
    'Fresh Milk (1L)',
    'fresh-milk-1l',
    'Farm-fresh whole milk',
    3.49, 150, true, false
  );
  
  -- Insert products for Style Corner
  INSERT INTO products (
    shop_owner_id, category_id, name, slug, description,
    price, compare_at_price, stock_quantity, is_active, is_featured
  ) VALUES
  (
    shop3_id, cat_clothing,
    'Cotton T-Shirt',
    'cotton-tshirt',
    'Comfortable 100% cotton t-shirt in multiple colors',
    19.99, 29.99, 120, true, true
  ),
  (
    shop3_id, cat_clothing,
    'Denim Jeans',
    'denim-jeans',
    'Classic fit denim jeans',
    49.99, 69.99, 80, true, false
  );
END $$;

-- ============================================
-- SAMPLE ORDERS
-- ============================================
DO $$
DECLARE
  customer1_id UUID;
  shop1_id UUID;
  product1_id UUID;
  new_order_id UUID;
BEGIN
  -- Get IDs
  SELECT id INTO customer1_id FROM customers WHERE email = 'customer1@pentauno.com';
  SELECT id INTO shop1_id FROM shop_owners WHERE email = 'owner1@pentauno.com';
  SELECT id INTO product1_id FROM products WHERE slug = 'wireless-bluetooth-headphones';
  
  -- Create sample order
  INSERT INTO orders (
    customer_id, shop_owner_id,
    customer_name, customer_email, customer_phone,
    subtotal, tax_amount, total_amount,
    status, payment_status,
    delivery_address
  ) VALUES (
    customer1_id, shop1_id,
    'Emily Davis', 'customer1@pentauno.com', '+1-555-0201',
    79.99, 6.40, 86.39,
    'pending', 'pending',
    '{"street": "321 Maple Street", "city": "New York", "state": "NY", "zipcode": "10002"}'::jsonb
  ) RETURNING id INTO new_order_id;
  
  -- Add order items
  INSERT INTO order_items (
    order_id, product_id,
    product_name, unit_price, quantity, subtotal
  ) VALUES (
    new_order_id, product1_id,
    'Wireless Bluetooth Headphones', 79.99, 1, 79.99
  );
END $$;

-- ============================================
-- SAMPLE COUPONS
-- ============================================
DO $$
DECLARE
  shop1_id UUID;
BEGIN
  SELECT id INTO shop1_id FROM shop_owners WHERE email = 'owner1@pentauno.com';
  
  INSERT INTO coupons (
    shop_owner_id, code, title, description,
    discount_type, discount_value,
    minimum_purchase_amount,
    starts_at, expires_at,
    is_active, is_public
  ) VALUES (
    shop1_id,
    'WELCOME10',
    'Welcome Discount',
    'Get 10% off on your first purchase',
    'percentage',
    10.00,
    50.00,
    NOW(),
    NOW() + INTERVAL '30 days',
    true,
    true
  );
END $$;

-- ============================================
-- SAMPLE NOTIFICATIONS
-- ============================================
DO $$
DECLARE
  customer1_id UUID;
BEGIN
  SELECT id INTO customer1_id FROM customers WHERE email = 'customer1@pentauno.com';
  
  INSERT INTO notifications (
    recipient_id, recipient_type,
    type, title, message,
    priority
  ) VALUES (
    customer1_id, 'customer',
    'order_placed',
    'Order Confirmed',
    'Your order has been placed successfully and is being processed.',
    'normal'
  );
END $$;

-- ============================================
-- INDEXES FOR SAMPLE DATA
-- ============================================
-- These are already created in the main schema files

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Uncomment these to verify data insertion

-- SELECT * FROM shop_owners;
-- SELECT * FROM customers;
-- SELECT * FROM products;
-- SELECT * FROM orders;
-- SELECT * FROM order_items;
-- SELECT * FROM coupons;
-- SELECT * FROM notifications;
