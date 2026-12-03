# Raw Flower — Architecture & Project Setup

## 1. Overview & Tech Stack
- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Pure CSS (`reset.css`, `tokens.css`, `globals.css`, CSS Modules) — zero utility CSS frameworks
- **Architecture**: MVC (`models/`, `controllers/`, `views/`, thin `app/` routes)
- **Backend & Database**: Firebase Spark Free Plan (Authentication, Cloud Firestore, Analytics) + **Cloudinary Free Tier** (Media Storage & CDN, 100% gratis tanpa kartu kredit)

---

## 2. Flowchart Analysis

### Flowchart 1 — Customer Storefront & E-Commerce Flow
1. **Landing Page (`/`)**:
   - Top navigation: `Home`, `Blog`, `Shop`, `Login`, `Sign Up`
   - Landing sections: `Home` hero -> `About Us` -> `Explore Package` -> `Popular Category` (clickable cards -> filtered `/shop`) -> `Blog Preview` (read blog -> `/blog` or `/blog/[slug]`) -> `Testimoni` -> `Contact` -> `Footer` (`Home`, `About`, `Shop`, `Blog`)
2. **Blog (`/blog` & `/blog/[slug]`)**:
   - Blog menu -> Detail Blog (`Title`, `Picture`, `Content`, `Related article` menu looping into `/blog/[slug]`)
3. **Shop (`/shop` & `/shop/[id]`)**:
   - Promotional `Slider` -> `Search` & `Filter` by `Category` -> `Menu Product`
   - Direct `Add to Cart` (requires registered/signed-in user -> `/cart`) or navigate to `Detail Product` (`/shop/[id]`)
   - `Detail Product`: `Product Picture`, `Product Name`, `Product Price`, `Product Option` (`Paper Color`, `Additional`), `Product Description`, `Add to Cart` (registered user -> `/cart`)
   - `Custom Bouquet` CTA (registered user -> `/custom-bouquet`)
4. **Custom Bouquet (`/custom-bouquet`)**:
   - Drag Item (`Paper`, `Flower`, `Bows`, `Additional`) -> Drop Area Canvas -> Remove Item -> live `Price Total` -> `Checkout` (registered user -> `/checkout`)
5. **Cart, Checkout, Payment, Order Status**:
   - **Cart (`/cart`)**: `Product Table list` (`Product`, `Price`, `Total`, `Remove`) -> `Checkout`
   - **Checkout Detail (`/checkout`)**: `Address`, `Checkout product`, `Product detail`, `Shipping`, `Payment Method`, `Total in All` -> `Checkout`
   - **Payment (`/payment/[orderId]`)**: Payment proof & confirmation -> **Order Status (`/orders/[orderId]`)**: `Status Bar`, `Order Detail`, `Total on Item` -> End
6. **Authentication (`/auth/signin`, `/auth/signup`)**:
   - `Sign In` <-> `Sign Up` ("Don't have any account?")

### Flowchart 2 — Admin Dashboard Flow
- **Admin Dashboard (`/admin`)** + `Sign Out`:
  - **Product (`/admin/products`)**: View, Create, Edit, Delete
  - **Category (`/admin/categories`)**: View, Create, Edit, Delete
  - **User (`/admin/users`)**: View All User, Edit, Delete
  - **Color (`/admin/colors`)**: View, Create, Edit, Delete
  - **Slider (`/admin/sliders`)**: View, Create, Edit, Delete
  - **Blog (`/admin/blogs`)**: View, Create, Edit, Delete
  - **Custom Product (`/admin/custom-products`)**:
    - `Paper Item` (`/admin/custom-products/paper`): View, Create, Edit, Delete
    - `Flower Item` (`/admin/custom-products/flower`): View, Create, Edit, Delete
    - `Bows Item` (`/admin/custom-products/bow`): View, Create, Edit, Delete
    - `Additional Item` (`/admin/custom-products/additional`): View, Create, Edit, Delete

