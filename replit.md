# Khandelwal Super Mart

A grocery/departmental store mobile app for Khandelwal Super Mart, Jabalpur. Customers browse products, add to cart, and place orders via WhatsApp. No login required for customers. Admin portal for product management.

## Run & Operate

- `pnpm --filter @workspace/mobile run dev` — run the Expo mobile app
- Required env: none (all data stored in AsyncStorage)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo 54 + Expo Router (file-based routing)
- Storage: AsyncStorage (local, no backend needed)
- State: React Context (Cart, Products, Admin)
- Icons: @expo/vector-icons (Feather)
- Fonts: Inter (400/500/600/700 via @expo-google-fonts/inter)

## Where things live

- `artifacts/mobile/` — Expo mobile app
- `artifacts/mobile/app/(tabs)/` — 3 main tabs: index (Home), products, contact
- `artifacts/mobile/app/cart.tsx` — Cart screen (accessed via header icon)
- `artifacts/mobile/app/checkout.tsx` — Checkout form + WhatsApp redirect
- `artifacts/mobile/app/product/[id].tsx` — Product detail screen
- `artifacts/mobile/app/admin/` — Admin portal (login + dashboard + add-product)
- `artifacts/mobile/context/` — CartContext, ProductsContext, AdminContext
- `artifacts/mobile/components/` — Header, ProductCard
- `artifacts/mobile/types/index.ts` — Shared types (Product, CartItem, SEED_PRODUCTS, CATEGORY_CONFIG)

## Product

- **Home** — Blue gradient banner, quick actions, category grid, store info
- **Products** — Search + category filter, 2-column product grid, Add to Cart
- **Product Detail** — Full detail, quantity selector, Add to Cart + Buy Now + WhatsApp enquiry
- **Cart** — Item list with quantity controls, total, Place Order button
- **Checkout** — Name/phone/address form, then opens WhatsApp with pre-filled order message
- **Contact** — Tap-to-call, WhatsApp, Google Maps link
- **Admin** — Hidden in Contact tab footer. Password: `khandelwal@2024`. Full product CRUD + stock toggle.

## Architecture decisions

- No backend/database — all data in AsyncStorage (simpler, works offline, no server cost)
- Products seeded with 21 default items on first launch; admin can add/edit/delete
- Cart persists across app launches via AsyncStorage
- WhatsApp number: +917848827245 (wa.me link format)
- Admin auth: password-only (`khandelwal@2024`), stored in AsyncStorage

## User preferences

_Populate as you build._

## Gotchas

- Admin portal is accessible via "Admin Portal" link at bottom of Contact tab
- Cart state is lost if AsyncStorage is cleared (expected — no backend)
- web preview may show layout differences vs native (safe area insets differ)
