// Amazon-style filter logic utilities

import { Product } from './types';
import { FilterState, PRICE_RANGES, PriceRangeKey, getOccasionLabel } from '../types/filters';

/**
 * Apply multi-select filters with OR within groups, AND across groups
 * @param products - Array of products to filter
 * @param filters - Current filter state with occasion slugs and price range keys
 * @returns Filtered array of products
 */
export function applyFilters(products: Product[], filters: FilterState): Product[] {
  return products.filter(product => {
    // 1. Occasion Filter (OR logic within group)
    const occasionMatch = 
      filters.occasions.length === 0 || // No filter = match all
      filters.occasions.some(slug => {
        // Convert slug to label for comparison (backend uses labels)
        const label = getOccasionLabel(slug);
        return product.occasion === label || 
               product.details?.occasion === label;
      });
    
    // 2. Price Filter (OR logic within group)
    const priceMatch = 
      filters.priceRanges.length === 0 || // No filter = match all
      filters.priceRanges.some(rangeKey => {
        const range = PRICE_RANGES[rangeKey];
        const productPrice = extractPrice(product);
        
        const aboveMin = range.min === undefined || productPrice >= range.min;
        const belowMax = range.max === undefined || productPrice < range.max;
        
        return aboveMin && belowMax;
      });
    
    // 3. AND logic across groups
    return occasionMatch && priceMatch;
  });
}

/**
 * Extract numeric price from Product (handles different shapes)
 * @param product - Product with varying price structures
 * @returns Numeric price value
 */
function extractPrice(product: Product): number {
  if (typeof product.price === 'number') {
    return product.price;
  }
  if (product.price?.final) {
    return product.price.final;
  }
  if (product.price?.mrp) {
    return product.price.mrp;
  }
  return 0;
}

/**
 * Sort products based on sort option
 * @param products - Array of products to sort
 * @param sortOption - Sort option: 'featured', 'newest', 'price-low-high', 'price-high-low'
 * @returns Sorted array of products
 */
export function sortProducts(products: Product[], sortOption: string): Product[] {
  // Create a copy to avoid mutating original array
  const sortedProducts = [...products];
  
  switch (sortOption) {
    case 'price-low-high':
      return sortedProducts.sort((a, b) => extractPrice(a) - extractPrice(b));
    
    case 'price-high-low':
      return sortedProducts.sort((a, b) => extractPrice(b) - extractPrice(a));
    
    case 'newest':
      // Sort by creation date if available, otherwise maintain order
      return sortedProducts.sort((a, b) => {
        const dateA = (a as any).createdAt ? new Date((a as any).createdAt).getTime() : 0;
        const dateB = (b as any).createdAt ? new Date((b as any).createdAt).getTime() : 0;
        return dateB - dateA; // Newest first
      });
    
    case 'featured':
    default:
      // Featured: prioritize bestsellers, then new items
      return sortedProducts.sort((a, b) => {
        // Bestsellers first
        if (a.isBestseller && !b.isBestseller) return -1;
        if (!a.isBestseller && b.isBestseller) return 1;
        
        // Then new items
        if (a.isNew && !b.isNew) return -1;
        if (!a.isNew && b.isNew) return 1;
        
        // Maintain original order
        return 0;
      });
  }
}

/**
 * Serialize filters to URL query params
 * @param filters - Current filter state
 * @returns URLSearchParams object
 */
export function serializeFilters(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  
  // Store occasion slugs (URL-friendly, stable)
  if (filters.occasions.length > 0) {
    params.set('occasions', filters.occasions.join(','));
  }
  
  // Store price range keys
  if (filters.priceRanges.length > 0) {
    params.set('price_ranges', filters.priceRanges.join(','));
  }
  
  return params;
}

/**
 * Deserialize URL query params to filter state
 * @param searchParams - URLSearchParams from current URL
 * @returns FilterState object
 */
export function deserializeFilters(searchParams: URLSearchParams): FilterState {
  const occasionsParam = searchParams.get('occasions');
  const priceRangesParam = searchParams.get('price_ranges');
  
  return {
    // Parse occasion slugs from URL
    occasions: occasionsParam 
      ? occasionsParam.split(',').filter(slug => slug.trim().length > 0)
      : [],
    
    // Parse price range keys from URL, validate against PRICE_RANGES
    priceRanges: priceRangesParam 
      ? priceRangesParam.split(',').filter(key => key in PRICE_RANGES) as PriceRangeKey[]
      : []
  };
}
