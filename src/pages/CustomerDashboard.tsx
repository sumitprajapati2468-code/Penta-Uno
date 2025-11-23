import React, { useState, useEffect } from 'react';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui';
import {
  UserIcon,
  ShopIcon,
  HeartIcon,
  CartIcon,
  SearchIcon,
  LocationIcon,
  LogoutIcon,
  BellIcon,
  MenuIcon,
  CloseIcon,
  BriefcaseIcon,
  SettingsIcon,
} from '../assets/icons';

interface CustomerDashboardProps {
  onLogout: () => void;
}

interface Shop {
  name: string;
  category: string;
  distance: string;
  rating: number;
  image: string;
  ownerName?: string;
  description?: string;
  phone?: string;
  address?: string;
  email?: string;
  acceptVolunteers?: boolean;
  volunteerPositions?: string[];
  enableSpinWheel?: boolean;
  wheelDiscounts?: Array<{ label: string; value: string; }>;
  products?: Array<{ name: string; price: string; image: string; stock: number; }>;
}

interface CartItem {
  id: string;
  name: string;
  price: string;
  image: string;
  quantity: number;
  shop: string;
  discount?: string;
  originalPrice?: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'promo' | 'shop' | 'volunteer';
  orderId?: string;
  orderNumber?: string;
  shopName?: string;
  total?: string;
  items?: any[];
  status?: string;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'shops' | 'orders' | 'saved' | 'volunteer'>('feed');
  const [selectedShop, setSelectedShop] = useState<string | null>(null);
  const [showShopPage, setShowShopPage] = useState(false);
  
  // Scroll to top when shop page opens or closes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [showShopPage, selectedShop]);
  
  const [nearbyShops, setNearbyShops] = useState<Shop[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{shops: Shop[], products: any[]}>({shops: [], products: []});
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [showNotificationDetails, setShowNotificationDetails] = useState(false);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [selectedVolunteerShop, setSelectedVolunteerShop] = useState<Shop | null>(null);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showSpinWheelModal, setShowSpinWheelModal] = useState(false);
  const [showMembershipModal, setShowMembershipModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wonDiscount, setWonDiscount] = useState<string | null>(null);
  const [currentShopWheel, setCurrentShopWheel] = useState<Shop | null>(null);
  const [pendingProduct, setPendingProduct] = useState<any>(null);
  const [volunteerFormData, setVolunteerFormData] = useState({
    position: '',
    name: '',
    email: '',
    phone: '',
    expectedSalary: '',
    message: '',
  });
  
