# SR Enterprises

## Current State
- Single-page scrolling app with 3D hero, products grid, about, why-us, contact sections
- Fixed dark industrial theme (no theme switching)
- Products rendered inline on same page as a grid of 6 cards
- Company info uses placeholder address, phone, email
- Basic scroll-triggered fade-up animations via framer-motion
- No page transitions, no page routing, no loading skeleton effects
- No dedicated full products listing page

## Requested Changes (Diff)

### Add
- **3 Theme System**: Light, Low Dark, Extra Dark — toggle in navbar with persistent state (localStorage)
  - Light: white/light grey background, dark text, steel blue accents
  - Low Dark: mid-grey/slate dark, same steel blue/cyan accents (current-ish feel)
  - Extra Dark: near-black background (current `oklch(0.09...)` base), deep contrast
- **Theme toggle button** in the navbar (cycles through 3 themes or shows a switcher dropdown)
- **Page-level transitions**: animated route transitions when switching between Home and Products page using framer-motion AnimatePresence (slide or fade)
- **Dedicated Products Page** (`/products` route): full listings view with:
  - Hero banner with title and product count
  - Filterable grid by category (All, Container, Cabin, Sanitation, Accommodation, Industrial)
  - Each card: image, category badge, name, description, expanded "View Details" modal with full specs
  - "Get Quote" CTA linking back to contact section on home
  - Animated filter transitions (cards animate in/out on filter change)
  - Skeleton loading state while products load
- **Enhanced animations**:
  - Page entrance shimmer/skeleton loaders for products grid
  - Staggered card entrance with spring physics
  - Hover: subtle 3D tilt effect on product cards
  - Section transitions with parallax-style reveal
  - Number counter animation for stats (animate from 0 to final value on scroll)
  - Floating particles / subtle ambient animation in hero background overlay
- **Updated contact info** across app:
  - Address: Shop no 17, Sector 94, Gurugram, Haryana 122505
  - Email: info@srenterprises.cc
  - Phone: +91 9990968389
- **Home page** gains a "View All Products" button in the products section that navigates to `/products` page

### Modify
- Navbar: add theme toggle control; add "Products" nav item that routes to `/products` page
- ContactSection: update hardcoded address, email, phone to real values
- Footer: update hardcoded address, email, phone to real values
- ProductsSection on home: show 6 preview cards with "View All Products" button at bottom
- App routing: use React hash router or simple state-based routing (no backend router needed)
- index.css: add CSS custom property sets for all 3 themes under data-theme attributes; update scrollbar, grid-bg, etc. to use theme-aware variables
- Stats section: animate numbers counting up

### Remove
- Hardcoded placeholder address "Industrial Area, Maharashtra, India"
- Hardcoded placeholder email "info@srenterprises.in"
- Hardcoded placeholder phone "+91 98765 43210"

## Implementation Plan
1. Update `index.css` with 3 theme variable sets (`[data-theme="light"]`, `[data-theme="low-dark"]`, `[data-theme="extra-dark"]`) — default is extra-dark
2. Update `App.tsx` to wrap app in theme provider with `data-theme` attribute on root div; add ThemeToggle component in Navbar
3. Add simple client-side routing (hash-based or state variable) to support Home and Products pages with AnimatePresence page transitions
4. Create `ProductsPage.tsx` component with filter tabs, skeleton loaders, tilt cards, detail modal
5. Update ContactSection and Footer with real address/email/phone
6. Add animated counter hook for stats
7. Add staggered spring animations and 3D tilt to product cards
8. Add skeleton loading states for products grid
9. Add "View All Products" button to home products section
