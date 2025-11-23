# ⚡ Quick Start Guide

## Get Up and Running in 60 Seconds

### Step 1: Navigate to Project
```powershell
cd "c:\Users\Sumit\OneDrive\Documents\Saving Retail\retail-rendevous"
```

### Step 2: Install Dependencies (if not already done)
```powershell
npm install
```

### Step 3: Start Development Server
```powershell
# Enable script execution
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

# Start the dev server
npm run dev
```

### Step 4: Open in Browser
Navigate to: **http://localhost:3000**

---

## 🎮 Try It Out

### Landing Page → Auth
1. Click any "Get Started" button
2. You'll see two cards: **Shop Owner** and **Customer**

### Login as Shop Owner
1. Click "Shop Owner Login"
2. Enter any email (e.g., `owner@shop.com`)
3. Enter any password (e.g., `password123`)
4. Click "Sign In"
5. → See Shop Owner Dashboard

### Login as Customer
1. Click "Customer Login"  
2. Enter any email (e.g., `customer@email.com`)
3. Enter any password (e.g., `password123`)
4. Click "Sign In"
5. → See Customer Dashboard

### Explore Features
- Click sidebar menu items
- Check responsive design (resize browser)
- Try dark mode (add `dark` class to `<html>` in DevTools)
- Test keyboard navigation (Tab key)

---

## 📱 Test Responsive Design

**Desktop View** (> 1024px)
- Full sidebar visible
- Side-by-side layouts
- Multi-column grids

**Tablet View** (640px - 1024px)
- Adaptive layouts
- 2-column grids

**Mobile View** (< 640px)
- Hamburger menu
- Stacked layouts
- Single column grids

Resize your browser or use DevTools responsive mode!

---

## 🎨 Design System Preview

### Colors
- **Primary (Blue)**: Shop owner theme `#0ea5e9`
- **Accent (Purple)**: Customer theme `#d946ef`
- **Success (Green)**: Positive actions `#22c55e`
- **Error (Red)**: Warnings & errors `#ef4444`

### Typography
- **Headings**: Poppins font (bold, striking)
- **Body**: Inter font (clean, readable)

---

## 🔧 Build for Production

```powershell
# Create production build
npm run build

# Output will be in dist/ folder
# Preview production build
npm run preview
```

---

## 📁 Key Files to Know

```
src/
├── App.tsx              ← Main app component (routing logic)
├── main.tsx             ← Entry point
├── style.css            ← Global styles + Tailwind
├── components/
│   └── ui/              ← Reusable components (Button, Card, etc.)
└── pages/
    ├── LandingPage.tsx  ← Home page
    ├── AuthGateway.tsx  ← Login/signup
    ├── ShopOwnerDashboard.tsx
    └── CustomerDashboard.tsx
```

---

## 🆘 Troubleshooting

**Problem:** "Scripts disabled" error
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

**Problem:** Port 3000 already in use
- Stop other apps using port 3000
- Or modify `vite.config.ts` to use different port

**Problem:** Build errors
```powershell
# Clean install
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm install
```

**Problem:** Styles not applying
- Check browser console for errors
- Ensure Tailwind CSS is processing correctly
- Hard refresh: `Ctrl + Shift + R`

---

## 🎯 Next: Read Full Docs

📖 **README.md** - Complete documentation
📋 **HANDOFF_CHECKLIST.md** - Developer tasks
🔌 **API_DOCUMENTATION.md** - Backend specs
📊 **PROJECT_SUMMARY.md** - Project overview

---

## ✨ You're All Set!

The app is running at **http://localhost:3000**

Enjoy exploring Retail Rendevous! 🛍️💜
