export interface ProductSize {
  size: string;
  price: number;
  discountPrice?: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified?: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  gender: 'Men' | 'Women' | 'Unisex' | 'Child';
  alcoholType: 'Alcohol-Based' | 'Non-Alcoholic';
  concentration: string;
  origin: string;
  longevity: string;
  projection: string;
  season: string;
  sku: string;
  stock: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  image?: string;
  shortDescription: string;
  description: string;
  usageTips: string;
  notes: {
    top: string[];
    middle: string[];
    base: string[];
  };
  sizes: ProductSize[];
  variants: ProductSize[];
  reviews: ProductReview[];
}

export const BD_BRANDS = [
  { name: 'Lattafa', origin: 'UAE', tagline: 'Luxury Arabic Perfumes' },
  { name: 'Armaf', origin: 'UAE', tagline: 'Bold Signature Scents' },
  { name: 'Rasasi', origin: 'UAE', tagline: 'Fresh & Oriental Classics' },
  { name: 'Surrati', origin: 'Saudi Arabia', tagline: 'Premium Makkah Attars' },
  { name: 'Al-Haramain', origin: 'UAE', tagline: 'Royal Oud & Oils' },
  { name: 'Ajmal', origin: 'UAE', tagline: 'Pure Musk & Heritage' },
  { name: 'Afnan', origin: 'UAE', tagline: 'Modern Evening Blends' },
  { name: 'Al-Rehab', origin: 'Saudi Arabia', tagline: 'Everyday Roll-On Attars' },
  { name: 'Swiss Arabian', origin: 'UAE', tagline: 'Opulent Oud & Saffron' },
];

function createProduct(data: Omit<Product, 'variants'>): Product {
  return {
    ...data,
    variants: data.sizes,
  };
}

