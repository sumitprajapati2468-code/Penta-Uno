import { useState } from 'react';
import { ToastProvider } from './components/ui';
import { LandingPage } from './pages/LandingPage';
import { AuthGateway } from './pages/AuthGateway';
import { ShopOwnerDashboard } from './pages/ShopOwnerDashboard';
import { CustomerDashboard } from './pages/CustomerDashboard';

type AppState = 'landing' | 'auth' | 'owner-dashboard' | 'customer-dashboard';

function App() {
  const [appState, setAppState] = useState<AppState>(() => {
    // Check localStorage for saved user session
    const savedUser = localStorage.getItem('user');
    const sessionExpiry = localStorage.getItem('sessionExpiry');
    
    if (savedUser && sessionExpiry) {
      try {
        const expiryTime = parseInt(sessionExpiry);
        const currentTime = new Date().getTime();
        
        // Check if session is still valid
        if (currentTime < expiryTime) {
          const user = JSON.parse(savedUser);
          if (user.role === 'owner') return 'owner-dashboard';
          if (user.role === 'customer') return 'customer-dashboard';
        } else {
          // Session expired, clear localStorage
          localStorage.removeItem('user');
          localStorage.removeItem('sessionExpiry');
        }
      } catch (e) {
        console.error('Failed to parse saved user:', e);
        localStorage.removeItem('user');
        localStorage.removeItem('sessionExpiry');
      }
    }
    return 'auth';
  });

  const handleLoginSuccess = (role: 'owner' | 'customer') => {
    setAppState(role === 'owner' ? 'owner-dashboard' : 'customer-dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('sessionExpiry');
    setAppState('auth');
  };

  return (
    <ToastProvider>
      <div className="app">
        {appState === 'landing' && (
          <LandingPage onNavigateToAuth={() => setAppState('auth')} />
        )}
        
        {appState === 'auth' && (
          <AuthGateway
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        
        {appState === 'owner-dashboard' && (
          <ShopOwnerDashboard onLogout={handleLogout} />
        )}
        
        {appState === 'customer-dashboard' && (
          <CustomerDashboard onLogout={handleLogout} />
        )}
      </div>
    </ToastProvider>
  );
}

export default App;
