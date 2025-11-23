# Retail Rendevous

**Where Local Shops & Shoppers Meet**

A modern, accessible web marketplace that connects local shops with their communities. Built with React, TypeScript, and Tailwind CSS.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

---

## 🎯 Overview

Retail Rendevous is a dual-user marketplace platform designed for:
- **Shop Owners**: Manage inventory, track orders, view analytics, and grow their business
- **Customers**: Discover local shops, browse products, save favorites, and order online

### Key Features

- ✨ **Dual Authentication Gateway** - Clear separation between shop owner and customer login flows
- 🎨 **Modern Design System** - Built with Tailwind CSS, custom color palettes, and dark mode support
- ♿ **Accessibility First** - WCAG AA compliant with keyboard navigation and screen reader support
- 📱 **Fully Responsive** - Optimized for mobile, tablet, and desktop experiences
- 🚀 **Performance Optimized** - Lazy loading, code splitting, and lightweight bundle size
- 🎭 **Micro-interactions** - Delightful animations and transitions throughout

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Clone the repository (or extract from zip)
cd retail-rendevous

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:3000`

---

## 📁 Project Structure

```
retail-rendevous/
├── src/
│   ├── assets/
│   │   └── icons/           # SVG icon components
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Toast.tsx
│   │   │   └── index.ts
│   │   └── layout/          # Layout components (future)
│   ├── pages/               # Page components
│   │   ├── LandingPage.tsx
│   │   ├── AuthGateway.tsx
│   │   ├── ShopOwnerDashboard.tsx
│   │   └── CustomerDashboard.tsx
│   ├── hooks/               # Custom React hooks (future)
│   ├── types/               # TypeScript type definitions (future)
│   ├── utils/               # Utility functions (future)
│   ├── App.tsx              # Root application component
│   ├── main.tsx             # Application entry point
│   └── style.css            # Global styles & Tailwind config
├── public/                  # Static assets
├── index.html               # HTML entry point
├── tailwind.config.js       # Tailwind configuration
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite build configuration
└── package.json             # Project dependencies
```

---

## 🎨 Design System

### Color Palette

**Primary (Blue)**
- Used for shop owner elements and primary actions
- Shades: 50, 100, 200, 300, 400, 500, 600, 700, 800, 900

**Accent (Purple/Magenta)**
- Used for customer elements and secondary actions
- Shades: 50, 100, 200, 300, 400, 500, 600, 700, 800, 900

**Success (Green)** - Positive feedback and completed states
**Error (Red)** - Errors and warnings
**Neutrals (Gray)** - Text, borders, backgrounds

### Typography

- **Display Font**: Poppins (600, 700, 800) - Used for headings
- **Body Font**: Inter (300, 400, 500, 600, 700) - Used for text

### Dark Mode

Toggle between light and dark mode using the `dark` class on the `<html>` element:

```javascript
// Enable dark mode
document.documentElement.classList.add('dark');

// Disable dark mode
document.documentElement.classList.remove('dark');
```

---

## 🧩 Component Library

### Button

```tsx
import { Button } from './components/ui';

<Button variant="primary" size="lg" onClick={handleClick}>
  Click Me
</Button>

// Variants: primary, secondary, outline, ghost, danger
// Sizes: sm, md, lg
// Props: loading, fullWidth, leftIcon, rightIcon
```

### Card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './components/ui';

<Card padding="md" hoverable>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content here</CardContent>
</Card>
```

### Input

```tsx
import { Input } from './components/ui';

<Input
  type="email"
  label="Email"
  placeholder="you@example.com"
  error="Invalid email"
  fullWidth
/>
```

### Modal

```tsx
import { Modal, ModalFooter } from './components/ui';

<Modal isOpen={open} onClose={() => setOpen(false)} title="Modal Title">
  <p>Modal content</p>
  <ModalFooter>
    <Button onClick={() => setOpen(false)}>Close</Button>
  </ModalFooter>
</Modal>
```

### Toast Notifications

```tsx
import { useToast } from './components/ui';

const { showToast } = useToast();

showToast('Success!', 'success');
showToast('Error occurred', 'error');
showToast('Info message', 'info');
showToast('Warning', 'warning');
```

---

## 🔐 Authentication Flow

### Current Implementation (Prototype)

The authentication is **mocked** for demonstration purposes. In production, you'll need to integrate with a real backend API.

**Mock Login Flow:**
1. User chooses Shop Owner or Customer
2. Fills in email/password
3. Simulated API call (1.5s delay)
4. Redirects to appropriate dashboard

### API Contract (for Backend Integration)

```typescript
// Login endpoint
POST /api/auth/login
Request: {
  role: "owner" | "customer",
  email: string,
  password: string
}
Response: {
  token: string,
  user: {
    id: string,
    email: string,
    role: "owner" | "customer",
    name: string,
    // ... other user fields
  }
}

// Get current user
GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }
Response: {
  user: { ... }
}

// Logout
POST /api/auth/logout
Headers: { Authorization: "Bearer <token>" }
```

