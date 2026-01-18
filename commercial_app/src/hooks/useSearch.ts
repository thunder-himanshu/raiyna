import { useState, useEffect, useRef, useCallback } from 'react';
import client from '../api/client';

export interface SearchSuggestion {
  id: string;
  type: 'product' | 'category' | 'occasion' | 'collection' | 'popular';
  name: string;
  slug: string;
  thumbnail?: string;
  price?: {
    mrp: number;
    final: number;
  };
  category?: string;
  url: string;
}

export interface SearchResults {
  popular: SearchSuggestion[];
  categories: SearchSuggestion[];
  products: SearchSuggestion[];
  occasions: SearchSuggestion[];
  collections: SearchSuggestion[];
}

interface UseSearchOptions {
  debounceMs?: number;
  minChars?: number;
  enabled?: boolean;
}

interface UseSearchReturn {
  query: string;
  setQuery: (q: string) => void;
  results: SearchResults | null;
  isSearching: boolean;
  error: Error | null;
  totalResults: number;
  clearSearch: () => void;
}

/**
 * Production-ready search hook with:
 * - Debouncing (300-400ms configurable)
 * - Request cancellation to avoid race conditions
 * - Minimum character threshold
 * - Error handling
 * - Analytics-ready
 */
export const useSearch = ({
  debounceMs = 350,
  minChars = 2,
  enabled = true,
}: UseSearchOptions = {}): UseSearchReturn => {
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Perform the actual API search
   */
  const performSearch = useCallback(async (searchQuery: string) => {
    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsSearching(true);
    setError(null);

    try {
      const response = await client.get('/search', {
        params: { q: searchQuery },
        signal: abortController.signal,
      });

      // Only update if this request wasn't cancelled
      if (!abortController.signal.aborted) {
        setResults(response.data.results || null);
      }
    } catch (err: any) {
      // Ignore abort errors
      if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
        console.error('Search error:', err);
        setError(err);
        setResults(null);
      }
    } finally {
      if (!abortController.signal.aborted) {
        setIsSearching(false);
      }
    }
  }, []);

  /**
   * Effect to handle debounced search
   */
  useEffect(() => {
    // Clear previous debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Reset if query is below minimum
    if (query.trim().length < minChars) {
      setResults(null);
      setIsSearching(false);
      return;
    }

    // Don't search if disabled
    if (!enabled) {
      return;
    }

    // Set new debounce timer
    debounceTimerRef.current = setTimeout(() => {
      performSearch(query.trim());
    }, debounceMs);

    // Cleanup
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query, debounceMs, minChars, enabled, performSearch]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      // Cancel any ongoing request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // Clear debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  /**
   * Calculate total results
   */
  const totalResults = results
    ? (results.products?.length || 0) +
      (results.categories?.length || 0) +
      (results.occasions?.length || 0) +
      (results.collections?.length || 0)
    : 0;

  /**
   * Clear search state
   */
  const clearSearch = useCallback(() => {
    setQuery('');
    setResults(null);
    setError(null);
    setIsSearching(false);
    
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    // Clear debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  }, []);

  return {
    query,
    setQuery,
    results,
    isSearching,
    error,
    totalResults,
    clearSearch,
  };
};
