export interface ProductImageVersion {
  original: string;
  compressed: string;
  thumbnail: string;
  filename: string;
  _id?: string;
}

export interface JewelleryType {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductPrice {
  basePrice: number;
  makingCharges: number;
  platingFees: number;
  additionalCharges: number;
  mrp: number;
  discount: number;
  afterDiscount: number;
  gst: number;
  final: number;
  rateUsed: number;
  message?: string;
}

export interface JewelleryProduct {
  _id: string;
  id: string; // Backend DTO includes both _id and id
  name: string;
  slug: string;
  type: string; // jewellery_type.name
  typeSlug: string; // jewellery_type.slug
  images: string[]; // Backend DTO: jewellery_images
  imageVersions: ProductImageVersion[]; // Backend DTO: image_versions
  price: {
    mrp: number;
    final: number;
    discountAmount: number;
    hasDiscount: boolean;
  };
  details: {
    material: string;
    purity: string;
    weight: string; // Formatted as "Xg"
    gender: "men" | "women" | "unisex" | "kids";
    occasion: string;
    plating: "none" | "gold_plated" | "rose_gold" | "rhodium" | "black_rhodium";
  };
  description?: string;
  shortDescription?: string;
  features?: string[];
  specifications?: string;
  careWarranty?: string;
  isNew: boolean;
  inStock: boolean;
  
  // Keep legacy fields for backward compatibility (if needed)
  jewellery_type?: JewelleryType;
  jewellery_images?: string[];
  image_versions?: ProductImageVersion[];
  jewellery_gender?: "men" | "women" | "unisex" | "kids";
}