export const PRODUCTS: Product[] = [
  createProduct({
    id: 'surrati-golden-sand',
    name: 'Surrati Golden Sand (Premium) Attar',
    brand: 'Surrati',
    category: 'Attar & Concentrated',
    gender: 'Unisex',
    alcoholType: 'Non-Alcoholic',
    concentration: 'Concentrated Perfume Oil (Attar)',
    origin: 'Made in Makkah, Saudi Arabia / Dubai - UAE',
    longevity: '10 - 14 Hours',
    projection: 'Moderate to Strong',
    season: 'All Season · Prayer & Daily Wear',
    sku: 'AFW-SUR-GS01',
    stock: 48,
    rating: 4.9,
    reviewCount: 2,
    badge: 'Best Seller',
    shortDescription:
      'Highly concentrated 100% alcohol-free Arabian perfume oil with warm caramel, golden amber, vanilla, and soft oud.',
    description:
      'Surrati Golden Sand (Premium) Attar by Surrati Perfumes is a highly concentrated, 100% alcohol-free Arabian perfume oil crafted from natural aromatic essences and essential oils with no water or cheap fillers. Skin-friendly and recommended for both Men and Women (Unisex), just a small dab on clothes or pulse points creates a warm, comforting, and long-lasting golden aroma all day long. Comes in a sealed roll-on glass vial, making it ideal for daily wear, Jummah prayers, or gifting.',
    usageTips:
      'Roll a small amount onto your palm, rub both palms together gently, and apply to your clothes, wrists, or neck for all-day longevity.',
    notes: {
      top: ['Sweet Caramel', 'Warm Saffron', 'Soft Citrus'],
      middle: ['Golden Amber', 'Floral Rose', 'Creamy Vanilla'],
      base: ['Agarwood (Oud)', 'White Musk', 'Sandalwood'],
    },
    sizes: [
      { size: '3ml', price: 180, stock: 22 },
      { size: '6ml', price: 340, stock: 16 },
      { size: '12ml', price: 620, stock: 10 },
    ],
    reviews: [
      {
        id: 'rev-gs-1',
        author: 'Tanvir Ahmed',
        rating: 5,
        date: '2026-11-28',
        comment:
          'Original Surrati Golden Sand. Sweet caramel-amber smell stays on panjabi for more than 12 hours.',
        verified: true,
      },
      {
        id: 'rev-gs-2',
        author: 'Mahmudul Hasan',
        rating: 5,
        date: '2026-12-05',
        comment: '6ml roll-on quality is very good and delivery in Dhaka took only 1 day.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'lattafa-khamrah',
    name: 'Khamrah Eau de Parfum',
    brand: 'Lattafa',
    category: 'Arabic Perfumes',
    gender: 'Unisex',
    alcoholType: 'Alcohol-Based',
    concentration: 'Eau de Parfum (EDP)',
    origin: 'Made in Dubai, UAE',
    longevity: '10 - 12 Hours',
    projection: 'Strong Beast Mode',
    season: 'Winter · Evening · Wedding',
    sku: 'AFW-LAT-KH01',
    stock: 34,
    rating: 4.9,
    reviewCount: 2,
    badge: '-12%',
    shortDescription:
      'Warm cinnamon, sweet dates, creamy praline, and golden amberwood — Bangladesh’s most requested winter evening perfume.',
    description:
      'Lattafa Khamrah Eau de Parfum is a luxurious oriental-spicy fragrance crafted in Dubai, UAE. Opening with sparkling bergamot, warm cinnamon, and nutmeg, it melts into an irresistible heart of sweet Medjool dates, praline, and mahonial before settling into roasted tonka bean, benzoin, vanilla, and rich amberwood. Backed by authentic manufacturer hologram seal.',
    usageTips:
      'Spray 3 to 4 times on clothes and pulse points (neck and wrists) before evening events or cool weather outings.',
    notes: {
      top: ['Cinnamon', 'Nutmeg', 'Bergamot'],
      middle: ['Dates', 'Praline', 'Tuberose'],
      base: ['Vanilla', 'Tonka Bean', 'Amberwood', 'Myrrh'],
    },
    sizes: [
      { size: '30ml Decant', price: 1450, stock: 14 },
      { size: '50ml Decant', price: 2300, stock: 10 },
      { size: '100ml Full Box', price: 3900, discountPrice: 3450, stock: 10 },
    ],
    reviews: [
      {
        id: 'rev-kh-1',
        author: 'Rafiqul Islam',
        rating: 5,
        date: '2026-12-01',
        comment: '100% authentic hologram box. Sweet spicy projection fills the whole room.',
        verified: true,
      },
      {
        id: 'rev-kh-2',
        author: 'Nusrat Jahan',
        rating: 5,
        date: '2026-12-09',
        comment: 'Bought for winter weddings — smells classy and lasts till next morning.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'armaf-cdnim',
    name: 'Club de Nuit Intense Man',
    brand: 'Armaf',
    category: 'Men',
    gender: 'Men',
    alcoholType: 'Alcohol-Based',
    concentration: 'Eau de Toilette / Pure Parfum',
    origin: 'Made in UAE (France Fragrance Oils)',
    longevity: '8 - 10 Hours',
    projection: 'Strong',
    season: 'All Season · Office & Formal',
    sku: 'AFW-ARM-CD02',
    stock: 29,
    rating: 4.8,
    reviewCount: 2,
    badge: 'Top Rated',
    shortDescription:
      'Smoky birch, crisp lemon, pineapple, and masculine musk — the ultimate compliment-getter for men.',
    description:
      'Armaf Club de Nuit Intense Man is a woody-spicy signature fragrance celebrated worldwide for its bold citrus opening and smoky birch-musk dry down. Ideal for Bangladesh’s warm and humid climate as well as formal office or evening wear, delivering remarkable longevity and crisp masculine presence.',
    usageTips:
      'Apply 4 sprays from 6 inches away on collar, chest, and wrists. Let it settle for 15 minutes to enjoy the rich smoky dry down.',
    notes: {
      top: ['Lemon', 'Pineapple', 'Black Currant', 'Bergamot'],
      middle: ['Birch', 'Jasmine', 'Rose'],
      base: ['Musk', 'Ambergris', 'Patchouli', 'Vanilla'],
    },
    sizes: [
      { size: '30ml Decant', price: 1650, stock: 12 },
      { size: '50ml Decant', price: 2550, stock: 9 },
      { size: '105ml Full Box', price: 4250, stock: 8 },
    ],
    reviews: [
      {
        id: 'rev-cd-1',
        author: 'Sabbir Hossain',
        rating: 5,
        date: '2026-11-22',
        comment: 'Best office perfume in this budget. Fresh smoky dry down gets compliments daily.',
        verified: true,
      },
      {
        id: 'rev-cd-2',
        author: 'Farhan Kabir',
        rating: 5,
        date: '2026-12-03',
        comment: 'Batch code verified authentic. Packaging from Aura Fragrance World was super secure.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'rasasi-hawas',
    name: 'Hawas for Him Eau de Parfum',
    brand: 'Rasasi',
    category: 'Men',
    gender: 'Men',
    alcoholType: 'Alcohol-Based',
    concentration: 'Eau de Parfum (EDP)',
    origin: 'Made in Dubai, UAE',
    longevity: '9 - 11 Hours',
    projection: 'Strong',
    season: 'Summer · Spring · Casual',
    sku: 'AFW-RAS-HW03',
    stock: 26,
    rating: 4.8,
    reviewCount: 1,
    badge: 'Summer Hit',
    shortDescription:
      'Aquatic freshness blended with juicy apple, plum, cinnamon, and ambergris — built for Bangladesh summers.',
    description:
      'Rasasi Hawas for Him combines crisp Italian bergamot, crisp apple, and sweet plum with a marine watery accord and warm ambergris base. Designed to cut through tropical heat effortlessly, it offers one of the strongest performances among fresh aquatic perfumes.',
    usageTips:
      'Ideal for daytime, university, and summer hangouts. 3 to 4 sprays easily last through an entire day.',
    notes: {
      top: ['Apple', 'Bergamot', 'Lemon', 'Cinnamon'],
      middle: ['Watery Notes', 'Plum', 'Orange Blossom', 'Cardamom'],
      base: ['Ambergris', 'Musk', 'Driftwood', 'Patchouli'],
    },
    sizes: [
      { size: '30ml Decant', price: 1700, stock: 11 },
      { size: '50ml Decant', price: 2700, stock: 8 },
      { size: '100ml Full Box', price: 4600, stock: 7 },
    ],
    reviews: [
      {
        id: 'rev-hw-1',
        author: 'Ashfaqur Rahman',
        rating: 5,
        date: '2026-11-30',
        comment: 'Fresh sweet bubblegum-aquatic vibe, lasts 9+ hours even in Dhaka heat.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'lattafa-yara',
    name: 'Yara Eau de Parfum (Pink)',
    brand: 'Lattafa',
    category: 'Women',
    gender: 'Women',
    alcoholType: 'Alcohol-Based',
    concentration: 'Eau de Parfum (EDP)',
    origin: 'Made in Dubai, UAE',
    longevity: '7 - 9 Hours',
    projection: 'Moderate',
    season: 'All Season · Everyday',
    sku: 'AFW-LAT-YR04',
    stock: 32,
    rating: 4.9,
    reviewCount: 1,
    badge: 'Popular',
    shortDescription:
      'Soft orchid, creamy tropical fruits, whipped vanilla, and powdery musk in an elegant pastel pink flacon.',
    description:
      'Lattafa Yara Eau de Parfum is an enchanting amber-vanilla floral perfume for women. It opens with delicate heliotrope, orchid, and tangerine before unfolding into a creamy gourmand accord and velvety sandalwood-vanilla finish. Soft, feminine, and effortlessly wearable every day.',
    usageTips:
      'Spritz lightly on wrists, behind ears, and scarf for a soft creamy scent trail all day.',
    notes: {
      top: ['Orchid', 'Heliotrope', 'Tangerine'],
      middle: ['Gourmand Accord', 'Tropical Fruits'],
      base: ['Vanilla', 'Musk', 'Sandalwood'],
    },
    sizes: [
      { size: '30ml Decant', price: 1250, stock: 14 },
      { size: '50ml Decant', price: 1950, stock: 10 },
      { size: '100ml Full Box', price: 2950, stock: 8 },
    ],
    reviews: [
      {
        id: 'rev-yr-1',
        author: 'Tasnim Tabassum',
        rating: 5,
        date: '2026-12-06',
        comment: 'Smells like creamy strawberry vanilla milkshake! My favorite everyday perfume.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'ajmal-misk-rijali',
    name: 'Misk Rijali Concentrated Oil',
    brand: 'Ajmal',
    category: 'Attar & Concentrated',
    gender: 'Unisex',
    alcoholType: 'Non-Alcoholic',
    concentration: 'Concentrated Perfume Oil (Attar)',
    origin: 'Made in Dubai, UAE',
    longevity: '8 - 12 Hours',
    projection: 'Clean & Soft',
    season: 'All Season · Prayer & Office',
    sku: 'AFW-AJM-MR05',
    stock: 40,
    rating: 4.9,
    reviewCount: 1,
    shortDescription:
      'Pure, clean white musk attar with subtle lotus and powdery freshness — 100% alcohol-free Halal perfume oil.',
    description:
      'Ajmal Misk Rijali is an iconic 100% alcohol-free concentrated musk oil loved across Bangladesh for its crisp, clean, soap-fresh purity. Gentle on sensitive skin and appropriate for prayers, office wear, and layering under other perfumes.',
    usageTips:
      'Dab gently on pulse points or collar using the glass applicator stick. Great for layering with woody or oud scents.',
    notes: {
      top: ['Pure White Musk', 'Clean Aldehydes'],
      middle: ['Soft Lotus', 'Powdery Florals'],
      base: ['Creamy Musk', 'Light Woods'],
    },
    sizes: [
      { size: '6ml', price: 750, stock: 18 },
      { size: '12ml', price: 1350, stock: 14 },
      { size: '24ml', price: 1850, stock: 8 },
    ],
    reviews: [
      {
        id: 'rev-mr-1',
        author: 'Imran Chowdhury',
        rating: 5,
        date: '2026-11-19',
        comment: 'Very soothing and clean smell, zero headache, authentic Ajmal oil.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'al-rehab-choco-musk',
    name: 'Choco Musk Attar Roll-On',
    brand: 'Al-Rehab',
    category: 'Attar & Concentrated',
    gender: 'Unisex',
    alcoholType: 'Non-Alcoholic',
    concentration: 'Concentrated Perfume Oil (Roll-On)',
    origin: 'Made in Jeddah, Saudi Arabia',
    longevity: '8 - 10 Hours',
    projection: 'Moderate',
    season: 'Winter · Cozy · Everyday',
    sku: 'AFW-ALR-CM06',
    stock: 55,
    rating: 4.8,
    reviewCount: 1,
    shortDescription:
      'Rich milk chocolate, warm Madagascar vanilla, cinnamon, and soft musk — 100% alcohol-free roll-on.',
    description:
      'Al-Rehab Choco Musk is a cult-favorite alcohol-free gourmand attar from Saudi Arabia. Blending warm milk chocolate, sweet vanilla, a pinch of cinnamon, and smooth white musk, it creates a cozy bakery-sweet aroma loved by both men and women.',
    usageTips:
      'Apply on wrists and sleeves; pairs wonderfully with vanilla or amber perfumes for extra depth.',
    notes: {
      top: ['Milk Chocolate', 'Warm Cinnamon'],
      middle: ['Madagascar Vanilla', 'Soft Rose'],
      base: ['White Musk', 'Amber', 'Sandalwood'],
    },
    sizes: [
      { size: '6ml Roll-On', price: 450, stock: 35 },
      { size: '12ml Twin Pack', price: 790, stock: 20 },
    ],
    reviews: [
      {
        id: 'rev-cm-1',
        author: 'Samira Rahman',
        rating: 5,
        date: '2026-12-02',
        comment: 'Smells exactly like warm hot chocolate and vanilla. Amazing value for money!',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'al-haramain-sultan',
    name: 'Sultan Concentrated Attar',
    brand: 'Al-Haramain',
    category: 'Attar & Concentrated',
    gender: 'Unisex',
    alcoholType: 'Non-Alcoholic',
    concentration: 'Concentrated Perfume Oil (Attar)',
    origin: 'Made in Dubai, UAE',
    longevity: '9 - 12 Hours',
    projection: 'Moderate',
    season: 'All Season · Festive',
    sku: 'AFW-ALH-SL07',
    stock: 22,
    rating: 4.7,
    reviewCount: 1,
    shortDescription:
      'Fruity strawberry and pineapple layered with cinnamon, cedarwood, and creamy vanilla — alcohol-free luxury attar.',
    description:
      'Al-Haramain Sultan is a regal, 100% alcohol-free Arabian perfume oil known for its distinctive fruity-woody balance. Bright bergamot, strawberry, and pineapple open into spicy cardamom and floral jasmine before settling into warm cedarwood, vanilla, and musk.',
    usageTips:
      'Use just 2 to 3 dabs on fabric or pulse points. Presented in an ornamental bottle ideal for gifting.',
    notes: {
      top: ['Strawberry', 'Pineapple', 'Bergamot', 'Cinnamon'],
      middle: ['Cedarwood', 'Jasmine', 'Rose', 'Cardamom'],
      base: ['Vanilla', 'Musk', 'Sandalwood'],
    },
    sizes: [
      { size: '6ml', price: 950, stock: 12 },
      { size: '12ml Original Bottle', price: 2600, stock: 10 },
    ],
    reviews: [
      {
        id: 'rev-sl-1',
        author: 'Kamrul Hasan',
        rating: 5,
        date: '2026-11-25',
        comment: 'Classic sweet woody attar, original Al-Haramain bottle looks premium.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'afnan-9pm',
    name: '9PM Eau de Parfum',
    brand: 'Afnan',
    category: 'Men',
    gender: 'Men',
    alcoholType: 'Alcohol-Based',
    concentration: 'Eau de Parfum (EDP)',
    origin: 'Made in Dubai, UAE',
    longevity: '9 - 11 Hours',
    projection: 'Strong',
    season: 'Evening · Winter · Party',
    sku: 'AFW-AFN-9P08',
    stock: 24,
    rating: 4.8,
    reviewCount: 1,
    shortDescription:
      'Crisp apple, wild lavender, orange blossom, and sweet vanilla-tonka — an energetic night-out signature.',
    description:
      'Afnan 9PM Eau de Parfum is an amber-vanilla fragrance crafted for evening outings and celebrations. Opening with sweet crisp apple, cinnamon, and wild lavender, it dries down into warm vanilla, tonka bean, and amber that projects boldly for hours.',
    usageTips:
      'Spray 3 times on neck and shirt for evening hangouts, dinners, or cool nights.',
    notes: {
      top: ['Apple', 'Cinnamon', 'Wild Lavender', 'Bergamot'],
      middle: ['Orange Blossom', 'Lily-of-the-Valley'],
      base: ['Vanilla', 'Tonka Bean', 'Amber', 'Patchouli'],
    },
    sizes: [
      { size: '30ml Decant', price: 1550, stock: 10 },
      { size: '50ml Decant', price: 2450, stock: 8 },
      { size: '100ml Full Box', price: 3850, stock: 6 },
    ],
    reviews: [
      {
        id: 'rev-9p-1',
        author: 'Nafis Iqbal',
        rating: 5,
        date: '2026-12-07',
        comment: 'Sweet vanilla-apple blast, lasts all night long. Totally authentic.',
        verified: true,
      },
    ],
  }),

  createProduct({
    id: 'swiss-arabian-shaghaf-oud',
    name: 'Shaghaf Oud Eau de Parfum',
    brand: 'Swiss Arabian',
    category: 'Arabic Perfumes',
    gender: 'Unisex',
    alcoholType: 'Alcohol-Based',
    concentration: 'Eau de Parfum (EDP)',
    origin: 'Made in Dubai, UAE',
    longevity: '12+ Hours',
    projection: 'Very Strong',
    season: 'Winter · Festive · Wedding',
    sku: 'AFW-SWA-SO09',
    stock: 19,
    rating: 4.9,
    reviewCount: 1,
    shortDescription:
      'Opulent saffron, velvety Damask rose, sweet praline, and smoky Arabian oud in a golden flacon.',
    description:
      'Swiss Arabian Shaghaf Oud is a majestic oriental oud fragrance crafted for lovers of rich Middle Eastern perfumery. Golden saffron strands ignite the opening before merging with lush rose, praline sweetness, and deep agarwood that lingers on clothing for over 24 hours.',
    usageTips:
      'Very potent — 2 sprays on outerwear or evening attire are enough for a royal, long-lasting aura.',
    notes: {
      top: ['Saffron'],
      middle: ['Agarwood (Oud)', 'Damask Rose', 'Praline'],
      base: ['Agarwood (Oud)', 'Vanilla'],
    },
    sizes: [
      { size: '30ml Decant', price: 1850, stock: 9 },
      { size: '75ml Full Box', price: 4150, stock: 10 },
    ],
    reviews: [
      {
        id: 'rev-so-1',
        author: 'Tariqul Alam',
        rating: 5,
        date: '2026-12-04',
        comment: 'Royal saffron and oud blend. Stays on blazer for days!',
        verified: true,
      },
    ],
  }),
];

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function getAllProducts(): Product[] {
  if (typeof window === 'undefined') return PRODUCTS;
  try {
    const raw = window.localStorage.getItem('afw_admin_products');
    if (!raw) return PRODUCTS;
    const adminList = JSON.parse(raw);
    if (!Array.isArray(adminList) || adminList.length === 0) return PRODUCTS;

    const existingIds = new Set(PRODUCTS.map((p) => p.id));
    const converted: Product[] = adminList
      .filter((item: any) => item && item.name && !existingIds.has(String(item.id)))
      .map((item: any) => {
        const basePrice = Number(item.price) || 1200;
        const sizeLabel = item.size || '50ml';
        const sizes: ProductSize[] = [
          {
            size: sizeLabel,
            price: basePrice,
            stock: Number(item.stock) || 10,
          },
        ];
        return createProduct({
          id: String(item.id || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
          name: String(item.name),
          brand: String(item.brand || 'Aura Fragrance World'),
          category: String(item.category || 'Arabic Perfumes'),
          gender: (['Men', 'Women', 'Unisex', 'Child'].includes(item.gender)
            ? item.gender
            : 'Unisex') as Product['gender'],
          alcoholType:
            item.alcoholType === 'Non-Alcoholic' ||
            String(item.category || '').toLowerCase().includes('attar')
              ? 'Non-Alcoholic'
              : 'Alcohol-Based',
          concentration: item.concentration || 'Eau de Parfum (EDP)',
          origin: item.origin || 'Dubai, UAE',
          longevity: item.longevity || '8 - 10 Hours',
          projection: item.projection || 'Moderate to Strong',
          season: item.season || 'All Season',
          sku: item.sku || `AFW-ADM-${String(item.id).slice(-4)}`,
          stock: Number(item.stock) || 10,
          rating: 5.0,
          reviewCount: 0,
          image: item.image || undefined,
          shortDescription:
            item.description ||
            `Authentic ${item.name} curated by Aura Fragrance World.`,
          description:
            item.description ||
            `${item.name} by ${item.brand || 'Aura Fragrance World'}. 100% authentic fragrance delivered nationwide across Bangladesh.`,
          usageTips:
            'Apply lightly on pulse points or clothes for optimal longevity.',
          notes: {
            top: ['Bergamot', 'Warm Spices'],
            middle: ['Amber', 'Floral Accord'],
            base: ['Musk', 'Sandalwood'],
          },
          sizes,
          reviews: [],
        });
      });

    return [...converted, ...PRODUCTS];
  } catch {
    return PRODUCTS;
  }
}

export function getProductById(id: string): Product | undefined {
  return getAllProducts().find((p) => p.id === id);
}