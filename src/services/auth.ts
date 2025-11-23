// Auth service - uses localStorage only (Supabase disabled)

// ============================================
// SHOP OWNER AUTHENTICATION
// ============================================

export interface ShopOwnerLoginData {
  email: string;
  password: string;
}

export interface ShopOwnerSignupData {
  email: string;
  password: string;
  shopName: string;
  fullName?: string;
  phone?: string;
}

export const shopOwnerAuth = {
  // Login
  login: async (data: ShopOwnerLoginData) => {
    // Check if user already exists in localStorage
    const existingUsers = JSON.parse(localStorage.getItem('shopOwners') || '{}');
    const existingUser = existingUsers[data.email];
    
    if (existingUser) {
      // Return existing user data with all their products and settings
      return {
        success: true,
        user: existingUser,
      };
    }
    
    // Mock login for new users - check if they exist in allShops
    const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
    const shopData = allShops.find((shop: any) => shop.email === data.email);
    
    if (shopData) {
      // User exists in allShops, use that data
      const userData = {
        id: shopData.id || 'mock-owner-id',
        email: data.email,
        role: 'owner' as const,
        shopName: shopData.shopName || shopData.name || 'My Shop',
        fullName: shopData.ownerName || 'Shop Owner',
        phone: shopData.phone,
        description: shopData.description,
        address: shopData.address,
        businessType: shopData.category,
        products: shopData.products || [],
        acceptVolunteers: shopData.acceptVolunteers,
        volunteerPositions: shopData.volunteerPositions,
        volunteerJobs: shopData.volunteerJobs,
        enableSpinWheel: shopData.enableSpinWheel,
        wheelDiscounts: shopData.wheelDiscounts,
      };
      
      // Save to shopOwners registry
      existingUsers[data.email] = userData;
      localStorage.setItem('shopOwners', JSON.stringify(existingUsers));
      
      return {
        success: true,
        user: userData,
      };
    }
    
    // Completely new user
    return {
      success: true,
      user: {
        id: 'mock-owner-id',
        email: data.email,
        role: 'owner' as const,
        shopName: 'My Shop',
        products: [],
      },
    };
  },

  // Signup
  signup: async (data: ShopOwnerSignupData) => {
    // Check if user already exists
    const existingUsers = JSON.parse(localStorage.getItem('shopOwners') || '{}');
    
    const userData = {
      id: Date.now().toString(),
      email: data.email,
      role: 'owner' as const,
      shopName: data.shopName,
      fullName: data.fullName || 'Shop Owner',
      phone: data.phone,
      products: [],
    };
    
    // Save to shopOwners registry
    existingUsers[data.email] = userData;
    localStorage.setItem('shopOwners', JSON.stringify(existingUsers));
    
    return {
      success: true,
      user: userData,
    };
  },
};

// ============================================
// CUSTOMER AUTHENTICATION
// ============================================

export interface CustomerLoginData {
  email: string;
  password: string;
}

export interface CustomerSignupData {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
}

export const customerAuth = {
  // Login
  login: async (data: CustomerLoginData) => {
    // Mock login
    return {
      success: true,
      user: {
        id: 'mock-customer-id',
        email: data.email,
        role: 'customer' as const,
        fullName: 'Customer',
      },
    };
  },

  // Signup
  signup: async (data: CustomerSignupData) => {
    // Mock signup
    return {
      success: true,
      user: {
        id: 'mock-customer-id',
        email: data.email,
        role: 'customer' as const,
        fullName: data.fullName || 'Customer',
      },
    };
  },
};
