export type AlcoholType = "Alcohol-Free" | "Alcohol-Based";

export interface ProductSize {
  label: "30ml" | "50ml" | "100ml";
  price: number;
  discountPrice?: number;
  inStock: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  gender: "Men" | "Women" | "Unisex" | "Kids";
  fragranceFamily: "Oud" | "Amber" | "Floral" | "Woody" | "Fresh" | "Citrus";
  concentration: string;
  alcoholType: AlcoholType;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  description: string;
  notes: {
    top: string[];
    middle: string[];
    base: string[];
  };
  sizes: ProductSize[];
}

export const BD_BRANDS = [
  { name: "Lattafa", specialty: "Arabic Oud & Amber Best Sellers", range: "৳2,400 – ৳4,800" },
  { name: "Armaf", specialty: "Modern Men & Women EDP", range: "৳3,200 – ৳5,500" },
  { name: "Rasasi", specialty: "Fresh & Luxury Middle Eastern Scents", range: "৳2,600 – ৳6,200" },
  { name: "Al-Haramain", specialty: "Bangladeshi Heritage Oud & Attars", range: "৳950 – ৳5,900" },
  { name: "Ajmal", specialty: "Classic Concentrated Oils & Perfumes", range: "৳1,200 – ৳4,900" },
  { name: "Afnan", specialty: "Long-Lasting Evening Extraits", range: "৳3,100 – ৳5,400" },
  { name: "Al-Rehab", specialty: "100% Alcohol-Free Pocket Attars", range: "৳350 – ৳1,200" },
  { name: "Swiss Arabian", specialty: "Premium Attar & Luxury Gift Blends", range: "৳1,800 – ৳5,200" },
];

