---
name: KSM Architecture
description: Khandelwal Super Mart app — tech stack, data flow, API URL pattern
---

# Khandelwal Super Mart — Architecture

## Stack
- Mobile: Expo 54 + Expo Router (artifacts/mobile)
- API: Express 5 + Drizzle ORM (artifacts/api-server, port via $PORT, served at /api path)
- DB: Replit built-in PostgreSQL (DATABASE_URL auto-injected)

## API URL in mobile
`https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
(`EXPO_PUBLIC_DOMAIN` = `$REPLIT_DEV_DOMAIN` set in the mobile workflow command)

## DB Tables
- `products` — uuid PK, name, price (numeric), unit, category, description, in_stock, image_url
- `orders` — uuid PK, customer_name, phone, address, items (JSONB), total (numeric), status, notes
- `offers` — uuid PK, title, description, discount_type, discount_value, badge_text, applies_to, category, product_id, active, show_on_banner, banner_color, valid_until
- `store_settings` — key (PK text), value (text) — flat key/value store

## Seeding
API server seeds products + store_settings on startup if products table is empty (lib/seed.ts).

**Why:** AsyncStorage was MVP-only; real DB needed for order tracking, cross-device admin, and persistence after app reinstall.
**How to apply:** All new data features go through the API server, not AsyncStorage directly. Cart stays in AsyncStorage (local user intent, not business data).
