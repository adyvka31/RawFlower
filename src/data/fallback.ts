import blogCover1 from '@/assets/images/catalog/blog-cover-1.webp';
import blogCover2 from '@/assets/images/catalog/blog-cover-2.webp';
import blogCover3 from '@/assets/images/catalog/blog-cover-3.webp';
import blogCover4 from '@/assets/images/catalog/blog-cover-4.webp';
import blogCover5 from '@/assets/images/catalog/blog-cover-5.webp';
import blogCover6 from '@/assets/images/catalog/blog-cover-6.webp';
import blogCover7 from '@/assets/images/catalog/blog-cover-7.webp';
import blogCover8 from '@/assets/images/catalog/blog-cover-8.webp';
import blogDetail1 from '@/assets/images/catalog/blog-detail-1.webp';
import blogDetail2 from '@/assets/images/catalog/blog-detail-2.webp';
import blogDetail3 from '@/assets/images/catalog/blog-detail-3.webp';
import bouquetCart1 from '@/assets/images/catalog/bouquet-cart-sample-1.webp';
import bouquetCart2 from '@/assets/images/catalog/bouquet-cart-sample-2.webp';
import bouquetPopular from '@/assets/images/catalog/bouquet-popular-showcase.webp';
import bouquetRose from '@/assets/images/catalog/bouquet-rose.webp';
import bouquetSample1 from '@/assets/images/catalog/bouquet-sample-1.webp';
import bouquetSunflower from '@/assets/images/catalog/bouquet-sunflower.webp';
import bouquetWhiteRose from '@/assets/images/catalog/bouquet-white-rose.webp';
import flowerSunflower1 from '@/assets/images/catalog/flower-sunflower-1.webp';
import flowerSunflower2 from '@/assets/images/catalog/flower-sunflower-2.webp';
import flowerSunflower3 from '@/assets/images/catalog/flower-sunflower-3.webp';
import flowerSunflower4 from '@/assets/images/catalog/flower-sunflower-4.webp';
import paperBrownWrap from '@/assets/images/catalog/paper-brown-wrap.webp';
import paperRoseWrap from '@/assets/images/catalog/paper-rose-wrap.webp';
import paperWhiteWrap from '@/assets/images/catalog/paper-white-wrap.webp';
import sampleDropItem from '@/assets/images/catalog/sample-drop-item.webp';
import shopSlider1 from '@/assets/images/catalog/shop-slider-1.webp';
import shopSlider2 from '@/assets/images/catalog/shop-slider-2.webp';
import shopSlider3 from '@/assets/images/catalog/shop-slider-3.webp';
import type {
  Blog,
  Category,
  CustomItem,
  PaperColor,
  Product,
  Slider,
} from '@/models';

