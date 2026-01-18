// src/utils/filterHelpers.ts
// Helper utilities for detecting and converting filter types (occasions, collections, jewellery types)

import { toSlug, fromSlug } from './slugs';

// Occasion slugs that map to the 'occasion' field in backend
const OCCASIONS_SLUGS = [
  'office-wear',
  'daily-wear',
  'party-wear',
  'bridal-silver',
  'festival-collection',
  'corporate-gifts',
  'casual',
  'formal'
];

// Special collection slugs that map to the 'special_collection' field in backend
const COLLECTIONS_SLUGS = [
  'indian-god-idols',
  'zodiac-jewelry',
  'sterling-silver-coins',
  'couple-bands',
  'personalized-engravings',
  'custom-designs'
];

export interface FilterInfo {
  type: 'occasion' | 'special_collection' | 'jewellery_type';
  value: string;
}

/**
 * Detects whether a slug represents an occasion, special collection, or jewellery type
 * @param slug - The URL slug to analyze (e.g., 'office-wear', 'rings', 'indian-god-idols')
 * @returns FilterInfo object with type and properly formatted value
 */
export const detectFilterType = (slug: string): FilterInfo => {
  const normalizedSlug = slug.toLowerCase();
  
  if (OCCASIONS_SLUGS.includes(normalizedSlug)) {
    return {
      type: 'occasion',
      value: fromSlug(normalizedSlug) // Convert 'office-wear' to 'Office Wear'
    };
  }
  
  if (COLLECTIONS_SLUGS.includes(normalizedSlug)) {
    return {
      type: 'special_collection',
      value: fromSlug(normalizedSlug) // Convert 'indian-god-idols' to 'Indian God Idols'
    };
  }
  
  // Default to jewellery_type (product category like 'rings', 'necklace', etc.)
  return {
    type: 'jewellery_type',
    value: normalizedSlug // Keep as slug for jewellery_type lookup
  };
};

/**
 * Checks if a slug is an occasion
 */
export const isOccasion = (slug: string): boolean => {
  return OCCASIONS_SLUGS.includes(slug.toLowerCase());
};

/**
 * Checks if a slug is a special collection
 */
export const isSpecialCollection = (slug: string): boolean => {
  return COLLECTIONS_SLUGS.includes(slug.toLowerCase());
};
