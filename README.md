# ShopForYou Frontend

Multi-vendor e-commerce web application built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **Better Auth** (backed by MongoDB). It provides a public storefront alongside role-specific workspaces for **Customers**, **Sellers**, and **Administrators**.

---

## Table of Contents

- [Project Overview & Roles](#project-overview--roles)
- [Tech Stack](#tech-stack)
- [Features by Role](#features-by-role)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [API Route Documentation](#api-route-documentation)
- [Development Status & Important Notes](#development-status--important-notes)

---

## Project Overview & Roles

ShopForYou separates user capabilities into three roles stored on Better Auth user records (`src/lib/auth.ts`):

| Role | Self-Registration | Default Post-Login Redirect | Accessible Areas |
| :--- | :--- | :--- | :--- |
| **`customer`** | Yes (default) | `/` | Public storefront, Cart, Wishlist, Checkout, Orders, Customer Account (`/account/*`) |
| **`seller`** | Yes (selectable on `/sign-up`) | `/seller/dashboard` | Storefront + Seller Hub (`/seller/*`) |
| **`admin`** | No (blocked by signup validator; must be assigned in DB) | `/admin/dashboard` | Storefront + Seller Hub (`/seller/*`) + Admin Dashboard (`/admin/*`) |

### Route & Session Protection

- **Edge/Request Proxy (`src/proxy.ts`)**: Protects `/account`, `/checkout`, `/orders`, `/seller`, and `/admin` routes, validates safe relative `callbackUrl` redirects, enforces role rules, and redirects already signed-in users away from `/sign-in` and `/sign-up`.
- **Server-Side Layout Guards**: `src/app/admin/layout.tsx` and `src/app/seller/layout.tsx` independently verify the active session and role on the server via `auth.api.getSession({ headers: await headers() })`.

---

## Tech Stack

### Frontend

- **Framework**: Next.js `16.5.1` (App Router, `src/proxy.ts`, `reactCompiler: true`)
- **UI Library**: React `19.3.1` & React DOM `19.3.1` with `babel-plugin-react-compiler` `1.0.0`
- **Styling**: Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Icons**: `lucide-react` `^1.89.0`
- **Language & Tooling**: TypeScript `^5`, ESLint `^10`, `eslint-config-next` `16.5.1`

### Authentication & Backend Integration

- **Authentication**: Better Auth `^1.7.30` (`emailAndPassword` with 8+ char passwords, 5-minute cookie cache, `nextCookies` plugin, custom `role` and optional `phone` fields)
- **Auth Database**: MongoDB (`mongodb` `^7.10.0` via `better-auth/adapters/mongodb` in `src/lib/mongodb.ts`)
- **Backend API**: External REST backend (separate repository) accessed over HTTP/JSON at `NEXT_PUBLIC_API_URL` using cookie credentials (`credentials: "include"`), typed through `src/types/*` and `src/services/*`.

---

## Features by Role

### Storefront & Authentication (Public)

- **Home (`/`)**: Marketplace landing page with role-aware navigation (`src/component/shared/navbar.tsx`) and footer (`src/component/shared/footer.tsx`).
- **Catalog Discovery (`/products`, `/products/[id]`, `/categories`)**: Product search, category filtering, price filtering, sorting, pagination, product details, variants, and customer rating summaries/reviews.
- **Vendor Storefronts (`/stores`, `/stores/[slug]`)**: Browse approved seller stores and store-specific pages.
- **Cart & Wishlist (`/cart`, `/wishlist`)**: Persistent shopping cart view and wishlist management (`POST`/`DELETE`).
- **Authentication (`/sign-in`, `/sign-up`)**: Better Auth email/password login and registration with customer/seller role selection and optional phone number.

### Customer Features (Authenticated)

- **Account Overview (`/account`)**: Customer dashboard stats (order status breakdown, spending & savings, payment/refund totals, review counts, cart/wishlist/address counts, recent orders).
- **Profile Management (`/account/profile`)**: View and update user profile (`name`, `phone`, `image`).
- **Saved Addresses (`/account/addresses`)**: Create, edit, and delete shipping addresses.
- **Checkout (`/checkout`)**: Apply coupon codes (`POST /api/coupons/apply`) and initiate order payment (`POST /api/payments/initiate`) with external redirect URL validation.
- **Orders & Refunds (`/orders`, `/orders/[id]`, `/account/refunds`)**: Filter and inspect orders, cancel eligible orders, initiate payment on pending orders, submit refund requests, and track refund statuses.

### Seller Features (`seller` / `admin`)

- **Seller Index (`/seller`)**: Redirects to `/seller/dashboard`.
- **Seller Dashboard (`/seller/dashboard`)**: Store metrics and operational stats.
- **Store Profile (`/seller/store`)**: Create and update the merchant's store details.
- **Product & Variant Management (`/seller/products`, `/seller/products/create`)**: View seller products, create new products, edit/delete products, submit products for admin review, and manage product variants.
- **Order Fulfillment (`/seller/orders`)**: View seller orders, inspect order details, and update fulfillment status.
- **Shipments (`/seller/shipments`)**: Create shipments, view seller shipments, and update shipment statuses.
- **Commissions (`/seller/commissions`)**: View platform commission records and payout statuses.

### Admin Features (`admin` only)

- **Admin Index (`/admin`)**: Redirects to `/admin/dashboard`.
- **Admin Dashboard (`/admin/dashboard`)**: Platform-wide analytics and operational summary.
- **Store Moderation (`/admin/stores`)**: Filter stores by status, approve pending stores, or reject stores with a rejection reason.
- **Product Moderation (`/admin/products`)**: Review pending seller products and approve or reject them.
- **Categories (`/admin/categories`)**: Browse and filter active/inactive marketplace categories.
- **Coupons (`/admin/coupons`)**: List, create, update, and delete promotional coupon codes.
- **Reviews (`/admin/reviews`)**: Inspect and moderate customer product reviews.
- **Commissions (`/admin/commissions`)**: Inspect seller commission details and update commission statuses.
- **Shipments (`/admin/shipments`)**: Monitor platform shipments and shipment details.
- **Refunds (`/admin/refunds`)**: Inspect refund requests, update refund status, process refunds, and verify refunds.
- **Users & Orders Shells (`/admin/users`, `/admin/orders`)**: Placeholder management UIs awaiting dedicated backend endpoints (see [Development Status](#development-status--important-notes)).

---

## Project Structure

```text
src/
├── proxy.ts                     # Route protection & role-based redirects
├── app/
│   ├── api/auth/[...all]/       # Better Auth Next.js route handler
│   ├── sign-in/ & sign-up/      # Authentication pages
│   ├── (storefront)/            # Public storefront + /account/* customer sidebar
│   ├── seller/                  # Seller Hub routes + server-guarded layout
│   └── admin/                   # Admin Dashboard routes + server-guarded layout
├── component/shared/            # Storefront Navbar and Footer
├── components/                  # AdminSidebar, AdminSectionShell, CustomerSidebar, SellerShell
├── lib/                         # Better Auth config, client, MongoDB singleton, useAsyncData hook
├── services/                    # Typed fetch clients for all backend REST endpoints
└── types/                       # TypeScript interfaces matching backend responses
```

---

## Installation & Setup

### Prerequisites

- **Node.js** (LTS recommended) and `npm`
- **MongoDB** instance for Better Auth user/session persistence
- **ShopForYou Backend API** running and accessible over HTTP/HTTPS

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root (`.env*` files are gitignored):

```env
# MongoDB connection for Better Auth
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
# Optional database name override (defaults to "shopforyou")
MONGODB_DB=shopforyou

# Better Auth secret & base URL
BETTER_AUTH_SECRET=your-long-random-secret
BETTER_AUTH_URL=http://localhost:3000

# External ShopForYou REST API base URL
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Run Development Server & Checks

```bash
# Start development server at http://localhost:3000
npm run dev

# Run ESLint
npm run lint

# Type-check with TypeScript
npx tsc --noEmit

# Production build (standard)
npm run build

# Production build on Windows if Turbopack hits OS permission/loopback issues
npx next build --webpack

# Start production server
npm run start
```

---

## API Route Documentation

### Frontend Auth Endpoint

| Method | Path | Handler | Purpose |
| :--- | :--- | :--- | :--- |
| `GET`, `POST` | `/api/auth/[...all]` | `src/app/api/auth/[...all]/route.ts` | Better Auth session, sign-up, and sign-in handlers |

### External Backend REST Endpoints (`NEXT_PUBLIC_API_URL`)

All authenticated requests include cookies (`credentials: "include"`) and `cache: "no-store"`.

#### User, Storefront & Engagement

| Domain | Method | Endpoint | Service File |
| :--- | :--- | :--- | :--- |
| **User Profile** | `GET`, `PATCH` | `/api/users/profile` | `user.service.ts` |
| **Categories** | `GET` | `/api/categories` | `category.service.ts` |
| **Stores** | `GET`, `POST` | `/api/stores` | `store.service.ts` |
| **Seller Store** | `GET`, `PATCH` | `/api/stores/my-store` | `store.service.ts` |
| **Products (Public)** | `GET` | `/api/products` | `product.service.ts` |
| **Cart** | `GET` | `/api/cart` | `cart.service.ts` |
| **Wishlist** | `GET`, `POST` | `/api/wishlist` | `wishlist.service.ts` |
| **Wishlist Item** | `DELETE` | `/api/wishlist/:productId` | `wishlist.service.ts` |
| **Reviews (Public)** | `GET` | `/api/reviews/product/:productId` | `review.service.ts` |
| **Review Summary** | `GET` | `/api/reviews/product/:productId/summary` | `review.service.ts` |
| **Reviews (Create)** | `POST` | `/api/reviews` | `review.service.ts` |
| **Coupons** | `POST` | `/api/coupons/apply` | `coupon.service.ts` |

#### Customer Checkout, Orders, Addresses, Payments & Refunds

| Domain | Method | Endpoint | Service File |
| :--- | :--- | :--- | :--- |
| **Customer Dashboard** | `GET` | `/api/customer/dashboard/stats` | `customer-dashboard.service.ts` |
| **Addresses** | `GET`, `POST` | `/api/addresses` | `address.service.ts` |
| **Address Item** | `PATCH`, `DELETE` | `/api/addresses/:id` | `address.service.ts` |
| **Orders** | `GET` | `/api/orders` | `order.service.ts` |
| **Order Details** | `GET` | `/api/orders/:orderId` | `order.service.ts` |
| **Order Cancel** | `PATCH` | `/api/orders/:orderId/cancel` | `order.service.ts` |
| **Payments** | `POST` | `/api/payments/initiate` | `payment.service.ts` |
| **My Payments** | `GET` | `/api/payments` | `payment.service.ts` |
| **Payment Status** | `GET` | `/api/payments/:paymentId` | `payment.service.ts` |
| **Refunds** | `GET`, `POST` | `/api/refunds` | `refund.service.ts` |
| **Refund Details** | `GET` | `/api/refunds/:refundId` | `refund.service.ts` |

#### Seller Endpoints

| Domain | Method | Endpoint | Service File |
| :--- | :--- | :--- | :--- |
| **Dashboard Stats** | `GET` | `/api/seller/dashboard/stats` | `seller-dashboard.service.ts` |
| **My Products** | `GET` | `/api/products/my-products` | `product.service.ts` |
| **Create Product** | `POST` | `/api/products` | `product.service.ts` |
| **Product Item** | `PATCH`, `DELETE` | `/api/products/:productId` | `product.service.ts` |
| **Submit Product** | `PATCH` | `/api/products/:productId/submit` | `product.service.ts` |
| **Product Variants** | `POST` | `/api/products/variants` | `product.service.ts` |
| **Variant Item** | `PATCH` | `/api/products/variants/:variantId` | `product.service.ts` |
| **Seller Orders** | `GET` | `/api/seller/orders` | `seller-order.service.ts` |
| **Seller Order Details** | `GET` | `/api/seller/orders/:orderId` | `seller-order.service.ts` |
| **Order Status** | `PATCH` | `/api/seller/orders/:orderId/status` | `seller-order.service.ts` |
| **Create Shipment** | `POST` | `/api/shipments` | `shipment.service.ts` |
| **My Shipments** | `GET` | `/api/shipments/my-shipments` | `shipment.service.ts` |
| **Shipment Details** | `GET` | `/api/shipments/:shipmentId` | `shipment.service.ts` |
| **Shipment Status** | `PATCH` | `/api/shipments/:shipmentId/status` | `shipment.service.ts` |
| **Seller Commissions** | `GET` | `/api/seller/commissions` | `seller-commission.service.ts` |

#### Admin Endpoints

| Domain | Method | Endpoint | Service File |
| :--- | :--- | :--- | :--- |
| **Dashboard Stats** | `GET` | `/api/admin/dashboard/stats` | `admin-dashboard.service.ts` |
| **Stores** | `GET` | `/api/admin/stores` | `admin-store.service.ts` |
| **Approve / Reject Store** | `PATCH` | `/api/admin/stores/:id/approve`, `/api/admin/stores/:id/reject` | `admin-store.service.ts` |
| **Pending Products** | `GET` | `/api/admin/products` | `admin-product.service.ts` |
| **Approve / Reject Product** | `PATCH` | `/api/admin/products/:id/approve`, `/api/admin/products/:id/reject` | `admin-product.service.ts` |
| **Coupons** | `GET`, `POST` | `/api/admin/coupons` | `admin-coupon.service.ts` |
| **Coupon Item** | `PATCH`, `DELETE` | `/api/admin/coupons/:id` | `admin-coupon.service.ts` |
| **Reviews** | `GET` | `/api/admin/reviews` | `admin-review.service.ts` |
| **Review Status** | `PATCH` | `/api/admin/reviews/:id/status` | `admin-review.service.ts` |
| **Commissions** | `GET` | `/api/admin/commissions` | `admin-commission.service.ts` |
| **Commission Details / Status** | `GET`, `PATCH` | `/api/admin/commissions/:id`, `/api/admin/commissions/:id/status` | `admin-commission.service.ts` |
| **Shipments** | `GET`, `GET` | `/api/admin/shipments`, `/api/admin/shipments/:id` | `admin-shipment.service.ts` |
| **Refunds** | `GET`, `GET` | `/api/admin/refunds`, `/api/admin/refunds/:id` | `admin-refund.service.ts` |
| **Refund Actions** | `PATCH`, `POST`, `POST` | `/api/admin/refunds/:id/status`, `/api/admin/refunds/:id/process`, `/api/admin/refunds/:id/verify` | `admin-refund.service.ts` |

---

## Development Status & Important Notes

- **Implemented & Verified**:
  - All 37 app routes/endpoints (`src/app/`) compile cleanly under `tsc --noEmit`, `eslint`, and `next build --webpack`.
  - Customer dashboard, profile, addresses, wishlist, orders, refunds, seller store/products/orders/shipments/commissions, and admin dashboard/stores/products/coupons/reviews/commissions/shipments/refunds are wired to their service modules.
- **Pending Backend Integrations**:
  - `/admin/users` and `/admin/orders` currently render `AdminSectionShell` UI placeholders awaiting dedicated admin users and admin orders backend APIs.
  - `/admin/categories` currently supports read/search via `GET /api/categories` (category create/edit/delete endpoints are not yet wired).
- **Security Considerations**:
  - Client-side signup explicitly restricts `role` to `"customer"` or `"seller"`. Admin privileges must be provisioned directly in the database.
  - Payment initiation redirects (`checkout/page.tsx` and `orders/[id]/page.tsx`) validate that `paymentUrl` begins with `http://` or `https://` before navigating.
  - Ensure your backend API shares session cookie compatibility (HTTPS/SameSite/CORS credentials) with `BETTER_AUTH_URL` and validates user roles independently on every backend endpoint.
- **Windows Build Tip**:
  - Next.js 16 Turbopack builds on Windows can encounter file/junction permission errors; use `npx next build --webpack` when building locally on Windows.
