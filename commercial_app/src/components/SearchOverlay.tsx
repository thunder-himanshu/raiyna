import React, { useEffect, useRef, useState } from 'react';
import { Search, Mic, X, Loader2, TrendingUp, Package, Tag, Calendar, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSearch, SearchSuggestion } from '../hooks/useSearch';
import { BackendImage } from './BackendImage';
import {
  trackSearchEvent,
  trackSearchQuery,
  trackSearchResultClick,
} from '../utils/analytics';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Production-ready search overlay component with:
 * - Type-ahead suggestions
 * - Keyboard navigation (Arrow keys, Enter, ESC)
 * - Debounced API calls
 * - Multiple result types (Popular, Categories, Products, Occasions)
 * - Loading states and skeletons
 * - Analytics tracking
 * - Accessibility (ARIA roles, focus management)
 * - Voice search hook
 */
export const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const { query, setQuery, results, isSearching, totalResults, clearSearch } = useSearch({
    debounceMs: 350,
    minChars: 2,
    enabled: isOpen,
  });

  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [flatSuggestions, setFlatSuggestions] = useState<SearchSuggestion[]>([]);

  /**
   * Load recent searches from session storage
   */
  useEffect(() => {
    const recent = sessionStorage.getItem('recentSearches');
    if (recent) {
      try {
        setRecentSearches(JSON.parse(recent));
      } catch (e) {
        console.error('Failed to parse recent searches', e);
      }
    }
  }, []);

  /**
   * Focus input when overlay opens
   */
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
      trackSearchEvent('search_opened');
    }
  }, [isOpen]);

  /**
   * Track queries
   */
  useEffect(() => {
    if (query.length >= 2 && totalResults !== null) {
      trackSearchQuery(query, totalResults);
    }
  }, [query, totalResults]);

  /**
   * Flatten suggestions for keyboard navigation
   */
  useEffect(() => {
    if (!results) {
      setFlatSuggestions([]);
      setSelectedIndex(-1);
      return;
    }

    const flat: SearchSuggestion[] = [
      ...(results.popular || []),
      ...(results.categories || []),
      ...(results.products || []),
      ...(results.occasions || []),
      ...(results.collections || []),
    ];

    setFlatSuggestions(flat);
    setSelectedIndex(-1); // Reset selection when results change
  }, [results]);

  /**
   * Save recent search
   */
  const saveRecentSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    const updated = [searchQuery, ...recentSearches.filter((s) => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    sessionStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  /**
   * Handle keyboard navigation
   */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        handleClose();
        break;

      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < flatSuggestions.length - 1 ? prev + 1 : prev
        );
        break;

      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;

      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && flatSuggestions[selectedIndex]) {
          handleSuggestionClick(flatSuggestions[selectedIndex], selectedIndex);
        } else if (query.trim()) {
          handleSearchSubmit();
        }
        break;

      default:
        break;
    }
  };

  /**
   * Handle search form submission (navigate to full results page)
   */
  const handleSearchSubmit = () => {
    if (!query.trim()) return;

    saveRecentSearch(query.trim());
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    handleClose();
  };

  /**
   * Handle suggestion click
   */
  const handleSuggestionClick = (suggestion: SearchSuggestion, index: number) => {
    trackSearchResultClick(
      suggestion.type as any, // Analytics accepts all types
      suggestion.id,
      suggestion.name,
      index,
      query
    );

    saveRecentSearch(query.trim());
    navigate(suggestion.url);
    handleClose();
  };

  /**
   * Handle recent search click
   */
  const handleRecentSearchClick = (searchQuery: string) => {
    setQuery(searchQuery);
    // This will trigger useSearch effect
  };

  /**
   * Handle voice search (placeholder)
   */
  const handleVoiceSearch = () => {
    trackSearchEvent('search_voice_used');
    // TODO: Implement Web Speech API
    alert('Voice search coming soon!');
  };

  /**
   * Close overlay and reset state
   */
  const handleClose = () => {
    clearSearch();
    setSelectedIndex(-1);
    trackSearchEvent('search_cleared');
    onClose();
  };

  /**
   * Scroll selected item into view
   */
  useEffect(() => {
    if (selectedIndex >= 0 && suggestionsRef.current) {
      const selectedElement = suggestionsRef.current.querySelector(
        `[data-suggestion-index="${selectedIndex}"]`
      );
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [selectedIndex]);

  const showResults = query.length >= 2 && (results || isSearching);
  const showEmpty = query.length >= 2 && !isSearching && totalResults === 0;
  const showRecent = query.length < 2 && recentSearches.length > 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-navy-900/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={handleClose}
        aria-hidden={!isOpen}
      />

      {/* Overlay */}
      <div
        className={`fixed top-20 left-1/2 transform -translate-x-1/2 w-full max-w-4xl z-[70] transition-all duration-300 ease-out ${
          isOpen ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-4 invisible'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        <div className="mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Search Input */}
          <div className="p-6 border-b border-gray-100">
            <div className="relative flex items-center">
              <Search size={24} className="text-gold-500 absolute left-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search for rings, idols, gifts..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent py-3 pl-10 pr-20 text-xl font-serif text-navy-900 placeholder:text-gray-300 focus:outline-none"
                role="searchbox"
                aria-label="Search products"
                aria-autocomplete="list"
                aria-controls="search-suggestions"
                aria-expanded={!!showResults}
              />
              <div className="absolute right-0 flex items-center gap-2">
                {isSearching && (
                  <Loader2 size={20} className="text-gold-500 animate-spin" />
                )}
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  className="p-2 text-gray-400 hover:text-navy-900 transition-colors"
                  aria-label="Voice search"
                >
                  <Mic size={20} />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Close search"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Suggestions Panel */}
          <div
            ref={suggestionsRef}
            id="search-suggestions"
            className="max-h-[calc(100vh-300px)] overflow-y-auto overscroll-contain"
            role="listbox"
            aria-label="Search suggestions"
          >
            {/* Recent Searches */}
            {showRecent && (
              <div className="p-6">
                <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-3 flex items-center gap-2">
                  <TrendingUp size={14} />
                  Recent Searches
                </h3>
                <div className="space-y-2">
                  {recentSearches.map((recent, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleRecentSearchClick(recent)}
                      className="block w-full text-left px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-navy-900"
                    >
                      {recent}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading Skeleton */}
            {isSearching && (
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="w-12 h-12 bg-gray-200 rounded" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {showEmpty && (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={24} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-serif text-navy-900 mb-2">
                  No results found for "{query}"
                </h3>
                <p className="text-sm text-gray-500">
                  Try searching with different keywords or check spelling
                </p>
              </div>
            )}

            {/* Popular Searches */}
            {results?.popular && results.popular.length > 0 && (
              <SearchSection
                title="Popular Searches"
                icon={<TrendingUp size={14} />}
                suggestions={results.popular}
                onSuggestionClick={handleSuggestionClick}
                selectedIndex={selectedIndex}
                startIndex={0}
              />
            )}

            {/* Categories */}
            {results?.categories && results.categories.length > 0 && (
              <SearchSection
                title="Categories"
                icon={<Tag size={14} />}
                suggestions={results.categories}
                onSuggestionClick={handleSuggestionClick}
                selectedIndex={selectedIndex}
                startIndex={(results.popular?.length || 0)}
              />
            )}

            {/* Products */}
            {results?.products && results.products.length > 0 && (
              <SearchSection
                title="Products"
                icon={<Package size={14} />}
                suggestions={results.products}
                onSuggestionClick={handleSuggestionClick}
                selectedIndex={selectedIndex}
                startIndex={
                  (results.popular?.length || 0) + (results.categories?.length || 0)
                }
                renderProduct
              />
            )}

            {/* Occasions */}
            {results?.occasions && results.occasions.length > 0 && (
              <SearchSection
                title="Shop by Occasion"
                icon={<Calendar size={14} />}
                suggestions={results.occasions}
                onSuggestionClick={handleSuggestionClick}
                selectedIndex={selectedIndex}
                startIndex={
                  (results.popular?.length || 0) +
                  (results.categories?.length || 0) +
                  (results.products?.length || 0)
                }
              />
            )}

            {/* Collections */}
            {results?.collections && results.collections.length > 0 && (
              <SearchSection
                title="Collections"
                icon={<Sparkles size={14} />}
                suggestions={results.collections}
                onSuggestionClick={handleSuggestionClick}
                selectedIndex={selectedIndex}
                startIndex={
                  (results.popular?.length || 0) +
                  (results.categories?.length || 0) +
                  (results.products?.length || 0) +
                  (results.occasions?.length || 0)
                }
              />
            )}

            {/* View All Results */}
            {totalResults > 0 && (
              <div className="p-6 border-t border-gray-100">
                <button
                  onClick={handleSearchSubmit}
                  className="w-full py-3 bg-gold-500 text-white rounded-lg font-semibold hover:bg-gold-600 transition-colors"
                >
                  View All {totalResults} Results
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

/**
 * Search Section Component
 */
interface SearchSectionProps {
  title: string;
  icon: React.ReactNode;
  suggestions: SearchSuggestion[];
  onSuggestionClick: (suggestion: SearchSuggestion, index: number) => void;
  selectedIndex: number;
  startIndex: number;
  renderProduct?: boolean;
}

const SearchSection: React.FC<SearchSectionProps> = ({
  title,
  icon,
  suggestions,
  onSuggestionClick,
  selectedIndex,
  startIndex,
  renderProduct = false,
}) => {
  return (
    <div className="p-6 border-t border-gray-100">
      <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-3 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="space-y-2">
        {suggestions.map((suggestion, idx) => {
          const globalIndex = startIndex + idx;
          const isSelected = globalIndex === selectedIndex;

          if (renderProduct && suggestion.type === 'product') {
            return (
              <button
                key={suggestion.id}
                data-suggestion-index={globalIndex}
                onClick={() => onSuggestionClick(suggestion, globalIndex)}
                className={`w-full flex items-center gap-4 p-3 rounded-lg transition-all ${
                  isSelected
                    ? 'bg-gold-50 border-2 border-gold-300'
                    : 'hover:bg-gray-50 border-2 border-transparent'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                {suggestion.thumbnail && (
                  <BackendImage
                    src={suggestion.thumbnail}
                    alt={suggestion.name}
                    className="w-14 h-14 object-cover rounded"
                    fallback="https://via.placeholder.com/300?text=No+Image"
                  />
                )}
                <div className="flex-1 text-left">
                  <div className="font-medium text-navy-900">{suggestion.name}</div>
                  {suggestion.category && (
                    <div className="text-xs text-gray-500">{suggestion.category}</div>
                  )}
                  {suggestion.price && (
                    <div className="text-sm text-gold-600 font-semibold mt-1">
                      ₹{suggestion.price.final.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              </button>
            );
          }

          return (
            <button
              key={suggestion.id}
              data-suggestion-index={globalIndex}
              onClick={() => onSuggestionClick(suggestion, globalIndex)}
              className={`w-full text-left px-4 py-2 rounded-lg transition-all ${
                isSelected
                  ? 'bg-gold-50 border-2 border-gold-300'
                  : 'hover:bg-gray-50 border-2 border-transparent'
              }`}
              role="option"
              aria-selected={isSelected}
            >
              <div className="text-navy-900">{suggestion.name}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
