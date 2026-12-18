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
  hidden?: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  gender: "Men" | "Women" | "Unisex";
  alcoholType: "Alcohol-Based" | "Non-Alcoholic";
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
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  active?: boolean;
  image: string;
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

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  productId: string;
  image: string;
  priceNote: string;
}

export const BD_BRANDS = [
  { name: "Lattafa", origin: "Dubai, UAE", tagline: "Luxury Arabic Perfumes" },
  { name: "Armaf", origin: "UAE / France Oils", tagline: "Bold Signature Scents" },
  { name: "Rasasi", origin: "Dubai, UAE", tagline: "Fresh & Oriental Classics" },
  { name: "Surrati", origin: "Makkah, KSA", tagline: "Premium Halal Attars" },
  { name: "Al-Haramain", origin: "Dubai, UAE", tagline: "Royal Oud & Oils" },
  { name: "Ajmal", origin: "Dubai, UAE", tagline: "Pure Musk & Heritage" },
  { name: "Afnan", origin: "Dubai, UAE", tagline: "Modern Evening Blends" },
  { name: "Al-Rehab", origin: "Jeddah, KSA", tagline: "Everyday Roll-On Attars" },
  { name: "Swiss Arabian", origin: "Dubai, UAE", tagline: "Opulent Oud & Saffron" },
];

export const EDITORIAL_IMAGES = {
  story:
    "https://www.intenseoud.com/cdn/shop/files/arabian-oud-vanilla-rose-eau-de-parfum-100ml-image-4.jpg?v=1792792155&width=3840",
  candleHero:
    "https://img.magnific.com/premium-photo/photo-luxury-golden-color-perfume-bottle-with-candle-light-blur-background_987842-79.jpg?semt=ais_hybrid&w=740&q=80",
};

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "LATEST ARRIVAL · LATTAFA DUBAI",
    title: "Scents that leave a legacy.",
    subtitle:
      "Experience Lattafa Khamrah — warm cinnamon, sweet Medjool dates, praline, and golden amberwood crafted for unforgettable evenings in Bangladesh.",
    ctaLabel: "DISCOVER KHAMRAH",
    productId: "lattafa-khamrah",
    image:
      "https://img.drz.lazcdn.com/g/kf/S8d2d07cf802f4b08819722c592f80ceaC.jpg_720x720q80.jpg",
    priceNote: "From ৳415 · 100ml ৳3,850",
  },
  {
    id: "slide-2",
    eyebrow: "NEW IN · MEN'S SIGNATURE",
    title: "Command every room effortlessly.",
    subtitle:
      "Armaf Club de Nuit Intense Man blends crisp lemon, pineapple, and smoky birchwood for unmatched all-day office and formal presence.",
    ctaLabel: "EXPLORE CDNIM",
    productId: "armaf-cdnim",
    image:
      "https://setaracosmetics.it/cdn/shop/files/armaf-club-de-nuit-intense-man-fragrance-notes-sunset_jpg.jpg?v=1787411252&width=1946",
    priceNote: "From ৳620 · 105ml ৳3,870",
  },
  {
    id: "slide-3",
    eyebrow: "100% ALCOHOL-FREE · HALAL ATTAR",
    title: "Pure Arabian oils, zero alcohol.",
    subtitle:
      "Surrati Golden Sand (Premium) delivers velvety caramel, saffron, and golden amber in a concentrated roll-on oil that lasts 12+ hours.",
    ctaLabel: "SHOP GOLDEN SAND",
    productId: "surrati-golden-sand",
    image:
      "https://iconicperfumes.co.uk/cdn/shop/files/GoldenSandRollOn41_2x-100.jpg?v=1765971963&width=4001",
    priceNote: "3ml ৳180 · 6ml ৳340",
  },
  {
    id: "slide-4",
    eyebrow: "WOMEN'S BESTSELLER · LATTAFA",
    title: "Soft orchid & whipped vanilla.",
    subtitle:
      "Lattafa Yara Pink wraps you in delicate heliotrope, creamy tropical fruits, and powdery musk — the everyday feminine icon.",
    ctaLabel: "VIEW YARA PINK",
    productId: "lattafa-yara",
    image:
      "https://static-01.daraz.com.bd/p/775df2507adbc8e9b783b51d7458f41a.jpg",
    priceNote: "From ৳380 · 100ml ৳2,950",
  },
];

function createProduct(data: Omit<Product, "variants">): Product {
  return {
    active: true,
    ...data,
    variants: data.sizes,
  };
}

