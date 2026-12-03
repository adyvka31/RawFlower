# Raw Flower — International Enterprise Engineering, Performance & SEO Standards

## 1. Web Performance & Core Web Vitals
- **LCP (Largest Contentful Paint < 2.5s)**:
  - All static raster assets converted from multi-megabyte SVG wrappers to **WebP** (~200 MB -> ~1.5 MB static UI + ~1.9 MB seed).
  - Use Next.js `<Image placeholder="blur">` with `priority` for above-the-fold hero images and `loading="lazy"` for below-the-fold sections.
  - Serve AVIF/WebP automatically via `next.config.ts` (`images.formats: ['image/avif', 'image/webp']`) with optional `assetPrefix` (`NEXT_PUBLIC_ASSET_PREFIX`) for CDN JS/CSS delivery.
  - Display font (`Very Vogue Display`) self-hosted and preloaded automatically via `next/font/local` (`display: 'swap'`).
- **CLS (Cumulative Layout Shift < 0.1)**:
  - Static UI images are imported via ES modules in `src/config/assets.ts` (`StaticImageData`), giving `next/image` automatic intrinsic `width`/`height` and blur placeholders.
- **INP (Interaction to Next Paint < 200ms)**:
  - Keep pages Server Components by default; isolate `'use client'` strictly to interactive leaves (forms, cart actions, drag-and-drop builder).
  - Pure CSS + CSS Modules produce zero runtime styling overhead.
- **HTTP Caching**:
  - Bundled `src/assets/*` & `next/font/local` files are content-hashed automatically in `/_next/static/`.
  - Root URL files in `public/` (`og-image.webp`, `logo.webp`, `icon-192.png`, `icon-512.png`) ship with `Cache-Control: public, max-age=31536000, immutable`.

## 2. Asset Governance (3-Tier Next.js Placement)
- **`public/`** (Root-URL files ONLY, ~142 KB total):
  - Strictly files accessed directly via root URL: `og-image.webp`, `logo.webp`, `icon-192.png`, `icon-512.png` (plus generated `robots.txt`, `sitemap.xml`, `manifest.webmanifest`).
- **`src/assets/`** (Bundled static UI images & fonts, ~1.5 MB):
  - `fonts/` — loaded via `next/font/local`.
  - `images/brand/`, `landing/`, `textures/`, `auth/`, `builder/` — imported directly in TypeScript via `src/config/assets.ts` so Next.js hashes, optimizes, and detects broken paths at compile time.
- **`storage-seed/` -> Cloudinary Free Tier (Object Storage / CDN)** (~1.9 MB):
  - Dynamic catalog products, blog covers/details, shop sliders, custom-builder materials, and user-uploaded content (`products/`, `blogs/`, `sliders/`, `custom-items/`, `paymentProofs/`). Never stored in `public/` in production, and 100% free (no credit card / Firebase Blaze required).

## 3. Clean Code & Architectural Standards
- **Strict TypeScript**: `strict: true` enabled across all models, controllers, and views.
- **MVC Boundaries**:
  - `models/` owns Firestore schemas & data-access methods.
  - `controllers/` owns input validation, business rules, and Cloudinary + Model orchestration returning `ActionResult<T>`.
  - `views/` & `app/` never call Firestore directly—only controllers/contexts.
- **Security Hardening**:
  - HTTP headers (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`).
  - Least-privilege `firestore.rules` enforcing owner-scoped writes and admin role verification, plus server-only Cloudinary delete signing in `/api/storage/delete`.

## 4. Complete Technical & Semantic SEO
- **Metadata**: Centralized `buildMetadata()` in `src/config/seo.ts` producing canonical URLs, Open Graph, Twitter Cards, and per-route `robots` directives (`noindex, nofollow` on `/admin/*`, `/cart`, `/checkout`, `/payment/*`, `/orders/*`, `/auth/*`).
- **Structured Data (Schema.org JSON-LD)** via `src/views/components/JsonLd.tsx`:
  - Global: `Organization`, `Florist` (LocalBusiness), `WebSite` (with `SearchAction`).
  - Route-level: `BreadcrumbList`, `Product` (`/shop/[id]`), `BlogPosting` (`/blog/[slug]`), `Service` (`/custom-bouquet`).
- **Crawler Endpoints**:
  - `src/app/robots.ts` -> `/robots.txt`
  - `src/app/sitemap.ts` -> `/sitemap.xml` (dynamically includes published products & blogs from Firestore when configured)
  - `src/app/manifest.ts` -> `/manifest.webmanifest`
- **Image SEO**: Semantic kebab-case filenames and descriptive Indonesian `alt` attributes registered in `src/config/assets.ts`.
