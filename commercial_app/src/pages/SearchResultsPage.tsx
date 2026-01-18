import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, ChevronDown, Loader2 } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import client from '../api/client';
import { JewelleryProduct } from '../types/product.types';
import { trackSearchQuery } from '../utils/analytics';

interface SearchResultsData {
  products: JewelleryProduct[];
  categories: Array<{ name: string; slug: string; count: number }>;
  occasions: Array<{ name: string; slug: string; count: number }>;
  totalResults: number;
  query: string;
}

/**
 * Full Search Results Page
 * - SEO-friendly with meta tags
 * - Filter options
 * - Pagination ready
 * - Sort options
 * - Breadcrumb navigation
 */
export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'relevance';

  const [results, setResults] = useState<SearchResultsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  /**
   * Fetch search results
   */
  useEffect(() => {
    if (!query) {
      navigate('/');
      return;
    }

    const fetchResults = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await client.get('/search/results', {
          params: {
            q: query,
            sort: sortBy,
          },
        });

        setResults(response.data);
        trackSearchQuery(query, response.data.totalResults || 0);
      } catch (err: any) {
        console.error('Search results error:', err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [query, sortBy, navigate]);

  /**
   * Update page title for SEO
   */
  useEffect(() => {
    if (query) {
      document.title = `Search results for "${query}" | RAIYNA`;
    }
  }, [query]);

  /**
   * Handle sort change
   */
  const handleSortChange = (newSort: string) => {
    searchParams.set('sort', newSort);
    setSearchParams(searchParams);
  };

  /**
   * Handle filter click
   */
  const handleFilterClick = (type: 'category' | 'occasion', slug: string) => {
    // Navigate to shop page with filter
    navigate(`/shop?${type}=${slug}&q=${encodeURIComponent(query)}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-center py-20">
            <Loader2 size={48} className="text-gold-500 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center py-20">
            <h2 className="text-2xl font-serif text-navy-900 mb-4">
              Something went wrong
            </h2>
            <p className="text-gray-600 mb-8">
              We couldn't complete your search. Please try again.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gold-500 text-white rounded-lg hover:bg-gold-600 transition-colors"
            >
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasResults = results && results.totalResults > 0;

  return (
    <div className="min-h-screen pt-32 pb-16">
      {/* SEO meta tags */}
      <meta name="description" content={`Search results for ${query} on RAIYNA`} />
      <meta name="robots" content="noindex, follow" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Breadcrumb */}
        <nav className="mb-8 text-sm text-gray-600" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2">
            <li>
              <button
                onClick={() => navigate('/')}
                className="hover:text-gold-600 transition-colors"
              >
                Home
              </button>
            </li>
            <li>/</li>
            <li className="text-navy-900 font-medium">
              Search results for "{query}"
            </li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-serif text-navy-900 mb-2">
            Search Results
          </h1>
          <p className="text-lg text-gray-600">
            {hasResults ? (
              <>
                Found <span className="font-bold text-navy-900">{results.totalResults}</span> results
                for "<span className="font-medium">{query}</span>"
              </>
            ) : (
              <>No results found for "{query}"</>
            )}
          </p>
        </div>

        {hasResults ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Filters */}
            <aside className="lg:col-span-1">
              <div className="sticky top-32">
                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-lg mb-4"
                >
                  <span className="flex items-center gap-2 font-medium text-navy-900">
                    <Filter size={18} />
                    Filters
                  </span>
                  <ChevronDown
                    size={18}
                    className={`transition-transform ${showFilters ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Filters */}
                <div
                  className={`space-y-6 ${
                    showFilters ? 'block' : 'hidden lg:block'
                  }`}
                >
                  {/* Categories */}
                  {results.categories && results.categories.length > 0 && (
                    <div>
                      <h3 className="text-sm uppercase tracking-widest text-gray-400 font-bold mb-3">
                        Categories
                      </h3>
                      <div className="space-y-2">
                        {results.categories.map((cat) => (
                          <button
                            key={cat.slug}
                            onClick={() => handleFilterClick('category', cat.slug)}
                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between group"
                          >
                            <span className="text-gray-700 group-hover:text-navy-900">
                              {cat.name}
                            </span>
                            <span className="text-xs text-gray-400">{cat.count}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Occasions */}
                  {results.occasions && results.occasions.length > 0 && (
                    <div>
                      <h3 className="text-sm uppercase tracking-widest text-gray-400 font-bold mb-3">
                        Occasions
                      </h3>
                      <div className="space-y-2">
                        {results.occasions.map((occ) => (
                          <button
                            key={occ.slug}
                            onClick={() => handleFilterClick('occasion', occ.slug)}
                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between group"
                          >
                            <span className="text-gray-700 group-hover:text-navy-900">
                              {occ.name}
                            </span>
                            <span className="text-xs text-gray-400">{occ.count}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* Results Grid */}
            <main className="lg:col-span-3">
              {/* Sort Options */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-gray-600">
                  Showing {results.products.length} of {results.totalResults} products
                </p>
                <div className="flex items-center gap-2">
                  <label htmlFor="sort" className="text-sm text-gray-600">
                    Sort by:
                  </label>
                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                    <option value="popular">Most Popular</option>
                  </select>
                </div>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Placeholder */}
              {/* TODO: Add pagination when backend supports it */}
            </main>
          </div>
        ) : (
          // Empty State
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search size={32} className="text-gray-400" />
            </div>
            <h2 className="text-2xl font-serif text-navy-900 mb-4">
              No products found
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              We couldn't find any products matching "<strong>{query}</strong>". Try
              searching with different keywords or browse our collections.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate('/shop')}
                className="px-6 py-3 bg-gold-500 text-white rounded-lg hover:bg-gold-600 transition-colors"
              >
                Browse All Products
              </button>
              <button
                onClick={() => navigate('/collections')}
                className="px-6 py-3 border border-gray-300 text-navy-900 rounded-lg hover:border-gold-500 hover:text-gold-600 transition-colors"
              >
                View Collections
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