export const PRODUCTS: Product[] = [
  {
    id: "1",
    slug: "khamrah-lattafa",
    name: "Khamrah Eau de Parfum",
    brand: "Lattafa",
    category: "Arabic Perfumes",
    gender: "Unisex",
    fragranceFamily: "Amber",
    concentration: "Eau de Parfum",
    alcoholType: "Alcohol-Based",
    price: 3900,
    discountPrice: 3450,
    rating: 4.9,
    reviewCount: 84,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    description: "Warm cinnamon, nutmeg, sweet dates, and creamy praline over rich vanilla and amberwood.",
    notes: {
      top: ["Cinnamon", "Nutmeg", "Bergamot"],
      middle: ["Dates", "Praline", "Tuberose"],
      base: ["Vanilla", "Tonka Bean", "Amberwood"],
    },
    sizes: [
      { label: "30ml", price: 1450, inStock: true },
      { label: "50ml", price: 2300, inStock: true },
      { label: "100ml", price: 3900, discountPrice: 3450, inStock: true },
    ],
  },
  {
    id: "2",
    slug: "club-de-nuit-intense-man",
    name: "Club de Nuit Intense Man",
    brand: "Armaf",
    category: "Men's Perfumes",
    gender: "Men",
    fragranceFamily: "Woody",
    concentration: "Eau de Parfum",
    alcoholType: "Alcohol-Based",
    price: 4800,
    discountPrice: 4350,
    rating: 4.9,
    reviewCount: 112,
    isFeatured: true,
    isBestSeller: true,
    description: "Crisp lemon and smoky pineapple layered over birch wood, musk, and ambergris for bold projection.",
    notes: {
      top: ["Lemon", "Pineapple", "Bergamot"],
      middle: ["Birch", "Jasmine", "Rose"],
      base: ["Musk", "Ambergris", "Patchouli"],
    },
    sizes: [
      { label: "30ml", price: 1650, inStock: true },
      { label: "50ml", price: 2750, inStock: true },
      { label: "100ml", price: 4800, discountPrice: 4350, inStock: true },
    ],
  },
  {
    id: "3",
    slug: "hawas-for-him-rasasi",
    name: "Hawas for Him",
    brand: "Rasasi",
    category: "Men's Perfumes",
    gender: "Men",
    fragranceFamily: "Fresh",
    concentration: "Eau de Parfum",
    alcoholType: "Alcohol-Based",
    price: 4950,
    discountPrice: 4500,
    rating: 4.8,
    reviewCount: 67,
    isFeatured: true,
    isNewArrival: true,
    description: "Fresh aquatic plum, Italian bergamot, and grey amber — ideal for Bangladesh's warm weather.",
    notes: {
      top: ["Apple", "Bergamot", "Lemon"],
      middle: ["Watery Notes", "Plum", "Cardamom"],
      base: ["Ambergris", "Musk", "Driftwood"],
    },
    sizes: [
      { label: "30ml", price: 1700, inStock: true },
      { label: "50ml", price: 2850, inStock: true },
      { label: "100ml", price: 4950, discountPrice: 4500, inStock: true },
    ],
  },
  {
    id: "4",
    slug: "yara-pink-lattafa",
    name: "Yara Eau de Parfum",
    brand: "Lattafa",
    category: "Women's Perfumes",
    gender: "Women",
    fragranceFamily: "Floral",
    concentration: "Eau de Parfum",
    alcoholType: "Alcohol-Based",
    price: 3400,
    discountPrice: 2990,
    rating: 4.9,
    reviewCount: 95,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    description: "Soft orchid, heliotrope, and creamy tropical vanilla blended into a delicate feminine signature.",
    notes: {
      top: ["Orchid", "Heliotrope", "Tangerine"],
      middle: ["Gourmand Accord", "Tropical Fruits"],
      base: ["Vanilla", "Musk", "Sandalwood"],
    },
    sizes: [
      { label: "30ml", price: 1250, inStock: true },
      { label: "50ml", price: 1990, inStock: true },
      { label: "100ml", price: 3400, discountPrice: 2990, inStock: true },
    ],
  },
  {
    id: "5",
    slug: "al-haramain-dehnal-oudh",
    name: "Dehnal Oudh Attar",
    brand: "Al-Haramain",
    category: "Attar & Concentrated",
    gender: "Unisex",
    fragranceFamily: "Oud",
    concentration: "100% Alcohol-Free Concentrated Oil",
    alcoholType: "Alcohol-Free",
    price: 2600,
    rating: 4.9,
    reviewCount: 58,
    isFeatured: true,
    isBestSeller: true,
    description: "Pure traditional Bangladeshi-favorite non-alcoholic oud oil with deep woody warmth and long wear.",
    notes: {
      top: ["Spiced Wood", "Saffron"],
      middle: ["Aged Oud", "Amber Resin"],
      base: ["Natural Agarwood", "Sandalwood"],
    },
    sizes: [
      { label: "30ml", price: 1200, inStock: true },
      { label: "50ml", price: 1950, inStock: true },
      { label: "100ml", price: 2600, inStock: true },
    ],
  },
  {
    id: "6",
    slug: "ajmal-misk-rijali",
    name: "Misk Rijali Concentrated Oil",
    brand: "Ajmal",
    category: "Attar & Concentrated",
    gender: "Men",
    fragranceFamily: "Woody",
    concentration: "100% Alcohol-Free Oil",
    alcoholType: "Alcohol-Free",
    price: 1850,
    rating: 4.8,
    reviewCount: 44,
    isNewArrival: true,
    description: "Crisp, clean white musk attar with zero alcohol — perfect for prayer, office, and daily wear.",
    notes: {
      top: ["Clean Musk", "Soft Citrus"],
      middle: ["White Floral", "Powdery Notes"],
      base: ["Cedarwood", "Warm Musk"],
    },
    sizes: [
      { label: "30ml", price: 750, inStock: true },
      { label: "50ml", price: 1250, inStock: true },
      { label: "100ml", price: 1850, inStock: true },
    ],
  },
  {
    id: "7",
    slug: "al-rehab-choco-musk",
    name: "Choco Musk Attar",
    brand: "Al-Rehab",
    category: "Attar & Concentrated",
    gender: "Women",
    fragranceFamily: "Amber",
    concentration: "100% Alcohol-Free Oil",
    alcoholType: "Alcohol-Free",
    price: 950,
    discountPrice: 790,
    rating: 4.8,
    reviewCount: 130,
    isBestSeller: true,
    description: "Sweet milk chocolate, warm vanilla, and gentle white musk in a budget-friendly alcohol-free attar.",
    notes: {
      top: ["Milk Chocolate", "Warm Vanilla"],
      middle: ["Cinnamon", "Rose"],
      base: ["White Musk", "Amber", "Sandalwood"],
    },
    sizes: [
      { label: "30ml", price: 450, inStock: true },
      { label: "50ml", price: 650, inStock: true },
      { label: "100ml", price: 950, discountPrice: 790, inStock: true },
    ],
  },
  {
    id: "8",
    slug: "swiss-arabian-shaghaf-oud",
    name: "Shaghaf Oud",
    brand: "Swiss Arabian",
    category: "Oud Collection",
    gender: "Unisex",
    fragranceFamily: "Oud",
    concentration: "Eau de Parfum",
    alcoholType: "Alcohol-Based",
    price: 4600,
    discountPrice: 4100,
    rating: 4.9,
    reviewCount: 49,
    isNewArrival: true,
    description: "Opulent saffron, praline, Damascus rose, and golden agarwood made for festive evenings.",
    notes: {
      top: ["Saffron"],
      middle: ["Oud", "Damascus Rose", "Praline"],
      base: ["Oud", "Vanilla"],
    },
    sizes: [
      { label: "30ml", price: 1600, inStock: true },
      { label: "50ml", price: 2700, inStock: true },
      { label: "100ml", price: 4600, discountPrice: 4100, inStock: true },
    ],
  },
  {
    id: "9",
    slug: "al-rehab-soft-kids-mist",
    name: "Soft Cotton Gentle Kids Mist",
    brand: "Al-Rehab",
    category: "Child Collection",
    gender: "Kids",
    fragranceFamily: "Fresh",
    concentration: "100% Alcohol-Free Gentle Mist",
    alcoholType: "Alcohol-Free",
    price: 1150,
    rating: 4.9,
    reviewCount: 28,
    isNewArrival: true,
    description: "Ultra-mild alcohol-free chamomile and cotton blossom scent crafted for kids and sensitive skin.",
    notes: {
      top: ["Sweet Mandarin", "Chamomile"],
      middle: ["Cotton Blossom", "White Tea"],
      base: ["Soft Clean Musk"],
    },
    sizes: [
      { label: "30ml", price: 550, inStock: true },
      { label: "50ml", price: 850, inStock: true },
      { label: "100ml", price: 1150, inStock: true },
    ],
  },
  {
    id: "10",
    slug: "ajmal-citrus-kids-oil",
    name: "Sunny Citrus Kids Roll-On",
    brand: "Ajmal",
    category: "Child Collection",
    gender: "Kids",
    fragranceFamily: "Citrus",
    concentration: "100% Alcohol-Free Roll-On",
    alcoholType: "Alcohol-Free",
    price: 1250,
    rating: 4.8,
    reviewCount: 19,
    description: "Cheerful sweet orange, pear, and gentle neroli roll-on oil with zero harsh alcohol.",
    notes: {
      top: ["Sweet Orange", "Pear"],
      middle: ["Neroli Blossom"],
      base: ["Light Vanilla"],
    },
    sizes: [
      { label: "30ml", price: 600, inStock: true },
      { label: "50ml", price: 900, inStock: true },
      { label: "100ml", price: 1250, inStock: true },
    ],
  },
];

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}