export const PRODUCTS: Product[] = [
  createProduct({
    id: "surrati-golden-sand",
    name: "Surrati Golden Sand (Premium)",
    brand: "Surrati",
    category: "Halal / Non-Alcoholic",
    gender: "Unisex",
    alcoholType: "Non-Alcoholic",
    concentration: "Concentrated Perfume Oil (Attar)",
    origin: "Made in Makkah, Saudi Arabia / Dubai - UAE",
    longevity: "10 - 14 Hours",
    projection: "Moderate to Strong",
    season: "All Season · Prayer & Daily Wear",
    sku: "AFW-SUR-GS01",
    stock: 48,
    rating: 4.9,
    reviewCount: 2,
    badge: "Halal Attar",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    image:
      "https://iconicperfumes.co.uk/cdn/shop/files/GoldenSandRollOn41_2x-100.jpg?v=1765971963&width=4001",
    shortDescription:
      "Highly concentrated 100% alcohol-free Arabian perfume oil with warm caramel, golden amber, vanilla, and soft oud.",
    description:
      "Surrati Golden Sand (Premium) Attar by Surrati Perfumes. Highly Concentrated Alcohol Free Perfume Oil. The pure fragrance with long lasting aroma made from natural sources and essential oil, no water or any other inexpensive filler. Skin friendly and recommended for both Men and Women (Unisex). Only a little amount on your clothes gives you and your surroundings a rich fragrance all day long. Authentic product backed by its original manufacturer.",
    usageTips:
      "Roll a small amount onto your palm, rub both palms together, and gently apply to your clothes, wrists, or collar.",
    notes: {
      top: ["Sweet Caramel", "Warm Saffron", "Soft Citrus"],
      middle: ["Golden Amber", "Damask Rose", "Creamy Vanilla"],
      base: ["Agarwood (Oud)", "White Musk", "Sandalwood"],
    },
    sizes: [
      { size: "3ml", price: 180, stock: 22 },
      { size: "6ml", price: 340, stock: 16 },
      { size: "12ml", price: 620, stock: 10 },
    ],
    reviews: [
      {
        id: "rev-gs-1",
        author: "Tanvir Ahmed",
        rating: 5,
        date: "2026-11-28",
        comment:
          "Original Surrati Golden Sand. Sweet caramel-amber smell stays on panjabi for more than 12 hours.",
        verified: true,
      },
      {
        id: "rev-gs-2",
        author: "Mahmudul Hasan",
        rating: 5,
        date: "2026-12-05",
        comment: "6ml roll-on quality is superb and Dhaka delivery arrived next day.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "lattafa-khamrah",
    name: "Lattafa Khamrah Eau de Parfum",
    brand: "Lattafa",
    category: "Men",
    gender: "Unisex",
    alcoholType: "Alcohol-Based",
    concentration: "Eau de Parfum (EDP)",
    origin: "Made in Dubai, UAE",
    longevity: "10 - 12 Hours",
    projection: "Strong Beast Mode",
    season: "Winter · Evening · Wedding",
    sku: "AFW-LAT-KH01",
    stock: 34,
    rating: 4.9,
    reviewCount: 2,
    badge: "Best Seller",
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    image:
      "https://img.drz.lazcdn.com/g/kf/S8d2d07cf802f4b08819722c592f80ceaC.jpg_720x720q80.jpg",
    shortDescription:
      "Warm cinnamon, sweet dates, creamy praline, and golden amberwood — Bangladesh's most requested winter evening perfume.",
    description:
      "Lattafa Khamrah Eau de Parfum is a luxurious oriental-spicy fragrance crafted in Dubai, UAE. Opening with sparkling bergamot, warm cinnamon, and nutmeg, it melts into sweet Medjool dates, praline, and tuberose before settling into roasted tonka bean, vanilla, and rich amberwood. Comes with authentic manufacturer hologram seal.",
    usageTips:
      "Spray 3 to 4 times on clothes and pulse points before evening events, dinners, or winter weddings.",
    notes: {
      top: ["Cinnamon", "Nutmeg", "Bergamot"],
      middle: ["Dates", "Praline", "Tuberose"],
      base: ["Vanilla", "Tonka Bean", "Amberwood", "Myrrh"],
    },
    sizes: [
      { size: "10ml Decant", price: 415, stock: 14 },
      { size: "30ml Decant", price: 1350, stock: 10 },
      { size: "100ml Full Box", price: 4200, discountPrice: 3850, stock: 10 },
    ],
    reviews: [
      {
        id: "rev-kh-1",
        author: "Rafiqul Islam",
        rating: 5,
        date: "2026-12-01",
        comment: "100% authentic hologram box. Sweet spicy projection fills the room.",
        verified: true,
      },
      {
        id: "rev-kh-2",
        author: "Nusrat Jahan",
        rating: 5,
        date: "2026-12-09",
        comment: "Bought for winter weddings — smells classy and lasts till next morning.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "armaf-cdnim",
    name: "Armaf Club de Nuit Intense Man",
    brand: "Armaf",
    category: "Men",
    gender: "Men",
    alcoholType: "Alcohol-Based",
    concentration: "Eau de Toilette (EDT)",
    origin: "Made in UAE (France Fragrance Oils)",
    longevity: "8 - 10 Hours",
    projection: "Strong",
    season: "All Season · Office & Formal",
    sku: "AFW-ARM-CD02",
    stock: 29,
    rating: 4.8,
    reviewCount: 2,
    badge: "-10%",
    isFeatured: true,
    isBestSeller: true,
    image:
      "https://setaracosmetics.it/cdn/shop/files/armaf-club-de-nuit-intense-man-fragrance-notes-sunset_jpg.jpg?v=1787411252&width=1946",
    shortDescription:
      "Smoky birch, crisp lemon, pineapple, and masculine musk — the ultimate compliment-getter for men in Bangladesh.",
    description:
      "Armaf Club de Nuit Intense Man is a woody-spicy signature fragrance celebrated worldwide for its bold citrus opening and smoky birch-musk dry down. Ideal for Bangladesh's climate as well as formal office or evening wear, delivering remarkable longevity and crisp masculine presence.",
    usageTips:
      "Apply 4 sprays from 6 inches away on collar, chest, and wrists. Let it settle for 15 minutes to enjoy the rich smoky dry down.",
    notes: {
      top: ["Lemon", "Pineapple", "Black Currant", "Bergamot"],
      middle: ["Birch", "Jasmine", "Rose"],
      base: ["Musk", "Ambergris", "Patchouli", "Vanilla"],
    },
    sizes: [
      { size: "10ml Decant", price: 620, stock: 12 },
      { size: "30ml Decant", price: 1860, stock: 9 },
      { size: "105ml Full Box", price: 4300, discountPrice: 3870, stock: 8 },
    ],
    reviews: [
      {
        id: "rev-cd-1",
        author: "Sabbir Hossain",
        rating: 5,
        date: "2026-11-22",
        comment: "Best office perfume in this budget. Fresh smoky dry down gets daily compliments.",
        verified: true,
      },
      {
        id: "rev-cd-2",
        author: "Farhan Kabir",
        rating: 5,
        date: "2026-12-03",
        comment: "Batch code verified authentic. Packaging was super secure.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "rasasi-hawas",
    name: "Rasasi Hawas for Him EDP",
    brand: "Rasasi",
    category: "Men",
    gender: "Men",
    alcoholType: "Alcohol-Based",
    concentration: "Eau de Parfum (EDP)",
    origin: "Made in Dubai, UAE",
    longevity: "9 - 11 Hours",
    projection: "Strong",
    season: "Summer · Spring · Casual",
    sku: "AFW-RAS-HW03",
    stock: 26,
    rating: 4.8,
    reviewCount: 1,
    badge: "Summer Hit",
    isFeatured: true,
    isNewArrival: true,
    image:
      "https://rasasistore.com/cdn/shop/files/Angle_1_d40af1a6-4235-4566-977e-e7acae8a51f5.png?v=1793179254",
    shortDescription:
      "Aquatic freshness blended with juicy apple, plum, cinnamon, and ambergris — built for Bangladesh summers.",
    description:
      "Rasasi Hawas for Him combines crisp Italian bergamot, apple, and sweet plum with a marine watery accord and warm ambergris base. Designed to cut through tropical heat effortlessly, it offers one of the strongest performances among fresh aquatic perfumes.",
    usageTips:
      "Ideal for daytime, university, and summer outings. 3 to 4 sprays easily last through an entire day.",
    notes: {
      top: ["Apple", "Bergamot", "Lemon", "Cinnamon"],
      middle: ["Watery Notes", "Plum", "Orange Blossom", "Cardamom"],
      base: ["Ambergris", "Musk", "Driftwood", "Patchouli"],
    },
    sizes: [
      { size: "10ml Decant", price: 480, stock: 11 },
      { size: "30ml Decant", price: 1350, stock: 8 },
      { size: "100ml Full Box", price: 3500, discountPrice: 3000, stock: 7 },
    ],
    reviews: [
      {
        id: "rev-hw-1",
        author: "Ashfaqur Rahman",
        rating: 5,
        date: "2026-11-30",
        comment: "Fresh sweet aquatic vibe, lasts 9+ hours even in Dhaka heat.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "lattafa-yara",
    name: "Lattafa Yara Pink EDP",
    brand: "Lattafa",
    category: "Women",
    gender: "Women",
    alcoholType: "Alcohol-Based",
    concentration: "Eau de Parfum (EDP)",
    origin: "Made in Dubai, UAE",
    longevity: "7 - 9 Hours",
    projection: "Moderate",
    season: "All Season · Everyday",
    sku: "AFW-LAT-YR04",
    stock: 32,
    rating: 4.9,
    reviewCount: 1,
    badge: "Women's #1",
    isFeatured: true,
    isBestSeller: true,
    image:
      "https://static-01.daraz.com.bd/p/775df2507adbc8e9b783b51d7458f41a.jpg",
    shortDescription:
      "Soft orchid, creamy tropical fruits, whipped vanilla, and powdery musk in an elegant pastel pink flacon.",
    description:
      "Lattafa Yara Eau de Parfum is an enchanting amber-vanilla floral perfume for women. It opens with delicate heliotrope, orchid, and tangerine before unfolding into a creamy gourmand accord and velvety sandalwood-vanilla finish. Soft, feminine, and effortlessly wearable every day.",
    usageTips:
      "Spritz lightly on wrists, behind ears, and scarf for a soft creamy scent trail all day.",
    notes: {
      top: ["Orchid", "Heliotrope", "Tangerine"],
      middle: ["Gourmand Accord", "Tropical Fruits"],
      base: ["Vanilla", "Musk", "Sandalwood"],
    },
    sizes: [
      { size: "10ml Decant", price: 380, stock: 14 },
      { size: "30ml Decant", price: 1150, stock: 10 },
      { size: "100ml Full Box", price: 3300, discountPrice: 2950, stock: 8 },
    ],
    reviews: [
      {
        id: "rev-yr-1",
        author: "Tasnim Tabassum",
        rating: 5,
        date: "2026-12-06",
        comment: "Smells like creamy strawberry vanilla milkshake! My favorite everyday perfume.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "ajmal-misk-rijali",
    name: "Ajmal Royal Misk Rijali Attar",
    brand: "Ajmal",
    category: "Halal / Non-Alcoholic",
    gender: "Unisex",
    alcoholType: "Non-Alcoholic",
    concentration: "Concentrated Perfume Oil (Attar)",
    origin: "Made in Dubai, UAE",
    longevity: "8 - 12 Hours",
    projection: "Clean & Soft",
    season: "All Season · Prayer & Office",
    sku: "AFW-AJM-MR05",
    stock: 40,
    rating: 4.9,
    reviewCount: 1,
    badge: "100% Halal",
    isBestSeller: true,
    image:
      "https://in.ajmal.com/cdn/shop/files/Misk_RIjali_SKUArtboard_1.jpg?v=1778067247&width=1445",
    shortDescription:
      "Pure, clean white musk attar with subtle lotus and powdery freshness — 100% alcohol-free Halal perfume oil.",
    description:
      "Ajmal Royal Misk Rijali is an iconic 100% alcohol-free concentrated musk oil loved across Bangladesh for its crisp, clean, soap-fresh purity. Gentle on sensitive skin and appropriate for prayers, office wear, and layering under other perfumes.",
    usageTips:
      "Dab gently on pulse points or collar using the glass applicator stick. Great for layering with woody or oud scents.",
    notes: {
      top: ["Pure White Musk", "Clean Aldehydes"],
      middle: ["Soft Lotus", "Powdery Florals"],
      base: ["Creamy Musk", "Light Woods"],
    },
    sizes: [
      { size: "6ml", price: 750, stock: 18 },
      { size: "10ml Original", price: 1250, stock: 14 },
      { size: "12ml", price: 1450, stock: 8 },
    ],
    reviews: [
      {
        id: "rev-mr-1",
        author: "Imran Chowdhury",
        rating: 5,
        date: "2026-11-19",
        comment: "Very soothing and clean smell, zero headache, authentic Ajmal oil.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "al-rehab-choco-musk",
    name: "Al-Rehab Choco Musk Roll-On",
    brand: "Al-Rehab",
    category: "Halal / Non-Alcoholic",
    gender: "Women",
    alcoholType: "Non-Alcoholic",
    concentration: "Concentrated Perfume Oil (Roll-On)",
    origin: "Made in Jeddah, Saudi Arabia",
    longevity: "8 - 10 Hours",
    projection: "Moderate",
    season: "Winter · Cozy · Everyday",
    sku: "AFW-ALR-CM06",
    stock: 55,
    rating: 4.8,
    reviewCount: 1,
    badge: "Halal Value",
    isNewArrival: true,
    image:
      "https://www.darussalam.com.au/cdn/shop/files/Choco-Musk-6ml-rehab-1_darussalam-dsbooks-bookstore.webp?v=1780681060",
    shortDescription:
      "Rich milk chocolate, warm Madagascar vanilla, cinnamon, and soft musk — 100% alcohol-free roll-on.",
    description:
      "Al-Rehab Choco Musk is a cult-favorite alcohol-free gourmand attar from Saudi Arabia. Blending warm milk chocolate, sweet vanilla, a pinch of cinnamon, and smooth white musk, it creates a cozy bakery-sweet aroma loved by women and men alike.",
    usageTips:
      "Apply on wrists and sleeves; pairs wonderfully with vanilla or amber perfumes for extra depth.",
    notes: {
      top: ["Milk Chocolate", "Warm Cinnamon"],
      middle: ["Madagascar Vanilla", "Soft Rose"],
      base: ["White Musk", "Amber", "Sandalwood"],
    },
    sizes: [
      { size: "6ml Roll-On", price: 250, discountPrice: 220, stock: 35 },
      { size: "12ml Twin Pack", price: 420, stock: 20 },
    ],
    reviews: [
      {
        id: "rev-cm-1",
        author: "Samira Rahman",
        rating: 5,
        date: "2026-12-02",
        comment: "Smells exactly like warm hot chocolate and vanilla. Amazing value!",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "al-haramain-sultan",
    name: "Al-Haramain Sultan Attar 12ml",
    brand: "Al-Haramain",
    category: "Halal / Non-Alcoholic",
    gender: "Unisex",
    alcoholType: "Non-Alcoholic",
    concentration: "Concentrated Perfume Oil (Attar)",
    origin: "Made in Dubai, UAE",
    longevity: "9 - 12 Hours",
    projection: "Moderate",
    season: "All Season · Festive",
    sku: "AFW-ALH-SL07",
    stock: 22,
    rating: 4.7,
    reviewCount: 1,
    badge: "Royal Oil",
    image:
      "https://bd-live-21.slatic.net/kf/S3c3670f60d4048ec99a375e01500b98aT.jpg",
    shortDescription:
      "Fruity strawberry and pineapple layered with cinnamon, cedarwood, and creamy vanilla — alcohol-free luxury attar.",
    description:
      "Al-Haramain Sultan is a regal, 100% alcohol-free Arabian perfume oil known for its distinctive fruity-woody balance. Bright bergamot, strawberry, and pineapple open into spicy cardamom and floral jasmine before settling into warm cedarwood, vanilla, and musk.",
    usageTips:
      "Use just 2 to 3 dabs on fabric or pulse points. Presented in an ornamental bottle ideal for gifting.",
    notes: {
      top: ["Strawberry", "Pineapple", "Bergamot", "Cinnamon"],
      middle: ["Cedarwood", "Jasmine", "Rose", "Cardamom"],
      base: ["Vanilla", "Musk", "Sandalwood"],
    },
    sizes: [
      { size: "6ml Decant", price: 950, stock: 12 },
      { size: "12ml Original Bottle", price: 2450, stock: 10 },
    ],
    reviews: [
      {
        id: "rev-sl-1",
        author: "Kamrul Hasan",
        rating: 5,
        date: "2026-11-25",
        comment: "Classic sweet woody attar, original Al-Haramain bottle looks premium.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "afnan-9pm",
    name: "Afnan 9PM Eau de Parfum",
    brand: "Afnan",
    category: "Men",
    gender: "Men",
    alcoholType: "Alcohol-Based",
    concentration: "Eau de Parfum (EDP)",
    origin: "Made in Dubai, UAE",
    longevity: "9 - 11 Hours",
    projection: "Strong",
    season: "Evening · Winter · Party",
    sku: "AFW-AFN-9P08",
    stock: 24,
    rating: 4.8,
    reviewCount: 1,
    badge: "Night Out",
    isNewArrival: true,
    image:
      "https://www.mltcosmetics.com/cdn/shop/files/9pmEdpSprayForMen-ByAfnan_100ml.webp?v=1710011721",
    shortDescription:
      "Crisp apple, wild lavender, orange blossom, and sweet vanilla-tonka — an energetic night-out signature.",
    description:
      "Afnan 9PM Eau de Parfum is an amber-vanilla fragrance crafted for evening outings and celebrations. Opening with sweet crisp apple, cinnamon, and wild lavender, it dries down into warm vanilla, tonka bean, and amber that projects boldly for hours.",
    usageTips:
      "Spray 3 times on neck and shirt for evening hangouts, dinners, or cool nights.",
    notes: {
      top: ["Apple", "Cinnamon", "Wild Lavender", "Bergamot"],
      middle: ["Orange Blossom", "Lily-of-the-Valley"],
      base: ["Vanilla", "Tonka Bean", "Amber", "Patchouli"],
    },
    sizes: [
      { size: "10ml Decant", price: 450, stock: 10 },
      { size: "30ml Decant", price: 1350, stock: 8 },
      { size: "100ml Full Box", price: 3850, stock: 6 },
    ],
    reviews: [
      {
        id: "rev-9p-1",
        author: "Nafis Iqbal",
        rating: 5,
        date: "2026-12-07",
        comment: "Sweet vanilla-apple blast, lasts all night long. Totally authentic.",
        verified: true,
      },
    ],
  }),

  createProduct({
    id: "swiss-arabian-shaghaf-oud",
    name: "Swiss Arabian Shaghaf Oud",
    brand: "Swiss Arabian",
    category: "Women",
    gender: "Unisex",
    alcoholType: "Alcohol-Based",
    concentration: "Eau de Parfum (EDP)",
    origin: "Made in Dubai, UAE",
    longevity: "12+ Hours",
    projection: "Very Strong",
    season: "Winter · Festive · Wedding",
    sku: "AFW-SWA-SO09",
    stock: 19,
    rating: 4.9,
    reviewCount: 1,
    badge: "Luxury Oud",
    isFeatured: true,
    image:
      "https://swissarabian.com/cdn/shop/files/B0CRZ4YNY1.PT01.jpg?v=1753999338",
    shortDescription:
      "Opulent saffron, velvety Damask rose, sweet praline, and smoky Arabian oud in a golden flacon.",
    description:
      "Swiss Arabian Shaghaf Oud is a majestic oriental oud fragrance crafted for lovers of rich Middle Eastern perfumery. Golden saffron strands ignite the opening before merging with lush rose, praline sweetness, and deep agarwood that lingers on clothing for over 24 hours.",
    usageTips:
      "Very potent — 2 sprays on outerwear or evening attire are enough for a royal, long-lasting aura.",
    notes: {
      top: ["Saffron"],
      middle: ["Agarwood (Oud)", "Damask Rose", "Praline"],
      base: ["Agarwood (Oud)", "Vanilla"],
    },
    sizes: [
      { size: "10ml Decant", price: 850, stock: 9 },
      { size: "30ml Decant", price: 2450, stock: 6 },
      { size: "75ml Full Box", price: 8250, discountPrice: 7850, stock: 4 },
    ],
    reviews: [
      {
        id: "rev-so-1",
        author: "Tariqul Alam",
        rating: 5,
        date: "2026-12-04",
        comment: "Royal saffron and oud blend. Stays on blazer for days!",
        verified: true,
      },
    ],
  }),
];

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-BD")}`;
}

export function getAllProducts(includeInactive = false): Product[] {
  if (typeof window === "undefined") return PRODUCTS;
  try {
    const raw = window.localStorage.getItem("afw_catalog_v2");
    if (raw) {
      const parsed: Product[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return includeInactive ? parsed : parsed.filter((p) => p.active !== false);
      }
    }
  } catch {}
  return PRODUCTS;
}

export function saveCatalogProducts(list: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("afw_catalog_v2", JSON.stringify(list));
    window.dispatchEvent(new Event("afw-catalog-updated"));
  } catch {}
}

export function getProductById(id: string): Product | undefined {
  return getAllProducts(true).find((p) => p.id === id);
}

export function getHeroSlides(): HeroSlide[] {
  if (typeof window === "undefined") return DEFAULT_HERO_SLIDES;
  try {
    const raw = window.localStorage.getItem("afw_hero_slides");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_HERO_SLIDES;
}

export function saveHeroSlides(slides: HeroSlide[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("afw_hero_slides", JSON.stringify(slides));
    window.dispatchEvent(new Event("afw-banners-updated"));
  } catch {}
}
