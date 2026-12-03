# Raw Flower — International Enterprise Engineering, Performance & SEO Standards

## 1. Web Performance & Core Web Vitals
- **LCP (Largest Contentful Paint < 2.5s)**:
  - All static raster assets converted from multi-megabyte SVG wrappers to **WebP** (`public/images/` reduced from ~200 MB to ~1.5 MB total).
  - Use Next.js `<Image>` with `priority` for above-the-fold hero images and `loading="lazy"` for below-the-fold sections.
  - Serve AVIF/WebP automatically via `next.config.ts` (`images.formats: ['image/avif', 'image/webp']`).
  - Preload display font (`/fonts/very-vogue-display.otf`) with `font-display: swap`.
- **CLS (Cumulative Layout Shift < 0.1)**:
  - Every static image in `src/config/assets.ts` carries exact `width` and `height` dimensions so browsers reserve layout space before paint.
- **INP (Interaction to Next Paint < 200ms)**:
  - Keep pages Server Components by default; isolate `'use client'` strictly to interactive leaves (forms, cart actions, drag-and-drop builder).
  - Pure CSS + CSS Modules produce zero runtime styling overhead.
- **HTTP Caching**:
  - Static `/images/*` and `/fonts/*` ship with `Cache-Control: public, max-age=31536000, immutable`.

## 2. Asset Governance (Public vs Non-Public Separation)
- **`public/images/`** (Static storefront UI only, ~1.5 MB):
  - `brand/` — Logo, PWA icons (`192x192`, `512x512`), `1200x630` Open Graph share banner.
  - `landing/` — Hero, About, Packages, Testimonials, Contact illustrations.
  - `textures/` — Paper & card textures.
  - `auth/` — Sign In & Sign Up visual showcases.
  - `builder/` — Base wrapping paper canvas for Custom Bouquet.
- **`storage-seed/`** (Non-public, ~1.9 MB):
  - Dynamic catalog products, blog covers/details, shop sliders, and custom-builder materials (`blogs/`, `sliders/`, `products/`, `custom-items/`).
  - Excluded from `public/` so dynamic content is managed via Firebase Storage & Firestore rather than exposed as static public bloat.

## 3. Clean Code & Architectural Standards
- **Strict TypeScript**: `strict: true` enabled across all models, controllers, and views.
- **MVC Boundaries**:
  - `models/` owns Firestore schemas & data-access methods.
  - `controllers/` owns input validation, business rules, and Storage orchestration returning `ActionResult<T>`.
  - `views/` & `app/` never call Firestore directly—only controllers/contexts.
- **Security Hardening**:
  - HTTP headers (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`).
  - Least-privilege `firestore.rules` & `storage.rules` enforcing owner-scoped writes and admin role verification.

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
