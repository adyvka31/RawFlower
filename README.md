# RawFlower — Artisan Bouquet Store & Custom Studio

Aplikasi web **e-commerce florist & studio buket kustom** berbasis **Next.js (App Router + TypeScript)** dengan arsitektur **MVC**, antarmuka bergaya editorial, sistem pemesanan lengkap, **Custom Bouquet Builder (Drag & Drop)**, serta **Admin CMS Dashboard** yang tersinkronisasi secara real-time dengan **Firebase** dan **Cloudinary**.

---

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Tech Stack](#tech-stack)
3. [Arsitektur & Struktur Proyek](#arsitektur--struktur-proyek)
4. [Daftar Route Aplikasi](#daftar-route-aplikasi)
5. [API & Endpoint Crawler](#api--endpoint-crawler)
6. [Skema Koleksi Firestore](#skema-koleksi-firestore)
7. [Instalasi & Konfigurasi Lokal](#instalasi--konfigurasi-lokal)
8. [Konfigurasi Firebase & Firestore Rules](#konfigurasi-firebase--firestore-rules)
9. [Konfigurasi Cloudinary (Media Upload)](#konfigurasi-cloudinary-media-upload)
10. [Akun Admin & Auto-Sync Storefront](#akun-admin--auto-sync-storefront)
11. [Skrip Pengembangan](#skrip-pengembangan)
12. [Keamanan, Performa & SEO](#keamanan-performa--seo)
13. [Dokumentasi Tambahan](#dokumentasi-tambahan)

---

## Fitur Utama

### 1. Customer Storefront (`/`)
- **Landing Page Editorial**: Hero animasi floral kiri-kanan, *About Us*, *Explore Package* (carousel paket buket), *Popular Category*, *Featured / Popular Products*, *Blog Preview*, *Happy Customer Testimonials*, serta form konsultasi **Get In Touch**.
- **Katalog & Detail Produk (`/shop`, `/shop/[id]`)**: Slider promo aktif, pencarian produk, filter berdasarkan tab kategori, pilihan warna kertas pembungkus (*Paper Color*), opsi tambahan, dan keranjang belanja.
- **Custom Bouquet Studio (`/custom-bouquet`)**: Kanvas interaktif *drag & drop* untuk merangkai buket sendiri dari kategori item **Paper**, **Flower**, **Bow**, dan **Additional** dengan kalkulasi harga total otomatis dan integrasi langsung ke keranjang/checkout.
- **Blog & Journal (`/blog`, `/blog/[slug]`)**: Artikel tips florist lengkap dengan artikel terkait (*related articles*).
- **Keranjang, Checkout, Pembayaran & Tracking (`/cart`, `/checkout`, `/payment/[orderId]`, `/orders`, `/orders/[orderId]`)**:
  - Perhitungan subtotal, ongkos kirim, dan metode pembayaran (`bank_transfer`, `ewallet`, `qris`, `cod`).
  - Upload bukti pembayaran dan halaman pelacakan status pesanan lengkap dengan nomor resi (*tracking number*).
- **Inbox Pesan Pelanggan (`Pesan Saya`)**: Ikon Inbox di navbar storefront memungkinkan pelanggan yang login melihat status dan balasan resmi admin atas pesan yang dikirim melalui form *Get In Touch*.
- **Autentikasi (`/auth/signin`, `/auth/signup`)**: Login & registrasi akun berbasis Firebase Authentication dengan indikator kekuatan password.

### 2. Admin Dashboard CMS (`/admin`)
- **Dashboard Overview (`/admin`)**: Ringkasan metrik toko, pesanan terbaru, pencarian global modul admin, notifikasi pesanan & pesan masuk.
- **Orders & Shipping (`/admin/orders`)**: Verifikasi bukti bayar, ubah status pesanan, input `trackingNumber`, dan catatan admin.
- **Users & Roles (`/admin/users`)**: Manajemen pengguna terdaftar, peran (`customer` / `admin`), dan riwayat belanja.
- **Get In Touch Inbox (`/admin/inquiries`)**: Baca pesan konsultasi pelanggan, tandai status (`unread`, `read`, `replied`), dan kirim balasan yang langsung masuk ke *Inbox* pelanggan.
- **Storefront CMS**:
  - **Product / Collection (`/admin/products`)**: Kelola produk & tab kategori koleksi secara penuh (*CRUD* + multi-upload gambar).
  - **Popular Product (`/admin/popular-products`)**: Kelola produk unggulan homepage baik dari template koleksi maupun input manual.
  - **Blog & Journal (`/admin/blogs`)**: Manajemen artikel publikasi & draft.
  - **Testimonial (`/admin/testimonials`)**: Manajemen kartu ulasan pelanggan di halaman utama.
  - **Shop & Blog Slider (`/admin/sliders`)**: Manajemen banner slider halaman Shop & Blog.
  - **Paper Colors (`/admin/colors`)**: Manajemen pilihan warna kertas pembungkus beserta kode hex & gambar swatch.
  - **Custom Bouquet Studio Items (`/admin/custom-products/[type]`)**: Manajemen komponen `paper`, `flower`, `bow`, dan `additional` beserta `zIndex` layer dan harga.

---

## Tech Stack

| Kategori | Teknologi |
|---|---|
| **Framework** | Next.js `^15.2.0` (App Router, SSR/ISR) |
| **UI Library** | React `^19.0.0`, `lucide-react` `^0.475.0` |
| **Bahasa** | TypeScript `^5.7.0` (`strict: true`) |
| **Styling** | Pure CSS (`reset.css`, `tokens.css`, `globals.css`) & CSS Modules |
| **Database & Auth** | Firebase `^11.4.0` (Authentication, Cloud Firestore, Analytics) |
| **Media Storage / CDN** | Cloudinary (Unsigned preset client upload / Signed API route) |
| **Linter** | ESLint `^9.0.0` + `eslint-config-next` |

---

## Arsitektur & Struktur Proyek

Proyek menerapkan pola **MVC (Model–View–Controller)** dengan batas tanggung jawab yang tegas:

- `src/models/` hanya menangani schema data dan akses **Cloud Firestore**.
- `src/controllers/` menangani validasi input, aturan bisnis, orkestrasi upload media + model, dan mengembalikan `ActionResult`.
- `src/views/` & `src/app/` hanya berkomunikasi melalui `controllers/`, `context/`, atau `services/`.

```text
RawFlower/
├── docs/
│   ├── ARCHITECTURE.md            # Ringkasan arsitektur & alur fitur
│   └── ENGINEERING_STANDARDS.md   # Standar performa, asset governance & SEO
├── public/                        # Asset statis root-URL (og-image, logo, icon, seed-assets/)
├── src/
│   ├── app/                       # Next.js App Router pages, layouts, loading & API routes
│   ├── assets/                    # Font lokal (Very Vogue Display) & asset gambar UI ter-bundle
│   ├── config/                    # Konfigurasi Firebase, Cloudinary, Collections, Assets, SEO
│   ├── context/                   # Client state providers (AuthContext, CartContext, WishlistContext)
│   ├── controllers/               # Logika bisnis & orkestrasi CRUD
│   ├── data/                      # Data fallback storefront & testimoni default
│   ├── lib/                       # Utility (formatters, storage upload, cloudinary signer, validators, revalidate)
│   ├── models/                    # TypeScript interfaces & repository Firestore
│   ├── services/                  # Storefront cache & silent auto-sync seeding (seedStorefront.ts)
│   ├── styles/                    # CSS Reset, Design Tokens, Global CSS
│   └── views/                     # Komponen UI halaman Storefront, Auth, Checkout, Orders & Admin CMS
├── .env.example                   # Template variabel environment
├── firestore.rules                # Aturan keamanan Cloud Firestore
├── next.config.ts                 # Header keamanan, image optimization & cache headers
├── package.json                   # Dependensi & skrip build/lint/typecheck
└── tsconfig.json                  # Konfigurasi TypeScript strict
```

---

## Daftar Route Aplikasi

### Storefront & Customer Routes
| Route | Deskripsi |
|---|---|
| `/` | Landing page utama (Hero, About, Package, Category, Featured, Blog, Testimoni, Get In Touch) |
| `/shop` | Katalog produk lengkap dengan slider, filter kategori & pencarian |
| `/shop/[id]` | Detail produk, pilihan warna kertas, tambahan & Add to Cart |
| `/custom-bouquet` | Studio interaktif drag-and-drop Custom Bouquet |
| `/blog` | Daftar artikel & jurnal editorial |
| `/blog/[slug]` | Halaman detail artikel beserta artikel terkait |
| `/cart` | Keranjang belanja pengguna |
| `/checkout` | Pengisian alamat pengiriman, kurir, dan metode pembayaran |
| `/payment/[orderId]` | Halaman pembayaran & unggah bukti transfer |
| `/orders` | Daftar riwayat pesanan pengguna |
| `/orders/[orderId]` | Status detail pesanan & nomor resi pengiriman |
| `/auth/signin` | Halaman Login |
| `/auth/signup` | Halaman Registrasi akun baru |

### Admin CMS Routes (`/admin/*`)
| Route | Deskripsi |
|---|---|
| `/admin` | Dashboard ringkasan toko |
| `/admin/orders` | Kelola pesanan, bukti pembayaran, status & resi |
| `/admin/users` | Kelola data pengguna & role (`admin` / `customer`) |
| `/admin/inquiries` | Kelola pesan & balasan form *Get In Touch* |
| `/admin/products` | Kelola tab kategori & katalog produk |
| `/admin/popular-products` | Kelola produk unggulan homepage (template / manual) |
| `/admin/blogs` | Kelola artikel blog |
| `/admin/testimonials` | Kelola testimoni homepage |
| `/admin/sliders` | Kelola banner slider halaman Shop & Blog |
| `/admin/colors` | Kelola pilihan warna kertas pembungkus |
| `/admin/custom-products` | Ikhtisar folder item Custom Bouquet Studio |
| `/admin/custom-products/[type]` | Kelola item berdasarkan tipe (`paper`, `flower`, `bow`, `additional`) |

---

## API & Endpoint Crawler

| Endpoint | Method | Fungsi |
|---|---|---|
| `/api/storage/upload` | `POST` | Upload gambar ter-sign ke Cloudinary (`folder: rawflower/<folder>`, batas ukuran `4 MB`, hanya tipe `image/*`). Dipakai saat `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` tidak diisi. |
| `/api/revalidate` | `POST` | Menjalankan `revalidatePath` Next.js ISR untuk `/`, `/shop`, `/blog`, dan `/custom-bouquet` setiap kali konten CMS berubah. |
| `/robots.txt` | `GET` | Dihasilkan dinamis dari `src/app/robots.ts`. |
| `/sitemap.xml` | `GET` | Sitemap XML dinamis (`src/app/sitemap.ts`) mencakup halaman produk & blog dari Firestore. |
| `/manifest.webmanifest` | `GET` | PWA web manifest (`src/app/manifest.ts`). |

---

## Skema Koleksi Firestore

Daftar nama koleksi didefinisikan di `src/config/collections.ts`:

| Koleksi | Field Utama |
|---|---|
| `users` | `id` (UID), `name`, `email`, `phone?`, `address?`, `role` (`customer \| admin`), `createdAt`, `updatedAt` |
| `products` | `id`, `name`, `slug`, `price`, `description`, `images[]`, `categoryId`, `availableColorIds[]`, `additionalOptionIds[]`, `isFeatured?`, `stock` |
| `categories` | `id`, `name`, `slug`, `description?`, `imageUrl?`, `isPopular?` |
| `colors` | `id`, `name`, `hexCode`, `imageUrl?`, `isAvailable` |
| `sliders` | `id`, `title`, `subtitle?`, `imageUrl`, `ctaLabel?`, `ctaLink?`, `order`, `isActive` |
| `blogs` | `id`, `title`, `slug`, `excerpt`, `content`, `imageUrl`, `author`, `tags[]`, `isPublished` |
| `customItems` | `id`, `type` (`paper \| flower \| bow \| additional`), `name`, `price`, `imageUrl`, `zIndex?`, `isAvailable` |
| `carts` | `userId`, `items[]` (mendukung item reguler & `custom_bouquet`), `updatedAt` |
| `orders` | `id`, `userId`, `items[]`, `address`, `shipping`, `paymentMethod`, `subtotal`, `shippingCost`, `totalAmount`, `status`, `paymentProofUrl?`, `trackingNumber?`, `adminNote?` |
| `testimonials` | `id`, `quote`, `author`, `role`, `variant` (`0 \| 1 \| 2`), `tiltDeg`, `order`, `isActive` |
| `inquiries` | `id`, `userId?`, `topic`, `firstName`, `lastName`, `email`, `phone`, `message`, `status` (`unread \| read \| replied`), `adminNote?`, `adminReply?`, `repliedAt?`, `customerReadReply?` |

---

## Instalasi & Konfigurasi Lokal

### Prasyarat
- **Node.js** `>= 20` (direkomendasikan LTS)
- **npm** `>= 10`
- Akun **Firebase** (Spark Free Plan cukup)
- Akun **Cloudinary** (Free Tier)

### Langkah Instalasi

1. **Clone repository dan masuk ke direktori proyek:**
   ```bash
   git clone <repository-url>
   cd RawFlower
   ```

2. **Install seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Salin template environment:**
   ```bash
   cp .env.example .env.local
   ```

4. **Isi variabel pada `.env.local`:**
   ```env
   # URL kanonik situs (SEO, Open Graph, robots.txt, sitemap.xml)
   NEXT_PUBLIC_SITE_URL=http://localhost:3000

   # Opsional CDN prefix untuk static chunks Next.js
   NEXT_PUBLIC_ASSET_PREFIX=

   # Konfigurasi Firebase Web App
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

   # Konfigurasi Cloudinary
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset

   # Opsional: wajib diisi bila upload dilakukan via endpoint server (/api/storage/upload)
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

5. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Konfigurasi Firebase & Firestore Rules

1. Buat project di **Firebase Console**.
2. Aktifkan **Authentication** (metode **Email/Password**).
3. Buat database **Cloud Firestore** (Mode Production).
4. **Deploy / Publish `firestore.rules`**:
   Salin isi file [`firestore.rules`](./firestore.rules) ke tab **Firestore Database -> Rules** di Firebase Console lalu klik **Publish** (atau deploy menggunakan Firebase CLI: `firebase deploy --only firestore:rules`).

   Ringkasan izin pada `firestore.rules`:
   - `products`, `categories`, `colors`, `sliders`, `blogs`, `customItems`, `testimonials`: publik dapat membaca (`read: if true`), hanya `admin` yang dapat menulis (`write: if isAdmin()`).
   - `inquiries`: siapa saja dapat mengirim pesan (`create: if true`); hanya `admin` atau pemilik pesan (`userId` / `email` terautentikasi) yang dapat membaca; pelanggan pemilik pesan hanya diizinkan memperbarui field `customerReadReply` dan `updatedAt` (saat membuka Inbox).
   - `users`: pemilik dapat membaca & membuat akun awal dengan `role == 'customer'`, serta mengubah data profil tanpa mengubah `role`; `admin` memiliki akses penuh.
   - `carts`: hanya pemilik cart atau `admin`.
   - `orders`: pengguna dapat membuat dan membaca/memperbarui miliknya sendiri; `admin` dapat mengelola seluruh pesanan.

---

## Konfigurasi Cloudinary (Media Upload)

`src/lib/storage.ts` mendukung dua mode unggah gambar (maksimal **4 MB**, format gambar):

1. **Unsigned Upload (Direkomendasikan untuk kemudahan setup)**:
   - Di Cloudinary Dashboard -> **Settings -> Upload -> Upload presets**, buat preset bertipe **Unsigned**.
   - Isi `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` dan `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` pada `.env.local`.
   - File akan diunggah langsung dari browser ke folder `rawflower/<folder>`.
2. **Signed Upload via Server (`/api/storage/upload`)**:
   - Jika `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` dikosongkan, sistem otomatis mengarahkan upload ke `/api/storage/upload` menggunakan `CLOUDINARY_API_KEY` dan `CLOUDINARY_API_SECRET`.

---

## Akun Admin & Auto-Sync Storefront

### Menjadikan Pengguna sebagai Admin
1. Daftarkan akun melalui halaman `/auth/signup`.
2. Buka **Firebase Console -> Firestore Database -> koleksi `users`**.
3. Temukan dokumen user yang baru dibuat, lalu ubah field `role` dari `'customer'` menjadi `'admin'`.
4. Login kembali dan akses `/admin`.

### Auto-Sync Data Awal Storefront
Saat admin membuka dashboard (`/admin`), `seedDefaultStorefrontData` (`src/services/seedStorefront.ts`) secara otomatis menyinkronkan koleksi yang masih kosong di Firestore (`categories`, `colors`, `products`, `blogs`, `sliders`, `customItems`, dan `testimonials`) menggunakan data awal dan aset di `public/seed-assets/`, lalu memanggil `/api/revalidate` agar tampilan storefront langsung terbarui.

---

## Skrip Pengembangan

| Perintah | Deskripsi |
|---|---|
| `npm run dev` | Menjalankan Next.js development server |
| `npm run build` | Membangun aplikasi untuk produksi (`next build`) |
| `npm run start` | Menjalankan hasil build produksi (`next start`) |
| `npm run lint` | Memeriksa aturan kode menggunakan ESLint |
| `npm run typecheck` | Memeriksa seluruh tipe TypeScript (`tsc --noEmit`) |

Disarankan menjalankan pengecekan lengkap sebelum deploy:
```bash
npm run typecheck && npm run lint && npm run build
```

---

## Keamanan, Performa & SEO

- **Security Headers (`next.config.ts`)**: `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, dan `poweredByHeader: false`.
- **Optimasi Gambar & Font**: Format gambar otomatis `image/avif` dan `image/webp` dengan domain remote terkonfigurasi (`res.cloudinary.com`, `*.googleusercontent.com`), serta self-hosted font `Very Vogue Display` melalui `next/font/local`.
- **SEO & Structured Data**: Metadata terpusat di `src/config/seo.ts`, komponen JSON-LD Schema.org di `src/views/components/JsonLd.tsx`, serta `noindex` otomatis pada route privat (`/admin/*`, `/cart`, `/checkout`, `/payment/*`, `/orders/*`, `/auth/*`).

---

## Dokumentasi Tambahan

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Analisis alur pengguna/admin, struktur MVC, dan strategi aset 3-tier.
- [docs/ENGINEERING_STANDARDS.md](./docs/ENGINEERING_STANDARDS.md) — Standar Core Web Vitals, tata kelola aset, keamanan, dan SEO teknis.
