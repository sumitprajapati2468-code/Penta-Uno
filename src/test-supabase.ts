import { supabase } from './lib/supabase';

// Test Supabase connection
async function testConnection() {
  console.log('🔍 Testing Supabase connection...');
  
  try {
    // Test 1: Check if we can query shop_owners table
    const { data: shops, error: shopsError } = await supabase
      .from('shop_owners')
      .select('id, email, shop_name')
      .limit(5);

    if (shopsError) {
      console.error('❌ Error querying shop_owners:', shopsError.message);
      return false;
    }

    console.log('✅ Shop Owners found:', shops?.length || 0);
    if (shops && shops.length > 0) {
      console.log('📋 Sample shops:', shops);
    }

    // Test 2: Check customers table
    const { data: customers, error: customersError } = await supabase
      .from('customers')
      .select('id, email, full_name')
      .limit(5);

    if (customersError) {
      console.error('❌ Error querying customers:', customersError.message);
      return false;
    }

    console.log('✅ Customers found:', customers?.length || 0);
    if (customers && customers.length > 0) {
      console.log('📋 Sample customers:', customers);
    }

    // Test 3: Check products table
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, price')
      .limit(5);

    if (productsError) {
      console.error('❌ Error querying products:', productsError.message);
      return false;
    }

    console.log('✅ Products found:', products?.length || 0);
    if (products && products.length > 0) {
      console.log('📋 Sample products:', products);
    }

    console.log('✅ Supabase connection successful!');
    return true;
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return false;
  }
}

// Run test
testConnection().then(success => {
  if (success) {
    console.log('🎉 All tests passed! Supabase is properly connected.');
  } else {
    console.log('⚠️ Some tests failed. Check the errors above.');
  }
});
