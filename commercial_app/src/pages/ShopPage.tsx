
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { FilterDrawer } from '../components/FilterDrawer';
import { Product } from '../utils/types';
import { Filter, ChevronDown, Loader2, Check } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useProducts } from '../hooks/useProducts';
import { SEO } from '../components/SEO';
import { fromSlug } from '../utils/slugs';
import { detectFilterType } from '../utils/filterHelpers';
import { useFilters } from '../hooks/useFilters';
import { applyFilters, sortProducts } from '../utils/filterLogic';
import { OCCASION_CONFIGS, PRICE_RANGE_OPTIONS } from '../types/filters';

export const ShopPage: React.FC = () => {
  const { gender, category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // URL Param State
  const page = Number(searchParams.get('page')) || 1;
  const sort = searchParams.get('sort') || 'featured';
  const minPrice = searchParams.get('min_price') ? Number(searchParams.get('min_price')) : undefined;
  const maxPrice = searchParams.get('max_price') ? Number(searchParams.get('max_price')) : undefined;
  const material = searchParams.get('material') || undefined;
  
  // Occasion and Collection from query params (from mega menu)
  const queryOccasion = searchParams.get('occasion') || undefined;
  const queryCollection = searchParams.get('collection') || undefined;

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  
  // Multi-select filter management
  const { filters, toggleOccasion, togglePriceRange, clearFilters, hasActiveFilters } = useFilters();
  
  // Detect filter type (occasion, special_collection, or jewellery_type)
  const filterInfo = category ? detectFilterType(category) : null;
  
  // Fetch Data with smart filter detection
  // Priority: URL params (gender/category) > Query params (occasion/collection)
  const { data, isLoading, isError } = useProducts({
    gender,
    category: filterInfo?.type === 'jewellery_type' ? category : undefined,
    occasion: queryOccasion || (filterInfo?.type === 'occasion' ? filterInfo.value : undefined),
    special_collection: queryCollection || (filterInfo?.type === 'special_collection' ? filterInfo.value : undefined),
    page,
    limit: 12,
    sort,
    minPrice,
    maxPrice,
    material
  });

  const products = data?.data?.products || [];
  const pagination = data?.data?.pagination;
  
  // Apply client-side multi-select filtering and sorting with memoization
  const filteredAndSortedProducts = useMemo(() => {
    // First apply filters
    const filtered = applyFilters(products, filters);
    // Then apply sorting to filtered results
    return sortProducts(filtered, sort);
  }, [products, filters, sort]);

  // Debug logging
  console.log('🔍 ShopPage Debug:', {
    rawData: data,
    products,
    productsCount: products.length,
    isLoading,
    isError,
    gender,
    category,
    filterInfo
  });

  // Metadata
  const pageTitle = useMemo(() => {
    let title = "Shop";
    if (gender && gender !== 'all') title += ` ${fromSlug(gender)}`;
    if (category) {
      const filterInfo = detectFilterType(category);
      title += ` ${filterInfo.value}`;
    }
    return title;
  }, [gender, category]);

  // Click Outside Sort
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const updateSort = (newSort: string) => {
      setSearchParams(prev => {
          prev.set('sort', newSort);
          prev.set('page', '1'); // Reset page
          return prev;
      });
      setIsSortOpen(false);
  };

  const getSortLabel = () => {
    switch(sort) {
        case 'price-low-high': return 'Price: Low to High';
        case 'price-high-low': return 'Price: High to Low';
        case 'newest': return 'Newest Arrivals';
        default: return 'Featured';
    }
  };

  // Render Logic
  if (isError) {
      return (
          <div className="pt-24 min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
              <h2 className="font-serif text-2xl text-navy-900 mb-2">Oops! Something went wrong.</h2>
              <p className="text-gray-600 mb-6">We couldn't load the products. Please try again.</p>
              <button 
                onClick={() => window.location.reload()} 
                className="bg-navy-900 text-white px-6 py-2 rounded uppercase tracking-widest text-sm"
              >
                  Retry
              </button>
          </div>
      );
  }

  return (
    <div className="pt-20 min-h-screen bg-ivory-50 animate-in fade-in duration-700">
      <SEO title={pageTitle} description={`Browse our collection of ${pageTitle} at RAIYNA.`} />
      
      <QuickViewModal 
        product={quickViewProduct} 
        isOpen={!!quickViewProduct} 
        onClose={() => setQuickViewProduct(null)} 
      />
      
      <FilterDrawer 
        isOpen={isFilterOpen} 
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        onToggleOccasion={toggleOccasion}
        onTogglePriceRange={togglePriceRange}
        onClearFilters={clearFilters}
      />

      {/* Hero Banner - Simply shows Title for now, can remain static or be dynamic */}
      <section className="relative h-[200px] lg:h-[300px] overflow-hidden flex items-center justify-center text-center bg-navy-900 text-white">
         <div className="relative z-10 max-w-2xl px-6 space-y-4">
             <h1 className="font-serif text-4xl lg:text-5xl drop-shadow-lg capitalize">{pageTitle}</h1>
             <div className="w-16 h-0.5 bg-gold-400 mx-auto"></div>
         </div>
      </section>

      {/* Filter Bar */}
      <div className="border-b border-gray-200 bg-white sticky top-20 z-20 shadow-sm">
          <div className="max-w-[1920px] mx-auto px-6 lg:px-12 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="w-full sm:w-auto">
                 <Breadcrumbs />
              </div>
              
              <div className="flex items-center gap-6">
                 <button 
                   onClick={() => setIsFilterOpen(true)}
                   className="lg:hidden flex items-center gap-2 text-navy-900 font-bold uppercase text-xs tracking-widest hover:text-gold-600 transition-colors"
                 >
                    <Filter size={16} /> Filters
                 </button>
                 
                 <div className="hidden lg:block h-4 w-[1px] bg-gray-300"></div>
                 
                 <div className="relative" ref={sortRef}>
                    <button 
                        onClick={() => setIsSortOpen(!isSortOpen)}
                        className="flex items-center gap-2 text-navy-900 font-bold uppercase text-xs tracking-widest cursor-pointer hover:text-gold-600 group"
                    >
                        Sort by: {getSortLabel()} 
                        <ChevronDown size={14} className={`text-gray-400 group-hover:text-gold-600 transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isSortOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white shadow-xl rounded-md border border-gray-100 py-2 z-30 animate-in fade-in zoom-in-95 duration-200">
                            {[
                                { label: 'Featured', value: 'featured' },
                                { label: 'Newest Arrivals', value: 'newest' },
                                { label: 'Price: Low to High', value: 'price-low-high' },
                                { label: 'Price: High to Low', value: 'price-high-low' },
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => updateSort(option.value)}
                                    className={`w-full text-left px-4 py-3 text-xs uppercase tracking-wider transition-colors ${sort === option.value ? 'font-bold text-navy-900 bg-gray-50' : 'text-gray-600 hover:bg-ivory-50 hover:text-gold-600'}`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    )}
                 </div>
              </div>
          </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1920px] mx-auto px-6 lg:px-12 py-12 flex flex-col lg:flex-row gap-12">
         
         {/* Sidebar Filters */}
         <aside className="lg:w-64 flex-shrink-0 space-y-8 hidden lg:block sticky top-40 h-fit self-start">
             <div>
               <h4 className="font-serif text-lg text-navy-900 border-b border-gray-200 pb-2 mb-4">Occasion</h4>
               <ul className="space-y-3 text-sm text-gray-600">
                  {OCCASION_CONFIGS.map((config) => {
                     const isSelected = filters.occasions.includes(config.slug);
                     return (
                        <li 
                           key={config.slug}
                           onClick={() => toggleOccasion(config.slug)} 
                           className={`hover:text-gold-600 cursor-pointer flex items-center gap-2 group transition-colors ${isSelected ? 'text-gold-600 font-bold' : ''}`}
                        >
                           <div className={`w-4 h-4 border ${isSelected ? 'border-gold-600 bg-gold-600' : 'border-gray-300'} rounded-sm group-hover:border-gold-400 flex items-center justify-center transition-colors`}>
                              {isSelected && <Check size={12} className="text-white" />}
                           </div>
                           <span>{config.label}</span>
                        </li>
                     );
                  })}
               </ul>
             </div>

             <div>
               <h4 className="font-serif text-lg text-navy-900 border-b border-gray-200 pb-2 mb-4">Price</h4>
               <ul className="space-y-3 text-sm text-gray-600">
                  {PRICE_RANGE_OPTIONS.map((range) => {
                     const isSelected = filters.priceRanges.includes(range.key);
                     return (
                        <li 
                           key={range.key}
                           onClick={() => togglePriceRange(range.key)} 
                           className={`hover:text-gold-600 cursor-pointer flex items-center gap-2 group transition-colors ${isSelected ? 'text-gold-600 font-bold' : ''}`}
                        >
                           <div className={`w-4 h-4 border ${isSelected ? 'border-gold-600 bg-gold-600' : 'border-gray-300'} rounded-sm group-hover:border-gold-400 flex items-center justify-center transition-colors`}>
                              {isSelected && <Check size={12} className="text-white" />}
                           </div>
                           <span>{range.label}</span>
                        </li>
                     );
                  })}
               </ul>
               {hasActiveFilters && (
                   <button onClick={clearFilters} className="text-xs text-red-500 mt-4 hover:underline font-medium">Clear All Filters</button>
               )}
             </div>
         </aside>

         {/* Product Grid */}
         <div className="flex-1">
             {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="animate-spin text-gold-500" size={48} />
                </div>
             ) : products.length > 0 ? (
                 <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
                        {filteredAndSortedProducts.map((product) => (
                            <ProductCard 
                                key={product._id || product.id} 
                                product={{...product, id: product._id || product.id}} // Normalize ID
                                onQuickView={setQuickViewProduct}
                            />
                        ))}
                    </div>
                    
                    {/* Pagination - Simplified */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className="flex justify-center mt-12 gap-2">
                            <button 
                                disabled={!pagination.hasPrevPage}
                                onClick={() => setSearchParams(prev => { prev.set('page', String(page - 1)); return prev; })}
                                className="px-4 py-2 border border-gray-300 disabled:opacity-50 text-sm uppercase tracking-wide hover:bg-gray-50 transition-colors"
                            >
                                Previous
                            </button>
                            <span className="px-4 py-2 text-sm font-medium flex items-center">
                                Page {pagination.currentPage} of {pagination.totalPages}
                            </span>
                             <button 
                                disabled={!pagination.hasNextPage}
                                onClick={() => setSearchParams(prev => { prev.set('page', String(page + 1)); return prev; })}
                                className="px-4 py-2 border border-gray-300 disabled:opacity-50 text-sm uppercase tracking-wide hover:bg-gray-50 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
             ) : (
                <div className="py-20 text-center">
                    <h3 className="font-serif text-2xl text-navy-900 mb-4">No products found.</h3>
                    <p className="text-gray-500 mb-8">Try adjusting your filters or browsing a different category.</p>
                    <button onClick={() => navigate('/shop')} className="text-gold-600 underline hover:text-gold-700">View All Products</button>
                </div>
             )}
         </div>
      </div>
    </div>
  );
};
