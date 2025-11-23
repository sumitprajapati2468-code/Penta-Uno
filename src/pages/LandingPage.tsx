import { Button } from '../components/ui';
import {
  ShopIcon,
  UserIcon,
  CheckIcon,
  SparklesIcon,
  ArrowRightIcon,
} from '../assets/icons';

interface LandingPageProps {
  onNavigateToAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToAuth }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-accent-600 rounded-xl flex items-center justify-center">
                <ShopIcon className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                Retail Rendevous
              </h1>
            </div>
            <Button onClick={onNavigateToAuth} variant="primary">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-28">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full text-primary-700 dark:text-primary-300 text-sm font-medium mb-6 animate-slide-up">
            <SparklesIcon className="w-4 h-4" />
            <span>Connecting Local Communities</span>
          </div>

          <h2 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-gray-900 dark:text-white mb-6 leading-tight animate-slide-up text-balance">
            Retail Rendevous
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-600">
              Where Local Shops & Shoppers Meet
            </span>
          </h2>

          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-10 max-w-3xl mx-auto animate-slide-up text-balance">
            Discover nearby stores, manage your storefront, and build loyalty — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up">
            <Button
              onClick={onNavigateToAuth}
              variant="primary"
              size="lg"
              rightIcon={<ArrowRightIcon className="w-5 h-5" />}
            >
              Start Shopping
            </Button>
            <Button
              onClick={onNavigateToAuth}
              variant="outline"
              size="lg"
            >
              List Your Shop
            </Button>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <CheckIcon className="w-5 h-5 text-success-600" />
              <span>Free to Join</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckIcon className="w-5 h-5 text-success-600" />
              <span>Local First</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckIcon className="w-5 h-5 text-success-600" />
              <span>Secure Payments</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white mb-4">
            Built for Everyone
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Whether you're a shop owner or a customer, we've got you covered
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Shop Owner Features */}
          <div className="card p-8 border-2 border-primary-200 dark:border-primary-800 hover:shadow-card-hover transition-all">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl flex items-center justify-center mb-6">
              <ShopIcon className="w-8 h-8 text-white" />
            </div>
            <h4 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-4">
              For Shop Owners
            </h4>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Manage inventory, orders & payouts with powerful tools designed for local businesses
            </p>
            <ul className="space-y-3">
              {[
                'Easy inventory management',
                'Real-time order tracking',
                'Analytics & insights',
                'Customer engagement tools',
                'Secure payment processing',
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckIcon className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>
            <Button
              onClick={onNavigateToAuth}
              variant="primary"
              fullWidth
              className="mt-8"
            >
              Start Selling
            </Button>
          </div>

          {/* Customer Features */}
          <div className="card p-8 border-2 border-accent-200 dark:border-accent-800 hover:shadow-card-hover transition-all">
            <div className="w-14 h-14 bg-gradient-to-br from-accent-600 to-accent-700 rounded-2xl flex items-center justify-center mb-6">
              <UserIcon className="w-8 h-8 text-white" />
            </div>
            <h4 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-4">
              For Customers
            </h4>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Browse deals, shop local, and order online from your favorite neighborhood stores
            </p>
            <ul className="space-y-3">
              {[
                'Discover nearby shops',
                'Exclusive local deals',
                'Save favorite products',
                'Track your orders',
                'Support local businesses',
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckIcon className="w-5 h-5 text-accent-600 dark:text-accent-400 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>
            <Button
              onClick={onNavigateToAuth}
              variant="secondary"
              fullWidth
              className="mt-8"
            >
              Start Shopping
            </Button>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-gray-50 dark:bg-gray-800/50 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-display font-bold text-gray-900 dark:text-white mb-4">
              Trusted by Local Communities
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Join thousands of shops and customers already using Penta Uno
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { number: '10,000+', label: 'Active Shops' },
              { number: '50,000+', label: 'Happy Customers' },
              { number: '100,000+', label: 'Orders Completed' },
              { number: '4.9/5', label: 'Average Rating' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl font-display font-bold text-primary-600 dark:text-primary-400 mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center card p-12 bg-gradient-to-br from-primary-600 to-accent-600">
          <h3 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
            Ready to Get Started?
          </h3>
          <p className="text-xl text-primary-50 mb-8 max-w-2xl mx-auto">
            Join Penta Uno today and become part of the local shopping revolution
          </p>
          <Button
            onClick={onNavigateToAuth}
            variant="outline"
            size="lg"
            className="bg-white text-primary-600 hover:bg-gray-50 border-0"
            rightIcon={<ArrowRightIcon className="w-5 h-5" />}
          >
            Get Started Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-accent-600 rounded-lg flex items-center justify-center">
                  <ShopIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-display font-bold text-gray-900 dark:text-white">
                  Retail Rendevous
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Connecting local shops with their communities
              </p>
            </div>

            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-4">
                For Shops
              </h5>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Start Selling</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Resources</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-4">
                For Customers
              </h5>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Browse Shops</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">How It Works</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Support</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-4">
                Company
              </h5>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-gray-200 dark:border-gray-700 text-center text-sm text-gray-600 dark:text-gray-400">
            <p>&copy; 2025 Penta Uno. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
