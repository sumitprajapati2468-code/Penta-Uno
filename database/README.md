# Penta Uno - Database Documentation

## Overview

This folder contains all SQL schema files for the **Penta Uno** platform's Supabase/PostgreSQL database.

## Database Structure

The database is organized into 5 main SQL files that should be executed in order:

### 1. `01_users_and_auth.sql` - Users & Authentication
**Tables:**
- `shop_owners` - Shop owner accounts and business details
- `customers` - Customer accounts and preferences
- `shop_owner_sessions` - Active sessions for shop owners
- `customer_sessions` - Active sessions for customers
- `shop_owner_password_resets` - Password reset tokens for shop owners
- `customer_password_resets` - Password reset tokens for customers
- `shop_owner_email_verifications` - Email verification tokens
- `customer_email_verifications` - Email verification tokens

**Features:**
- Separate authentication for shop owners and customers
- Session management with JWT tokens
- Password reset functionality
- Email verification system
- Row Level Security (RLS) policies
- Geographic location support (latitude/longitude)

---

### 2. `02_products_and_inventory.sql` - Products & Inventory
**Tables:**
- `product_categories` - Hierarchical product categories
- `products` - Main product catalog
- `product_variants` - Product options (size, color, etc.)
- `inventory_history` - Stock change audit log
- `product_reviews` - Customer reviews and ratings
- `saved_items` - Customer wishlists

**Features:**
- Flexible product attributes (JSONB)
- Variant support (colors, sizes)
- Inventory tracking with history
- Review system with ratings
- Full-text search on product names
- Automatic rating calculation

---

### 3. `03_orders_and_transactions.sql` - Orders & Payments
**Tables:**
- `orders` - Main orders table
- `order_items` - Individual items in orders
- `order_status_history` - Order status change audit log
- `payments` - Payment transactions
- `refunds` - Refund requests and processing
- `shopping_cart` - Customer shopping carts
- `cart_items` - Items in carts
- `delivery_addresses` - Saved delivery addresses

**Features:**
- Complete order lifecycle management
- Payment integration support
- Refund handling
- Shopping cart persistence
- Order status tracking
- Auto-generated order numbers (ORD-XXXXXX)
- Delivery address management

---

### 4. `04_additional_features.sql` - Additional Features
**Tables:**
- `notifications` - In-app notifications
- `coupons` - Discount codes and promotions
- `coupon_usage` - Coupon redemption tracking
- `shop_followers` - Customer-shop follow relationships
- `analytics_events` - Analytics and tracking
- `shop_banners` - Promotional banners
- `faqs` - Shop FAQs
- `support_tickets` - Customer support system
- `support_ticket_messages` - Support conversation threads

**Features:**
- Multi-channel notifications (in-app, email, SMS, push)
- Flexible coupon system
- Shop following/favorites
- Comprehensive analytics
- Built-in support ticket system
- FAQ management

---

### 5. `05_sample_data.sql` - Sample Data
**Contents:**
- 8 product categories
- 3 sample shop owners
- 2 sample customers
- 7 sample products
- 1 sample order
- 1 sample coupon
- 1 sample notification

**Purpose:**
- Testing and development
- Demo data for frontend
- Database structure validation

---

## Setup Instructions

### Option 1: Supabase Dashboard
1. Go to your Supabase project
2. Navigate to **SQL Editor**
3. Execute files in order (01 → 02 → 03 → 04 → 05)
4. Click "Run" for each file

### Option 2: Supabase CLI
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push

# Or execute individual files
psql -h your-db-host -U postgres -d postgres -f database/01_users_and_auth.sql
```

### Option 3: Direct PostgreSQL Connection
```bash
psql postgresql://postgres:password@host:5432/postgres -f 01_users_and_auth.sql
psql postgresql://postgres:password@host:5432/postgres -f 02_products_and_inventory.sql
psql postgresql://postgres:password@host:5432/postgres -f 03_orders_and_transactions.sql
psql postgresql://postgres:password@host:5432/postgres -f 04_additional_features.sql
psql postgresql://postgres:password@host:5432/postgres -f 05_sample_data.sql
```

---

## Key Features

### Security
- **Row Level Security (RLS)** enabled on all user-facing tables
- Shop owners can only access their own data
- Customers can only view their own orders/cart
- Public can view active, verified shops and products

### Performance
- Comprehensive indexing strategy
- GiST indexes for geographic queries
- Full-text search indexes
- Optimized for common query patterns

### Data Integrity
- Foreign key constraints
- CHECK constraints for data validation
- Unique constraints where needed
- Soft delete support (deleted_at columns)

### Automatic Features
- Auto-generated UUIDs
- Timestamps (created_at, updated_at)
- Triggers for updated_at columns
- Auto-generated order/ticket numbers
- Automatic rating calculations

---

## Database Relationships

```
shop_owners (1) ----< (∞) products
shop_owners (1) ----< (∞) orders
customers (1) ----< (∞) orders
customers (1) ----< (∞) saved_items
products (1) ----< (∞) order_items
products (1) ----< (∞) product_reviews
orders (1) ----< (∞) order_items
orders (1) ----< (∞) payments
products (1) ----< (∞) product_variants
```

---

## Important Notes

### Password Hashing
Sample data uses placeholder bcrypt hashes. In production:
```javascript
const bcrypt = require('bcrypt');
const hashedPassword = await bcrypt.hash('password123', 10);
```

### Environment Variables
Store database credentials securely:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
DATABASE_URL=postgresql://postgres:password@host:5432/postgres
```

### Authentication
The schema supports both Supabase Auth and custom JWT authentication:
- Use Supabase Auth for quick setup
- Or implement custom JWT with the session tables

---

## Schema Statistics

- **Total Tables:** 30+
- **Total Indexes:** 100+
- **Total Constraints:** 50+
- **RLS Policies:** 20+
- **Triggers:** 15+
- **Functions:** 10+

---

## Maintenance

### Backup
```bash
# Full database backup
pg_dump -h your-host -U postgres -d postgres > backup.sql

# Restore
psql -h your-host -U postgres -d postgres < backup.sql
```

### Cleanup Old Data
```sql
-- Delete old sessions (older than 30 days)
DELETE FROM shop_owner_sessions WHERE expires_at < NOW() - INTERVAL '30 days';
DELETE FROM customer_sessions WHERE expires_at < NOW() - INTERVAL '30 days';

-- Delete expired password reset tokens
DELETE FROM shop_owner_password_resets WHERE expires_at < NOW();
DELETE FROM customer_password_resets WHERE expires_at < NOW();
```

### Performance Monitoring
```sql
-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC;
```

---

## Support

For questions or issues with the database schema:
1. Check this README
2. Review SQL file comments
3. Consult Supabase documentation
4. Contact development team

---

## License

Copyright © 2025 Penta Uno. All rights reserved.
