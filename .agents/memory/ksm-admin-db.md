---
name: KSM Admin & DB Design
description: Admin auth, store settings pattern, offer/order management
---

# KSM Admin & DB Design

## Admin auth
- Password stored in `store_settings` table under key `admin_password`
- Mobile sends it as `x-admin-key` request header on all admin API calls
- AdminContext fetches current password from /api/settings on each login attempt
- Default: `khandelwal@2024` (seeded on first launch)

## Store Settings pattern
- All UI text (store name, tagline, banner subtitle, address, phone, WhatsApp, hours, maps URL, admin password) live in `store_settings` as key/value rows
- GET /api/settings returns flat JSON object — public, no auth
- PUT /api/settings requires x-admin-key — batch upsert
- Mobile SettingsContext loads on app start, defaults to hardcoded fallbacks if API unreachable

## Admin Dashboard tabs
Products | Orders | Offers | Settings
- Products: CRUD + stock toggle (existing feature, now API-backed)
- Orders: view all, update status (pending → confirmed → out_for_delivery → delivered | cancelled)
- Offers: create/edit/delete; badge-only or % or flat discount; applies to all/category/product; optional home banner with color picker
- Settings: edit all store_settings keys in one form

## Offer badges on ProductCard
ProductCard calls `getOffersForProduct(id, category)` from OffersContext.
First matching offer is shown as a badge (top-right of icon block).
Price is recalculated client-side for display + cart total.

**Why:** Keeps pricing logic in the mobile app without a separate price endpoint.
**How to apply:** If server-side pricing is needed later, add a `discounted_price` field to the products API response.
