// Supabase is disabled - App uses localStorage only
const SUPABASE_DISABLED = true;

// Supabase client configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if credentials are properly configured
const isConfigured = !SUPABASE_DISABLED && 
                     supabaseUrl && 
                     supabaseAnonKey && 
                     supabaseUrl !== 'your-project-url-here' &&
                     supabaseAnonKey !== 'your-anon-key-here' &&
                     supabaseUrl.includes('supabase.co');

if (!isConfigured) {
  console.info('ℹ️ App using localStorage for data persistence (Supabase disabled).');
}

// Mock Supabase client - prevents all errors
const mockClient = {
  from: () => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => Promise.resolve({ data: null, error: null }),
    delete: () => Promise.resolve({ data: null, error: null }),
  }),
  auth: {
    signUp: () => Promise.resolve({ data: null, error: null }),
    signInWithPassword: () => Promise.resolve({ data: null, error: null }),
    signOut: () => Promise.resolve({ error: null }),
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
} as any;

// Always use mock client to prevent any Supabase errors
export const supabase = mockClient;

// Database types (based on our schema)
export interface ShopOwner {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  shop_name: string;
  shop_description: string | null;
  shop_logo_url: string | null;
  shop_address: string | null;
  shop_city: string | null;
  shop_state: string | null;
  business_type: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Customer {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  profile_picture_url: string | null;
  default_address: string | null;
  default_city: string | null;
  default_state: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  shop_owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  primary_image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  shop_owner_id: string;
  customer_name: string;
  customer_email: string;
  subtotal: number;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at: string;
}