---

## 3. MVC Folder Structure

```text
src/
├── app/                   # Thin Next.js App Router pages & layouts
├── config/                # Firebase SDK, Cloudinary config, SEO & Asset registries
├── context/               # Client state providers (AuthContext, CartContext)
├── controllers/           # Business logic, validation, Media + Model orchestration
├── lib/                   # Shared utilities (format, Cloudinary storage, validators)
├── models/                # TypeScript entities & Firestore CRUD repositories
├── styles/                # Pure CSS reset, @font-face & design tokens, globals
└── views/                 # Reusable UI views & CSS Modules (ready for page designs)
```

---

## 4. Firestore Collections Schema

| Collection | Key Fields |
|---|---|
| `users` | `id` (uid), `name`, `email`, `phone?`, `address?`, `role` (`customer \| admin`), `createdAt`, `updatedAt` |
| `products` | `id`, `name`, `slug`, `price`, `description`, `images[]`, `categoryId`, `availableColorIds[]`, `additionalOptionIds[]`, `isFeatured?`, `stock` |
| `categories` | `id`, `name`, `slug`, `description?`, `imageUrl?`, `isPopular?` |
| `colors` | `id`, `name`, `hexCode`, `imageUrl?`, `isAvailable` |
| `sliders` | `id`, `title`, `subtitle?`, `imageUrl`, `ctaLabel?`, `ctaLink?`, `order`, `isActive` |
| `blogs` | `id`, `title`, `slug`, `excerpt`, `content`, `imageUrl`, `author`, `tags[]`, `isPublished` |
| `customItems` | `id`, `type` (`paper \| flower \| bow \| additional`), `name`, `price`, `imageUrl`, `zIndex?`, `isAvailable` |
| `carts` | `userId`, `items[]` (supports standard `product` & `custom_bouquet`), `updatedAt` |
| `orders` | `id`, `userId`, `items[]`, `address`, `shipping`, `paymentMethod`, `subtotal`, `shippingCost`, `totalAmount`, `status`, `paymentProofUrl?` |

Security rules for Firestore are defined in `firestore.rules`. Media files are stored in Cloudinary (`rawflower/<folder>`).

---

## 5. Assets Inventory (3-Tier Next.js Strategy)
- **Root URL Static Assets (`public/`, ~142 KB total)**:
  - `og-image.webp` (1200x630 Open Graph / Twitter share card)
  - `logo.webp` (512x512 logo URL for JSON-LD `Organization.logo`)
  - `icon-192.png`, `icon-512.png` (PWA manifest & browser icons)
- **Bundled Local Assets (`src/assets/`, ~1.5 MB total)**:
  - `fonts/`: `very-vogue-display.otf`, `very-vogue-display-italic.otf` (self-hosted & preloaded via `next/font/local` in `src/app/layout.tsx`)
  - `images/`: `brand/`, `landing/`, `textures/`, `auth/`, `builder/` — imported via ES modules in `src/config/assets.ts` for automatic bundler hashing, `next/image` optimization, zero CLS, and automatic blur placeholders.
- **Object Storage / CDN Seed (`storage-seed/`, ~1.9 MB total)**:
  - `blogs/`, `sliders/`, `products/`, `custom-items/` — kept outside `public/` and `src/` for upload to Cloudinary Free Tier.
- **CDN Build Prefix**: Optional `NEXT_PUBLIC_ASSET_PREFIX` wired to `assetPrefix` in `next.config.ts`.

---

## 6. Firebase & Cloudinary Environment Setup (100% Gratis)
1. Copy `.env.example` to `.env.local`.
2. Fill in your Firebase Web App credentials (Spark Free Plan — Auth, Firestore, Analytics):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
3. Fill in your Cloudinary Free Tier credentials (no credit card required):
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` (unsigned preset in Cloudinary Settings -> Upload)
4. Deploy `firestore.rules` to your Firebase project.
5. Run `npm run dev` to start the development server.
