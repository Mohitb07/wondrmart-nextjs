# 🛒 wondrMart — Frontend

An e-commerce storefront and admin dashboard built with **Next.js 13** (App Router), **TypeScript**, **Tailwind CSS**, and **NextUI**. wondrMart lets customers browse products, manage carts, place orders, and track deliveries — while giving administrators a dedicated panel to manage products and users.

🌐 **Live:** [wondrmart.vercel.app](https://wondrmart.vercel.app)

---

## ✨ Features

### Customer-Facing Storefront

- **Product Catalog** — browse, search, and sort products with server-side data prefetching
- **Product Details** — image gallery, rich description rendering (Markdown & HTML), and call-to-action cards
- **Shopping Cart** — add/remove items, update quantities, and view an order summary
- **Checkout & Payments** — supports card payments and cash-on-delivery; address selection at checkout
- **Order Management** — view order history, track order status, and download invoices
- **User Accounts** — sign up with email/OTP verification, sign in, and manage profile settings
- **Address Book** — create, edit, set default, and remove shipping addresses
- **Hero Banner & Categories** — homepage hero section with promotional banners and category quick-links

### Admin Dashboard (`/admin`)

- **Product Management** — create, edit, and delete products with Cloudinary image uploads and a Markdown editor for descriptions
- **User Management** — view registered users with detail modals
- **Admin Auth** — dedicated login, registration, email verification, forgot/reset password flows
- **Theming** — light/dark mode toggle for the admin panel

### Cross-Cutting

- **SEO Optimized** — dynamic `sitemap.xml`, `robots.txt`, Open Graph & Twitter Card meta, and JSON-LD structured data
- **Responsive Design** — mobile-first layouts across all pages
- **Dark Mode** — class-based dark theme with NextUI theming
- **Toast Notifications** — user feedback via `react-hot-toast`
- **Top-Bar Loading Indicator** — visual navigation progress with `nextjs-toploader`
- **JWT Auth with Silent Refresh** — access tokens stored in cookies with automatic, deduplicated token refresh on 401 responses

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | [Next.js 13](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) 5.2 |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) 3.3 |
| **UI Components** | [NextUI](https://nextui.org/) v2 |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) |
| **Data Fetching** | [TanStack React Query](https://tanstack.com/query) v4 + [Axios](https://axios-http.com/) |
| **Forms & Validation** | [Formik](https://formik.org/) + [Yup](https://github.com/jquense/yup) |
| **Icons** | [React Icons](https://react-icons.github.io/react-icons/) |
| **Image CDN** | [Cloudinary](https://cloudinary.com/) (via `@cloudinary/react`) |
| **Rich Text** | [Marked](https://marked.js.org/) (Markdown → HTML), [Turndown](https://github.com/mixmark-io/turndown) (HTML → Markdown), [DOMPurify](https://github.com/cure53/DOMPurify) |
| **Package Manager** | [Yarn](https://yarnpkg.com/) |

---

## 📁 Project Structure

```
wondrmart/
├── actions/            # Server actions (data fetching functions)
│   ├── addToCart.ts
│   ├── getProducts.ts
│   ├── getOrders.ts
│   ├── payment.ts
│   └── ...
├── api/                # Axios instance, auth helpers, token management
│   ├── index.ts        # Main API client with interceptors & refresh logic
│   └── adminApi.ts     # Admin-specific API client
├── app/
│   ├── layout.tsx      # Root layout (providers, fonts, global styles)
│   ├── sitemap.ts      # Dynamic sitemap generation
│   ├── robots.ts       # Robots.txt configuration
│   ├── globals.css     # Global CSS & Tailwind imports
│   ├── (routes)/       # Customer-facing pages
│   │   ├── page.tsx        # Homepage (hero, categories, product listing)
│   │   ├── cart/           # Shopping cart page
│   │   ├── checkout/       # Checkout flow
│   │   ├── product/[productId]/  # Product detail page
│   │   ├── order/[orderId]/      # Order confirmation
│   │   └── user/[userId]/        # User profile, orders, addresses
│   ├── admin/          # Admin dashboard
│   │   ├── products/       # Product CRUD
│   │   ├── users/          # User management
│   │   ├── login/          # Admin sign in
│   │   ├── register/       # Admin sign up
│   │   └── ...             # Forgot/reset password, email verification
│   └── auth/           # Customer auth pages
│       ├── signin/
│       ├── signup/
│       └── verify-otp/
├── common/             # Shared UI components
│   ├── Container/      # Max-width content wrapper
│   ├── Footer/         # Site footer
│   ├── Navbar/         # Navigation bar with logo, search, user menu
│   ├── Notification/   # Toast notification wrapper
│   ├── OtpInput/       # OTP input field
│   ├── RecommendedProducts/
│   └── Search/         # Search bar component
├── constants/          # Static data (search placeholders, country/region lists)
├── context/            # React Contexts
│   ├── AuthContext.tsx      # Customer auth state & methods
│   └── AdminAuthContext.tsx # Admin auth state & methods
├── hooks/              # Custom React hooks
│   ├── useAddToCart.ts
│   ├── useGetProducts.ts
│   ├── usePayment.ts
│   ├── useLogin.ts
│   └── ...
├── lib/                # Utility modules
│   ├── seo.ts          # SEO config & default metadata
│   ├── serverAuth.ts   # Server-side auth helpers
│   └── utils.ts        # Price formatting, debounce, validators, Markdown/HTML converters
├── providers/          # React providers
│   ├── NextUIProvider.tsx
│   ├── ReactQuery.tsx
│   ├── ProgressBarProvider.tsx
│   └── TopBarLoader.tsx
├── public/             # Static assets (images, SVGs, favicon)
├── services/           # External service integrations
│   └── cloudinary/     # Cloudinary configuration
├── SVG/                # SVG icon components
├── types/              # TypeScript type definitions
│   ├── index.ts        # Shared types (Product, Cart, Order, User, Address, etc.)
│   └── admin.ts        # Admin-specific types
├── next.config.js      # Next.js configuration
├── tailwind.config.ts  # Tailwind CSS configuration
├── tsconfig.json       # TypeScript configuration
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Yarn** (or npm)
- A running backend API server (see [Environment Variables](#-environment-variables))

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/wondrmart.git
cd wondrmart

# Install dependencies
yarn install
```

### Development

```bash
yarn dev
```

The app starts at [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
yarn build
yarn start
```

### Lint

```bash
yarn lint
```

---

## 🔧 Environment Variables

Create a `.env` file in the project root with the following variables:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_BASE_URL` | Base URL of the backend API (used by API rewrites and client-side calls) |
| `BASE_URL` | Server-side base URL for the backend API (used in sitemap generation) |
| `NEXT_PUBLIC_CLOUDINARY_NAME` | Your Cloudinary cloud name (for image rendering) |
| `NEXT_PUBLIC_CLIENT_URL` | Public URL of this frontend app |

> **Note:** Never commit your `.env` file. A `.env.example` template is recommended.

---

## 🏗 Architecture Highlights

### Authentication Flow

1. **Registration** → user signs up with email/username/password → backend sends OTP → user verifies OTP → JWT access token issued
2. **Login** → email/password → JWT access token (stored in a secure cookie) + refresh token (httpOnly cookie)
3. **Silent Refresh** → Axios response interceptor catches 401 errors → calls `/auth/refresh` → retries the original request with the new token. All concurrent 401s are deduplicated into a single refresh request.

### Data Fetching Strategy

- **Server-side prefetching** with React Query's `dehydrate`/`Hydrate` for initial page loads (e.g., product count on the homepage)
- **Client-side queries** via custom hooks (`useGetProducts`, `useGetCart`, etc.) built on `@tanstack/react-query`
- **API proxy** — Next.js rewrites route `/api/*` requests to the backend, avoiding CORS issues

### Styling

- Tailwind CSS with NextUI component library integration
- Custom theme colors: primary accent `#FEA117` (amber/orange)
- Class-based dark mode (`darkMode: "class"`)
- Scrollbar-hide plugin for clean horizontal scrolls

---

## 📜 Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `yarn dev` | Start development server with hot reload |
| `build` | `yarn build` | Create optimized production build |
| `start` | `yarn start` | Serve the production build |
| `lint` | `yarn lint` | Run ESLint |

---

## 🗂 Key Pages & Routes

| Route | Description |
| --- | --- |
| `/` | Homepage — hero banner, categories, top deals listing |
| `/product/:productId` | Product detail page |
| `/cart` | Shopping cart |
| `/checkout` | Checkout with address selection & payment |
| `/order/:orderId` | Order confirmation/details |
| `/user/:userId` | User profile |
| `/user/:userId/orders` | Order history |
| `/user/:userId/addresses` | Manage addresses |
| `/auth/signin` | Customer sign in |
| `/auth/signup` | Customer sign up |
| `/auth/verify-otp` | OTP verification |
| `/admin` | Admin dashboard |
| `/admin/products` | Manage products (CRUD) |
| `/admin/users` | View & manage users |

> Legacy routes `/login`, `/register`, and `/verify-otp` are permanently redirected to their `/auth/*` equivalents.

---

## 📄 License

This project is private. All rights reserved.