const NOW = '2026-12-01T09:00:00.000Z';

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 'cat-fresh-flower',
    name: 'Fresh Flower',
    slug: 'fresh-flower',
    description: 'Rangkaian bunga potong segar pilihan setiap pagi.',
    isPopular: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'cat-dummy-flower',
    name: 'Dummy Flower',
    slug: 'dummy-flower',
    description: 'Bunga artificial & dried flower tahan lama penuh estetika.',
    isPopular: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'cat-snack-bouquet',
    name: 'Snack Bouquet',
    slug: 'snack-bouquet',
    description: 'Buket camilan kurasi untuk hadiah wisuda & ulang tahun.',
    isPopular: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'cat-letterbox',
    name: 'Letterbox Flowers',
    slug: 'letterbox-flowers',
    description: 'Buket harian modern dengan warna cerah dan manis.',
    isPopular: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_COLORS: PaperColor[] = [
  {
    id: 'color-kraft-brown',
    name: 'Kraft Brown',
    hexCode: '#B58D63',
    imageUrl: paperBrownWrap.src,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'color-blush-pink',
    name: 'Blush Pink',
    hexCode: '#D48A92',
    imageUrl: paperRoseWrap.src,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'color-ivory-white',
    name: 'Ivory White',
    hexCode: '#F5F1E9',
    imageUrl: paperWhiteWrap.src,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_CUSTOM_ITEMS: CustomItem[] = [
  // Papers
  {
    id: 'custom-paper-brown',
    type: 'paper',
    name: 'Kraft Brown Paper',
    price: 25000,
    imageUrl: paperBrownWrap.src,
    zIndex: 1,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'custom-paper-white',
    type: 'paper',
    name: 'Ivory Silk Paper',
    price: 28000,
    imageUrl: paperWhiteWrap.src,
    zIndex: 1,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'custom-paper-rose',
    type: 'paper',
    name: 'Dusty Rose Paper',
    price: 30000,
    imageUrl: paperRoseWrap.src,
    zIndex: 1,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  // Flowers
  {
    id: 'custom-flower-sunflower',
    type: 'flower',
    name: 'Golden Sunflower',
    price: 45000,
    imageUrl: flowerSunflower1.src,
    zIndex: 3,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'custom-flower-peach-daisy',
    type: 'flower',
    name: 'Peach Daisy Stem',
    price: 35000,
    imageUrl: flowerSunflower2.src,
    zIndex: 3,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'custom-flower-marigold',
    type: 'flower',
    name: 'Amber Blossom',
    price: 38000,
    imageUrl: flowerSunflower3.src,
    zIndex: 3,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'custom-flower-garden-mix',
    type: 'flower',
    name: 'Meadow Stem',
    price: 42000,
    imageUrl: flowerSunflower4.src,
    zIndex: 3,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  // Bows
  {
    id: 'custom-bow-satin-espresso',
    type: 'bow',
    name: 'Espresso Satin Ribbon',
    price: 15000,
    imageUrl: sampleDropItem.src,
    zIndex: 5,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'custom-bow-cream-silk',
    type: 'bow',
    name: 'Cream Silk Bow',
    price: 18000,
    imageUrl: paperWhiteWrap.src,
    zIndex: 5,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  // Additionals
  {
    id: 'add-ribbon',
    type: 'additional',
    name: 'Ribbon',
    price: 15000,
    imageUrl: sampleDropItem.src,
    zIndex: 6,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'add-thanks-card',
    type: 'additional',
    name: 'Thanks Card',
    price: 10000,
    imageUrl: paperWhiteWrap.src,
    zIndex: 6,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'add-card-holder',
    type: 'additional',
    name: 'Card holder',
    price: 12000,
    imageUrl: paperBrownWrap.src,
    zIndex: 6,
    isAvailable: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'bouquet-hallie',
    name: 'Bouquet Hallie',
    slug: 'bouquet-hallie',
    price: 380000,
    description:
      'Rangkaian bunga musim semi berwarna cerah dengan mawar, aster, dan dedaunan eucalyptus segar dalam balutan kertas pastel premium.',
    images: [bouquetCart1.src, bouquetCart2.src, bouquetSample1.src, bouquetPopular.src],
    categoryId: 'cat-letterbox',
    availableColorIds: ['color-kraft-brown', 'color-blush-pink', 'color-ivory-white'],
    additionalOptionIds: ['add-ribbon', 'add-thanks-card', 'add-card-holder'],
    isFeatured: true,
    stock: 15,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'bouquet-grad',
    name: 'Bouquet Grad',
    slug: 'bouquet-grad',
    price: 200000,
    description:
      'Buket perayaan wisuda dengan palet kuning keemasan, persik lembut, dan baby breath yang tahan segar hingga berhari-hari.',
    images: [bouquetCart2.src, bouquetWhiteRose.src, bouquetSample1.src, bouquetRose.src],
    categoryId: 'cat-fresh-flower',
    availableColorIds: ['color-kraft-brown', 'color-blush-pink', 'color-ivory-white'],
    additionalOptionIds: ['add-ribbon', 'add-thanks-card', 'add-card-holder'],
    isFeatured: true,
    stock: 20,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'spic-bouquet',
    name: 'Spic Bouquet',
    slug: 'spic-bouquet',
    price: 320000,
    description:
      'Komposisi bunga hydrangea biru, mawar pink, dan tulip kuning untuk momen spesial dan ungkapan kasih sayang.',
    images: [bouquetPopular.src, bouquetRose.src, bouquetCart1.src, bouquetWhiteRose.src],
    categoryId: 'cat-letterbox',
    availableColorIds: ['color-kraft-brown', 'color-blush-pink', 'color-ivory-white'],
    additionalOptionIds: ['add-ribbon', 'add-thanks-card', 'add-card-holder'],
    isFeatured: true,
    stock: 12,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'white-rose',
    name: 'White Rose',
    slug: 'white-rose',
    price: 200000,
    description:
      'Buket bunga mawar putih dan champagne dengan aroma lembut nan segar, dirangkai rapi dengan baby breath.',
    images: [bouquetWhiteRose.src, bouquetSample1.src, bouquetCart2.src, bouquetSunflower.src],
    categoryId: 'cat-fresh-flower',
    availableColorIds: ['color-kraft-brown', 'color-blush-pink', 'color-ivory-white'],
    additionalOptionIds: ['add-ribbon', 'add-thanks-card', 'add-card-holder'],
    isFeatured: false,
    stock: 25,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'sunflower-honey-bouquet',
    name: 'Sunflower honey Bouquet',
    slug: 'sunflower-honey-bouquet',
    price: 200000,
    description:
      'Perpaduan bunga matahari segar, mawar kuning madu, dan daun eucalyptus yang menghadirkan kehangatan di setiap momen berharga.',
    images: [bouquetSunflower.src, bouquetCart2.src, bouquetWhiteRose.src, bouquetSample1.src],
    categoryId: 'cat-fresh-flower',
    availableColorIds: ['color-kraft-brown', 'color-blush-pink', 'color-ivory-white'],
    additionalOptionIds: ['add-ribbon', 'add-thanks-card', 'add-card-holder'],
    isFeatured: false,
    stock: 18,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'crimson-velvet-rose',
    name: 'Crimson Velvet Rose',
    slug: 'crimson-velvet-rose',
    price: 285000,
    description:
      'Mawar merah beludru klasik berpadu dengan aksen bunga kering dan pita satin espresso untuk hadiah romantis tak terlupakan.',
    images: [bouquetRose.src, bouquetSample1.src, bouquetCart1.src, bouquetPopular.src],
    categoryId: 'cat-dummy-flower',
    availableColorIds: ['color-kraft-brown', 'color-blush-pink', 'color-ivory-white'],
    additionalOptionIds: ['add-ribbon', 'add-thanks-card', 'add-card-holder'],
    isFeatured: false,
    stock: 10,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_SLIDERS: Slider[] = [
  {
    id: 'slide-1',
    title: 'When the sun Refused to Shine',
    subtitle:
      'Koleksi buket bunga tangan bernuansa hangat yang dirangkai khusus untuk mencerahkan hari orang terkasih Anda.',
    imageUrl: shopSlider1.src,
    ctaLabel: 'Explore Collection',
    ctaLink: '/shop',
    order: 1,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'slide-2',
    title: 'Spring Botanical Symphony',
    subtitle:
      'Bunga potong segar pilihan harian dari kebun terbaik dengan balutan kertas pembungkus signature Raw Flower.',
    imageUrl: shopSlider2.src,
    ctaLabel: 'Shop Fresh Flowers',
    ctaLink: '/shop?category=cat-fresh-flower',
    order: 2,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'slide-3',
    title: 'Craft Your Signature Bouquet',
    subtitle:
      'Rancang kombinasi bunga, warna kertas, pita, dan kartu ucapan personal melalui Custom Bouquet Studio.',
    imageUrl: shopSlider3.src,
    ctaLabel: 'Open Custom Studio',
    ctaLink: '/custom-bouquet',
    order: 3,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_BLOGS: Blog[] = [
  {
    id: 'blog-1',
    title: 'How To Make Bouquet',
    slug: 'how-to-make-bouquet',
    excerpt:
      'Panduan lengkap merangkai buket bunga tangan bergaya editorial mulai dari pemilihan focal flower hingga teknik spiral stem.',
    content: `Merangkai buket bunga yang harmonis dimulai dengan menentukan palet warna dan titik fokus utama.\n\n1. Siapkan bunga utama (focal flower) seperti mawar, bunga matahari, atau hydrangea dalam kondisi batang bersih dari daun bagian bawah.\n\n2. Susun batang dengan teknik spiral agar buket tetap seimbang dan dapat berdiri alami tanpa merusak kelopak.\n\n3. Tambahkan filler seperti baby breath dan dedaunan eucalyptus untuk memberikan tekstur serta dimensi visual yang lembut.\n\n4. Akhiri dengan kertas wrapping bernuansa hangat seperti kraft brown atau ivory silk dan ikat dengan pita satin pilihan.`,
    imageUrl: blogCover1.src,
    author: 'Raw Flower Atelier',
    tags: ['Popular', 'Fresh Flower', 'Tutorial'],
    isPublished: true,
    createdAt: '2026-01-22T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-2',
    title: "Flowers isn't just about Bouquet",
    slug: 'flowers-isnt-just-about-bouquet',
    excerpt:
      'Mengenal bagaimana kehadiran bunga segar di meja kerja atau ruang keluarga mampu menghadirkan ketenangan dan kreativitas.',
    content: `Bunga tidak selalu harus menunggu momen perayaan besar. Menempatkan satu vas kecil berisi bunga musiman di sudut ruang tamu memberi sentuhan hidup yang menenangkan.\n\nPenelitian menunjukkan warna alami bunga dan aroma botanikalnya membantu menurunkan tingkat stres harian serta menciptakan atmosfer rumah yang lebih hangat.\n\nGanti air vas setiap dua hari sekali dan potong miring ujung batang sekitar 1 cm agar bunga lebih lama mekar.`,
    imageUrl: blogCover2.src,
    author: 'Nadia Larasati',
    tags: ['Fresh Flower', 'Lifestyle'],
    isPublished: true,
    createdAt: '2026-01-22T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-3',
    title: 'When the flowers grow',
    slug: 'when-the-flowers-grow',
    excerpt:
      'Perjalanan bunga potong segar dari kebun dataran tinggi hingga tiba di meja perangkai Raw Flower Atelier.',
    content: `Setiap tangkai bunga memiliki cerita pertumbuhan yang panjang. Mulai dari penanaman bibit, penyiraman pagi hari di perkebunan sejuk, hingga proses panen pada waktu yang paling ideal.\n\nDi Raw Flower, kami bermitra langsung dengan petani lokal untuk memastikan bunga dipetik saat kelopak berada di fase kesegaran terbaiknya sebelum dirangkai khusus untuk Anda.`,
    imageUrl: blogCover3.src,
    author: 'Clara Wijaya',
    tags: ['Fresh Flower', 'Behind The Scenes'],
    isPublished: true,
    createdAt: '2026-01-22T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-4',
    title: 'Flower means is love, Why?',
    slug: 'flower-means-love-why',
    excerpt:
      'Bahasa bunga telah digunakan lintas generasi untuk menyampaikan perhatian, terima kasih, dan kehangatan tanpa perlu banyak kata.',
    content: `Sejak abad ke-19, floriography atau bahasa bunga menjadi medium ekspresi emosi yang paling puitis. Mawar merah melambangkan cinta yang mendalam, bunga matahari membawa energi positif, dan bunga putih melambangkan ketulusan.\n\nMemilih rangkaian bunga sesuai makna personal menjadikannya hadiah yang membekas jauh lebih lama dalam ingatan penerimanya.`,
    imageUrl: blogCover4.src,
    author: 'Raw Flower Editorial',
    tags: ['Popular', 'Dummy Flower'],
    isPublished: true,
    createdAt: '2026-01-22T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-5',
    title: 'Curating Colors for Graduation Gifts',
    slug: 'curating-colors-for-graduation-gifts',
    excerpt:
      'Tips memadukan warna kertas pembungkus dan pita agar buket wisuda tampil standout di foto perayaan.',
    content: `Momen wisuda identik dengan foto bersama keluarga dan sahabat. Memilih warna wrapping paper yang kontras namun tetap lembut membuat buket terlihat fotogenik.\n\nKombinasikan bunga berwarna cerah seperti sunflower atau tulip dengan kraft paper netral agar detail rangkaian tetap menjadi pusat perhatian.`,
    imageUrl: blogCover5.src,
    author: 'Raw Flower Studio',
    tags: ['Popular', 'Snack Bouquet'],
    isPublished: true,
    createdAt: '2026-01-25T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-6',
    title: 'Caring for Dried & Dummy Bouquets',
    slug: 'caring-for-dried-dummy-bouquets',
    excerpt:
      'Cara mudah merawat buket bunga kering dan artificial agar warnanya tetap indah bertahun-tahun.',
    content: `Buket dummy dan dried flower sangat digemari karena daya tahannya yang luar biasa. Cukup hindarkan dari paparan sinar matahari langsung dan kelembapan berlebih.\n\nGunakan kuas lembut atau pengering rambut bertekanan dingin secara berkala untuk membersihkan debu halus pada kelopak.`,
    imageUrl: blogCover6.src,
    author: 'Nadia Larasati',
    tags: ['Dummy Flower', 'Care Guide'],
    isPublished: true,
    createdAt: '2026-01-28T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-7',
    title: 'Inside Our Floral Packaging Craft',
    slug: 'inside-our-floral-packaging-craft',
    excerpt:
      'Mengapa detail lipatan kertas, tekstur kraft, dan pita satin menentukan karakter sebuah buket Raw Flower.',
    content: `Kemasan bukan sekadar pembungkus, melainkan bingkai karya seni. Teknik lipatan berlapis memberi volume elegan sekaligus melindungi batang bunga selama pengiriman.`,
    imageUrl: blogCover7.src,
    author: 'Raw Flower Atelier',
    tags: ['Popular', 'Fresh Flower'],
    isPublished: true,
    createdAt: '2026-02-01T08:00:00.000Z',
    updatedAt: NOW,
  },
  {
    id: 'blog-8',
    title: 'Seasonal Blooms to Gift This Month',
    slug: 'seasonal-blooms-to-gift-this-month',
    excerpt:
      'Rekomendasi jenis bunga musiman terbaik untuk kejutan ulang tahun, anniversary, maupun ucapan terima kasih.',
    content: `Memilih bunga sesuai musim menjamin kualitas kelopak yang paling mekar dan harga yang lebih bersahabat. Bulan ini, hydrangea pastel, ranunculus, dan golden sunflower menjadi favorit utama pelanggan kami.`,
    imageUrl: blogCover8.src,
    author: 'Clara Wijaya',
    tags: ['Fresh Flower', 'Gift Guide'],
    isPublished: true,
    createdAt: '2026-02-04T08:00:00.000Z',
    updatedAt: NOW,
  },
];

export const BLOG_DETAIL_GALLERY = [
  blogDetail1.src,
  blogDetail2.src,
  blogDetail3.src,
];

export interface TestimonialEntry {
  id: string;
  quote: string;
  author: string;
  role: string;
  variant: 0 | 1 | 2;
  tiltDeg: number;
}

export const LANDING_TESTIMONIALS: TestimonialEntry[] = [
  {
    id: 'testi-1',
    quote:
      '“Great service and beautiful arrangements. The only reason I’m giving 4 stars is that the bouquet was slightly smaller than expected. But overall, very happy with my purchase!”',
    author: 'Louis Partridge',
    role: 'Actor',
    variant: 0,
    tiltDeg: -1.5,
  },
  {
    id: 'testi-2',
    quote:
      '“The flowers were fresh and smelled amazing! They lasted over a week. Highly recommended!”',
    author: 'Sabrina Carpenter',
    role: 'Actress & Singer',
    variant: 1,
    tiltDeg: 1.4,
  },
  {
    id: 'testi-3',
    quote:
      '“Absolutely stunning flowers! I ordered a bouquet for my mom’s birthday, and she loved it. Fresh, beautifully arranged, and delivered on time. Will definitely order again!”',
    author: 'Niki Zefanya',
    role: 'Singer',
    variant: 0,
    tiltDeg: 1.8,
  },
  {
    id: 'testi-4',
    quote:
      '“Got a bouquet for my sister’s graduation. The colors were vibrant, and she loved it! Took a bit longer to arrive, but the quality made up for it.”',
    author: 'Tom Holland',
    role: 'English Actor',
    variant: 1,
    tiltDeg: -1.8,
  },
  {
    id: 'testi-5',
    quote:
      '“Ordered an anniversary bouquet, and it was stunning! The flowers were fresh, beautifully arranged, and smelled amazing. Fast delivery and great service—definitely ordering again!”',
    author: 'Olivia Rodrigo',
    role: 'Songwriter & Actress',
    variant: 2,
    tiltDeg: 1.2,
  },
  {
    id: 'testi-6',
    quote:
      '“The wedding bouquet was perfect! Fresh, elegant, and lasted for days. Super happy with the arrangement and packaging. Highly recommend!”',
    author: 'Taylor Joy',
    role: 'Model & Actress',
    variant: 2,
    tiltDeg: -1.4,
  },
];
