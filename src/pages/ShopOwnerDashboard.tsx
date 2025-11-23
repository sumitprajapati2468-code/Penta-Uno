import React, { useState, useEffect } from 'react';
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui';
import {
  ShopIcon,
  PackageIcon,
  ChartIcon,
  LogoutIcon,
  BellIcon,
  MenuIcon,
  CloseIcon,
  BriefcaseIcon,
} from '../assets/icons';

interface ShopOwnerDashboardProps {
  onLogout: () => void;
}

export const ShopOwnerDashboard: React.FC<ShopOwnerDashboardProps> = ({ onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'community' | 'analytics' | 'volunteer' | 'ebilling' | 'settings'>('overview');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image: '',
    stock: '',
  });
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  
  // Get user data from localStorage
  const [userData, setUserData] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  
  // Products state - load from userData
  const [products, setProducts] = useState<any[]>(() => {
    return userData.products || [];
  });
  
  // Reload user data and products when component mounts or activeTab changes
  useEffect(() => {
    const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
    setUserData(currentUserData);
    setProducts(currentUserData.products || []);
  }, [activeTab]);
  
  // Initialize sample products for specific shop owner on first load
  useEffect(() => {
    const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Check if this is the specific shop owner and if they don't have products
    if (currentUserData.email === 'raunakk942@gmail.com') {
      if (!currentUserData.products || currentUserData.products.length === 0) {
        const sampleProducts = [
          {
            id: Date.now() + 1,
            name: 'oreo biscuit',
            price: '15',
            image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=300&h=300&fit=crop',
            stock: 50,
            category: 'Groceries',
            description: 'Delicious chocolate cream biscuits'
          },
          {
            id: Date.now() + 2,
            name: 'iqoo',
            price: '25000',
            image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=300&h=300&fit=crop',
            stock: 10,
            category: 'Electronics',
            description: 'Latest smartphone with amazing features'
          },
          {
            id: Date.now() + 3,
            name: 'Fresh Apples',
            price: '120',
            image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=300&h=300&fit=crop',
            stock: 100,
            category: 'Groceries',
            description: 'Fresh organic apples - 1kg'
          },
          {
            id: Date.now() + 4,
            name: 'Cotton T-Shirt',
            price: '499',
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
            stock: 25,
            category: 'Clothing',
            description: 'Premium quality cotton t-shirt'
          }
        ];
        
        // Update user data with products
        currentUserData.products = sampleProducts;
        localStorage.setItem('user', JSON.stringify(currentUserData));
        
        // Update allShops
        const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
        const shopIndex = allShops.findIndex((s: any) => s.email === currentUserData.email);
        if (shopIndex >= 0) {
          allShops[shopIndex].products = sampleProducts;
          localStorage.setItem('allShops', JSON.stringify(allShops));
        }
        
        // Update state
        setProducts(sampleProducts);
        setUserData(currentUserData);
      }
    }
  }, []); // Run only once on component mount
  
  // Settings form state
  const [shopSettings, setShopSettings] = useState({
    shopName: userData.shopName || 'My Shop',
    ownerName: userData.fullName || 'Shop Owner',
    email: userData.email || 'shop@pentauno.com',
    phone: '+91 8076256057',
    description: 'Welcome to our shop! We offer high-quality products with excellent customer service.',
    businessType: 'Retail',
    taxId: '',
    address: '123 Main Street, City, State 12345',
    acceptVolunteers: true,
    volunteerPositions: ['Delivery Partner', 'Shop Helper', 'Cashier'],
    volunteerJobs: userData.volunteerJobs || [],
    enableSpinWheel: true,
    wheelDiscounts: [
      { label: 'Small Discount', value: '5% OFF' },
      { label: 'Medium Discount', value: '15% OFF' },
      { label: 'Big Discount', value: '30% OFF' },
    ],
  });

  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [newJob, setNewJob] = useState({
    position: '',
    salary: '',
    requirements: '',
    schedule: '',
    duration: '',
  });
  
  // Track volunteer applications
  const [volunteerApplications, setVolunteerApplications] = useState(() => {
    return JSON.parse(localStorage.getItem('volunteerApplications') || '[]')
      .filter((app: any) => app.shopEmail === userData.email);
  });

  // Track orders from localStorage
  const [orders, setOrders] = useState(() => {
    return JSON.parse(localStorage.getItem('orders') || '[]')
      .filter((order: any) => order.shopEmail === userData.email);
  });

  // Reload orders when activeTab changes to 'orders'
  useEffect(() => {
    if (activeTab === 'orders') {
      const allOrders = JSON.parse(localStorage.getItem('orders') || '[]')
        .filter((order: any) => order.shopEmail === userData.email);
      setOrders(allOrders);
    }
  }, [activeTab, userData.email]);

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Chat state
  const [activeRoom, setActiveRoom] = useState<'general' | 'shopowners'>('general');
  const [messageInput, setMessageInput] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>(() => {
    const savedMessages = localStorage.getItem('communityMessages');
    return savedMessages ? JSON.parse(savedMessages) : [
      { id: 1, room: 'general', sender: "John's Grocery", senderInitials: 'JD', message: 'Hello everyone! We just restocked fresh vegetables 🥬', timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), isOwn: false },
      { id: 2, room: 'general', sender: 'Sarah (Customer)', senderInitials: 'SC', message: "Great! I'll visit this evening 😊", timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), isOwn: false },
    ];
  });
  const [showCreateRoomModal, setShowCreateRoomModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDescription, setNewRoomDescription] = useState('');
  const [customRooms, setCustomRooms] = useState<any[]>(() => {
    const saved = localStorage.getItem('customChatRooms');
    return saved ? JSON.parse(saved) : [];
  });
  const [showCallOptions, setShowCallOptions] = useState(false);
  const [showAddMembersModal, setShowAddMembersModal] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  
  // E-Billing states
  const [billItems, setBillItems] = useState<any[]>([]);
  const [currentItem, setCurrentItem] = useState({ name: '', quantity: 1, price: 0 });
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [billHistory, setBillHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('billHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [showBillDetailsModal, setShowBillDetailsModal] = useState(false);
  const [showMembershipModal, setShowMembershipModal] = useState(false);

  // Send message function
  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage = {
      id: Date.now(),
      room: activeRoom,
      sender: userData.shopName || 'My Shop',
      senderInitials: (userData.shopName || 'MS').substring(0, 2).toUpperCase(),
      message: messageInput,
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      isOwn: true
    };
    
    const updatedMessages = [...chatMessages, newMessage];
    setChatMessages(updatedMessages);
    localStorage.setItem('communityMessages', JSON.stringify(updatedMessages));
    setMessageInput('');
  };

  const handleSaveSettings = () => {
    // Save to localStorage
    const shopData = {
      ...userData,
      shopName: shopSettings.shopName,
      fullName: shopSettings.ownerName,
      email: shopSettings.email,
      phone: shopSettings.phone,
      description: shopSettings.description,
      businessType: shopSettings.businessType,
      address: shopSettings.address,
      acceptVolunteers: shopSettings.acceptVolunteers,
      volunteerPositions: shopSettings.volunteerPositions,
      volunteerJobs: shopSettings.volunteerJobs,
      enableSpinWheel: shopSettings.enableSpinWheel,
      wheelDiscounts: shopSettings.wheelDiscounts,
      products: products, // Keep existing products
    };
    
    localStorage.setItem('user', JSON.stringify(shopData));
    setUserData(shopData);
    
    // Add to shops list for customers to see
    const existingShops = JSON.parse(localStorage.getItem('allShops') || '[]');
    const shopIndex = existingShops.findIndex((s: any) => s.email === shopSettings.email);
    
    const shopForCustomers = {
      id: userData.id,
      shopName: shopSettings.shopName,
      name: shopSettings.shopName,
      category: shopSettings.businessType,
      distance: '0.5 mi', // This would be calculated based on location
      rating: 4.8,
      image: '🏪',
      email: shopSettings.email,
      phone: shopSettings.phone,
      description: shopSettings.description,
      address: shopSettings.address,
      acceptVolunteers: shopSettings.acceptVolunteers,
      volunteerPositions: shopSettings.volunteerPositions,
      volunteerJobs: shopSettings.volunteerJobs,
      enableSpinWheel: shopSettings.enableSpinWheel,
      wheelDiscounts: shopSettings.wheelDiscounts,
      products: products, // Include actual products
      userType: 'shop_owner',
    };
    
    if (shopIndex >= 0) {
      existingShops[shopIndex] = shopForCustomers;
    } else {
      existingShops.push(shopForCustomers);
    }
    
    localStorage.setItem('allShops', JSON.stringify(existingShops));
    
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const stats = [
    { label: 'Total Orders', value: '142', change: '+12%', positive: true },
    { label: 'Revenue Today', value: '₹2,847', change: '+8%', positive: true },
    { label: 'Active Products', value: '64', change: '+3', positive: true },
    { label: 'Pending Orders', value: '8', change: '-2', positive: false },
  ];

  const recentOrders = [
    { id: '#ORD-1234', customer: 'Sarah Johnson', items: 3, total: '₹84.99', status: 'Pending' },
    { id: '#ORD-1233', customer: 'Mike Chen', items: 1, total: '₹29.99', status: 'Completed' },
    { id: '#ORD-1232', customer: 'Emma Wilson', items: 5, total: '₹149.99', status: 'Processing' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-pink-900/20 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-orange-400 to-yellow-400 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-purple-200 dark:border-purple-800 sticky top-0 z-30 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus-ring"
            >
              {sidebarOpen ? <CloseIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
                <ShopIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-display font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  My Shop
                </h1>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Shop Owner</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowMembershipModal(true)}
              className="group relative px-6 py-3 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-600 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300 hidden md:flex items-center gap-2.5"
              title="Upgrade to Premium"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-600 rounded-full blur opacity-30 group-hover:opacity-60 transition-opacity"></div>
              <span className="relative text-lg animate-pulse">⭐</span>
              <span className="relative text-sm tracking-wide font-extrabold">Premium</span>
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full animate-bounce shadow-lg">
                50% OFF
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-40 transform -skew-x-12 group-hover:translate-x-full transition-all duration-1000 rounded-full"></div>
            </button>
            <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus-ring"
              title="Notifications"
            >
              <BellIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-error-500 rounded-full"></span>
            </button>
            <Button variant="ghost" size="sm" onClick={onLogout} leftIcon={<LogoutIcon className="w-4 h-4" />}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-r border-purple-200/50 dark:border-purple-700/50 w-64 transform transition-transform lg:transform-none shadow-2xl ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <nav className="p-4 space-y-3 mt-20 lg:mt-4">
            {[
              { id: 'overview', label: 'Overview', icon: ChartIcon, emoji: '📊' },
              { id: 'products', label: 'Products', icon: PackageIcon, emoji: '📦' },
              { id: 'orders', label: 'Orders', icon: ShopIcon, emoji: '🛒' },
              { id: 'community', label: 'Community', icon: BellIcon, emoji: '💬' },
              { id: 'analytics', label: 'Analytics', icon: ChartIcon, emoji: '📈' },
              { id: 'volunteer', label: 'Volunteer', icon: BriefcaseIcon, emoji: '🤝' },
              { id: 'ebilling', label: 'E-Billing', icon: PackageIcon, emoji: '🧾' },
            ].map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    setSidebarOpen(false);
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
            <hr className="border-purple-200/30 dark:border-purple-700/30 my-4" />
            <button
              onClick={() => {
                setActiveTab('settings');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 focus-ring group ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-purple-100 hover:to-pink-100 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 hover:scale-105'
              }`}
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">⚙️</span>
              <span className={`font-semibold ${activeTab === 'settings' ? 'font-bold' : ''}`}>Settings</span>
              {activeTab === 'settings' && (
                <span className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></span>
              )}
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 relative">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Dashboard Overview
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Welcome back! Here's what's happening with your shop today.
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                  <Card key={i} padding="md" className="bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-purple-900/20 dark:to-pink-900/20 border-2 border-purple-100 dark:border-purple-800 hover:border-purple-300 dark:hover:border-purple-600 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 font-medium">
                        {stat.label}
                      </p>
                      <div className="flex items-end justify-between">
                        <h3 className="text-3xl font-display font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                          {stat.value}
                        </h3>
                        <span
                          className={`text-sm font-bold px-2 py-1 rounded-full ${
                            stat.positive
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {stat.change}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Quick Actions */}
              <Card padding="md">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common tasks you can do right now</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button 
                      variant="primary" 
                      fullWidth 
                      leftIcon={<PackageIcon className="w-5 h-5" />}
                      onClick={() => setShowAddProductModal(true)}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                      Add Product
                    </Button>
                    <Button 
                      variant="outline" 
                      fullWidth 
                      leftIcon={<ShopIcon className="w-5 h-5" />}
                      onClick={() => setActiveTab('orders')}
                    >
                      View Orders
                    </Button>
                    <Button 
                      variant="outline" 
                      fullWidth 
                      leftIcon={<ChartIcon className="w-5 h-5" />}
                      onClick={() => setActiveTab('analytics')}
                    >
                      View Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Orders */}
              <Card padding="md">
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>Latest orders from your customers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Order ID
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Customer
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Items
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Total
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((order, i) => (
                          <tr
                            key={i}
                            className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                          >
                            <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                              {order.id}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                              {order.customer}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                              {order.items}
                            </td>
                            <td className="py-3 px-4 text-sm font-semibold text-gray-900 dark:text-white">
                              {order.total}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  order.status === 'Completed'
                                    ? 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400'
                                    : order.status === 'Processing'
                                    ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400'
                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                    Products
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Manage your product catalog
                  </p>
                </div>
                <Button 
                  variant="primary" 
                  leftIcon={<PackageIcon className="w-5 h-5" />}
                  onClick={() => setShowAddProductModal(true)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Add Product
                </Button>
              </div>

              {products.length === 0 ? (
                <Card padding="md">
                  <div className="text-center py-12">
                    <PackageIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      No products yet. Add your first product to get started!
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Button 
                        variant="primary" 
                        leftIcon={<PackageIcon className="w-5 h-5" />}
                        onClick={() => setShowAddProductModal(true)}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                      >
                        Add Your First Product
                      </Button>
                      <Button 
                        variant="outline"
                        className="border-2 border-purple-500 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 font-semibold shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                        onClick={() => {
                          if (confirm('Restore sample products? This will add Oreo, iQOO, Apples, and T-Shirt to your inventory.')) {
                            const sampleProducts = [
                              {
                                id: Date.now() + 1,
                                name: 'oreo biscuit',
                                price: '15',
                                image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=300&h=300&fit=crop',
                                stock: 50,
                                category: 'Groceries',
                                description: 'Delicious chocolate cream biscuits'
                              },
                              {
                                id: Date.now() + 2,
                                name: 'iqoo',
                                price: '25000',
                                image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=300&h=300&fit=crop',
                                stock: 10,
                                category: 'Electronics',
                                description: 'Latest smartphone with amazing features'
                              },
                              {
                                id: Date.now() + 3,
                                name: 'Fresh Apples',
                                price: '120',
                                image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=300&h=300&fit=crop',
                                stock: 100,
                                category: 'Groceries',
                                description: 'Fresh organic apples - 1kg'
                              },
                              {
                                id: Date.now() + 4,
                                name: 'Cotton T-Shirt',
                                price: '499',
                                image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
                                stock: 25,
                                category: 'Clothing',
                                description: 'Premium quality cotton t-shirt'
                              }
                            ];
                            
                            // Update user data
                            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                            currentUser.products = sampleProducts;
                            localStorage.setItem('user', JSON.stringify(currentUser));
                            
                            // Update allShops
                            const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                            const shopIndex = allShops.findIndex((s: any) => s.email === currentUser.email);
                            if (shopIndex >= 0) {
                              allShops[shopIndex].products = sampleProducts;
                              localStorage.setItem('allShops', JSON.stringify(allShops));
                            }
                            
                            // Update state
                            setProducts(sampleProducts);
                            setUserData(currentUser);
                            
                            alert('✅ Products restored successfully!');
                          }
                        }}
                      >
                        🔄 Restore Sample Products
                      </Button>
                    </div>
                  </div>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product, index) => (
                    <Card key={index} padding="none" className="overflow-hidden group bg-gradient-to-br from-white via-purple-50 to-pink-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-900 border-2 border-purple-200 dark:border-purple-800 hover:border-purple-400 dark:hover:border-purple-500 transform hover:-translate-y-2 transition-all duration-300 shadow-xl hover:shadow-2xl">
                      <div className="relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                        <div className="aspect-square overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100 dark:from-gray-700 dark:to-gray-800">
                          <img
                            src={product.image || 'https://via.placeholder.com/300?text=No+Image'}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300?text=No+Image';
                            }}
                          />
                        </div>
                      </div>
                      <div className="p-4 relative">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-bold text-gray-900 dark:text-white text-lg">
                            {product.name}
                          </h3>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md">
                            {product.category}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                          {product.description || 'No description'}
                        </p>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            ₹{product.price}
                          </span>
                          <span className="text-sm font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                            Stock: {product.stock}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            fullWidth
                            onClick={() => {
                              setEditingProduct(product);
                              setShowEditProductModal(true);
                            }}
                            className="border-2 border-purple-500 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 font-semibold"
                          >
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            fullWidth
                            className="text-error-600 border-2 border-error-600 hover:bg-error-50 dark:hover:bg-error-900/20 font-semibold"
                            onClick={() => {
                              if (confirm(`Delete "${product.name}"?`)) {
                                const updatedProducts = products.filter((_, i) => i !== index);
                                setProducts(updatedProducts);
                                
                                // Save to localStorage
                                const updatedUserData = { ...userData, products: updatedProducts };
                                localStorage.setItem('user', JSON.stringify(updatedUserData));
                                
                                // Update allShops
                                const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                                const shopIndex = allShops.findIndex((s: any) => s.email === userData.email);
                                if (shopIndex !== -1) {
                                  allShops[shopIndex].products = updatedProducts;
                                  localStorage.setItem('allShops', JSON.stringify(allShops));
                                }
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Orders
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Manage customer orders and confirmations
                </p>
              </div>

              {orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order: any, index: number) => (
                    <Card key={index} padding="lg">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              Order #{order.id}
                            </h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              order.status === 'Confirmed'
                                ? 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400'
                                : order.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                : order.status === 'Processing'
                                ? 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400'
                                : order.status === 'Completed'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                : 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-400'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Customer: <strong>{order.customerName}</strong> ({order.customerEmail})
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            {order.timestamp}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">{order.total}</p>
                          {order.discount && (
                            <p className="text-sm text-success-600 dark:text-success-400">Discount: {order.discount}</p>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">Order Items:</h4>
                        <div className="space-y-2">
                          {order.items.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between items-center text-sm">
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
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                            <span className="text-gray-900 dark:text-white">{order.subtotal}</span>
                          </div>
                          <div className="flex justify-between text-sm mt-1">
                            <span className="text-gray-600 dark:text-gray-400">Delivery Fee:</span>
                            <span className="text-gray-900 dark:text-white">{order.deliveryFee}</span>
                          </div>
                        </div>
                      </div>

                      {order.status === 'Pending' && (
                        <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <Button
                            variant="primary"
                            fullWidth
                            onClick={() => {
                              // Update order status to Confirmed
                              const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                              const orderIndex = allOrders.findIndex((o: any) => o.id === order.id);
                              if (orderIndex >= 0) {
                                allOrders[orderIndex].status = 'Confirmed';
                                localStorage.setItem('orders', JSON.stringify(allOrders));
                                
                                // Update local state
                                setOrders(allOrders.filter((o: any) => o.shopEmail === userData.email));
                                
                                alert(`✅ Order #${order.id} confirmed!\n\nThe customer will be notified and the order will proceed to processing.`);
                              }
                            }}
                          >
                            ✅ Confirm Order
                          </Button>
                          <Button
                            variant="outline"
                            fullWidth
                            className="text-error-600 border-error-600 hover:bg-error-50 dark:hover:bg-error-900/20"
                            onClick={() => {
                              if (confirm(`Are you sure you want to reject Order #${order.id}?`)) {
                                const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                                const updatedOrders = allOrders.filter((o: any) => o.id !== order.id);
                                localStorage.setItem('orders', JSON.stringify(updatedOrders));
                                setOrders(updatedOrders.filter((o: any) => o.shopEmail === userData.email));
                                alert('Order rejected and removed.');
                              }
                            }}
                          >
                            ❌ Reject
                          </Button>
                        </div>
                      )}

                      {order.status === 'Confirmed' && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <Button
                            variant="primary"
                            fullWidth
                            onClick={() => {
                              const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                              const orderIndex = allOrders.findIndex((o: any) => o.id === order.id);
                              if (orderIndex >= 0) {
                                allOrders[orderIndex].status = 'Processing';
                                localStorage.setItem('orders', JSON.stringify(allOrders));
                                setOrders(allOrders.filter((o: any) => o.shopEmail === userData.email));
                                alert('Order is now being processed!');
                              }
                            }}
                          >
                            📦 Start Processing
                          </Button>
                        </div>
                      )}

                      {order.status === 'Processing' && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <Button
                            variant="primary"
                            fullWidth
                            onClick={() => {
                              const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                              const orderIndex = allOrders.findIndex((o: any) => o.id === order.id);
                              if (orderIndex >= 0) {
                                allOrders[orderIndex].status = 'Completed';
                                allOrders[orderIndex].completedAt = new Date().toLocaleString();
                                localStorage.setItem('orders', JSON.stringify(allOrders));
                                setOrders(allOrders.filter((o: any) => o.shopEmail === userData.email));
                                
                                // Create notification for customer
                                const customerNotifications = JSON.parse(localStorage.getItem('customerNotifications') || '[]');
                                const notification = {
                                  id: Date.now().toString(),
                                  orderId: order.id,
                                  title: 'Order Completed! 🎉',
                                  message: `Your order #${order.id} from ${order.shopName} has been completed successfully. Total: ${order.total}`,
                                  time: new Date().toLocaleString(),
                                  read: false,
                                  type: 'order'
                                };
                                customerNotifications.push(notification);
                                localStorage.setItem('customerNotifications', JSON.stringify(customerNotifications));
                                
                                alert(`✅ Order marked as completed!\n\nCustomer notification sent: "${notification.message}"`);
                              }
                            }}
                          >
                            ✅ Mark as Completed
                          </Button>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <Card padding="md">
                  <div className="text-center py-12">
                    <ShopIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      No Orders Yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Customer orders will appear here when they place an order.
                    </p>
                  </div>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'community' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Community Chat
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Connect with customers and other shop owners
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chat Rooms List */}
                <Card padding="none" className="lg:col-span-1">
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Chat Rooms</h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowCreateRoomModal(true)}
                    >
                      + New Room
                    </Button>
                  </div>
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    <button 
                      className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${activeRoom === 'general' ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
                      onClick={() => setActiveRoom('general')}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
                          GC
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate">General Chat</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">All shop owners and customers</p>
                        </div>
                        <span className="w-2 h-2 bg-success-500 rounded-full"></span>
                      </div>
                    </button>
                    <button 
                      className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${activeRoom === 'shopowners' ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
                      onClick={() => setActiveRoom('shopowners')}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          SO
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate">Shop Owners</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">Private group for shop owners</p>
                        </div>
                      </div>
                    </button>
                    
                    {/* Custom Rooms */}
                    {customRooms.map((room) => (
                      <button 
                        key={room.id}
                        className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${activeRoom === room.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
                        onClick={() => setActiveRoom(room.id as any)}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${room.color} flex items-center justify-center text-white font-bold`}>
                            {room.initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 dark:text-white truncate">{room.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{room.description}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </Card>

                {/* Chat Window */}
                <Card padding="none" className="lg:col-span-2">
                  <div className="flex flex-col h-[600px]">
                    {/* Chat Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {(() => {
                          // Determine current room info
                          let roomInfo = { initials: 'GC', name: 'General Chat', members: '24 members online', color: 'from-primary-500 to-accent-500' };
                          
                          if (activeRoom === 'shopowners') {
                            roomInfo = { initials: 'SO', name: 'Shop Owners', members: 'Private group', color: 'from-blue-500 to-purple-500' };
                          } else if (activeRoom !== 'general') {
                            // Custom room
                            const customRoom = customRooms.find(r => r.id === activeRoom);
                            if (customRoom) {
                              roomInfo = { 
                                initials: customRoom.initials, 
                                name: customRoom.name, 
                                members: customRoom.description,
                                color: customRoom.color
                              };
                            }
                          }
                          
                          return (
                            <>
                              <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roomInfo.color} flex items-center justify-center text-white font-bold`}>
                                {roomInfo.initials}
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900 dark:text-white">{roomInfo.name}</h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{roomInfo.members}</p>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAddMembersModal(true)}
                        >
                          👥 Add Members
                        </Button>
                        <div className="relative">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setShowCallOptions(!showCallOptions)}
                          >
                            📞 Call
                          </Button>
                          {showCallOptions && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                              <button
                                onClick={() => {
                                  alert('🎙️ Voice Call Starting...\n\nConnecting to room members via audio call.');
                                  setShowCallOptions(false);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 border-b border-gray-200 dark:border-gray-700"
                              >
                                <span>🎙️</span>
                                <span className="text-gray-900 dark:text-white font-medium">Voice Call</span>
                              </button>
                              <button
                                onClick={() => {
                                  alert('📹 Video Call Starting...\n\nConnecting to room members via video call.');
                                  setShowCallOptions(false);
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                              >
                                <span>📹</span>
                                <span className="text-gray-900 dark:text-white font-medium">Video Call</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
                      {/* Dynamic Messages */}
                      {chatMessages
                        .filter(msg => msg.room === activeRoom)
                        .map((msg) => (
                          msg.isOwn ? (
                            <div key={msg.id} className="flex gap-3 justify-end">
                              <div className="flex-1 max-w-md">
                                <div className="flex items-baseline gap-2 mb-1 justify-end">
                                  <span className="text-xs text-gray-500 dark:text-gray-400">{msg.timestamp}</span>
                                  <span className="font-medium text-gray-900 dark:text-white">You</span>
                                </div>
                                <div className="bg-primary-600 text-white rounded-lg p-3 shadow-sm">
                                  <p>{msg.message}</p>
                                </div>
                              </div>
                              <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold">
                                {msg.senderInitials}
                              </div>
                            </div>
                          ) : (
                            <div key={msg.id} className="flex gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
                                {msg.senderInitials}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-baseline gap-2 mb-1">
                                  <span className="font-medium text-gray-900 dark:text-white">{msg.sender}</span>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">{msg.timestamp}</span>
                                </div>
                                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm">
                                  <p className="text-gray-700 dark:text-gray-300">{msg.message}</p>
                                </div>
                              </div>
                            </div>
                          )
                        ))}
                    </div>

                    {/* Message Input */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Type your message..."
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSendMessage();
                            }
                          }}
                        />
                        <Button variant="primary" onClick={handleSendMessage}>
                          Send
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        💡 Press Enter to send • Click "Start Video Call" for group video chat
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Analytics & Insights
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Track your business performance and sales metrics
                </p>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card padding="lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Revenue</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        ₹{billHistory.reduce((sum, bill) => sum + bill.total, 0).toFixed(2)}
                      </p>
                      <p className="text-xs text-success-600 dark:text-success-400 mt-1">+12% from last month</p>
                    </div>
                    <div className="w-12 h-12 bg-success-100 dark:bg-success-900/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">💰</span>
                    </div>
                  </div>
                </Card>

                <Card padding="lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{orders.length}</p>
                      <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">
                        {orders.filter((o: any) => o.status === 'Completed').length} completed
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📦</span>
                    </div>
                  </div>
                </Card>

                <Card padding="lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Products</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{products.length}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {products.filter(p => p.stock && Number(p.stock) > 0).length} in stock
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-accent-100 dark:bg-accent-900/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">🏪</span>
                    </div>
                  </div>
                </Card>

                <Card padding="lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Bills Created</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{billHistory.length}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">All time</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">🧾</span>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Sales */}
                <Card padding="lg">
                  <CardHeader>
                    <CardTitle>Recent Sales</CardTitle>
                    <CardDescription>Latest bills and transactions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {billHistory.length > 0 ? (
                      <div className="space-y-3">
                        {billHistory.slice(0, 5).map((bill) => (
                          <div key={bill.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 dark:text-white text-sm">{bill.customerName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{bill.date} • {bill.items.length} items</p>
                            </div>
                            <span className="font-bold text-success-600 dark:text-success-400">₹{bill.total.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <p className="text-sm">No sales data yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Revenue Chart */}
                <Card padding="lg">
                  <CardHeader>
                    <CardTitle>Revenue Overview</CardTitle>
                    <CardDescription>Monthly revenue breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(() => {
                        // Calculate revenue by month
                        const monthlyRevenue = billHistory.reduce((acc: any, bill) => {
                          const month = new Date(bill.date).toLocaleDateString('en', { month: 'short' });
                          acc[month] = (acc[month] || 0) + bill.total;
                          return acc;
                        }, {});

                        const months = Object.keys(monthlyRevenue);
                        const maxRevenue = Math.max(...Object.values(monthlyRevenue).map(v => Number(v)), 1);

                        return months.length > 0 ? months.map(month => (
                          <div key={month}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{month}</span>
                              <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
                                ₹{monthlyRevenue[month].toFixed(2)}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${(monthlyRevenue[month] / maxRevenue) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        )) : (
                          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <p className="text-sm">No revenue data yet</p>
                          </div>
                        );
                      })()}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Stock Details */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Stock Details</CardTitle>
                  <CardDescription>Inventory status and stock levels</CardDescription>
                </CardHeader>
                <CardContent>
                  {products.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Price</th>
                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Stock</th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Value</th>
                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {products.map((product) => {
                            const stock = Number(product.stock) || 0;
                            const price = Number(product.price) || 0;
                            const totalValue = stock * price;
                            
                            return (
                              <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    {product.image && (
                                      <img 
                                        src={product.image} 
                                        alt={product.name}
                                        className="w-10 h-10 rounded object-cover"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop';
                                        }}
                                      />
                                    )}
                                    <div>
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</p>
                                      <p className="text-xs text-gray-500 dark:text-gray-400">{product.description?.substring(0, 30) || 'No description'}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400">
                                    {product.category}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">₹{price.toFixed(2)}</td>
                                <td className="px-4 py-3 text-center">
                                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${
                                    stock === 0 ? 'bg-error-100 dark:bg-error-900/20 text-error-700 dark:text-error-400' :
                                    stock < 10 ? 'bg-warning-100 dark:bg-warning-900/20 text-warning-700 dark:text-warning-400' :
                                    'bg-success-100 dark:bg-success-900/20 text-success-700 dark:text-success-400'
                                  }`}>
                                    {stock}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">₹{totalValue.toFixed(2)}</td>
                                <td className="px-4 py-3 text-center">
                                  {stock === 0 ? (
                                    <span className="text-xs text-error-600 dark:text-error-400 font-medium">Out of Stock</span>
                                  ) : stock < 10 ? (
                                    <span className="text-xs text-warning-600 dark:text-warning-400 font-medium">Low Stock</span>
                                  ) : (
                                    <span className="text-xs text-success-600 dark:text-success-400 font-medium">In Stock</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-gray-50 dark:bg-gray-800">
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white text-right">Total Stock Value:</td>
                            <td className="px-4 py-3 text-right text-lg font-bold text-primary-600 dark:text-primary-400">
                              ₹{products.reduce((sum, p) => sum + ((Number(p.stock) || 0) * (Number(p.price) || 0)), 0).toFixed(2)}
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <PackageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No products in inventory</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Cost Analysis */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card padding="lg">
                  <CardHeader>
                    <CardTitle>Cost Breakdown</CardTitle>
                    <CardDescription>Where your money is going</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(() => {
                        const totalStockValue = products.reduce((sum, p) => sum + ((Number(p.stock) || 0) * (Number(p.price) || 0)), 0);
                        const totalRevenue = billHistory.reduce((sum, bill) => sum + bill.total, 0);
                        const estimatedProfit = totalRevenue - (totalStockValue * 0.6); // Assuming 40% profit margin
                        
                        const costItems = [
                          { label: 'Inventory Investment', value: totalStockValue, color: 'bg-blue-500', percentage: 60 },
                          { label: 'Estimated Profit', value: estimatedProfit > 0 ? estimatedProfit : 0, color: 'bg-success-500', percentage: 40 },
                        ];

                        return costItems.map((item, index) => (
                          <div key={index}>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
                              </div>
                              <span className="text-sm font-bold text-gray-900 dark:text-white">₹{item.value.toFixed(2)}</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div 
                                className={`${item.color} h-2 rounded-full transition-all duration-500`}
                                style={{ width: `${item.percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </CardContent>
                </Card>

                <Card padding="lg">
                  <CardHeader>
                    <CardTitle>Top Selling Products</CardTitle>
                    <CardDescription>Based on recent bills</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {billHistory.length > 0 ? (
                      <div className="space-y-3">
                        {(() => {
                          // Count product sales
                          const productSales: any = {};
                          billHistory.forEach(bill => {
                            bill.items.forEach((item: any) => {
                              productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
                            });
                          });

                          const topProducts = Object.entries(productSales)
                            .sort((a: any, b: any) => b[1] - a[1])
                            .slice(0, 5);

                          const maxSales = Number(topProducts[0]?.[1]) || 1;

                          return topProducts.map(([name, quantity]: any, index) => (
                            <div key={name} className="flex items-center gap-3">
                              <div className="flex-shrink-0 w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-primary-600 dark:text-primary-400">#{index + 1}</span>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">{name}</span>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">{quantity} sold</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                                  <div 
                                    className="bg-gradient-to-r from-primary-500 to-accent-500 h-1.5 rounded-full"
                                    style={{ width: `${(quantity / maxSales) * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <p className="text-sm">No sales data yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'volunteer' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                    Volunteer Management
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Create and manage volunteer job postings
                  </p>
                </div>
                <Button 
                  variant="primary"
                  onClick={() => setShowAddJobModal(true)}
                  leftIcon={<BriefcaseIcon className="w-5 h-5" />}
                >
                  Add Job Posting
                </Button>
              </div>

              {/* Volunteer Settings Card */}
              <Card padding="lg">
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">Accept Volunteer Applications</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Allow customers to apply for volunteer positions at your shop</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shopSettings.acceptVolunteers}
                          onChange={(e) => setShopSettings({...shopSettings, acceptVolunteers: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                      </label>
                    </div>
                    
                    {shopSettings.acceptVolunteers && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Active Job Postings</h4>
                        {shopSettings.volunteerJobs && shopSettings.volunteerJobs.length > 0 ? (
                          <div className="space-y-3">
                            {shopSettings.volunteerJobs.map((job: any, index: number) => (
                              <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 dark:hover:border-primary-500 transition-colors">
                                <div className="flex items-start justify-between mb-2">
                                  <div>
                                    <h5 className="font-semibold text-gray-900 dark:text-white">{job.position}</h5>
                                    <p className="text-lg font-bold text-primary-600 dark:text-primary-400">₹{job.salary}/hour</p>
                                  </div>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    className="text-error-600 border-error-600 hover:bg-error-50 dark:hover:bg-error-900/20"
                                    onClick={() => {
                                      if (confirm(`Delete "${job.position}" job posting?`)) {
                                        const updatedJobs = shopSettings.volunteerJobs.filter((_: any, i: number) => i !== index);
                                        setShopSettings({...shopSettings, volunteerJobs: updatedJobs});
                                      }
                                    }}
                                  >
                                    Delete
                                  </Button>
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                                  {job.schedule && <p><strong>Schedule:</strong> {job.schedule}</p>}
                                  {job.duration && <p><strong>Duration:</strong> {job.duration}</p>}
                                  {job.requirements && <p><strong>Requirements:</strong> {job.requirements}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <BriefcaseIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>No job postings yet. Click "Add Job Posting" to create one.</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="flex gap-3 pt-2">
                      <Button 
                        variant="primary" 
                        onClick={() => {
                          // Get fresh user data
                          const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
                          
                          // Update with current settings
                          const updatedUserData = {
                            ...currentUserData,
                            acceptVolunteers: shopSettings.acceptVolunteers,
                            volunteerJobs: shopSettings.volunteerJobs,
                          };
                          
                          // Save to localStorage
                          localStorage.setItem('user', JSON.stringify(updatedUserData));
                          setUserData(updatedUserData);
                          
                          // Update allShops for customers to see
                          const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                          const shopIndex = allShops.findIndex((s: any) => s.email === currentUserData.email);
                          
                          if (shopIndex !== -1) {
                            allShops[shopIndex].acceptVolunteers = shopSettings.acceptVolunteers;
                            allShops[shopIndex].volunteerJobs = shopSettings.volunteerJobs;
                            localStorage.setItem('allShops', JSON.stringify(allShops));
                          }
                          
                          alert('Volunteer settings saved successfully!');
                        }}
                      >
                        Save Changes
                      </Button>
                      <Button variant="outline">Cancel</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Volunteer Applications */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Volunteer Applications</CardTitle>
                  <CardDescription>Applications received from customers</CardDescription>
                </CardHeader>
                <CardContent>
                  {volunteerApplications.length > 0 ? (
                    <div className="space-y-3">
                      {volunteerApplications.map((application: any, index: number) => (
                        <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-accent-500 dark:hover:border-accent-500 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h5 className="font-semibold text-gray-900 dark:text-white">{application.customerName || 'Customer'}</h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Applied for: <span className="font-medium">{application.position || 'N/A'}</span></p>
                              <p className="text-sm font-medium text-primary-600 dark:text-primary-400">Expected Salary: ₹{application.expectedSalary || 'N/A'}/hour</p>
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{application.timestamp || ''}</span>
                          </div>
                          
                          {/* Contact Information */}
                          <div className="mb-3 space-y-1">
                            {application.customerEmail && (
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                <strong>Email:</strong> {application.customerEmail}
                              </p>
                            )}
                            {application.customerPhone && (
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                <strong>Phone:</strong> {application.customerPhone}
                              </p>
                            )}
                          </div>
                          
                          {application.message && (
                            <div className="mb-3">
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                <strong>Message:</strong> {application.message}
                              </p>
                            </div>
                          )}
                          <div className="flex gap-2 mt-3">
                            <Button 
                              variant="primary" 
                              size="sm"
                              onClick={() => {
                                // Update application status to accepted
                                const allApplications = JSON.parse(localStorage.getItem('volunteerApplications') || '[]');
                                allApplications[allApplications.findIndex((app: any) => app.id === application.id)].status = 'accepted';
                                localStorage.setItem('volunteerApplications', JSON.stringify(allApplications));
                                
                                // Update state
                                setVolunteerApplications(allApplications.filter((app: any) => app.shopEmail === userData.email));
                                
                                alert(`Application from ${application.customerName} has been accepted! You can contact them at ${application.customerEmail} or ${application.customerPhone}`);
                              }}
                            >
                              Accept
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-error-600 border-error-600 hover:bg-error-50 dark:hover:bg-error-900/20"
                              onClick={() => {
                                if (confirm(`Are you sure you want to reject ${application.customerName}'s application?`)) {
                                  // Remove application from localStorage
                                  const allApplications = JSON.parse(localStorage.getItem('volunteerApplications') || '[]');
                                  const updatedApplications = allApplications.filter((app: any) => app.id !== application.id);
                                  localStorage.setItem('volunteerApplications', JSON.stringify(updatedApplications));
                                  
                                  // Update state
                                  setVolunteerApplications(updatedApplications.filter((app: any) => app.shopEmail === userData.email));
                                  
                                  alert('Application rejected and removed.');
                                }
                              }}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <BriefcaseIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No volunteer applications received yet.</p>
                      <p className="text-sm mt-1">Applications will appear here when customers apply for your job postings.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'ebilling' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  E-Billing
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Create electronic bills and send directly to customer's WhatsApp
                </p>
              </div>

              {/* Free Trial Notice */}
              {billHistory.length < 5 ? (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">🎉</span>
                    <div className="flex-1">
                      <h3 className="font-bold text-green-800 dark:text-green-300 text-lg mb-1">
                        Free Trial: {5 - billHistory.length} Bills Remaining
                      </h3>
                      <p className="text-sm text-green-700 dark:text-green-400">
                        You have <strong>{5 - billHistory.length} free bills</strong> remaining. After that, upgrade to Premium to continue using E-Billing feature.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">⭐</span>
                    <div className="flex-1">
                      <h3 className="font-bold text-orange-800 dark:text-orange-300 text-lg mb-2">
                        Free Trial Expired - Upgrade to Premium
                      </h3>
                      <p className="text-sm text-orange-700 dark:text-orange-400 mb-3">
                        You've used all 5 free bills. Upgrade to Premium membership to continue creating unlimited bills.
                      </p>
                      <Button
                        variant="primary"
                        onClick={() => setShowMembershipModal(true)}
                        className="bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-600 hover:from-yellow-500 hover:via-orange-600 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                      >
                        ⭐ Upgrade to Premium Now
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Create Bill Form */}
                <Card padding="lg" className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Create New Bill</CardTitle>
                    <CardDescription>Add items and customer details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Customer Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Customer Name
                          </label>
                          <div className="space-y-2">
                            {/* Registered Customer Dropdown */}
                            {orders.length > 0 && (
                              <select
                                onChange={(e) => {
                                  const selectedOrder = orders.find((o: any) => o.id === Number(e.target.value));
                                  if (selectedOrder) {
                                    setCustomerName(selectedOrder.customerName);
                                    setCustomerPhone(selectedOrder.customerPhone || '');
                                  }
                                }}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white mb-2"
                              >
                                <option value="">Select existing customer</option>
                                {Array.from(new Set(orders.map((o: any) => o.customerEmail))).map((email, idx) => {
                                  const order = orders.find((o: any) => o.customerEmail === email);
                                  return (
                                    <option key={idx} value={order?.id}>
                                      {order?.customerName} ({order?.customerEmail})
                                    </option>
                                  );
                                })}
                              </select>
                            )}
                            <input
                              type="text"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="Or enter new customer name"
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            WhatsApp Number
                          </label>
                          <input
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="+91 XXXXXXXXXX"
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                          />
                        </div>
                      </div>

                      {/* Add Item Section */}
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Add Items from Inventory</h3>
                        
                        {/* Product Selection Dropdown */}
                        {products.length > 0 ? (
                          <div className="grid grid-cols-12 gap-3 mb-3">
                            <div className="col-span-6">
                              <select
                                onChange={(e) => {
                                  const selectedProduct = products.find(p => p.id === Number(e.target.value));
                                  if (selectedProduct) {
                                    setCurrentItem({
                                      name: selectedProduct.name,
                                      quantity: 1,
                                      price: Number(selectedProduct.price)
                                    });
                                  }
                                }}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                              >
                                <option value="">Select from inventory</option>
                                {products.map(product => (
                                  <option key={product.id} value={product.id}>
                                    {product.name} - ₹{product.price}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-span-6">
                              <p className="text-sm text-gray-500 dark:text-gray-400 py-2">
                                Or manually enter item details below
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="mb-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                            <p className="text-sm text-yellow-700 dark:text-yellow-400">
                              No products in inventory. Add products first or enter items manually below.
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-12 gap-3">
                          <div className="col-span-5">
                            <input
                              type="text"
                              value={currentItem.name}
                              onChange={(e) => setCurrentItem({...currentItem, name: e.target.value})}
                              placeholder="Item name"
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="number"
                              value={currentItem.quantity}
                              onChange={(e) => setCurrentItem({...currentItem, quantity: Number(e.target.value)})}
                              placeholder="Qty"
                              min="1"
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="number"
                              value={currentItem.price}
                              onChange={(e) => setCurrentItem({...currentItem, price: Number(e.target.value)})}
                              placeholder="Price"
                              min="0"
                              step="0.01"
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            />
                          </div>
                          <div className="col-span-1">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                if (currentItem.name && currentItem.quantity > 0 && currentItem.price > 0) {
                                  setBillItems([...billItems, {...currentItem, id: Date.now()}]);
                                  setCurrentItem({ name: '', quantity: 1, price: 0 });
                                } else {
                                  alert('Please fill all item details');
                                }
                              }}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Items List */}
                      {billItems.length > 0 && (
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                              <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Item</th>
                                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">Qty</th>
                                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Price</th>
                                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Total</th>
                                <th className="px-4 py-2"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                              {billItems.map((item) => (
                                <tr key={item.id}>
                                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{item.name}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 text-center">{item.quantity}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 text-right">₹{item.price.toFixed(2)}</td>
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white text-right">₹{(item.quantity * item.price).toFixed(2)}</td>
                                  <td className="px-4 py-3">
                                    <button
                                      onClick={() => setBillItems(billItems.filter(i => i.id !== item.id))}
                                      className="text-error-600 hover:text-error-700"
                                    >
                                      ×
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Bill Total */}
                      {billItems.length > 0 && (
                        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-lg font-semibold text-gray-900 dark:text-white">Total Amount:</span>
                            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                              ₹{billItems.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2)}
                            </span>
                          </div>
                          
                          <Button
                            variant="primary"
                            fullWidth
                            onClick={() => {
                              // Check if free trial limit exceeded
                              if (billHistory.length >= 5) {
                                alert('🔒 Free Trial Limit Reached!\n\nYou have used all 5 free bills. Please upgrade to Premium membership to create unlimited bills.\n\nClick the "Upgrade to Premium" button to continue.');
                                setShowMembershipModal(true);
                                return;
                              }

                              if (!customerName || !customerPhone) {
                                alert('Please enter customer name and WhatsApp number');
                                return;
                              }
                              
                              const bill = {
                                id: Date.now(),
                                billNumber: `BILL-${Date.now()}`,
                                customerName,
                                customerPhone,
                                items: billItems,
                                total: billItems.reduce((sum, item) => sum + (item.quantity * item.price), 0),
                                date: new Date().toLocaleDateString(),
                                time: new Date().toLocaleTimeString(),
                                shopName: userData.shopName || 'My Shop'
                              };
                              
                              // Save to bill history
                              const updatedHistory = [bill, ...billHistory];
                              setBillHistory(updatedHistory);
                              localStorage.setItem('billHistory', JSON.stringify(updatedHistory));
                              
                              // Create WhatsApp message
                              const billText = `*${bill.shopName}*\\n*Bill #${bill.billNumber}*\\n\\nCustomer: ${customerName}\\nDate: ${bill.date} ${bill.time}\\n\\n*Items:*\\n${billItems.map(item => `${item.name} x${item.quantity} @ ₹${item.price} = ₹${(item.quantity * item.price).toFixed(2)}`).join('\\n')}\\n\\n*Total: ₹${bill.total.toFixed(2)}*\\n\\nThank you for shopping with us! 🛍️`;
                              
                              const whatsappUrl = `https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(billText)}`;
                              
                              // Reset form
                              setBillItems([]);
                              setCustomerName('');
                              setCustomerPhone('');
                              setCurrentItem({ name: '', quantity: 1, price: 0 });
                              
                              // Show remaining bills notification
                              const remainingBills = 5 - updatedHistory.length;
                              if (remainingBills > 0) {
                                alert(`✅ Bill created! WhatsApp opened to send bill to customer.\n\n🎉 You have ${remainingBills} free bills remaining.`);
                              } else {
                                alert(`✅ Bill created! WhatsApp opened to send bill to customer.\n\n⭐ This was your last free bill. Upgrade to Premium for unlimited billing!`);
                              }
                              
                              // Open WhatsApp
                              window.open(whatsappUrl, '_blank');
                            }}
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                          >
                            📱 Create & Send to WhatsApp
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Bill History */}
                <Card padding="lg">
                  <CardHeader>
                    <CardTitle>Recent Bills</CardTitle>
                    <CardDescription>Last 5 bills created</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {billHistory.length > 0 ? (
                      <div className="space-y-3">
                        {billHistory.slice(0, 5).map((bill) => (
                          <div 
                            key={bill.id} 
                            className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 hover:shadow-md transition-all cursor-pointer"
                            onClick={() => {
                              setSelectedBill(bill);
                              setShowBillDetailsModal(true);
                            }}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900 dark:text-white text-sm">{bill.customerName}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{bill.billNumber}</p>
                              </div>
                              <span className="text-sm font-bold text-primary-600 dark:text-primary-400">₹{bill.total.toFixed(2)}</span>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              <p>{bill.date} • {bill.time}</p>
                              <p className="mt-1">{bill.items.length} item(s)</p>
                            </div>
                            <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                              <p className="text-xs text-gray-400 dark:text-gray-500">📱 {bill.customerPhone}</p>
                              <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">Click to view full details</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <p className="text-sm">No bills created yet</p>
                        <p className="text-xs mt-1">Create your first bill to get started</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                  Settings
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Manage your shop settings and preferences
                </p>
              </div>

              {/* Success Message */}
              {saveSuccess && (
                <div className="p-4 bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg text-success-700 dark:text-success-400">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-medium">Settings saved successfully! Your shop is now visible to customers.</span>
                  </div>
                </div>
              )}

              {/* Shop Profile */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Shop Profile</CardTitle>
                  <CardDescription>Update your shop information</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Shop Name
                        </label>
                        <input
                          type="text"
                          value={shopSettings.shopName}
                          onChange={(e) => setShopSettings({...shopSettings, shopName: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Owner Name
                        </label>
                        <input
                          type="text"
                          value={shopSettings.ownerName}
                          onChange={(e) => setShopSettings({...shopSettings, ownerName: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={shopSettings.email}
                        onChange={(e) => setShopSettings({...shopSettings, email: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={shopSettings.phone}
                        onChange={(e) => setShopSettings({...shopSettings, phone: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Shop Description
                      </label>
                      <textarea
                        rows={4}
                        value={shopSettings.description}
                        onChange={(e) => setShopSettings({...shopSettings, description: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button variant="primary" onClick={handleSaveSettings}>Save Changes</Button>
                      <Button variant="outline">Cancel</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Business Information */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Business Information</CardTitle>
                  <CardDescription>Update your business details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Business Type
                        </label>
                        <select 
                          value={shopSettings.businessType}
                          onChange={(e) => setShopSettings({...shopSettings, businessType: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                        >
                          <option>Retail</option>
                          <option>Restaurant</option>
                          <option>Services</option>
                          <option>Grocery</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tax ID
                        </label>
                        <input
                          type="text"
                          value={shopSettings.taxId}
                          onChange={(e) => setShopSettings({...shopSettings, taxId: e.target.value})}
                          placeholder="XX-XXXXXXX"
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Business Address
                      </label>
                      <input
                        type="text"
                        value={shopSettings.address}
                        onChange={(e) => setShopSettings({...shopSettings, address: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button variant="primary" onClick={handleSaveSettings}>Save Changes</Button>
                      <Button variant="outline">Cancel</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Spin Wheel Settings */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Spin Wheel Discounts</CardTitle>
                  <CardDescription>Configure discount wheel for customer engagement</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">Enable Spin Wheel</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Let customers spin the wheel for discounts on your shop page</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shopSettings.enableSpinWheel}
                          onChange={(e) => setShopSettings({...shopSettings, enableSpinWheel: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                      </label>
                    </div>
                    
                    {shopSettings.enableSpinWheel && (
                      <div className="space-y-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Configure three discount options for your spin wheel:
                        </p>
                        {shopSettings.wheelDiscounts.map((discount, index) => (
                          <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Discount Label
                                </label>
                                <input
                                  type="text"
                                  value={discount.label}
                                  onChange={(e) => {
                                    const newDiscounts = [...shopSettings.wheelDiscounts];
                                    newDiscounts[index].label = e.target.value;
                                    setShopSettings({...shopSettings, wheelDiscounts: newDiscounts});
                                  }}
                                  placeholder="e.g., Small Discount"
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Discount Value
                                </label>
                                <input
                                  type="text"
                                  value={discount.value}
                                  onChange={(e) => {
                                    const newDiscounts = [...shopSettings.wheelDiscounts];
                                    newDiscounts[index].value = e.target.value;
                                    setShopSettings({...shopSettings, wheelDiscounts: newDiscounts});
                                  }}
                                  placeholder="e.g., 5% OFF"
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                          <p className="text-sm text-blue-800 dark:text-blue-400">
                            💡 Tip: Use enticing discounts to attract more customers! The wheel will randomly select one of these three options.
                          </p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-3">
                      <Button 
                        variant="primary" 
                        onClick={() => {
                          handleSaveSettings();
                          alert('✅ Spin wheel settings saved successfully!');
                        }}
                      >
                        Save Changes
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          // Reset to saved values
                          const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
                          setShopSettings({
                            ...shopSettings,
                            enableSpinWheel: currentUserData.enableSpinWheel || true,
                            wheelDiscounts: currentUserData.wheelDiscounts || [
                              { label: 'Small Discount', value: '5% OFF' },
                              { label: 'Medium Discount', value: '15% OFF' },
                              { label: 'Big Discount', value: '30% OFF' },
                            ]
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Account Security */}
              <Card padding="lg">
                <CardHeader>
                  <CardTitle>Account Security</CardTitle>
                  <CardDescription>Manage your password and security settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button variant="primary">Update Password</Button>
                      <Button variant="outline">Cancel</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card padding="lg" className="border-error-200 dark:border-error-800">
                <CardHeader>
                  <CardTitle className="text-error-700 dark:text-error-400">Danger Zone</CardTitle>
                  <CardDescription>Irreversible actions for your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-error-50 dark:bg-error-900/20 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          Deactivate Account
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Temporarily disable your shop
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Deactivate
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-error-50 dark:bg-error-900/20 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          Delete Account
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Permanently delete your shop and all data
                        </p>
                      </div>
                      <Button variant="outline" size="sm" className="text-error-600 border-error-600 hover:bg-error-50">
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Edit Product Modal */}
      {showEditProductModal && editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <h3 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                Edit Product
              </h3>
              <button
                onClick={() => {
                  setShowEditProductModal(false);
                  setEditingProduct(null);
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  placeholder="e.g., Organic Apples"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    placeholder="99.00"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                    placeholder="50"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category *
                </label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select a category</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Home & Garden">Home & Garden</option>
                  <option value="Health & Beauty">Health & Beauty</option>
                  <option value="Sports">Sports</option>
                  <option value="Books">Books</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Describe your product..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
                {editingProduct.image && (
                  <div className="mt-2">
                    <img
                      src={editingProduct.image}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Invalid+URL';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    if (editingProduct.name && editingProduct.price && editingProduct.category && editingProduct.stock) {
                      // Get fresh user data
                      const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
                      
                      // Update product in the products array
                      const updatedProducts = products.map(p => 
                        p.id === editingProduct.id ? {
                          ...editingProduct,
                          stock: parseInt(editingProduct.stock),
                          price: editingProduct.price.toString()
                        } : p
                      );
                      setProducts(updatedProducts);
                      
                      // Save to localStorage user data
                      const updatedUserData = { ...currentUserData, products: updatedProducts };
                      localStorage.setItem('user', JSON.stringify(updatedUserData));
                      setUserData(updatedUserData);
                      
                      // Update allShops for customers to see
                      const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                      const shopIndex = allShops.findIndex((s: any) => s.email === currentUserData.email);
                      
                      if (shopIndex !== -1) {
                        allShops[shopIndex] = {
                          ...allShops[shopIndex],
                          products: updatedProducts
                        };
                        localStorage.setItem('allShops', JSON.stringify(allShops));
                      }
                      
                      alert(`Product "${editingProduct.name}" updated successfully!`);
                      setShowEditProductModal(false);
                      setEditingProduct(null);
                    } else {
                      alert('Please fill in all required fields (Name, Price, Category, Stock)');
                    }
                  }}
                >
                  Update Product
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    setShowEditProductModal(false);
                    setEditingProduct(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <h3 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                Add New Product
              </h3>
              <button
                onClick={() => {
                  setShowAddProductModal(false);
                  setNewProduct({ name: '', price: '', category: '', description: '', image: '', stock: '' });
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g., Organic Apples"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="99.00"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    placeholder="50"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category *
                </label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select a category</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Home & Garden">Home & Garden</option>
                  <option value="Health & Beauty">Health & Beauty</option>
                  <option value="Sports">Sports</option>
                  <option value="Books">Books</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Describe your product..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="text"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
                {newProduct.image && (
                  <div className="mt-2">
                    <img
                      src={newProduct.image}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Invalid+URL';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    if (newProduct.name && newProduct.price && newProduct.category && newProduct.stock) {
                      // Get fresh user data
                      const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
                      
                      // Create product object with ID
                      const productToAdd = {
                        id: Date.now(),
                        name: newProduct.name,
                        price: newProduct.price,
                        category: newProduct.category,
                        description: newProduct.description,
                        image: newProduct.image || 'https://via.placeholder.com/300?text=No+Image',
                        stock: parseInt(newProduct.stock),
                        shop: currentUserData.shopName || 'My Shop',
                      };
                      
                      // Add to products state
                      const updatedProducts = [...(currentUserData.products || []), productToAdd];
                      setProducts(updatedProducts);
                      
                      // Save to localStorage user data
                      const updatedUserData = { ...currentUserData, products: updatedProducts };
                      localStorage.setItem('user', JSON.stringify(updatedUserData));
                      setUserData(updatedUserData);
                      
                      // Update allShops for customers to see
                      const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                      const shopIndex = allShops.findIndex((s: any) => s.email === currentUserData.email);
                      
                      if (shopIndex !== -1) {
                        // Update existing shop
                        allShops[shopIndex] = {
                          ...allShops[shopIndex],
                          products: updatedProducts
                        };
                        localStorage.setItem('allShops', JSON.stringify(allShops));
                      } else {
                        // If shop doesn't exist in allShops, create it
                        const newShop = {
                          id: currentUserData.id || Date.now(),
                          name: currentUserData.shopName || 'My Shop',
                          shopName: currentUserData.shopName || 'My Shop',
                          category: currentUserData.businessType || 'Retail',
                          distance: '0.5 mi',
                          rating: 4.8,
                          image: '🏪',
                          email: currentUserData.email,
                          phone: currentUserData.phone || '+91 8076256057',
                          description: currentUserData.description || 'Welcome to our shop!',
                          address: currentUserData.address || '123 Main Street',
                          acceptVolunteers: currentUserData.acceptVolunteers || false,
                          volunteerPositions: currentUserData.volunteerPositions || [],
                          volunteerJobs: currentUserData.volunteerJobs || [],
                          enableSpinWheel: currentUserData.enableSpinWheel || false,
                          wheelDiscounts: currentUserData.wheelDiscounts || [],
                          products: updatedProducts,
                          userType: 'shop_owner'
                        };
                        allShops.push(newShop);
                        localStorage.setItem('allShops', JSON.stringify(allShops));
                      }
                      
                      alert(`Product "${newProduct.name}" added successfully!`);
                      setShowAddProductModal(false);
                      setNewProduct({ name: '', price: '', category: '', description: '', image: '', stock: '' });
                    } else {
                      alert('Please fill in all required fields (Name, Price, Category, Stock)');
                    }
                  }}
                >
                  Add Product
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    setShowAddProductModal(false);
                    setNewProduct({ name: '', price: '', category: '', description: '', image: '', stock: '' });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Job Posting Modal */}
      {showAddJobModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <h3 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                Add Volunteer Job Posting
              </h3>
              <button
                onClick={() => {
                  setShowAddJobModal(false);
                  setNewJob({ position: '', salary: '', requirements: '', schedule: '', duration: '' });
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Position / Job Title *
                </label>
                <select
                  value={newJob.position}
                  onChange={(e) => setNewJob({ ...newJob, position: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select position</option>
                  <option value="Delivery Partner">Delivery Partner</option>
                  <option value="Shop Helper">Shop Helper</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Store Manager">Store Manager</option>
                  <option value="Inventory Manager">Inventory Manager</option>
                  <option value="Customer Service">Customer Service</option>
                  <option value="Packaging Staff">Packaging Staff</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Salary (₹ per hour) *
                </label>
                <input
                  type="number"
                  value={newJob.salary}
                  onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                  placeholder="e.g., 150"
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Work Schedule *
                </label>
                <input
                  type="text"
                  value={newJob.schedule}
                  onChange={(e) => setNewJob({ ...newJob, schedule: e.target.value })}
                  placeholder="e.g., Monday-Friday, 9 AM - 5 PM"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Contract Duration
                </label>
                <input
                  type="text"
                  value={newJob.duration}
                  onChange={(e) => setNewJob({ ...newJob, duration: e.target.value })}
                  placeholder="e.g., 3 months, 6 months, Flexible"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Requirements / Skills
                </label>
                <textarea
                  value={newJob.requirements}
                  onChange={(e) => setNewJob({ ...newJob, requirements: e.target.value })}
                  placeholder="Describe required skills, experience, or qualifications..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    if (newJob.position && newJob.salary && newJob.schedule) {
                      // Get fresh user data
                      const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
                      
                      const jobToAdd = {
                        id: Date.now(),
                        position: newJob.position,
                        salary: newJob.salary,
                        schedule: newJob.schedule,
                        duration: newJob.duration || 'Flexible',
                        requirements: newJob.requirements || 'No specific requirements',
                      };
                      
                      const updatedJobs = [...(currentUserData.volunteerJobs || []), jobToAdd];
                      
                      // Update state
                      setShopSettings({...shopSettings, volunteerJobs: updatedJobs});
                      
                      // Save to localStorage immediately
                      const updatedUserData = { ...currentUserData, volunteerJobs: updatedJobs };
                      localStorage.setItem('user', JSON.stringify(updatedUserData));
                      setUserData(updatedUserData);
                      
                      // Update allShops for customers to see
                      const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                      const shopIndex = allShops.findIndex((s: any) => s.email === currentUserData.email);
                      
                      if (shopIndex !== -1) {
                        allShops[shopIndex].volunteerJobs = updatedJobs;
                        allShops[shopIndex].acceptVolunteers = true;
                        localStorage.setItem('allShops', JSON.stringify(allShops));
                      }
                      
                      alert(`Job posting "${newJob.position}" added and saved successfully!`);
                      setShowAddJobModal(false);
                      setNewJob({ position: '', salary: '', requirements: '', schedule: '', duration: '' });
                    } else {
                      alert('Please fill in all required fields (Position, Salary, Schedule)');
                    }
                  }}
                >
                  Add Job Posting
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    setShowAddJobModal(false);
                    setNewJob({ position: '', salary: '', requirements: '', schedule: '', duration: '' });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Room Modal */}
      {showCreateRoomModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Create New Chat Room</h3>
              <button
                onClick={() => {
                  setShowCreateRoomModal(false);
                  setNewRoomName('');
                  setNewRoomDescription('');
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Room Name
                </label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="e.g., Product Discussion, Local Events"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={newRoomDescription}
                  onChange={(e) => setNewRoomDescription(e.target.value)}
                  placeholder="Brief description of this chat room"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    if (newRoomName.trim()) {
                      const newRoom = {
                        id: Date.now().toString(),
                        name: newRoomName,
                        description: newRoomDescription || 'Custom chat room',
                        initials: newRoomName.substring(0, 2).toUpperCase(),
                        color: 'from-orange-500 to-pink-500'
                      };
                      const updatedRooms = [...customRooms, newRoom];
                      setCustomRooms(updatedRooms);
                      localStorage.setItem('customChatRooms', JSON.stringify(updatedRooms));
                      setActiveRoom(newRoom.id as any);
                      alert(`✅ Chat room "${newRoomName}" created successfully!`);
                      setShowCreateRoomModal(false);
                      setNewRoomName('');
                      setNewRoomDescription('');
                    } else {
                      alert('Please enter a room name');
                    }
                  }}
                >
                  Create Room
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    setShowCreateRoomModal(false);
                    setNewRoomName('');
                    setNewRoomDescription('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Members Modal */}
      {showAddMembersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add Members to {activeRoom === 'general' ? 'General Chat' : 'Shop Owners'}</h3>
              <button
                onClick={() => {
                  setShowAddMembersModal(false);
                  setSelectedMembers([]);
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Select shop owners to invite to this chat room
            </p>

            <div className="space-y-2 mb-6">
              {(() => {
                const allShops = JSON.parse(localStorage.getItem('allShops') || '[]');
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                
                // Filter to only shop owners (not current user)
                const otherShopOwners = allShops.filter((shop: any) => 
                  shop.email !== currentUser.email && shop.userType === 'shop_owner'
                );
                
                if (otherShopOwners.length === 0) {
                  return (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                      No other shop owners available to add
                    </p>
                  );
                }
                
                return otherShopOwners.map((shop: any) => (
                  <label
                    key={shop.email}
                    className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(shop.email)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedMembers([...selectedMembers, shop.email]);
                        } else {
                          setSelectedMembers(selectedMembers.filter(email => email !== shop.email));
                        }
                      }}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <div className="flex items-center gap-2 flex-1">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                        {shop.shopName?.substring(0, 2).toUpperCase() || 'SO'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{shop.shopName || 'Shop Owner'}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{shop.email}</p>
                      </div>
                    </div>
                  </label>
                ));
              })()}
            </div>

            <div className="flex gap-3">
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  if (selectedMembers.length > 0) {
                    alert(`✅ ${selectedMembers.length} shop owner(s) added to the chat!\\n\\nThey will be notified and can now participate in conversations.`);
                    setShowAddMembersModal(false);
                    setSelectedMembers([]);
                  } else {
                    alert('Please select at least one shop owner to add');
                  }
                }}
              >
                Add {selectedMembers.length > 0 ? `(${selectedMembers.length})` : ''}
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  setShowAddMembersModal(false);
                  setSelectedMembers([]);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Bill Details Modal */}
      {showBillDetailsModal && selectedBill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Bill Details</h3>
              <button
                onClick={() => {
                  setShowBillDetailsModal(false);
                  setSelectedBill(null);
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Bill Header */}
            <div className="bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-lg p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">{selectedBill.shopName}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedBill.billNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">₹{selectedBill.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Total Amount</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Customer</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedBill.customerName}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">📱 {selectedBill.customerPhone}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Date & Time</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedBill.date}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{selectedBill.time}</p>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Items Purchased</h5>
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Item</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Qty</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Price</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {selectedBill.items.map((item: any, index: number) => (
                      <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{item.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 text-center">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 text-right">₹{item.price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white text-right">₹{(item.quantity * item.price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white text-right">Grand Total:</td>
                      <td className="px-4 py-3 text-lg font-bold text-primary-600 dark:text-primary-400 text-right">₹{selectedBill.total.toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  const billText = `*${selectedBill.shopName}*\\n*Bill #${selectedBill.billNumber}*\\n\\nCustomer: ${selectedBill.customerName}\\nDate: ${selectedBill.date} ${selectedBill.time}\\n\\n*Items:*\\n${selectedBill.items.map((item: any) => `${item.name} x${item.quantity} @ ₹${item.price} = ₹${(item.quantity * item.price).toFixed(2)}`).join('\\n')}\\n\\n*Total: ₹${selectedBill.total.toFixed(2)}*\\n\\nThank you for shopping with us! 🛍️`;
                  const whatsappUrl = `https://wa.me/${selectedBill.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(billText)}`;
                  window.open(whatsappUrl, '_blank');
                }}
              >
                📱 Send to WhatsApp
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowBillDetailsModal(false);
                  setSelectedBill(null);
                }}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Shop Owner Membership Benefits Modal */}
      {showMembershipModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">⭐ Business Membership Perks</h3>
              <button
                onClick={() => setShowMembershipModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Upgrade your shop to unlock powerful features and grow your business faster!
            </p>

            {/* Membership Tiers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Basic Plan */}
              <div className="border-2 border-gray-300 dark:border-gray-600 rounded-lg p-5">
                <div className="text-center mb-4">
                  <span className="text-4xl">🏪</span>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-2">Basic</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Free Forever</p>
                </div>
                <ul className="space-y-2 mb-4">
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Up to 25 products</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Basic analytics</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>E-billing system</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Community chat</span>
                  </li>
                </ul>
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">Current Plan</p>
              </div>

              {/* Professional Plan */}
              <div className="border-2 border-primary-500 dark:border-primary-400 rounded-lg p-5 relative overflow-hidden shadow-lg">
                <div className="absolute top-0 right-0 bg-primary-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                  POPULAR
                </div>
                <div className="text-center mb-4">
                  <span className="text-4xl">🚀</span>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-2">Professional</h4>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">₹499/mo</p>
                </div>
                <ul className="space-y-2 mb-4">
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span><strong>Unlimited products</strong></span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Advanced analytics & reports</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Priority listing in search</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Featured shop badge</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Promotional campaigns</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>WhatsApp integration</span>
                  </li>
                </ul>
                <Button variant="primary" fullWidth>
                  Upgrade Now
                </Button>
              </div>

              {/* Enterprise Plan */}
              <div className="border-2 border-accent-500 dark:border-accent-400 rounded-lg p-5">
                <div className="text-center mb-4">
                  <span className="text-4xl">👑</span>
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-2">Enterprise</h4>
                  <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mt-1">₹999/mo</p>
                </div>
                <ul className="space-y-2 mb-4">
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span><strong>Everything in Pro</strong></span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Multiple shop locations</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Dedicated account manager</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Custom branding</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>API access</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-success-500 mt-0.5">✓</span>
                    <span>Priority support 24/7</span>
                  </li>
                </ul>
                <Button variant="outline" fullWidth>
                  Contact Sales
                </Button>
              </div>
            </div>

            {/* Feature Comparison */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-5 mb-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">📊 Feature Comparison</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 text-gray-600 dark:text-gray-400">Feature</th>
                      <th className="text-center py-2 text-gray-600 dark:text-gray-400">Basic</th>
                      <th className="text-center py-2 text-gray-600 dark:text-gray-400">Professional</th>
                      <th className="text-center py-2 text-gray-600 dark:text-gray-400">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    <tr>
                      <td className="py-2 text-gray-900 dark:text-white">Product Listings</td>
                      <td className="text-center">25</td>
                      <td className="text-center font-semibold text-primary-600">Unlimited</td>
                      <td className="text-center font-semibold text-accent-600">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-gray-900 dark:text-white">Analytics Dashboard</td>
                      <td className="text-center">Basic</td>
                      <td className="text-center font-semibold text-primary-600">Advanced</td>
                      <td className="text-center font-semibold text-accent-600">Premium</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-gray-900 dark:text-white">Marketing Tools</td>
                      <td className="text-center">❌</td>
                      <td className="text-center text-success-500">✓</td>
                      <td className="text-center text-success-500">✓</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-gray-900 dark:text-white">Customer Support</td>
                      <td className="text-center">Email</td>
                      <td className="text-center">Priority</td>
                      <td className="text-center font-semibold text-accent-600">24/7</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Benefits for Shop Owners */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-start gap-3 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">📈</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm mb-1">Grow Your Revenue</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Pro members see 3x more sales on average</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-success-50 dark:bg-success-900/20 rounded-lg">
                <div className="w-10 h-10 bg-success-100 dark:bg-success-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">🎯</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm mb-1">Reach More Customers</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Get featured in top search results</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-accent-50 dark:bg-accent-900/20 rounded-lg">
                <div className="w-10 h-10 bg-accent-100 dark:bg-accent-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">⚡</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm mb-1">Save Time</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Automated tools to manage your business</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">💡</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm mb-1">Smart Insights</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Data-driven recommendations to optimize sales</p>
                </div>
              </div>
            </div>

            {/* Special Offer */}
            <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-lg p-5 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-lg mb-1">🎉 Limited Time Offer!</p>
                  <p className="text-sm opacity-90">Get 2 months FREE when you upgrade to Professional annually</p>
                </div>
                <Button
                  variant="outline"
                  className="bg-white text-primary-600 border-white hover:bg-gray-100"
                  onClick={() => {
                    alert('🎉 Membership upgrade coming soon! You\'ll be able to unlock all premium features.');
                    setShowMembershipModal(false);
                  }}
                >
                  Claim Offer
                </Button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setShowMembershipModal(false)}
              >
                Maybe Later
              </Button>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  alert('🚀 Membership upgrade feature coming soon! Premium features will help you grow your business faster.');
                  setShowMembershipModal(false);
                }}
              >
                Upgrade to Pro
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