  // Customer settings state
  const [customerSettings, setCustomerSettings] = useState(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    return {
      // Personal Details
      fullName: userData.fullName || '',
      email: userData.email || '',
      phone: userData.phone || '',
      dateOfBirth: userData.dateOfBirth || '',
      gender: userData.gender || '',
      profilePicture: userData.profilePicture || '',
      bio: userData.bio || '',
      
      // Professional Details
      occupation: userData.occupation || '',
      company: userData.company || '',
      industry: userData.industry || '',
      experience: userData.experience || '',
      skills: userData.skills || '',
      linkedin: userData.linkedin || '',
      
      // Address Information
      address: userData.address || '',
      city: userData.city || '',
      state: userData.state || '',
      zipcode: userData.zipcode || '',
      country: userData.country || 'India',
    };
  });
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('customerCart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const savedNotifications = localStorage.getItem('customerNotifications');
    return savedNotifications ? JSON.parse(savedNotifications) : [
      { 
        id: '1', 
        title: 'Welcome! 👋', 
        message: 'Start shopping from nearby local shops and support your community. Click to learn more!', 
        time: new Date().toLocaleString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          hour12: true 
        }), 
        read: false, 
        type: 'shop' 
      },
    ];
  });
  
  // Reload notifications when activeTab changes
  useEffect(() => {
    if (activeTab === 'feed') {
      const savedNotifications = localStorage.getItem('customerNotifications');
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications));
      }
    }
  }, [activeTab]);
  
  // Search function
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setShowSearchResults(false);
      setSearchResults({shops: [], products: []});
      return;
    }

    const searchTerm = query.toLowerCase();
    
    // Search in shops
    const matchingShops = nearbyShops.filter(shop => 
      shop.name.toLowerCase().includes(searchTerm) ||
      shop.category.toLowerCase().includes(searchTerm)
    );

    // Search in products across all shops
    const matchingProducts: any[] = [];
    nearbyShops.forEach(shop => {
      if (shop.products) {
        shop.products.forEach(product => {
          if (product.name.toLowerCase().includes(searchTerm)) {
            matchingProducts.push({
              ...product,
              shopName: shop.name,
              shopCategory: shop.category,
              shopId: shop.name
            });
          }
        });
      }
    });

    setSearchResults({
      shops: matchingShops,
      products: matchingProducts
    });
    setShowSearchResults(true);
  };
  
  // Load shops from localStorage
  useEffect(() => {
    const allShops = localStorage.getItem('allShops');
    const defaultShops: Shop[] = [
      { 
        name: 'Fresh Market', 
        category: 'Groceries', 
        distance: '0.5 mi', 
        rating: 4.8, 
        image: '🛒',
        products: [
          { name: 'Organic Apples', price: '₹4.99', image: '🍎', stock: 50 },
          { name: 'Fresh Milk', price: '₹2.99', image: '🥛', stock: 30 },
          { name: 'Whole Wheat Bread', price: '₹3.49', image: '🍞', stock: 25 },
          { name: 'Farm Eggs', price: '₹5.99', image: '🥚', stock: 40 },
        ]
      },
      { 
        name: 'Book Haven', 
        category: 'Books', 
        distance: '0.8 mi', 
        rating: 4.9, 
        image: '📚',
        products: [
          { name: 'Mystery Novel', price: '₹19.99', image: '📖', stock: 15 },
          { name: 'Science Fiction', price: '₹24.99', image: '📕', stock: 12 },
          { name: 'Biography', price: '₹22.99', image: '📗', stock: 10 },
          { name: 'Cookbook', price: '₹18.99', image: '📘', stock: 8 },
        ]
      },
      { 
        name: 'Tech Zone', 
        category: 'Electronics', 
        distance: '1.2 mi', 
        rating: 4.7, 
        image: '💻',
        products: [
          { name: 'Wireless Mouse', price: '₹29.99', image: '🖱️', stock: 20 },
          { name: 'USB Cable', price: '₹9.99', image: '🔌', stock: 50 },
          { name: 'Headphones', price: '₹49.99', image: '🎧', stock: 15 },
          { name: 'Phone Case', price: '₹14.99', image: '📱', stock: 30 },
        ]
      },
    ];
    
    if (allShops) {
      try {
        const parsedShops = JSON.parse(allShops);
        setNearbyShops([...parsedShops, ...defaultShops]);
      } catch {
        setNearbyShops(defaultShops);
      }
    } else {
      setNearbyShops(defaultShops);
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('customerCart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Load customer orders from localStorage
  const [customerOrders, setCustomerOrders] = useState<any[]>(() => {
    // For now, load all orders. In production, filter by customer email
    return JSON.parse(localStorage.getItem('orders') || '[]');
  });

  // Reload orders when activeTab changes to 'orders'
  useEffect(() => {
    if (activeTab === 'orders') {
      const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      setCustomerOrders(allOrders);
    }
  }, [activeTab]);

  // Saved items state
  const [savedItems, setSavedItems] = useState<any[]>(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const customerEmail = userData.email;
    if (customerEmail) {
      return JSON.parse(localStorage.getItem('customerSavedItems_' + customerEmail) || '[]');
    }
    return [];
  });
  
  // Reload saved items when activeTab changes to 'saved'
  useEffect(() => {
    if (activeTab === 'saved') {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const customerEmail = userData.email;
      if (customerEmail) {
        const items = JSON.parse(localStorage.getItem('customerSavedItems_' + customerEmail) || '[]');
        setSavedItems(items);
      }
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-pink-900/20 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-orange-400 to-yellow-400 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-purple-200/50 dark:border-purple-700/50 sticky top-0 z-30 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 focus-ring"
            >
              {sidebarOpen ? <CloseIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
                <UserIcon className="w-7 h-7 text-white drop-shadow-lg" />
              </div>
              <div>
                <h1 className="text-xl font-display font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Welcome Back
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Customer</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowMembershipModal(true)}
              className="group relative px-6 py-3 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-600 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300 hidden md:flex items-center gap-2.5"
              title="Join Premium Membership - Save 50%!"
              style={{ overflow: 'visible' }}
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-full"></div>
              <span className="text-xl animate-spin-slow drop-shadow-lg relative z-10">⭐</span>
              <span className="text-base tracking-wide font-black relative z-10 drop-shadow-md">Premium</span>
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-2xl border-2 border-yellow-300 z-20" style={{ animation: 'bounce 1s infinite' }}>
                50% OFF
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-40 transform -skew-x-12 group-hover:translate-x-full transition-all duration-1000 rounded-full"></div>
            </button>
            <button className="hidden md:flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus-ring">
              <SearchIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                placeholder="Search shops or products..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="bg-transparent border-none outline-none text-sm w-64 text-gray-900 dark:text-white placeholder-gray-500"
              />
            </button>
            <button 
              onClick={() => setShowCartModal(true)}
              className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus-ring"
            >
              <CartIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 text-white text-xs rounded-full flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => {
                setShowNotificationsModal(true);
                setNotifications(notifications.map(n => ({ ...n, read: true })));
              }}
              className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus-ring"
            >
              <BellIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-error-500 rounded-full"></span>
              )}
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus-ring"
              title="Settings"
            >
              <SettingsIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </button>
            <Button variant="ghost" size="sm" onClick={onLogout} leftIcon={<LogoutIcon className="w-4 h-4" />}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex relative">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-r border-purple-200/50 dark:border-purple-700/50 w-64 transform transition-transform lg:transform-none shadow-2xl ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <nav className="p-4 space-y-3 mt-20 lg:mt-4">
            {[
              { id: 'feed', label: 'Discover', icon: SearchIcon, emoji: '🔍' },
              { id: 'shops', label: 'Nearby Shops', icon: ShopIcon, emoji: '🏪' },
              { id: 'orders', label: 'My Orders', icon: CartIcon, emoji: '📦' },
              { id: 'saved', label: 'Saved Items', icon: HeartIcon, emoji: '❤️' },
              { id: 'volunteer', label: 'Volunteer', icon: BriefcaseIcon, emoji: '🤝' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    setSidebarOpen(false);
                    // Close shop page when switching tabs
                    setShowShopPage(false);
                    setSelectedShop(null);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 focus-ring group ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-purple-100 hover:to-pink-100 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 hover:scale-105'
                  }`}
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{item.emoji}</span>
                  <span className={`font-semibold ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 relative">
          {/* Search Results View */}
          {showSearchResults && searchQuery ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Search Results for "{searchQuery}"
                </h2>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setShowSearchResults(false);
                    setSearchQuery('');
                  }}
                >
                  ✕ Clear Search
                </Button>
              </div>

              {/* Shops Results */}
              {searchResults.shops.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    🏪 Shops ({searchResults.shops.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.shops.map((shop, index) => (
                      <Card 
                        key={index}
                        padding="md"
                        className="cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => {
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          setSelectedShop(shop.name);
                          setShowShopPage(true);
                          setShowSearchResults(false);
                        }}
                      >
                        <div className="flex items-start gap-4">
                          <div className="text-5xl">{shop.image}</div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{shop.name}</h3>
                            <p className="text-sm text-primary-600 dark:text-primary-400 mb-2">{shop.category}</p>
                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                              <span>📍 {shop.distance}</span>
                              <span>⭐ {shop.rating}</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Products Results */}
              {searchResults.products.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                    📦 Products ({searchResults.products.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {searchResults.products.map((product, index) => (
                      <Card key={index} padding="md">
                        <div className="text-center">
                          {product.image && (product.image.startsWith('http') || product.image.startsWith('data:')) ? (
                            <img 
                              src={product.image} 
                              alt={product.name}
                              className="w-full h-48 object-cover rounded-lg mb-3"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f0f0f0" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="Arial" font-size="16" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
                              }}
                            />
                          ) : (
                            <div className="text-6xl mb-3">{product.image || '📦'}</div>
                          )}
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{product.name}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                            from {product.shopName}
                          </p>
                          <p className="text-lg font-bold text-primary-600 dark:text-primary-400 mb-3">
                            {product.price}
                          </p>
                          <Button 
                            variant="primary" 
                            size="sm"
                            fullWidth
                            onClick={() => {
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                              setSelectedShop(product.shopId);
                              setShowShopPage(true);
                              setShowSearchResults(false);
                            }}
                          >
                            View in Shop
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {searchResults.shops.length === 0 && searchResults.products.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    No results found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Try searching with different keywords
                  </p>
                  <Button 
                    variant="primary"
                    onClick={() => {
                      setShowSearchResults(false);
                      setSearchQuery('');
                    }}
                  >
                    Browse All Shops
                  </Button>
                </div>
              )}
            </div>
          ) : showShopPage && selectedShop ? (
            <div className="space-y-6 animate-fade-in">
              {/* Back Button */}
              <div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setShowShopPage(false);
                    setSelectedShop(null);
                  }}
                  className="mb-4"
                >
                  ← Back to Shops
                </Button>
              </div>

              {/* Shop Header */}
              {(() => {
                const shop = nearbyShops.find(s => s.name === selectedShop);
                if (!shop) return null;
                
                return (
                  <>
                    <Card padding="lg" className="bg-gradient-to-r from-accent-50 to-primary-50 dark:from-accent-900/20 dark:to-primary-900/20">
                      <div className="flex items-start gap-6">
                        <div className="text-7xl">{shop.image}</div>
                        <div className="flex-1">
                          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">
                            {shop.name}
                          </h1>
                          <p className="text-lg text-gray-600 dark:text-gray-400 mb-3">
                            {shop.category}
                          </p>
                          {shop.description && (
                            <p className="text-gray-700 dark:text-gray-300 mb-3">
                              {shop.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                            {shop.ownerName && (
                              <div className="flex items-center gap-2">
                                <UserIcon className="w-4 h-4" />
                                <span>Owner: {shop.ownerName}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <LocationIcon className="w-4 h-4" />
                              <span>{shop.distance}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span>⭐ {shop.rating} rating</span>
                            </div>
                            {shop.phone && (
                              <div className="flex items-center gap-2">
                                <span>📞 {shop.phone}</span>
                              </div>
                            )}
                          </div>
                          {shop.address && (
                            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                              📍 {shop.address}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>

                    {/* Products Section */}
                    <div>
                      <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-4">
                        Available Products
                      </h2>
                      
                      {shop.products && shop.products.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {shop.products.map((product, i) => (
                            <Card key={i} hoverable padding="md">
                              <div className="text-center">
                                <div className="w-full aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                                  {product.image && product.image.startsWith('http') ? (
                                    <img 
                                      src={product.image} 
                                      alt={product.name}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300?text=No+Image';
                                      }}
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-7xl">
                                      {product.image}
                                    </div>
                                  )}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                  {product.name}
                                </h3>
                                <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mb-2">
                                  {product.price}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                  {product.stock} in stock
                                </p>
                                <div className="flex gap-2">
                                  <Button 
                                    variant="primary" 
                                    size="sm" 
                                    fullWidth 
                                    leftIcon={<CartIcon className="w-4 h-4" />}
                                    onClick={() => {
                                      // Show spin wheel if enabled for this shop
                                      if (shop.enableSpinWheel && shop.wheelDiscounts && shop.wheelDiscounts.length === 3) {
                                        setPendingProduct({ product, shop });
                                        setCurrentShopWheel(shop);
                                        setShowSpinWheelModal(true);
                                        setWonDiscount(null);
                                        setWheelRotation(0);
                                      } else {
                                        // Add to cart without discount
                                        const existingItem = cartItems.find(item => item.name === product.name);
                                        if (existingItem) {
                                          setCartItems(cartItems.map(item => 
                                            item.name === product.name 
                                              ? { ...item, quantity: item.quantity + 1 } 
                                              : item
                                          ));
                                        } else {
                                          setCartItems([...cartItems, {
                                            id: Date.now().toString(),
                                            name: product.name,
                                            price: product.price,
                                            image: product.image,
                                            quantity: 1,
                                            shop: shop.name
                                          }]);
                                        }
                                        alert(`${product.name} added to cart!`);
                                      }
                                    }}
                                  >
                                    Add to Cart
                                  </Button>
                                  <button
                                    onClick={() => {
                                      const customerEmail = JSON.parse(localStorage.getItem('user') || '{}').email;
                                      const savedItems = JSON.parse(localStorage.getItem('customerSavedItems_' + customerEmail) || '[]');
                                      const isAlreadySaved = savedItems.some((item: any) => item.name === product.name && item.shop === shop.name);
                                      
                                      if (isAlreadySaved) {
                                        alert('⭐ This product is already in your saved items!');
                                      } else {
                                        savedItems.push({ ...product, shop: shop.name, shopDetails: shop });
                                        localStorage.setItem('customerSavedItems_' + customerEmail, JSON.stringify(savedItems));
                                        alert('⭐ Product saved successfully!');
                                      }
                                    }}
                                    className="flex items-center justify-center px-3 rounded-lg border-2 border-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors focus-ring"
                                    title="Save to favorites"
                                  >
                                    ⭐
                                  </button>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <Card padding="lg">
                          <div className="text-center py-12">
                            <ShopIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                              No Products Available
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              This shop hasn't added any products yet.
                            </p>
                          </div>
                        </Card>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          ) : activeTab === 'feed' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Discover Local Shops
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Find amazing products from your neighborhood
                </p>
              </div>

              {/* Nearby Shops Grid */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-3xl font-display font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                      🏪 Shops Near You
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">Discover amazing local businesses in your neighborhood</p>
                  </div>
                  <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full">
                    <LocationIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-semibold text-blue-900 dark:text-blue-300">Within 2 miles</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {nearbyShops.map((shop, i) => (
                    <div key={i} className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-purple-400 dark:hover:border-purple-500 transform hover:-translate-y-2">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative p-6 text-center">
                        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 rounded-2xl flex items-center justify-center text-6xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                          {shop.image}
                        </div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          {shop.name}
                        </h4>
                        <span className="inline-block px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300 text-sm font-semibold rounded-full mb-3">
                          {shop.category}
                        </span>
                        {shop.ownerName && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center justify-center gap-1">
                            <span className="text-lg">👤</span>
                            {shop.ownerName}
                          </p>
                        )}
                        {shop.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 min-h-[40px]">
                            {shop.description}
                          </p>
                        )}
                        <div className="flex items-center justify-center gap-4 mb-4 text-sm">
                          <div className="flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full text-blue-700 dark:text-blue-300">
                            <LocationIcon className="w-4 h-4" />
                            <span className="font-semibold">{shop.distance}</span>
                          </div>
                          <div className="flex items-center gap-1 px-3 py-1 bg-yellow-50 dark:bg-yellow-900/20 rounded-full text-yellow-700 dark:text-yellow-300">
                            <span className="text-base">⭐</span>
                            <span className="font-semibold">{shop.rating}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            setSelectedShop(shop.name);
                            setShowShopPage(true);
                          }}
                          className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                        >
                          🛍️ Visit Shop
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'shops' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-3xl p-8 text-white shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-display font-extrabold mb-3 drop-shadow-lg">
                      🏪 Nearby Shops
                    </h2>
                    <p className="text-white/90 text-lg">
                      Discover local businesses around you
                    </p>
                  </div>
                  <div className="hidden md:flex items-center gap-2 px-5 py-3 bg-white/20 backdrop-blur-sm rounded-full shadow-lg">
                    <LocationIcon className="w-6 h-6" />
                    <span className="text-lg font-bold">Within 2 miles</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nearbyShops.map((shop, i) => (
                  <div key={i} className="group relative bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-900 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-purple-200 dark:border-purple-800 hover:border-purple-400 dark:hover:border-purple-500 transform hover:-translate-y-2">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <div className="relative p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center text-5xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                          {shop.image}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-1 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {shop.name}
                          </h4>
                          <span className="inline-block px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full">
                            {shop.category}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-700 dark:text-blue-300 text-sm">
                          <LocationIcon className="w-4 h-4" />
                          <span className="font-bold">{shop.distance}</span>
                        </div>
                        <div className="flex items-center gap-1 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-full text-yellow-700 dark:text-yellow-300 text-sm">
                          <span>⭐</span>
                          <span className="font-bold">{shop.rating}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            setSelectedShop(shop.name);
                            setShowShopPage(true);
                          }}
                          className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                        >
                          🛍️ Visit
                        </button>
                        <button className="px-4 py-3 bg-gradient-to-r from-red-100 to-pink-100 hover:from-red-200 hover:to-pink-200 dark:from-red-900/30 dark:to-pink-900/30 rounded-xl hover:scale-110 transition-transform duration-300 shadow-lg">
                          <HeartIcon className="w-5 h-5 text-red-500 dark:text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  My Orders
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Track your order history and status
                </p>
              </div>

              {customerOrders.length > 0 ? (
                <div className="space-y-4">
                  {customerOrders.map((order, i) => (
                    <Card key={i} padding="lg" hoverable>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              #{order.id}
                            </h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              order.status === 'Completed'
                                ? 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400'
                                : order.status === 'Confirmed'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                : order.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                : order.status === 'Processing'
                                ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {order.shopName} • {order.items.length} items
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            Ordered on: {order.timestamp}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">{order.total}</p>
                          {order.discount && (
                            <p className="text-sm text-success-600 dark:text-success-400">Saved: {order.discount}</p>
                          )}
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">Order Items:</h4>
                        <div className="space-y-2">
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center text-sm">
                              <span className="text-gray-700 dark:text-gray-300">
                                {item.name} x {item.quantity}
                              </span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {item.price}
                                {item.discount && (
                                  <span className="ml-2 text-xs text-success-600 dark:text-success-400">({item.discount})</span>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Order Status Information */}
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 text-sm">
                          {order.status === 'Pending' && (
                            <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                              <span className="animate-pulse">⏳</span>
                              <span>Waiting for shop owner confirmation</span>
                            </div>
                          )}
                          {order.status === 'Confirmed' && (
                            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                              <span>✅</span>
                              <span>Order confirmed! Preparing your items...</span>
                            </div>
                          )}
                          {order.status === 'Processing' && (
                            <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
                              <span>📦</span>
                              <span>Your order is being processed</span>
                            </div>
                          )}
                          {order.status === 'Completed' && (
                            <div className="flex items-center gap-2 text-success-600 dark:text-success-400">
                              <span>🎉</span>
                              <span>Order completed successfully!</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card padding="md">
                  <div className="text-center py-12">
                    <CartIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      No Orders Yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Start shopping to see your orders here!
                    </p>
                    <Button variant="primary" onClick={() => setActiveTab('shops')}>
                      Start Shopping
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Saved Items
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Your favorite products
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedItems.length > 0 ? savedItems.map((item, i) => (
                  <Card key={i} padding="md">
                    <div className="text-center">
                      <div className="w-full aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                        {item.image && item.image.startsWith('http') ? (
                          <img 
                            src={item.image} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300?text=No+Image';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-7xl">
                            {item.image || '📦'}
                          </div>
                        )}
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {item.name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {item.shop}
                      </p>
                      <p className="text-xl font-bold text-primary-600 dark:text-primary-400 mb-4">
                        {item.price}
                      </p>
                      <div className="flex gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          fullWidth 
                          leftIcon={<CartIcon className="w-4 h-4" />}
                          onClick={() => {
                            // Add to cart
                            const existingItem = cartItems.find(cartItem => cartItem.name === item.name);
                            if (existingItem) {
                              setCartItems(cartItems.map(cartItem => 
                                cartItem.name === item.name 
                                  ? { ...cartItem, quantity: cartItem.quantity + 1 } 
                                  : cartItem
                              ));
                            } else {
                              const cartItem: CartItem = {
                                id: Date.now().toString(),
                                name: item.name,
                                price: item.price,
                                image: item.image,
                                quantity: 1,
                                shop: item.shop,
                              };
                              setCartItems([...cartItems, cartItem]);
                            }
                            alert(`${item.name} added to cart!`);
                          }}
                        >
                          Add to Cart
                        </Button>
                        <button 
                          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus-ring"
                          onClick={() => {
                            const userData = JSON.parse(localStorage.getItem('user') || '{}');
                            const customerEmail = userData.email;
                            
                            // Remove from saved items state and localStorage
                            const updatedItems = savedItems.filter(savedItem => 
                              !(savedItem.name === item.name && savedItem.shop === item.shop)
                            );
                            setSavedItems(updatedItems);
                            
                            if (customerEmail) {
                              localStorage.setItem('customerSavedItems_' + customerEmail, JSON.stringify(updatedItems));
                            }
                            
                            alert(`${item.name} removed from saved items`);
                          }}
                        >
                          <HeartIcon className="w-5 h-5 text-error-500" filled />
                        </button>
                      </div>
                    </div>
                  </Card>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-6xl mb-4">⭐</div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      No Saved Items Yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Click the star button on any product to save it here
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'volunteer' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Volunteer Opportunities
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Find part-time work with local shops
                </p>
              </div>

              {/* Volunteer Preferences */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Your Volunteer Preferences</CardTitle>
                  <CardDescription>Set your job preferences and availability</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Job Type
                        </label>
                        <select className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 dark:bg-gray-800 dark:text-white">
                          <option value="">Select job type</option>
                          <option value="delivery">Delivery Partner</option>
                          <option value="helper">Shop Helper</option>
                          <option value="cashier">Cashier</option>
                          <option value="stocking">Stocking & Inventory</option>
                          <option value="customer-service">Customer Service</option>
                          <option value="packaging">Packaging & Fulfillment</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Expected Salary (per hour)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-500 dark:text-gray-400">₹</span>
                          <input
                            type="number"
                            placeholder="15"
                            min="0"
                            step="0.50"
                            className="w-full pl-8 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 dark:bg-gray-800 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Availability Start Time
                        </label>
                        <input
                          type="time"
                          defaultValue="09:00"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Availability End Time
                        </label>
                        <input
                          type="time"
                          defaultValue="17:00"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Available Days
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                          <label
                            key={day}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-accent-50 dark:hover:bg-accent-900/20 has-[:checked]:bg-accent-100 dark:has-[:checked]:bg-accent-900/30 has-[:checked]:border-accent-500"
                          >
                            <input type="checkbox" className="rounded focus-ring" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{day}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Skills & Experience
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Describe your relevant skills and experience..."
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button variant="secondary" fullWidth>Save Preferences</Button>
                      <Button variant="outline" fullWidth>Clear</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Available Opportunities */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Available Opportunities</CardTitle>
                  <CardDescription>Browse volunteer positions with salary details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {nearbyShops
                      .filter(shop => shop.acceptVolunteers && (shop as any).volunteerJobs && (shop as any).volunteerJobs.length > 0)
                      .flatMap(shop => 
                        (shop as any).volunteerJobs!.map((job: any) => ({
                          ...job,
                          shop: shop.name,
                          shopData: shop,
                          distance: shop.distance,
                          category: shop.category
                        }))
                      )
                      .map((job: any, i: number) => (
                      <div
                        key={i}
                        className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-accent-500 dark:hover:border-accent-500 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {job.position}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {job.shop}
                            </p>
                            <p className="text-xl font-bold text-success-600 dark:text-success-400 mt-1">
                              ₹{job.salary}/hour
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400 rounded-full text-sm font-medium">
                            {job.category}
                          </span>
                        </div>
                        
                        <div className="space-y-2 mb-3 text-sm">
                          <div className="flex items-start gap-2">
                            <LocationIcon className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
                            <span className="text-gray-600 dark:text-gray-400">{job.distance} away</span>
                          </div>
                          {job.schedule && (
                            <div className="flex items-start gap-2">
                              <BriefcaseIcon className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
                              <span className="text-gray-600 dark:text-gray-400"><strong>Schedule:</strong> {job.schedule}</span>
                            </div>
                          )}
                          {job.duration && (
                            <div className="flex items-start gap-2">
                              <span className="text-gray-500">⏰</span>
                              <span className="text-gray-600 dark:text-gray-400"><strong>Duration:</strong> {job.duration}</span>
                            </div>
                          )}
                          {job.requirements && (
                            <div className="flex items-start gap-2">
                              <span className="text-gray-500">📋</span>
                              <span className="text-gray-600 dark:text-gray-400 line-clamp-2"><strong>Requirements:</strong> {job.requirements}</span>
                            </div>
                          )}
                        </div>
                        
                        <Button 
                          variant="primary" 
                          size="sm" 
                          fullWidth
                          onClick={() => {
                            setSelectedVolunteerShop(job.shopData);
                            setVolunteerFormData({
                              position: job.position,
                              name: '',
                              email: '',
                              phone: '',
                              expectedSalary: '',
                              message: ''
                            });
                            setShowVolunteerModal(true);
                          }}
                        >
                          Apply Now
                        </Button>
                      </div>
                    ))}
                    
                    {nearbyShops.filter(shop => shop.acceptVolunteers && (shop as any).volunteerJobs && (shop as any).volunteerJobs.length > 0).length === 0 && (
                      <div className="text-center py-12">
                        <BriefcaseIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          No Opportunities Available
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Check back later for new volunteer positions from local shops.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Volunteer Application Modal */}
      {showVolunteerModal && selectedVolunteerShop && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Apply for Volunteer Position</CardTitle>
                  <CardDescription>{selectedVolunteerShop.name}</CardDescription>
                </div>
                <button
                  onClick={() => {
                    setShowVolunteerModal(false);
                    setSelectedVolunteerShop(null);
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Shop Info */}
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-3xl">{selectedVolunteerShop.image}</div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {selectedVolunteerShop.name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedVolunteerShop.category}
                      </p>
                    </div>
                  </div>
                  {selectedVolunteerShop.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {selectedVolunteerShop.description}
                    </p>
                  )}
                  {selectedVolunteerShop.address && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                      <LocationIcon className="w-3 h-3" />
                      {selectedVolunteerShop.address}
                    </p>
                  )}
                </div>

                {/* Position Selection */}
                {(selectedVolunteerShop as any).volunteerJobs && (selectedVolunteerShop as any).volunteerJobs.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Position *
                    </label>
                    <input
                      type="text"
                      value={volunteerFormData.position}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 cursor-not-allowed"
                    />
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={volunteerFormData.name}
                    onChange={(e) => setVolunteerFormData({...volunteerFormData, name: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    placeholder="your.email@example.com"
                    value={volunteerFormData.email}
                    onChange={(e) => setVolunteerFormData({...volunteerFormData, email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 1234567890"
                    value={volunteerFormData.phone}
                    onChange={(e) => setVolunteerFormData({...volunteerFormData, phone: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Expected Salary */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Expected Salary (₹/hour)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 150"
                    value={volunteerFormData.expectedSalary}
                    onChange={(e) => setVolunteerFormData({...volunteerFormData, expectedSalary: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Why do you want to volunteer here?
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about yourself and why you're interested in this position..."
                    value={volunteerFormData.message}
                    onChange={(e) => setVolunteerFormData({...volunteerFormData, message: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <Button 
                    variant="primary" 
                    fullWidth
                    onClick={() => {
                      if (!volunteerFormData.position || !volunteerFormData.name || !volunteerFormData.email || 
                          !volunteerFormData.phone || !volunteerFormData.expectedSalary || !volunteerFormData.message) {
                        alert('Please fill in all required fields');
                        return;
                      }
                      
                      // Validate email
                      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                      if (!emailRegex.test(volunteerFormData.email)) {
                        alert('Please enter a valid email address');
                        return;
                      }
                      
                      // Save application to localStorage
                      const application = {
                        id: Date.now(),
                        shopEmail: selectedVolunteerShop?.email,
                        shopName: selectedVolunteerShop?.name,
                        position: volunteerFormData.position,
                        customerName: volunteerFormData.name,
                        customerEmail: volunteerFormData.email,
                        customerPhone: volunteerFormData.phone,
                        expectedSalary: volunteerFormData.expectedSalary,
                        message: volunteerFormData.message,
                        timestamp: new Date().toLocaleString(),
                        status: 'pending'
                      };
                      
                      const existingApplications = JSON.parse(localStorage.getItem('volunteerApplications') || '[]');
                      existingApplications.push(application);
                      localStorage.setItem('volunteerApplications', JSON.stringify(existingApplications));
                      
                      alert('Application submitted successfully! The shop owner will contact you soon.');
                      setVolunteerFormData({ position: '', name: '', email: '', phone: '', expectedSalary: '', message: '' });
                      setShowVolunteerModal(false);
                      setSelectedVolunteerShop(null);
                    }}
                  >
                    Submit Application
                  </Button>
                  <Button 
                    variant="outline" 
                    fullWidth
                    onClick={() => {
                      setShowVolunteerModal(false);
                      setSelectedVolunteerShop(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Cart Modal */}
      {showCartModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Shopping Cart</CardTitle>
                  <CardDescription>{cartItems.length} items in your cart</CardDescription>
                </div>
                <button
                  onClick={() => setShowCartModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {cartItems.length === 0 ? (
                <div className="text-center py-12">
                  <CartIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Your cart is empty
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Start shopping to add items to your cart!
                  </p>
                  <Button variant="primary" onClick={() => {
                    setShowCartModal(false);
                    setActiveTab('shops');
                  }}>
                    Browse Shops
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                        {item.image && item.image.startsWith('http') ? (
                          <img 
                            src={item.image} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80?text=No+Image';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">
                            {item.image}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {item.name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.shop}
                        </p>
                        {item.discount && item.originalPrice && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs line-through text-gray-400">
                              {item.originalPrice}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400 rounded-full font-medium">
                              {item.discount}
                            </span>
                          </div>
                        )}
                        <p className="text-lg font-bold text-accent-600 dark:text-accent-400 mt-1">
                          {item.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setCartItems(cartItems.map(i => 
                              i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i
                            ));
                          }}
                          className="w-8 h-8 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium text-gray-900 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => {
                            setCartItems(cartItems.map(i => 
                              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                            ));
                          }}
                          className="w-8 h-8 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          setCartItems(cartItems.filter(i => i.id !== item.id));
                        }}
                        className="p-2 text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 rounded-lg"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}

                  {/* Cart Summary */}
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Subtotal</span>
                        <span>₹{cartItems.reduce((sum, item) => sum + (parseFloat(item.price.replace('₹', '')) * item.quantity), 0).toFixed(2)}</span>
                      </div>
                      {cartItems.some(item => item.discount && item.originalPrice) && (
                        <div className="flex justify-between text-success-600 dark:text-success-400">
                          <span>Discount Savings 🎉</span>
                          <span>
                            -₹{cartItems.reduce((sum, item) => {
                              if (item.originalPrice && item.discount) {
                                const original = parseFloat(item.originalPrice.replace('₹', ''));
                                const current = parseFloat(item.price.replace('₹', ''));
                                return sum + ((original - current) * item.quantity);
                              }
                              return sum;
                            }, 0).toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Delivery Fee</span>
                        <span>₹2.99</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2">
                        <span>Total</span>
                        <span>₹{(cartItems.reduce((sum, item) => sum + (parseFloat(item.price.replace('₹', '')) * item.quantity), 0) + 2.99).toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button 
                        variant="primary" 
                        fullWidth
                        onClick={() => {
                          if (cartItems.length === 0) {
                            alert('Your cart is empty!');
                            return;
                          }
                          
                          // Calculate order details
                          const subtotal = cartItems.reduce((sum, item) => sum + (parseFloat(item.price.replace('₹', '')) * item.quantity), 0);
                          const discount = cartItems.reduce((sum, item) => {
                            if (item.discount && item.originalPrice) {
                              const original = parseFloat(item.originalPrice.replace('₹', ''));
                              const discounted = parseFloat(item.price.replace('₹', ''));
                              return sum + ((original - discounted) * item.quantity);
                            }
                            return sum;
                          }, 0);
                          const deliveryFee = 2.99;
                          const total = subtotal + deliveryFee;
                          
                          // Get shop email from first cart item
                          const shopEmail = cartItems[0]?.shop ? 
                            JSON.parse(localStorage.getItem('allShops') || '[]').find((s: any) => s.name === cartItems[0].shop)?.email 
                            : null;
                          
                          // Create order object
                          const order = {
                            id: Date.now(),
                            customerName: 'Customer', // Would come from logged in user
                            customerEmail: 'customer@example.com', // Would come from logged in user
                            shopEmail: shopEmail,
                            shopName: cartItems[0]?.shop || 'Unknown Shop',
                            items: cartItems.map(item => ({
                              name: item.name,
                              quantity: item.quantity,
                              price: item.price,
                              discount: item.discount || null
                            })),
                            subtotal: `₹${subtotal.toFixed(2)}`,
                            discount: discount > 0 ? `₹${discount.toFixed(2)}` : null,
                            deliveryFee: `₹${deliveryFee.toFixed(2)}`,
                            total: `₹${total.toFixed(2)}`,
                            status: 'Pending',
                            timestamp: new Date().toLocaleString(),
                            date: new Date().toLocaleDateString()
                          };
                          
                          // Save order to localStorage
                          const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                          existingOrders.push(order);
                          localStorage.setItem('orders', JSON.stringify(existingOrders));
                          
                          // Clear cart
                          localStorage.removeItem('customerCart');
                          setCartItems([]);
                          
                          // Show success message
                          alert(`✅ Order placed successfully!\n\nOrder ID: ${order.id}\nTotal: ${order.total}\n\nThe shop owner will process your order soon.`);
                          setShowCartModal(false);
                          
                          // Add notification with full order details
                          const newNotification: Notification = {
                            id: Date.now().toString(),
                            title: 'Order Placed Successfully! 🎉',
                            message: `Your order of ₹${total.toFixed(2)} has been placed with ${order.shopName}. Click to view details.`,
                            time: new Date().toLocaleString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric',
                              hour: 'numeric',
                              minute: 'numeric',
                              hour12: true 
                            }),
                            read: false,
                            type: 'order',
                            orderId: order.id,
                            orderNumber: order.orderNumber,
                            shopName: order.shopName,
                            total: `₹${total.toFixed(2)}`,
                            items: cartItems.map(item => ({
                              name: item.name,
                              price: item.price,
                              quantity: item.quantity || 1,
                              image: item.image
                            })),
                            status: 'Completed'
                          };
                          setNotifications([newNotification, ...notifications]);
                        }}
                      >
                        Checkout
                      </Button>
                      <Button 
                        variant="outline" 
                        fullWidth
                        onClick={() => setShowCartModal(false)}
                      >
                        Continue Shopping
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notifications Modal */}
      {showNotificationsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>{notifications.length} notifications</CardDescription>
                </div>
                <button
                  onClick={() => setShowNotificationsModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <div className="text-center py-12">
                  <BellIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No notifications
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    You're all caught up!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => {
                        setSelectedNotification(notification);
                        setShowNotificationDetails(true);
                      }}
                      className={`p-4 rounded-lg border transition-all cursor-pointer hover:shadow-lg hover:scale-105 duration-300 ${
                        notification.read
                          ? 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-400 dark:hover:border-purple-500'
                          : 'border-accent-200 dark:border-accent-800 bg-accent-50 dark:bg-accent-900/20 hover:border-accent-400 dark:hover:border-accent-600'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              {notification.title}
                            </h4>
                            <button
                              onClick={() => {
                                setNotifications(notifications.filter(n => n.id !== notification.id));
                              }}
                              className="ml-2 p-1 text-gray-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 rounded transition-colors"
                              title="Remove notification"
                            >
                              <CloseIcon className="w-4 h-4" />
                            </button>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full inline-block ${
                            notification.type === 'order' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                            notification.type === 'promo' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                            notification.type === 'shop' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                            'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                          }`}>
                            {notification.type}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {notification.time}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notification Details Modal */}
      {showNotificationDetails && selectedNotification && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-900 rounded-2xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-purple-200 dark:border-purple-800">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  {selectedNotification.title}
                </h3>
                <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                  selectedNotification.type === 'order' ? 'bg-blue-500 text-white' :
                  selectedNotification.type === 'promo' ? 'bg-green-500 text-white' :
                  selectedNotification.type === 'shop' ? 'bg-purple-500 text-white' :
                  'bg-orange-500 text-white'
                }`}>
                  {selectedNotification.type.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => {
                  setShowNotificationDetails(false);
                  setSelectedNotification(null);
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:rotate-90 transition-transform duration-300"
              >
                <CloseIcon className="w-7 h-7" />
              </button>
            </div>

            {/* Order Details */}
            {selectedNotification.type === 'order' && selectedNotification.orderNumber && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border-2 border-purple-200 dark:border-purple-700">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    📦 Order Information
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Order Number</span>
                      <span className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">#{selectedNotification.orderNumber}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Shop</span>
                      <span className="font-semibold text-purple-600 dark:text-purple-400">{selectedNotification.shopName || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Total Amount</span>
                      <span className="text-xl font-bold text-green-600 dark:text-green-400">{selectedNotification.total || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Status</span>
                      <span className="px-3 py-1 bg-green-500 text-white rounded-full text-sm font-bold">
                        {selectedNotification.status || 'Completed'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Date & Time</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{selectedNotification.time}</span>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                {selectedNotification.items && selectedNotification.items.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border-2 border-pink-200 dark:border-pink-700">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      🛍️ Order Items
                    </h4>
                    <div className="space-y-3">
                      {selectedNotification.items.map((item: any, index: number) => (
                        <div key={index} className="flex items-center gap-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
                          <div className="text-4xl">{item.image || '📦'}</div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Quantity: {item.quantity || 1}</p>
                          </div>
                          <p className="font-bold text-purple-600 dark:text-purple-400">{item.price}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Order Timeline */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border-2 border-orange-200 dark:border-orange-700">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    📍 Order Tracking
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Order Placed</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Your order was received</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Order Confirmed</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Shop confirmed your order</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Processing</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Your order is being prepared</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">✓</div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Completed</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Order successfully completed!</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Generic Notification Details */}
            {selectedNotification.type !== 'order' && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border-2 border-purple-200 dark:border-purple-700">
                <p className="text-gray-700 dark:text-gray-300 text-lg mb-4">{selectedNotification.message}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                  <span>🕐</span>
                  <span>{selectedNotification.time}</span>
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowNotificationDetails(false);
                  setSelectedNotification(null);
                }}
                className="flex-1 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Close
              </button>
              {selectedNotification.type === 'order' && (
                <button
                  onClick={() => {
                    setShowNotificationDetails(false);
                    setSelectedNotification(null);
                    setActiveTab('orders');
                  }}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  View All Orders
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Spin Wheel Modal */}
      {showSpinWheelModal && currentShopWheel && currentShopWheel.wheelDiscounts && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Spin the Wheel 🎡</CardTitle>
                  <CardDescription>{currentShopWheel.name} - Win Discounts!</CardDescription>
                </div>
                <button
                  onClick={() => {
                    setShowSpinWheelModal(false);
                    setCurrentShopWheel(null);
                    setWonDiscount(null);
                    setWheelRotation(0);
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                {/* Wheel */}
                <div className="relative w-64 h-64 mb-6">
                  <div 
                    className="absolute inset-0 rounded-full border-8 border-gray-300 dark:border-gray-600 overflow-hidden transition-transform duration-[4000ms] ease-out"
                    style={{ transform: `rotate(${wheelRotation}deg)` }}
                  >
                    {/* Wheel Segments - 3 discounts */}
                    {currentShopWheel.wheelDiscounts.map((discount, i) => {
                      const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500'];
                      const degree = i * 120;
                      return (
                        <div
                          key={i}
                          className={`absolute inset-0 ${colors[i]}`}
                          style={{
                            clipPath: 'polygon(50% 50%, 100% 50%, 86.6% 100%, 50% 100%)',
                            transform: `rotate(${degree}deg)`,
                          }}
                        >
                          <div 
                            className="absolute top-2/3 right-1/4 transform text-white font-bold text-sm whitespace-nowrap"
                            style={{ 
                              transform: `rotate(60deg)`,
                              transformOrigin: 'center'
                            }}
                          >
                            {discount.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Center Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white dark:bg-gray-800 border-4 border-gray-300 dark:border-gray-600 flex items-center justify-center shadow-lg">
                      <span className="text-2xl">🎯</span>
                    </div>
                  </div>

                  {/* Pointer */}
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                    <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-error-500"></div>
                  </div>
                </div>

                {/* Result */}
                {wonDiscount && (
                  <div className="mb-4 p-4 bg-gradient-to-r from-accent-100 to-primary-100 dark:from-accent-900/30 dark:to-primary-900/30 rounded-lg border-2 border-accent-500 animate-pulse">
                    <p className="text-center text-xl font-bold text-accent-700 dark:text-accent-400">
                      🎉 You won {wonDiscount}! 🎉
                    </p>
                    <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">
                      Use this discount on your next purchase at {currentShopWheel.name}
                    </p>
                  </div>
                )}

                {/* Discount Options Display */}
                <div className="w-full mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2 text-center">
                    Available Discounts:
                  </p>
                  <div className="flex justify-center gap-2 flex-wrap">
                    {currentShopWheel.wheelDiscounts.map((discount, i) => (
                      <span 
                        key={i}
                        className="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-accent-100 to-primary-100 dark:from-accent-900/30 dark:to-primary-900/30 text-accent-700 dark:text-accent-400 font-medium"
                      >
                        {discount.value}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Spin Button */}
                <Button 
                  variant="primary" 
                  fullWidth
                  disabled={spinning || wonDiscount !== null}
                  onClick={() => {
                    if (spinning) return;
                    
                    setSpinning(true);
                    setWonDiscount(null);
                    
                    const randomIndex = Math.floor(Math.random() * currentShopWheel.wheelDiscounts!.length);
                    const targetDegree = randomIndex * 120;
                    const spins = 360 * 5; // 5 full rotations
                    const finalRotation = spins + targetDegree + 60; // Add 60 to align with pointer
                    
                    setWheelRotation(finalRotation);
                    
                    setTimeout(() => {
                      const discount = currentShopWheel.wheelDiscounts![randomIndex].value;
                      setWonDiscount(discount);
                      setSpinning(false);
                      
                      // Add product to cart with discount after 1 second
                      setTimeout(() => {
                        if (pendingProduct) {
                          const { product, shop } = pendingProduct;
                          
                          // Calculate discounted price
                          const originalPrice = parseFloat(product.price.replace('₹', ''));
                          const discountPercent = parseInt(discount.replace(/[^0-9]/g, '')) || 0;
                          const discountedPrice = originalPrice * (1 - discountPercent / 100);
                          
                          const existingItem = cartItems.find(item => item.name === product.name);
                          if (existingItem) {
                            setCartItems(cartItems.map(item => 
                              item.name === product.name 
                                ? { ...item, quantity: item.quantity + 1, discount, originalPrice: product.price, price: `₹${discountedPrice.toFixed(2)}` } 
                                : item
                            ));
                          } else {
                            setCartItems([...cartItems, {
                              id: Date.now().toString(),
                              name: product.name,
                              price: `₹${discountedPrice.toFixed(2)}`,
                              originalPrice: product.price,
                              discount: discount,
                              image: product.image,
                              quantity: 1,
                              shop: shop.name
                            }]);
                          }
                          
                          // Show success message and close modal
                          setTimeout(() => {
                            alert(`🎉 ${product.name} added to cart with ${discount} discount!`);
                            setShowSpinWheelModal(false);
                            setPendingProduct(null);
                            setCurrentShopWheel(null);
                            setWonDiscount(null);
                            setWheelRotation(0);
                          }, 500);
                        }
                      }, 1000);
                    }, 4000);
                  }}
                >
                  {spinning ? 'Spinning...' : wonDiscount ? 'Adding to Cart...' : 'Spin Now!'}
                </Button>

                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center">
                  Free spin available once per day per shop
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Membership Benefits Modal */}
      {showMembershipModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-900 rounded-2xl shadow-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-transparent bg-clip-padding relative">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur-3xl opacity-20 -z-10"></div>
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full blur-3xl opacity-20 -z-10"></div>
            
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
                  <span className="text-2xl">⭐</span>
                </div>
                <div>
                  <h3 className="text-3xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Membership Benefits</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Unlock exclusive perks & save more!</p>
                </div>
              </div>
              <button
                onClick={() => setShowMembershipModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:rotate-90 transition-transform duration-300"
              >
                <CloseIcon className="w-7 h-7" />
              </button>
            </div>

            {/* Membership Tiers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Silver Membership */}
              <div className="group relative bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-gray-200 dark:border-gray-700 hover:border-purple-400 dark:hover:border-purple-500 hover:-translate-y-2">
                <div className="absolute top-0 right-0 bg-gradient-to-r from-gray-400 to-gray-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-2xl rounded-tr-2xl shadow-lg">
                  STARTER
                </div>
                <div className="flex items-center gap-3 mb-4 mt-2">
                  <div className="w-14 h-14 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-3xl shadow-lg">
                    🥈
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 dark:text-white">Silver</h4>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">₹99</span>
                      <span className="text-sm text-gray-500">/month</span>
                    </div>
                  </div>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span><strong>5% discount</strong> on all purchases</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span><strong>Free delivery</strong> on orders above ₹500</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span>Early access to sales</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span>Birthday special offers</span>
                  </li>
                </ul>
                <Button 
                  variant="outline" 
                  fullWidth
                  className="group-hover:bg-gradient-to-r group-hover:from-gray-400 group-hover:to-gray-500 group-hover:text-white group-hover:border-transparent transition-all duration-300"
                >
                  Choose Silver
                </Button>
              </div>

              {/* Gold Membership */}
              <div className="group relative bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 dark:from-yellow-900/20 dark:via-orange-900/20 dark:to-pink-900/20 rounded-2xl p-6 shadow-2xl hover:shadow-3xl transition-all duration-300 border-4 border-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 hover:-translate-y-3 overflow-hidden">
                <div className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold px-5 py-2 rounded-bl-2xl rounded-tr-2xl shadow-xl animate-pulse">
                  ⚡ POPULAR
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-orange-400/10 to-pink-400/10 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="flex items-center gap-3 mb-4 mt-2 relative z-10">
                  <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 rounded-full flex items-center justify-center text-3xl shadow-2xl animate-pulse">
                    🥇
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-900 dark:text-white">Gold</h4>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">₹199</span>
                      <span className="text-sm text-gray-500">/month</span>
                    </div>
                  </div>
                </div>
                <ul className="space-y-3 mb-6 relative z-10">
                  <li className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span><strong className="text-orange-600 dark:text-orange-400">15% discount</strong> on all purchases</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span><strong className="text-orange-600 dark:text-orange-400">Free delivery</strong> on all orders</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span>Priority customer support</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span>Exclusive member-only products</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span>Monthly surprise gifts</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                    <span className="text-green-500 text-lg mt-0.5">✓</span>
                    <span>Cashback rewards program</span>
                  </li>
                </ul>
                <Button 
                  variant="primary" 
                  fullWidth
                  className="relative z-10 bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                >
                  🚀 Choose Gold
                </Button>
              </div>
            </div>

            {/* All Members Benefits */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-6 border-2 border-blue-200 dark:border-blue-800">
              <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                🎁 All Members Get
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Loyalty points on every purchase</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Earn rewards with each buy</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🎪</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Access to member events</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Exclusive community gatherings</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🎉</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Special festive discounts</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Extra savings during festivals</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">↩️</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Extended return policy (30 days)</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Shop with confidence</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💡</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Personalized recommendations</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Tailored just for you</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🔔</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Priority restocking notifications</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Never miss your favorites</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Why Join Section */}
            <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-purple-900/20 dark:via-pink-900/20 dark:to-orange-900/20 rounded-2xl p-6 mb-6 border-2 border-purple-200 dark:border-purple-800">
              <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                💡 Why Join Our Membership?
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg">
                    💰
                  </div>
                  <p className="font-bold text-gray-900 dark:text-white mb-1">Save More Money</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Members save avg. ₹2,500/year</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg">
                    🏪
                  </div>
                  <p className="font-bold text-gray-900 dark:text-white mb-1">Support Local Shops</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Your membership helps neighborhood shops thrive</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 shadow-lg">
                    ⚡
                  </div>
                  <p className="font-bold text-gray-900 dark:text-white mb-1">Exclusive Perks</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Get access to member-only deals</p>
                </div>
              </div>
            </div>

            {/* Limited Time Offer */}
            <div className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 text-white rounded-2xl p-6 mb-6 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-black opacity-10"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl animate-bounce">🔥</span>
                    <h4 className="font-extrabold text-2xl">Limited Time Offer!</h4>
                  </div>
                  <span className="bg-white text-red-600 font-bold px-4 py-2 rounded-full text-sm shadow-lg animate-pulse">
                    SAVE 50%
                  </span>
                </div>
                <p className="text-lg font-semibold opacity-95">
                  Get your first month at 50% OFF when you join today! 🎉
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setShowMembershipModal(false)}
                className="border-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Maybe Later
              </Button>
              <Button
                variant="primary"
                fullWidth
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                onClick={() => {
                  alert('🎉 Membership feature coming soon! You\'ll be able to subscribe and enjoy all these amazing benefits.');
                  setShowMembershipModal(false);
                }}
              >
                🚀 Join Now
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-2xl z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SettingsIcon className="w-8 h-8" />
                  <div>
                    <h2 className="text-2xl font-bold">Settings</h2>
                    <p className="text-purple-100 text-sm">Manage your personal and professional details</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <CloseIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Personal Details Section */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>👤 Personal Details</CardTitle>
                  <CardDescription>Update your basic information</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Profile Picture */}
                    <div className="flex items-center gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                        {customerSettings.fullName ? customerSettings.fullName.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Profile Picture URL
                        </label>
                        <input
                          type="text"
                          value={customerSettings.profilePicture}
                          onChange={(e) => setCustomerSettings({...customerSettings, profilePicture: e.target.value})}
                          placeholder="https://example.com/avatar.jpg"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={customerSettings.fullName}
                          onChange={(e) => setCustomerSettings({...customerSettings, fullName: e.target.value})}
                          placeholder="John Doe"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={customerSettings.email}
                          onChange={(e) => setCustomerSettings({...customerSettings, email: e.target.value})}
                          placeholder="john@example.com"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={customerSettings.phone}
                          onChange={(e) => setCustomerSettings({...customerSettings, phone: e.target.value})}
                          placeholder="+91 9876543210"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          value={customerSettings.dateOfBirth}
                          onChange={(e) => setCustomerSettings({...customerSettings, dateOfBirth: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Gender
                      </label>
                      <select
                        value={customerSettings.gender}
                        onChange={(e) => setCustomerSettings({...customerSettings, gender: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer-not-to-say">Prefer not to say</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Bio
                      </label>
                      <textarea
                        rows={3}
                        value={customerSettings.bio}
                        onChange={(e) => setCustomerSettings({...customerSettings, bio: e.target.value})}
                        placeholder="Tell us a bit about yourself..."
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Professional Details Section */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>💼 Professional Details</CardTitle>
                  <CardDescription>Share your professional information (optional)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Occupation
                        </label>
                        <input
                          type="text"
                          value={customerSettings.occupation}
                          onChange={(e) => setCustomerSettings({...customerSettings, occupation: e.target.value})}
                          placeholder="Software Engineer"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Company
                        </label>
                        <input
                          type="text"
                          value={customerSettings.company}
                          onChange={(e) => setCustomerSettings({...customerSettings, company: e.target.value})}
                          placeholder="Tech Corp"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Industry
                        </label>
                        <input
                          type="text"
                          value={customerSettings.industry}
                          onChange={(e) => setCustomerSettings({...customerSettings, industry: e.target.value})}
                          placeholder="Technology"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Years of Experience
                        </label>
                        <input
                          type="text"
                          value={customerSettings.experience}
                          onChange={(e) => setCustomerSettings({...customerSettings, experience: e.target.value})}
                          placeholder="5 years"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Skills
                      </label>
                      <input
                        type="text"
                        value={customerSettings.skills}
                        onChange={(e) => setCustomerSettings({...customerSettings, skills: e.target.value})}
                        placeholder="JavaScript, React, Node.js"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        LinkedIn Profile
                      </label>
                      <input
                        type="url"
                        value={customerSettings.linkedin}
                        onChange={(e) => setCustomerSettings({...customerSettings, linkedin: e.target.value})}
                        placeholder="https://linkedin.com/in/username"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Address Information Section */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>📍 Address Information</CardTitle>
                  <CardDescription>Update your delivery address</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Street Address
                      </label>
                      <input
                        type="text"
                        value={customerSettings.address}
                        onChange={(e) => setCustomerSettings({...customerSettings, address: e.target.value})}
                        placeholder="123 Main Street"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          value={customerSettings.city}
                          onChange={(e) => setCustomerSettings({...customerSettings, city: e.target.value})}
                          placeholder="New Delhi"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          State
                        </label>
                        <input
                          type="text"
                          value={customerSettings.state}
                          onChange={(e) => setCustomerSettings({...customerSettings, state: e.target.value})}
                          placeholder="Delhi"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Zipcode
                        </label>
                        <input
                          type="text"
                          value={customerSettings.zipcode}
                          onChange={(e) => setCustomerSettings({...customerSettings, zipcode: e.target.value})}
                          placeholder="110001"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        value={customerSettings.country}
                        onChange={(e) => setCustomerSettings({...customerSettings, country: e.target.value})}
                        placeholder="India"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Footer Actions */}
            <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 p-6 rounded-b-2xl border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setShowSettingsModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    // Validate required fields
                    if (!customerSettings.fullName || !customerSettings.email) {
                      alert('Please fill in all required fields (Full Name and Email)');
                      return;
                    }

                    // Validate email
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(customerSettings.email)) {
                      alert('Please enter a valid email address');
                      return;
                    }

                    // Save to localStorage
                    const userData = JSON.parse(localStorage.getItem('user') || '{}');
                    const updatedUserData = {
                      ...userData,
                      ...customerSettings,
                    };
                    localStorage.setItem('user', JSON.stringify(updatedUserData));

                    alert('✅ Settings saved successfully!');
                    setShowSettingsModal(false);
                  }}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  💾 Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
