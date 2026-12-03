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
