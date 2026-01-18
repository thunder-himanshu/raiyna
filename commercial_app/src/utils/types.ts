

export type PageView = 'home' | 'products' | 'product-detail' | 'cart' | 'checkout' | 'success' | 'login' | 'about' | 'account' | 'gift-store' | 'category';

export interface Product {
  id: string | number;
  _id?: string;
  name: string;
  price: any; // Can be number or object with mrp/final
  category?: string;
  type?: string;
  typeSlug?: string;
  images: string[];
  imageVersions?: any[];
  description?: string;
  shortDescription?: string;
  isNew?: boolean;
  isBestseller?: boolean;
  inStock?: boolean;
  rating?: number;
  reviews?: number;
  material?: string;
  gender?: string;
  occasion?: string;
  details?: {
    material?: string;
    purity?: string;
    weight?: string;
    gender?: string;
    occasion?: string;
    plating?: string;
    special_collection?: string;
  };
  features?: string[];
  specifications?: string;
  careWarranty?: string;
}

export interface CartItem extends Product {
  cartId: string;
  quantity: number;
  selectedSize?: string;
  slug?: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface User {
  _id?: string;
  name: string;
  email: string;
  phone?: string; // Legacy, prefer mobile
  mobile?: string;
  avatar: string;
  memberSince?: string;
  dob?: string;
  address?: Address;
  role?: string;
  wishlist?: string[];
}

export interface NavItem {
  label: string;
  subItems?: {
    category: string;
    items: string[];
  }[];
  href?: string;
  action?: () => void;
}

export interface Collection {
  id: number;
  title: string;
  description: string;
  image: string;
  theme: 'light' | 'dark';
}

// Metadata for category pages to give them a unique feel
export const CATEGORY_METADATA: Record<string, { title: string; description: string; image: string }> = {
  // Main Genders
  "Her": {
    title: "Women's Collection",
    description: "Elegant sterling silver jewelry designed for her. From daily essentials to statement pieces.",
    image: "https://picsum.photos/1920/600?random=1000"
  },
  "Him": {
    title: "Men's Sterling Silver",
    description: "Bold, durable, and refined designs for the modern man.",
    image: "https://picsum.photos/1920/600?random=1008"
  },
  "Kids": {
    title: "Kids' Silver",
    description: "Gentle, pure, and adorable silver jewelry for the little ones. Safe and skin-friendly.",
    image: "https://picsum.photos/1920/600?random=1020"
  },

  // Product Categories
  "Rings": {
    title: "Statement Rings",
    description: "Adorn your fingers with our exquisite collection of handcrafted silver rings. From minimal bands to intricate oversized pieces.",
    image: "https://picsum.photos/1920/600?random=1001"
  },
  "Earrings": {
    title: "Elegant Earrings",
    description: "Discover our range of Jhumkas, Studs, and Drops. Perfect for every mood and moment.",
    image: "https://picsum.photos/1920/600?random=1002"
  },
  "Necklaces": {
    title: "Timeless Necklaces",
    description: "Grace your neckline with chains and pendants that tell a story of heritage and beauty.",
    image: "https://picsum.photos/1920/600?random=1003"
  },
  "Bracelets": {
    title: "Handcrafted Bracelets",
    description: "Wrap your wrists in luxury. Bangles, cuffs, and charms designed for the modern soul.",
    image: "https://picsum.photos/1920/600?random=1004"
  },
  "Nosepins": {
    title: "Classic Nosepins",
    description: "The subtle touch of tradition. Explore our collection of silver nose pins and rings.",
    image: "https://picsum.photos/1920/600?random=1005"
  },
  "Anklets": {
    title: "Silver Anklets",
    description: "Traditional payals with a modern twist. Step with grace.",
    image: "https://picsum.photos/1920/600?random=1006"
  },
  "Toe Rings": {
    title: "Toe Rings",
    description: "Symbol of strength and tradition. Pure silver toe rings for daily wear.",
    image: "https://picsum.photos/1920/600?random=1007"
  },
  
  // Men Specific (Fallback if navigated directly)
  "Chains": {
    title: "Men's Chains",
    description: "Bold, durable, and stylish silver chains for him.",
    image: "https://picsum.photos/1920/600?random=1008"
  },
  "Pendants": {
    title: "Men's Pendants",
    description: "Meaningful symbols crafted in oxidized silver.",
    image: "https://picsum.photos/1920/600?random=1009"
  },

  // Occasions
  "Office Wear": {
    title: "The 9-to-5 Edit",
    description: "Minimalist, lightweight silver jewelry designed to complement your professional wardrobe.",
    image: "/images/collections/occ_office.png"
  },
  "Daily Wear": {
    title: "Everyday Essentials",
    description: "Simple, durable, and elegant designs meant to be worn and loved every day.",
    image: "/images/collections/occ_daily.png"
  },
  "Party Wear": {
    title: "Party Collection",
    description: "Glamorous pieces that catch the light and steal the show.",
    image: "/images/collections/occ_party.png"
  },
  "Bridal Silver": {
    title: "Bridal Collection",
    description: "Grandeur in silver. Intricate sets for your special day.",
    image: "/images/collections/occ_bridal.png"
  },
  "Festival Collection": {
    title: "Festive Edit",
    description: "Celebrate tradition with our heritage series of oxidized and antique finish jewelry.",
    image: "/images/collections/occ_festival.png"
  },
  "Corporate Gifts": {
    title: "Corporate Gifting",
    description: "Premium silver articles and accessories for professional appreciation.",
    image: "/images/collections/occ_corporate.png"
  },

  // Special
  "Indian God Idols": {
    title: "Divine Idols",
    description: "Bring home prosperity with our 999 Fine Silver idols of Ganesha, Lakshmi, and Krishna.",
    image: "/images/collections/coll_indian_god_idols.png"
  },
  "Sterling Silver Coins": {
    title: "Silver Coins",
    description: "Pure silver coins for investment, gifting, and auspicious beginnings.",
    image: "/images/collections/coll_coins.png"
  },
  "Zodiac Jewelry": {
    title: "Zodiac Collection",
    description: "Wear your stars. Pendants and rings customized for your sun sign.",
    image: "/images/collections/coll_zodiac.png"
  },
  "Couple Bands": {
    title: "Couple Bands",
    description: "Celebrate your bond with our matching sterling silver couple rings.",
    image: "/images/collections/coll_couple_bands.png"
  },
  "Personalized Engravings": {
    title: "Personalized Jewelry",
    description: "Make it truly yours. Custom engravings for a personal touch.",
    image: "/images/collections/coll_engraving.png"
  }
};
