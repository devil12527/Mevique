import { Product } from '../types/store';

export const HERO_CAMPAIGN_IMAGE = '/assets/aistudio/21096_c4cb3e04.png';
export const BRAND_LOGO_BADGE = '/assets/aistudio/28630_d0a98ff4.png';
export const XL_PADS_IMAGE = '/assets/aistudio/21112_0530c23a.jpg';
export const SAKURA_POUCH_IMAGE = '/assets/aistudio/49aff343-99c2-4c76-b6f1-4a4ac135fb53-1_all_4313_dc4bc3d6.jpg';
export const MOONLIGHT_BOX_IMAGE = '/assets/aistudio/17474_e9378e01.png';
export const MOONLIGHT_PACK_IMAGE = '/assets/aistudio/17475_bfe98531.png';
export const MEVO_DIAPER_IMAGE = '/assets/aistudio/18944_05c02c6a.png';
export const MEVO_NURSERY_IMAGE = '/assets/aistudio/18945_3f96ca96.png';

/** Base catalog prices stored in Indian Rupees (INR) */
export const PRODUCTS: Product[] = [
  {
    id: 'mevique-xl-40-pads',
    name: 'MEVIQUE Premium Sanitary Pads - XL 280mm',
    category: 'day-pads',
    categoryLabel: 'Premium Pads',
    price: 349,
    countLabel: 'Ultra Thin & Soft · 40 Pads',
    tagline: 'Cottony soft, up to 100% leak proof, breathable & rash-free day care.',
    description:
      'Designed with an ultra-thin & soft cottony top sheet and natural botanical extracts for zero-irritation confidence all day. Extra-long 280mm XL coverage locks moisture cleanly inside while keeping skin cool and breathable.',
    absorbency: 'XL 280mm · Extra Long Day Protection',
    materials: [
      'Cottony soft breathable top sheet',
      'Dermatologically tested & rash-free',
      'Infused with gentle natural extracts',
      'No harmful chemicals or harsh chlorine',
    ],
    image: XL_PADS_IMAGE,
    imageFit: 'contain',
    featuredTag: 'Bestseller',
    themeTone: 'sakura',
    variants: [
      { id: 'xl-40', label: 'XL Box (40 Pads)', detail: '280mm · Full cycle value pack' },
      { id: 'xl-80', label: 'Twin XL Boxes (80 Pads)', detail: '280mm · Save ₹50', priceDelta: 299 },
    ],
  },
  {
    id: 'mevique-moonlight-xxl-40',
    name: 'MEVIQUE Moonlight Care - XXL 320mm',
    category: 'moonlight',
    categoryLabel: 'Moonlight Care',
    price: 449,
    countLabel: 'Up to 12H Night Protection · 40 Pads',
    tagline: 'Up to 12-hour heavy flow night protection with soft top sheet.',
    description:
      'Made for deep, worry-free sleep through heavy-flow nights. Our Moonlight Care XXL pad spans 320mm with double leak guards and rapid night dryness so you wake refreshed and comfortable.',
    absorbency: 'XXL 320mm · Heavy Flow · Up to 12h',
    materials: [
      'Soft cloud-touch overnight top sheet',
      'Dual side leak-guard barriers',
      'High-absorbency 320mm sleep core',
      'Rash-free comfort for 12-hour rest',
    ],
    image: MOONLIGHT_BOX_IMAGE,
    imageFit: 'cover',
    featuredTag: '12h Sleep Guard',
    themeTone: 'moonlight',
    variants: [
      { id: 'xxl-40', label: 'XXL Night Box (40 Pads)', detail: '320mm · Heavy flow' },
      { id: 'xxl-80', label: 'Moonlight Duo (80 Pads)', detail: '2 boxes · Save ₹100', priceDelta: 349 },
    ],
  },
  {
    id: 'mevique-mevo-soft-diaper',
    name: 'MEVIQUE Mevo+ Soft Baby Diaper - Medium',
    category: 'baby-care',
    categoryLabel: 'Mevo+ Baby Care',
    price: 549,
    countLabel: '6–11 kg · 42 Diapers · 12H Dryness',
    tagline: 'Ultra soft comfort, up to 12H dryness, and leak lock protection.',
    description:
      'Crafted with the same gentle care for little happier tomorrows. Mevo+ Soft wraps babies 6–11 kg in breathable cloud-soft channels with 12-hour dryness and flexible leak-lock waistbands.',
    absorbency: 'Size M (6–11 kg) · Up to 12H Dryness',
    materials: [
      'Feather-soft breathable inner cloud layer',
      'Gentle on delicate baby skin',
      '360° Leak Lock protection fit',
      'Latex-free and chlorine-free core',
    ],
    image: MEVO_DIAPER_IMAGE,
    imageFit: 'cover',
    featuredTag: 'Cloud Soft',
    themeTone: 'pastel',
    variants: [
      { id: 'size-m-42', label: 'Size M (42 Diapers)', detail: '6–11 kg · Carry handle pack' },
      { id: 'size-m-84', label: 'Nursery Twin (84 Diapers)', detail: '2 packs · Save ₹100', priceDelta: 449 },
    ],
  },
  {
    id: 'mevique-moonlight-6-pack',
    name: 'MEVIQUE Moonlight Care Travel Pack',
    category: 'moonlight',
    categoryLabel: 'Night Travel',
    price: 149,
    countLabel: '6 Pad Travel Pack · XXL 320mm',
    tagline: 'Compact ultra-sleep 320mm pack for weekend trips and overnight bags.',
    description:
      'All the heavy-flow security of Moonlight Care XXL in a sleek 6-pad midnight pouch. Ideal for overnight travel, hospital bags, or keeping an emergency stash on your nightstand.',
    absorbency: 'XXL 320mm · Ultra Thin Ultra Sleep',
    materials: [
      'Soft touch & leak guard protection',
      '12-hour overnight dryness core',
      'Compact resealable midnight pouch',
      'Free from harsh bleaches & dyes',
    ],
    image: MOONLIGHT_PACK_IMAGE,
    imageFit: 'cover',
    themeTone: 'moonlight',
    variants: [
      { id: 'sleep-6', label: 'Single Pack (6 Pads)', detail: '320mm · Weekend pouch' },
      { id: 'sleep-18', label: '3-Pack Set (18 Pads)', detail: 'Save ₹49', priceDelta: 249 },
    ],
  },
  {
    id: 'mevique-sakura-pouch',
    name: 'MEVIQUE Sakura Blossom Pouch Pads',
    category: 'travel',
    categoryLabel: 'Travel Pouch',
    price: 199,
    countLabel: '10 Individual Sakura Pouches',
    tagline: 'Cherry-blossom wrapped ultra-thin & soft pads for effortless carry.',
    description:
      'Keep comfort close wherever your day leads. Each ultra-thin sanitary pad is individually sealed inside our signature sakura-petal wrapper—whisper-quiet, featherlight, and gentle on sensitive skin.',
    absorbency: 'Ultra Thin & Soft · Everyday Flow',
    materials: [
      'Sakura-sealed quiet wrapper pouch',
      'Silky cotton-touch surface layer',
      'Flexible wings for active movement',
      'Dermatologically tested & chemical-free',
    ],
    image: SAKURA_POUCH_IMAGE,
    imageFit: 'cover',
    featuredTag: 'Sakura Edition',
    themeTone: 'sakura',
    variants: [
      { id: 'pouch-10', label: '10-Pad Travel Pouch', detail: 'Purse & desk drawer friendly' },
      { id: 'pouch-30', label: '3-Pack Bundle (30 Pads)', detail: 'Save ₹49 on 3 packs', priceDelta: 349 },
    ],
  },
  {
    id: 'mevique-day-night-combo',
    name: 'MEVIQUE Day & Moonlight Value Combo',
    category: 'bundles',
    categoryLabel: 'Value Combos',
    price: 699,
    countLabel: '80 Pads Total · XL + XXL Boxes',
    tagline: 'Full 40-ct XL Day Box paired with 40-ct Moonlight Care XXL Box.',
    description:
      'Our most-loved 24-hour cycle pairing—40 cottony-soft XL 280mm pads for active mornings and 40 extra-long XXL 320mm Moonlight Care pads for uninterrupted 12-hour sleep.',
    absorbency: 'Day 280mm + Night 320mm Complete',
    materials: [
      '1 × MEVIQUE XL Sanitary Pads (40 ct)',
      '1 × MEVIQUE Moonlight Care XXL (40 ct)',
      'Zero harmful chemicals or harsh chlorine',
      'Bundled value savings included',
    ],
    image: XL_PADS_IMAGE,
    imageFit: 'contain',
    featuredTag: 'Save ₹99',
    themeTone: 'sakura',
    variants: [
      { id: 'combo-80', label: 'Day + Night Combo (80 Pads)', detail: '40 XL + 40 XXL' },
      { id: 'combo-80-travel', label: 'Combo + Sakura Pouch', detail: '90 Pads total', priceDelta: 149 },
    ],
  },
  {
    id: 'mevique-cozy-family-bundle',
    name: 'MEVIQUE Mevo+ & Blossom Comfort Set',
    category: 'bundles',
    categoryLabel: 'Cute Gift Bundles',
    price: 849,
    countLabel: 'Mom & Baby Sanctuary Set',
    tagline: 'Pairs Mevo+ Soft Diapers with MEVIQUE XL Day & Moonlight Care pads.',
    description:
      'Thoughtfully curated for cozy mornings at home—combining 42 Mevo+ Soft Baby Diapers, a 10-pad Sakura Travel Pouch, and a 6-pad Moonlight Care Sleep Pack in one comforting parcel.',
    absorbency: 'Day, Night & Baby Care Complete',
    materials: [
      '1 × Mevo+ Soft Size M Pack (42 Diapers)',
      '1 × MEVIQUE Sakura Pouch (10 Pads)',
      '1 × Moonlight Care XXL Pack (6 Pads)',
      'Complimentary pressed-flower care card',
    ],
    image: MEVO_NURSERY_IMAGE,
    imageFit: 'cover',
    featuredTag: 'Best Value',
    themeTone: 'pastel',
    variants: [
      { id: 'mom-baby-set', label: 'Complete Family Set', detail: 'Diapers + Day + Night Pads' },
      { id: 'full-care-box', label: 'Deluxe Full-Month Box', detail: 'Includes 40-ct XL Pads Box', priceDelta: 299 },
    ],
  },
  {
    id: 'mevique-sakura-night-duo',
    name: 'MEVIQUE Blossom & Starlight Travel Duo',
    category: 'travel',
    categoryLabel: 'Cute Gift Bundles',
    price: 299,
    countLabel: '16 Pads · Sakura + Moonlight',
    tagline: 'Pocket-ready sakura day pouches paired with 6-pad Moonlight sleep pack.',
    description:
      'Built for weekend getaways, gym bags, and busy workdays—combining 10 cherry-blossom wrapped day pads with 6 ultra-sleep XXL 320mm Moonlight Care night pads.',
    absorbency: 'Day + Heavy Night Travel Set',
    materials: [
      '1 × Sakura Blossom Pouch (10 Pads)',
      '1 × Moonlight Care Sleep Pack (6 Pads)',
      'Individually sealed quiet wrappers',
      'Dermatologically tested & rash-free',
    ],
    image: MOONLIGHT_PACK_IMAGE,
    imageFit: 'cover',
    featuredTag: 'Travel Favorite',
    themeTone: 'moonlight',
    variants: [
      { id: 'duo-16', label: 'Travel Duo (16 Pads)', detail: '10 Day + 6 Night' },
      { id: 'duo-32', label: 'Double Getaway (32 Pads)', detail: '20 Day + 12 Night', priceDelta: 259 },
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: 'Aisha Kapoor',
    location: 'Mumbai, IN',
    outcome: 'Switched to MEVIQUE XL 280mm & Moonlight Care XXL',
    quote:
      'The 280mm XL pads feel genuinely cotton-soft with zero rash even on humid days, and the Moonlight XXL box lets me sleep straight through heavy nights without worrying.',
  },
  {
    name: 'Riya Deshpande',
    location: 'Pune, IN',
    outcome: 'Carries Sakura Pouch packs daily & uses Moonlight 6-pack for trips',
    quote:
      'The cherry blossom wrappers look so pretty and discreet in my handbag. Everything feels thoughtfully designed for women who want comfort without clinical packaging.',
  },
  {
    name: 'Sneha Nair',
    location: 'Bengaluru, IN',
    outcome: 'Orders the Mevo+ Soft & Blossom Comfort Set monthly',
    quote:
      'Mevo+ Soft keeps my baby dry all night with zero redness, and bundling it with my own MEVIQUE pads in one cozy order saves me a separate pharmacy run.',
  },
];
