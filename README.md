# Bokify — Curated Bookstore & Editorial Platform

A full-stack online bookstore, editorial blog, customer account portal, and admin CMS built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **TanStack Query**, **Zustand**, **Framer Motion**, and **Supabase**.

---

## Features

### Public Storefront
- **Editorial Home Page**: Hero showcase, **Bestsellers** (ranked by admin bestseller flag, purchase counts, and ratings), **New Arrivals**, Featured Products, Value Propositions, **Top Authors**, and live **Newsletter** signup.
- **Shop & Discovery (`/shop`, `/bestsellers`, `/new-arrivals`)**: Live navbar search across books and authors, category/author/discount filtering, sorting, pagination, and a responsive filter modal.
- **Book Detail Pages (`/books/:slug`)**: Edition metadata, pricing & discounts, customer reviews with submission form, author spotlight, and related books.
- **Authors Directory & Profiles (`/authors`, `/authors/:slug`)**: Full author roster with portraits, live catalog book counts, reader ratings, follow toggles, and author bibliographies.
- **Editorial Blog (`/blog`, `/blog/:slug`)**: Featured story layout, article grid, and full article reader view.
- **About & Contact (`/about`, `/contact`)**: Store story, locations with interactive map links, and contact message submission persisted to Supabase.
- **Cart Drawer & Checkout (`/checkout`)**: Slide-over cart with quantity controls, coupon validation, and order placement synced to Supabase `orders`, `order_items`, and `payments`.

### Customer Account (`/account/*`)
- **Authentication (`/signin`, `/signup`)**: Supabase Auth email/password registration and login, with an automatic Postgres trigger (`on_auth_user_created`) creating `customer_profiles` rows.
- **Customer Dashboard**: Manage personal profile & saved shipping details (`/account/profile`), purchased library (`/account/library`), order history & cancellation (`/account/orders`), saved books (`/account/saved`), and notifications (`/account/notifications`).

### Admin Dashboard (`/admin/*`)
- **Admin Login (`/admin/login`)**: Protected by `VITE_ADMIN_PASSWORD` environment configuration.
- **Overview (`/admin/overview`)**: Storefront KPIs and sales/revenue analytics powered by Recharts.
- **Catalog Management (`/admin/catalog`)**: Full CRUD for books (with cover upload to Supabase Storage), authors (with portrait upload), categories, and publishers, plus search, filtering, sorting, and pagination.
- **Content & Promotions (`/admin/content`)**: Manage blog posts, discount coupons, homepage copy, and site settings.
- **Orders & Payments (`/admin/orders`)**: Inspect customer orders, line items, payment records, and update order statuses.
- **Users, Reviews & Newsletter (`/admin/community`)**: View registered Supabase readers and their emails, moderate book reviews, and manage newsletter subscribers.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, TypeScript, React Router 7
- **Styling & UI**: Tailwind CSS v4, Base UI (`@base-ui/react`), Lucide Icons, Framer Motion, Sonner
- **State & Forms**: TanStack Query, Zustand, React Hook Form, Zod
- **Charts**: Recharts
- **Backend & Database**: Supabase (PostgreSQL, Row Level Security, Auth, Storage, RPC)
- **Tooling**: Oxlint (`npm run lint`), TypeScript (`tsc -b`)

---

## Project Structure

```text
src/
├── app/          # App providers, router, route paths, and global config
├── assets/       # Local design assets
├── components/   # Generic reusable UI primitives and shared components
├── features/     # Feature-scoped API modules, hooks, stores, schemas, and UI
│   ├── admin/
│   ├── auth/
│   ├── authors/
│   ├── blog/
│   ├── cart/
│   ├── catalog/
│   ├── checkout/
│   ├── contact/
│   ├── customer/
│   └── newsletter/
├── layouts/      # Public, Auth, Customer, and Admin page layouts
├── lib/          # Supabase client, database types, motion presets, utilities
└── pages/        # Route-level page compositions
supabase/
├── migrations/   # Ordered SQL migrations (202612090001 through 202612100005)
└── seed.sql      # Initial categories, authors, books, and blog posts
```

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` (or `.env.local`) and fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_ADMIN_PASSWORD=your-admin-password
```

> Never commit `.env` or expose a Supabase `service_role` key in browser code or `VITE_` variables.

### 3. Set up Supabase database
Run the SQL migrations in `supabase/migrations/` in chronological order in your Supabase SQL Editor (or via Supabase CLI), followed by `supabase/seed.sql`:

1. `202612090001_initial_catalog.sql`
2. `202612090002_book_reviews.sql`
3. `202612090003_contact_messages.sql`
4. `202612090004_blog_posts.sql`
5. `202612090005_customer_dashboard.sql`
6. `202612090006_admin_cms_roles.sql`
7. `202612090007_schema_grants.sql`
8. `202612100001_admin_crud_grants.sql`
9. `202612100002_admin_storage_and_public_sync.sql`
10. `202612100003_complete_platform_sync.sql`
11. `202612100004_auth_profile_trigger_and_admin_role.sql`
12. `202612100005_book_sales_counts_rpc.sql`
13. `supabase/seed.sql`

### 4. Run the development server
```bash
npm run dev
```

---

## Available Scripts

- `npm run dev` — Start the Vite development server.
- `npm run build` — Run TypeScript type-checking (`tsc -b`) and build for production.
- `npm run lint` — Run Oxlint across the codebase.
- `npm run preview` — Preview the production build locally.

---

## Deploy to Vercel

The project includes `vercel.json` for Vite production builds and client-side route fallbacks.

1. Import the GitHub repository in Vercel.
2. Add these environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_PASSWORD`
3. Apply the variables to Production, Preview, and Development as needed.
4. Deploy the project. Vercel will run `npm run build` and publish `dist`.

Routes such as `/shop`, `/authors`, `/account/orders`, and `/admin/overview` are rewritten to `index.html` so direct links and refreshes work.

---

## Project Conventions

See [AGENTS.md](./AGENTS.md) for architecture, data/security rules, naming conventions, and validation guidelines.
