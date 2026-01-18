// Amazon-style filter types and configurations

export interface FilterState {
  occasions: string[];           // Slugs: ["office-wear", "daily-wear"]
  priceRanges: PriceRangeKey[];  // Keys: ["0-2000", "2000-5000"]
}

// Price range identifier used in URL and state
export type PriceRangeKey = "0-2000" | "2000-5000" | "5000-10000" | "10000+";

// Price range value for filtering logic
export interface PriceRangeValue {
  key: PriceRangeKey;
  label: string;
  min?: number;
  max?: number;
}

// Occasion configuration for UI display
export interface OccasionConfig {
  slug: string;     // URL-friendly: "office-wear"
  label: string;    // Display: "Office Wear"
}

// Map from keys to price range configs
export const PRICE_RANGES: Record<PriceRangeKey, PriceRangeValue> = {
  "0-2000": { 
    key: "0-2000", 
    label: "Under ₹2,000", 
    min: undefined, 
    max: 2000 
  },
  "2000-5000": { 
    key: "2000-5000", 
    label: "₹2,000 – ₹5,000", 
    min: 2000, 
    max: 5000 
  },
  "5000-10000": { 
    key: "5000-10000", 
    label: "₹5,000 – ₹10,000", 
    min: 5000, 
    max: 10000 
  },
  "10000+": { 
    key: "10000+", 
    label: "Above ₹10,000", 
    min: 10000, 
    max: undefined 
  }
};

// Get array of all price range configs (for rendering)
export const PRICE_RANGE_OPTIONS = Object.values(PRICE_RANGES);

// Occasion configurations with slug-to-label mapping
export const OCCASION_CONFIGS: OccasionConfig[] = [
  { slug: "office-wear", label: "Office Wear" },
  { slug: "daily-wear", label: "Daily Wear" },
  { slug: "party-wear", label: "Party Wear" },
  { slug: "bridal-silver", label: "Bridal Silver" },
  { slug: "festival-collection", label: "Festival Collection" },
  { slug: "corporate-gifts", label: "Corporate Gifts" }
];

// Helper: Get occasion label from slug
export function getOccasionLabel(slug: string): string {
  return OCCASION_CONFIGS.find(o => o.slug === slug)?.label || slug;
}

// Helper: Get occasion slug from label
export function getOccasionSlug(label: string): string {
  return OCCASION_CONFIGS.find(o => o.label === label)?.slug || label.toLowerCase().replace(/\s+/g, '-');
}
