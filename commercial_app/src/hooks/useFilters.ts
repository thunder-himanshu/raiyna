// Custom hook for managing Amazon-style multi-select filters

import { useSearchParams } from 'react-router-dom';
import { FilterState, PriceRangeKey } from '../types/filters';
import { deserializeFilters, serializeFilters } from '../utils/filterLogic';

/**
 * Custom hook to manage filter state with URL synchronization
 * URL is the single source of truth
 */
export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Derive filter state from URL (single source of truth)
  const filters: FilterState = deserializeFilters(searchParams);
  
  /**
   * Toggle an occasion filter (using slugs)
   * @param slug - Occasion slug like "office-wear"
   */
  const toggleOccasion = (slug: string) => {
    const newOccasions = filters.occasions.includes(slug)
      ? filters.occasions.filter(o => o !== slug) // Remove if exists
      : [...filters.occasions, slug];              // Add if not exists
    
    updateFilters({ ...filters, occasions: newOccasions });
  };
  
  /**
   * Toggle a price range filter
   * @param rangeKey - Price range key like "0-2000"
   */
  const togglePriceRange = (rangeKey: PriceRangeKey) => {
    const newRanges = filters.priceRanges.includes(rangeKey)
      ? filters.priceRanges.filter(r => r !== rangeKey) // Remove if exists
      : [...filters.priceRanges, rangeKey];              // Add if not exists
    
    updateFilters({ ...filters, priceRanges: newRanges });
  };
  
  /**
   * Clear all filters
   */
  const clearFilters = () => {
    updateFilters({ occasions: [], priceRanges: [] });
  };
  
  /**
   * Update URL with new filter state
   * Preserves other query params (sort, page, etc.)
   */
  const updateFilters = (newFilters: FilterState) => {
    setSearchParams(prev => {
      // Preserve other params (sort, page, etc.)
      const newParams = new URLSearchParams(prev);
      
      // Remove old filter params
      newParams.delete('occasions');
      newParams.delete('price_ranges');
      
      // Add new filter params (only if non-empty)
      const filterParams = serializeFilters(newFilters);
      filterParams.forEach((value, key) => {
        newParams.set(key, value);
      });
      
      // Reset to page 1 when filters change
      newParams.set('page', '1');
      
      return newParams;
    });
  };
  
  // Check if any filters are active
  const hasActiveFilters = filters.occasions.length > 0 || filters.priceRanges.length > 0;
  
  return {
    filters,
    toggleOccasion,
    togglePriceRange,
    clearFilters,
    hasActiveFilters
  };
}
