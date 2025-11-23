# Supabase Authentication Setup Guide

## 🚀 Quick Setup

### Step 1: Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up / Login
3. Click "New Project"
4. Fill in details:
   - Name: `penta-uno`
   - Database Password: (save this securely)
   - Region: Choose closest to you
5. Wait for project to be created (~2 minutes)

### Step 2: Run Database Schema
1. Go to your Supabase Dashboard
2. Click **SQL Editor** in the sidebar
3. Execute the following files **in order**:

```sql
-- Run these files from database/ folder one by one:
1. 01_users_and_auth.sql
2. 02_products_and_inventory.sql  
3. 03_orders_and_transactions.sql
4. 04_additional_features.sql
5. 05_sample_data.sql
```

### Step 3: Get API Credentials
1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long JWT token)

### Step 4: Configure Environment Variables
1. Open `.env.local` file in project root
2. Replace with your actual credentials:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-actual-key
```

### Step 5: Restart Dev Server
```powershell
npm run dev
```

---

## 🧪 Test Authentication

### Test Credentials (from sample data):

**Shop Owner Login:**
```
Email: owner1@pentauno.com
Password: password123
```

**Customer Login:**
```
Email: customer1@pentauno.com
Password: password123
```

**Note:** These passwords work with the sample data. The bcrypt hashes in `05_sample_data.sql` need to be replaced with actual hashed passwords.

---

## 🔐 Password Hashing

### Generate Real Password Hashes

If you want to add new users directly in database:

```javascript
// In Node.js console or a script
const bcrypt = require('bcryptjs');

// Hash a password
const hash = await bcrypt.hash('password123', 10);
console.log(hash);
// Output: $2b$10$actual.hashed.password.here

// Use this hash in your SQL INSERT statements
```

---

## ✅ Verify Setup

### Check Database Tables
Go to **Table Editor** in Supabase Dashboard:
- ✅ `shop_owners` - should have 3 entries
- ✅ `customers` - should have 2 entries
- ✅ `products` - should have 7 entries
- ✅ `product_categories` - should have 8 entries
- ✅ `orders` - should have 1 entry

### Check Authentication Flow
1. Open http://localhost:3000/
2. Click "Shop Owner Login"
3. Enter: `owner1@pentauno.com` / `password123`
4. Should redirect to Shop Owner Dashboard

---

## 🔥 Authentication Features

### Currently Implemented:
✅ Shop Owner Login with bcrypt verification  
✅ Customer Login with bcrypt verification  
✅ Shop Owner Signup with password hashing  
✅ Customer Signup with password hashing  
✅ Error handling and display  
✅ Loading states  
✅ User data stored in localStorage  
✅ Automatic last_login_at updates  
✅ Email uniqueness validation  

### Mock Mode:
If `.env.local` is not configured, the app runs in **mock mode**:
- Any email/password combination works
- No database connection required
- Good for frontend development

---

## 🐛 Troubleshooting

### Error: "Cannot connect to Supabase"
- Check if `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set correctly
- Restart dev server after changing `.env.local`
- Verify Supabase project is active

### Error: "Invalid email or password"
- Ensure database tables are created
- Check that sample data is inserted
- Verify password hash format

### Error: "Email already registered"
- User with that email already exists
- Use different email or login instead

---

## 📚 Next Steps

1. **Enable Row Level Security (RLS)**
   - Already configured in schema files
   - Policies restrict data access per user

2. **Add Password Reset**
   - Email integration (SendGrid/Resend)
   - Password reset token flow

3. **Add Email Verification**
   - Verification emails
   - Email confirmation flow

4. **Session Management**
   - JWT token storage
   - Auto logout on token expiry

5. **Social Login (Optional)**
   - Google OAuth
   - Facebook Login
   - Via Supabase Auth

---

## 🔗 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase CLI](https://supabase.com/docs/guides/cli)

---

## 💡 Tips

1. **Use bcrypt for passwords** - Never store plain text passwords
2. **Enable RLS** - Protect user data with row-level policies
3. **Validate inputs** - Client and server-side validation
4. **Rate limiting** - Prevent brute force attacks (coming soon)
5. **Use HTTPS** - Always in production

---

**Made with ❤️ for Penta Uno**
