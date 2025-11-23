// RESTORE PRODUCTS SCRIPT
// Copy this entire code and paste it in Browser Console (F12 > Console tab)
// Then run: restoreProducts()

function restoreProducts() {
  console.log('🔄 Starting product restoration...');
  
  // Sample products for Apni Dukaan shop
  const sampleProducts = [
    {
      id: Date.now() + 1,
      name: 'Oreo Biscuit',
      price: '15',
      image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=300',
      stock: 50,
      category: 'Groceries',
      description: 'Delicious chocolate cream biscuits'
    },
    {
      id: Date.now() + 2,
      name: 'iQOO Phone',
      price: '25000',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300',
      stock: 10,
      category: 'Electronics',
      description: 'Latest smartphone with amazing features'
    },
    {
      id: Date.now() + 3,
      name: 'Fresh Apples',
      price: '120',
      image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=300',
      stock: 100,
      category: 'Groceries',
      description: 'Fresh organic apples - 1kg'
    },
    {
      id: Date.now() + 4,
      name: 'Cotton T-Shirt',
      price: '499',
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300',
      stock: 25,
      category: 'Clothing',
      description: 'Premium quality cotton t-shirt'
    }
  ];

  try {
    // Get current user
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!user.email) {
      console.error('❌ No user logged in. Please login first.');
      return;
    }

    // Add products to user
    user.products = sampleProducts;
    localStorage.setItem('user', JSON.stringify(user));
    console.log('✅ Products added to user account');

    // Update allShops
    const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
    const shopIndex = allShops.findIndex(s => s.email === user.email);

    if (shopIndex >= 0) {
      allShops[shopIndex].products = sampleProducts;
      localStorage.setItem('allShops', JSON.stringify(allShops));
      console.log('✅ Products updated in allShops');
    } else {
      // Create new shop entry
      const newShop = {
        id: user.id || Date.now(),
        name: user.shopName || 'Apni Dukaan',
        category: user.businessType || 'Retail',
        distance: '0.5 mi',
        rating: 4.8,
        image: '🏪',
        ownerName: user.fullName || 'Shop Owner',
        email: user.email,
        phone: user.phone || '+91 8076256057',
        description: user.description || 'Welcome to our shop!',
        address: user.address || '123 Main Street, City, State 12345',
        acceptVolunteers: user.acceptVolunteers || false,
        volunteerPositions: user.volunteerPositions || [],
        volunteerJobs: user.volunteerJobs || [],
        enableSpinWheel: user.enableSpinWheel || false,
        wheelDiscounts: user.wheelDiscounts || [],
        products: sampleProducts
      };
      allShops.push(newShop);
      localStorage.setItem('allShops', JSON.stringify(allShops));
      console.log('✅ New shop created with products');
    }

    console.log('🎉 Product restoration complete!');
    console.log('📦 Restored products:', sampleProducts);
    console.log('🔄 Please refresh the page to see your products.');
    
    return sampleProducts;
  } catch (error) {
    console.error('❌ Error restoring products:', error);
  }
}

// Auto-run on load
console.log('✨ Product Restore Script Loaded');
console.log('📝 Run: restoreProducts() to restore your lost products');
console.log('━'.repeat(50));
