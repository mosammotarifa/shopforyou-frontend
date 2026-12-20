# ShopForYou Frontend

A modern, responsive, multi-vendor e-commerce platform built with **Next.js, React, TypeScript, and Tailwind CSS**. The frontend connects to the ShopForYou REST API to provide a complete shopping experience for customers, store management for sellers, and platform management for administrators.

---

## Tech Stack

- **Framework:** Next.js (App Router)
- **UI Library:** React
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Authentication:** Better Auth
- **Form Management:** React Hook Form
- **Validation:** Zod
- **API Integration:** Fetch API
- **Notifications:** Toast notifications
- **Payment Gateway:** Stripe
- **Image Storage:** Cloudinary
- **State Management:** React Context API / Zustand
- **Development:** ESLint

---

## Project Structure

```text
shopforyou-frontend/
├── public/
│   ├── images/
│   └── icons/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── stores/
│   │   │   └── products/[id]/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── forgot-password/
│   │   ├── (customer)/
│   │   │   ├── account/
│   │   │   ├── addresses/
│   │   │   ├── cart/
│   │   │   ├── wishlist/
│   │   │   ├── checkout/
│   │   │   ├── orders/
│   │   │   ├── payments/
│   │   │   ├── refunds/
│   │   │   └── dashboard/
│   │   ├── (seller)/
│   │   │   └── seller/
│   │   │       ├── dashboard/
│   │   │       ├── store/
│   │   │       ├── products/
│   │   │       ├── orders/
│   │   │       ├── shipments/
│   │   │       └── commissions/
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── dashboard/
│   │   │       ├── users/
│   │   │       ├── stores/
│   │   │       ├── products/
│   │   │       ├── categories/
│   │   │       ├── coupons/
│   │   │       ├── orders/
│   │   │       ├── shipments/
│   │   │       ├── commissions/
│   │   │       ├── refunds/
│   │   │       └── reviews/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   ├── layout/
│   │   ├── product/
│   │   ├── cart/
│   │   └── dashboard/
│   ├── hooks/
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth-client.ts
│   │   └── utils.ts
│   ├── providers/
│   ├── services/
│   ├── types/
│   ├── validators/
│   └── constants/
├── .env.local
├── package.json
└── tsconfig.json
```

---

## User Roles & Experiences

### 1. Customer

- Register and log in.
- Browse products, categories, and stores.
- Search, filter, sort, and view products.
- Manage shopping cart and wishlist.
- Manage delivery addresses.
- Apply discount coupons.
- Checkout with Cash on Delivery or Stripe.
- View orders and shipment tracking.
- Request full or partial refunds.
- Review delivered products.
- Access personal shopping dashboard.

### 2. Seller

- Register as a seller.
- Submit store information.
- View store approval status.
- Manage store profile.
- Create and manage products and variants.
- Submit products for admin approval.
- Manage customer orders.
- Create shipments and update tracking status.
- View commissions and earnings.
- Access seller dashboard.

### 3. Admin

- Access platform dashboard.
- Manage users and sellers.
- Approve or reject seller stores.
- Approve or reject submitted products.
- Manage product categories.
- Manage coupons.
- Moderate customer reviews.
- Manage orders and shipments.
- Review and process refunds.
- Manage commissions and seller payouts.
- View platform-wide statistics.

---

## Core Frontend Modules

| Module | Main Features |
|---|---|
| Authentication | Register, login, logout |
| Homepage | Featured products, categories, stores |
| Products | Listing, search, filters, details |
| Stores | Store profiles and storefronts |
| Cart | Add, update, remove products |
| Wishlist | Save and remove products |
| Checkout | Address, coupons, order summary |
| Payments | COD and Stripe integration |
| Orders | Order history and details |
| Shipments | Tracking information |
| Refunds | Request and monitor refunds |
| Reviews | Product ratings and reviews |
| Seller Dashboard | Store, products, orders, earnings |
| Admin Dashboard | Platform management and analytics |

---

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## API Integration

The frontend communicates with the ShopForYou backend through REST API endpoints.

Backend base URL:

```text
http://localhost:5000/api
```

Authentication is managed through Better Auth sessions.

Protected routes must verify the authenticated user's role and permissions. Backend authorization remains the final security boundary.

---

## Payment Integration

Stripe supports the online payment experience.

- Stripe Checkout for hosted payment.
- PaymentIntent for custom payment UI.
- Payment verification after checkout.
- Payment success and failure states.
- Refund status tracking.

Cash on Delivery is also available.

The backend handles payment verification, webhook processing, and refund operations.

---

## UI/UX Requirements

- Fully responsive design.
- Consistent design system.
- Reusable components.
- Role-based navigation.
- Dashboard layouts with sidebar navigation.
- Loading skeletons.
- Empty states.
- Error states.
- Confirmation dialogs.
- Toast notifications.
- Pagination.
- Accessible forms and interactions.
- Consistent validation messages.

---

## Development Guidelines

1. Use strict TypeScript.
2. Avoid `any` types.
3. Use reusable components.
4. Keep API communication separate from UI components.
5. Validate forms with React Hook Form and Zod.
6. Use centralized API error handling.
7. Protect role-specific frontend routes.
8. Handle loading, success, and error states.
9. Keep customer, seller, and admin interfaces separate.
10. Follow the backend API contracts.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run lint
npm run lint

# Create production build
npm run build

# Start production server
npm start
```

Open:

```text
http://localhost:3000
```

---

## Project Goal

Build a complete, production-oriented multi-vendor e-commerce frontend that integrates with the ShopForYou backend and provides three distinct experiences: customer shopping, seller store management, and administrator platform management.