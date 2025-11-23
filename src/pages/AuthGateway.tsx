import React, { useState } from 'react';
import { Button, Input, Modal, ModalFooter, Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui';
import { ShopIcon, UserIcon, ArrowRightIcon } from '../assets/icons';
import { shopOwnerAuth, customerAuth } from '../services/auth';

interface AuthGatewayProps {
  onLoginSuccess: (role: 'owner' | 'customer') => void;
}

type AuthMode = 'choose' | 'owner-login' | 'customer-login' | 'owner-signup' | 'customer-signup';

export const AuthGateway: React.FC<AuthGatewayProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('choose');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordRole, setForgotPasswordRole] = useState<'owner' | 'customer'>('owner');
  const [showPassword, setShowPassword] = useState(false);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleLogin = async (role: 'owner' | 'customer') => {
    setLoading(true);
    setError('');

    try {
      let result;
      
      if (role === 'owner') {
        result = await shopOwnerAuth.login({ email, password });
      } else {
        result = await customerAuth.login({ email, password });
      }

      if (result.success) {
        // Check for existing user data in localStorage to preserve products
        const existingUserData = JSON.parse(localStorage.getItem('user') || '{}');
        
        // Store user data in localStorage, preserving products if they exist
        const userData = {
          ...result.user,
          products: result.user.products || existingUserData.products || [],
          rememberMe,
          loginTime: new Date().getTime(),
        };
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Update shopOwners registry
        if (role === 'owner') {
          const shopOwners = JSON.parse(localStorage.getItem('shopOwners') || '{}');
          shopOwners[userData.email] = userData;
          localStorage.setItem('shopOwners', JSON.stringify(shopOwners));
        }
        
        // If remember me is checked, save for 30 days, else session only
        if (rememberMe) {
          localStorage.setItem('sessionExpiry', String(new Date().getTime() + 30 * 24 * 60 * 60 * 1000));
        } else {
          localStorage.setItem('sessionExpiry', String(new Date().getTime() + 24 * 60 * 60 * 1000)); // 1 day
        }
        
        onLoginSuccess(role);
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (role: 'owner' | 'customer') => {
    setLoading(true);
    setError('');

    try {
      let result;
      
      if (role === 'owner') {
        result = await shopOwnerAuth.signup({
          email,
          password,
          shopName,
          fullName: fullName || undefined,
        });
      } else {
        result = await customerAuth.signup({
          email,
          password,
          fullName: fullName || undefined,
        });
      }

      if (result.success) {
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(result.user));
        onLoginSuccess(role);
      } else {
        setError(result.error || 'Signup failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Signup error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Generate a password reset token
      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const expiryTime = new Date().getTime() + 60 * 60 * 1000; // 1 hour

      // Store reset token in localStorage (in production, this should be sent via email)
      const resetData = {
        email: resetEmail,
        token: resetToken,
        role: forgotPasswordRole,
        expiry: expiryTime,
      };
      
      localStorage.setItem('passwordReset_' + resetEmail, JSON.stringify(resetData));
      
      setResetSuccess(true);
      setError('');
      
      // In production, you would send an email here
      console.log('Password reset link (simulated):', `${window.location.origin}/reset-password?token=${resetToken}&email=${resetEmail}`);
      
      setTimeout(() => {
        setShowForgotPassword(false);
        setResetSuccess(false);
        setResetEmail('');
      }, 3000);
    } catch (err) {
      setError('Failed to send reset link. Please try again.');
      console.error('Password reset error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'choose') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12 animate-slide-up">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 dark:text-white mb-4">
              Welcome to Penta Uno
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Choose how you'd like to continue
            </p>
          </div>

          {/* Login Choice Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Shop Owner Card */}
            <Card
              hoverable
              onClick={() => setMode('owner-login')}
              className="cursor-pointer border-2 border-primary-200 dark:border-primary-800 hover:border-primary-400 dark:hover:border-primary-600 transition-all animate-slide-up"
              padding="lg"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-600 to-primary-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <ShopIcon className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-3">
                  Shop Owner Login
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Manage inventory, orders & payouts
                </p>
                <ul className="text-left space-y-2 mb-8 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <span className="text-primary-600 dark:text-primary-400 mt-1">✓</span>
                    <span>Track orders and sales in real-time</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-600 dark:text-primary-400 mt-1">✓</span>
                    <span>Manage your product catalog</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary-600 dark:text-primary-400 mt-1">✓</span>
                    <span>View analytics and insights</span>
                  </li>
                </ul>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                >
                  Continue as Shop Owner
                </Button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMode('owner-signup');
                  }}
                  className="mt-4 text-sm text-primary-600 dark:text-primary-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Don't have an account? Sign up
                </button>
              </div>
            </Card>

            {/* Customer Card */}
            <Card
              hoverable
              onClick={() => setMode('customer-login')}
              className="cursor-pointer border-2 border-accent-200 dark:border-accent-800 hover:border-accent-400 dark:hover:border-accent-600 transition-all animate-slide-up"
              padding="lg"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-accent-600 to-accent-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <UserIcon className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-3">
                  Customer Login
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Browse deals, shop local, and order online
                </p>
                <ul className="text-left space-y-2 mb-8 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <span className="text-accent-600 dark:text-accent-400 mt-1">✓</span>
                    <span>Discover nearby local shops</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-600 dark:text-accent-400 mt-1">✓</span>
                    <span>Get exclusive deals and offers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-600 dark:text-accent-400 mt-1">✓</span>
                    <span>Save favorites and track orders</span>
                  </li>
                </ul>
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRightIcon className="w-5 h-5" />}
                >
                  Continue as Customer
                </Button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMode('customer-signup');
                  }}
                  className="mt-4 text-sm text-accent-600 dark:text-accent-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Don't have an account? Sign up
                </button>
              </div>
            </Card>
          </div>

          {/* Help Text */}
          <div className="text-center mt-8 text-sm text-gray-600 dark:text-gray-400">
            <p>
              Not sure which to choose?{' '}
              <a href="#" className="text-primary-600 dark:text-primary-400 hover:underline">
                Learn more about account types
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Shop Owner Login
  if (mode === 'owner-login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md animate-scale-in" padding="lg">
          <button
            onClick={() => setMode('choose')}
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6 transition-colors focus-ring rounded-lg px-3 py-2"
          >
            <ArrowRightIcon className="w-4 h-4 rotate-180" />
            <span>Back</span>
          </button>

          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShopIcon className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-center">Shop Owner Login</CardTitle>
            <CardDescription className="text-center">
              Access your shop dashboard
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg text-error-700 dark:text-error-400 text-sm">
                {error}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin('owner');
              }}
              className="space-y-4"
            >
              <Input
                type="email"
                label="Email Address"
                placeholder="owner@pentauno.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-2 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    className="rounded focus-ring" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="text-gray-700 dark:text-gray-300">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotPasswordRole('owner');
                    setShowForgotPassword(true);
                  }}
                  className="text-primary-600 dark:text-primary-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
              >
                Sign In
              </Button>

              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('owner-signup')}
                  className="text-primary-600 dark:text-primary-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Sign up as shop owner
                </button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Forgot Password Modal */}
        <Modal
          isOpen={showForgotPassword}
          onClose={() => {
            setShowForgotPassword(false);
            setResetSuccess(false);
            setResetEmail('');
            setError('');
          }}
          title="Reset Password"
          description={resetSuccess ? "Check your email for reset link" : "Enter your email address and we'll send you a reset link"}
        >
          {resetSuccess ? (
            <div className="py-6 text-center">
              <div className="w-16 h-16 bg-success-100 dark:bg-success-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-success-600 dark:text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-success-700 dark:text-success-400 font-medium mb-2">
                Reset link sent successfully!
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Check your email ({resetEmail}) for the password reset link.
              </p>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg text-error-700 dark:text-error-400 text-sm">
                  {error}
                </div>
              )}
              <Input
                type="email"
                label="Email Address"
                placeholder="owner@shop.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                fullWidth
              />
              <ModalFooter>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetEmail('');
                    setError('');
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="primary" 
                  onClick={handlePasswordReset}
                  loading={loading}
                >
                  Send Reset Link
                </Button>
              </ModalFooter>
            </>
          )}
        </Modal>
      </div>
    );
  }

  // Customer Login
  if (mode === 'customer-login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-accent-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md animate-scale-in" padding="lg">
          <button
            onClick={() => setMode('choose')}
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-accent-600 dark:hover:text-accent-400 mb-6 transition-colors focus-ring rounded-lg px-3 py-2"
          >
            <ArrowRightIcon className="w-4 h-4 rotate-180" />
            <span>Back</span>
          </button>

          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-accent-600 to-accent-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-center">Customer Login</CardTitle>
            <CardDescription className="text-center">
              Start shopping with local stores
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg text-error-700 dark:text-error-400 text-sm">
                {error}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin('customer');
              }}
              className="space-y-4"
            >
              <Input
                type="email"
                label="Email Address"
                placeholder="customer@pentauno.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-2 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent-500 dark:bg-gray-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    className="rounded focus-ring" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="text-gray-700 dark:text-gray-300">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotPasswordRole('customer');
                    setShowForgotPassword(true);
                  }}
                  className="text-accent-600 dark:text-accent-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                variant="secondary"
                size="lg"
                fullWidth
                loading={loading}
              >
                Sign In
              </Button>

              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('customer-signup')}
                  className="text-accent-600 dark:text-accent-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Sign up as customer
                </button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Forgot Password Modal */}
        <Modal
          isOpen={showForgotPassword}
          onClose={() => {
            setShowForgotPassword(false);
            setResetSuccess(false);
            setResetEmail('');
            setError('');
          }}
          title="Reset Password"
          description={resetSuccess ? "Check your email for reset link" : "Enter your email address and we'll send you a reset link"}
        >
          {resetSuccess ? (
            <div className="py-6 text-center">
              <div className="w-16 h-16 bg-success-100 dark:bg-success-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-success-600 dark:text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-success-700 dark:text-success-400 font-medium mb-2">
                Reset link sent successfully!
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Check your email ({resetEmail}) for the password reset link.
              </p>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg text-error-700 dark:text-error-400 text-sm">
                  {error}
                </div>
              )}
              <Input
                type="email"
                label="Email Address"
                placeholder="customer@email.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                fullWidth
              />
              <ModalFooter>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetEmail('');
                    setError('');
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={handlePasswordReset}
                  loading={loading}
                >
                  Send Reset Link
                </Button>
              </ModalFooter>
            </>
          )}
        </Modal>
      </div>
    );
  }

  // Shop Owner Signup
  if (mode === 'owner-signup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md animate-scale-in" padding="lg">
          <button
            onClick={() => setMode('choose')}
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6 transition-colors focus-ring rounded-lg px-3 py-2"
          >
            <ArrowRightIcon className="w-4 h-4 rotate-180" />
            <span>Back</span>
          </button>

          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShopIcon className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-center">Create Shop Account</CardTitle>
            <CardDescription className="text-center">
              Start selling with Penta Uno
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg text-error-700 dark:text-error-400 text-sm">
                {error}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSignup('owner');
              }}
              className="space-y-4"
            >
              <Input
                type="text"
                label="Full Name"
                placeholder="John Smith"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                fullWidth
              />
              <Input
                type="text"
                label="Shop Name"
                placeholder="Your Shop Name"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                required
                fullWidth
              />
              <Input
                type="email"
                label="Email Address"
                placeholder="owner@shop.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
              />
              <Input
                type="password"
                label="Password"
                placeholder="••••••••"
                helperText="Must be at least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
              >
                Create Account
              </Button>

              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('owner-login')}
                  className="text-primary-600 dark:text-primary-400 hover:underline focus-ring rounded px-2 py-1"
                >
                  Sign in
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Customer Signup
  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-scale-in" padding="lg">
        <button
          onClick={() => setMode('choose')}
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-accent-600 dark:hover:text-accent-400 mb-6 transition-colors focus-ring rounded-lg px-3 py-2"
        >
          <ArrowRightIcon className="w-4 h-4 rotate-180" />
          <span>Back</span>
        </button>

        <CardHeader>
          <div className="w-16 h-16 bg-gradient-to-br from-accent-600 to-accent-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserIcon className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-center">Create Customer Account</CardTitle>
          <CardDescription className="text-center">
            Join and start shopping local
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg text-error-700 dark:text-error-400 text-sm">
              {error}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSignup('customer');
            }}
            className="space-y-4"
          >
            <Input
              type="text"
              label="Full Name"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              fullWidth
            />
            <Input
              type="email"
              label="Email Address"
              placeholder="customer@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
            />
            <Input
              type="password"
              label="Password"
              placeholder="••••••••"
              helperText="Must be at least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              fullWidth
              loading={loading}
            >
              Create Account
            </Button>

            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('customer-login')}
                className="text-accent-600 dark:text-accent-400 hover:underline focus-ring rounded px-2 py-1"
              >
                Sign in
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