---

## 📱 Pages & Routes

### Landing Page
- Hero section with value proposition
- Feature cards for Shop Owners and Customers
- Trust/social proof statistics
- Call-to-action sections
- Footer with links

### Auth Gateway
- **Choose Mode**: Side-by-side cards for Shop Owner vs Customer
- **Shop Owner Login**: Dedicated login form with shop-specific branding
- **Customer Login**: Dedicated login form with customer-specific branding
- **Signup Flows**: Separate registration for both user types
- **Forgot Password**: Modal for password reset

### Shop Owner Dashboard
- **Overview**: Stats, quick actions, recent orders
- **Products**: Product catalog management (placeholder)
- **Orders**: Order management interface (placeholder)
- **Analytics**: Business insights (placeholder)
- Responsive sidebar navigation
- Mobile-friendly menu

### Customer Dashboard
- **Discover**: Featured shops, nearby businesses
- **Nearby Shops**: Browse local stores
- **My Orders**: Order history and tracking
- **Saved Items**: Favorite products
- Search functionality
- Shopping cart indicator

---

## ♿ Accessibility Features

- **Keyboard Navigation**: Full keyboard support with visible focus states
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Color Contrast**: WCAG AA compliant contrast ratios
- **Focus Management**: Logical tab order and focus trapping in modals
- **Skip Links**: (Future) Quick navigation to main content
- **Alt Text**: All images and icons have descriptive alternatives

### Testing Accessibility

```bash
# Install axe-core for accessibility testing
npm install -D @axe-core/react

# Run accessibility checks in development
# (Add to your development workflow)
```

---

## 🎯 Performance Optimizations

- **Code Splitting**: Dynamic imports for route-based splitting (future)
- **Lazy Loading**: Images and components loaded on demand
- **Optimized Assets**: SVG icons instead of icon fonts
- **CSS Purging**: Tailwind removes unused styles in production
- **Bundle Analysis**: Use `npm run build -- --analyze` (after adding plugin)

### Build Size Targets

- Initial JS bundle: < 200KB (gzipped)
- CSS bundle: < 50KB (gzipped)
- First Contentful Paint: < 2s on 3G
- Time to Interactive: < 3.5s on 3G

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root:

```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Retail Rendevous
VITE_ENABLE_ANALYTICS=false
```

Access in code:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

### Tailwind Customization

Edit `tailwind.config.js` to customize:
- Color palette
- Typography scales
- Spacing system
- Breakpoints
- Animations

---

## 🧪 Testing (Future Implementation)

```bash
# Unit tests with Vitest
npm run test

# E2E tests with Playwright
npm run test:e2e

# Accessibility tests
npm run test:a11y
```

---

## 📦 Deployment

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

### Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to GitHub Pages

```bash
# Add to package.json
"homepage": "https://yourusername.github.io/retail-rendevous"

# Install gh-pages
npm install -D gh-pages

# Add deploy script
"deploy": "npm run build && gh-pages -d dist"

# Deploy
npm run deploy
```

---

## 🛣️ Roadmap

### Phase 1: MVP (Current)
- [x] Landing page
- [x] Auth gateway
- [x] Shop owner dashboard (basic)
- [x] Customer dashboard (basic)
- [x] Component library
- [x] Dark mode support

### Phase 2: Core Features
- [ ] Real authentication integration
- [ ] Product catalog CRUD
- [ ] Order management system
- [ ] Search & filtering
- [ ] Shopping cart functionality

### Phase 3: Advanced Features
- [ ] Real-time notifications
- [ ] Payment integration (Stripe)
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] Progressive Web App (PWA)

### Phase 4: Enhancements
- [ ] Mobile apps (React Native)
- [ ] Advanced analytics
- [ ] Marketing tools
- [ ] API for third-party integrations

---

## 🤝 Contributing

(For internal development team)

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Commit your changes: `git commit -m 'Add amazing feature'`
3. Push to the branch: `git push origin feature/amazing-feature`
4. Open a Pull Request

### Code Style

- Use TypeScript for type safety
- Follow ESLint rules (add `.eslintrc` for team standards)
- Use Prettier for formatting
- Write semantic, accessible HTML
- Keep components small and focused

---

## 📄 License

MIT License - feel free to use this project for commercial or personal purposes.

---

## 📞 Support & Contact

For questions or support:
- **Documentation**: See this README and inline code comments
- **Issues**: Open an issue in the project repository
- **Email**: support@retailrendevous.com (placeholder)

---

## 🙏 Acknowledgments

- Design inspiration from modern marketplace platforms
- Icons from Heroicons (via inline SVG)
- Built with [Vite](https://vitejs.dev/), [React](https://react.dev/), and [Tailwind CSS](https://tailwindcss.com/)

---

**Built with ❤️ for local communities**
