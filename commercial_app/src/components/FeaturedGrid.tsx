import React from 'react';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from './ProductCard';

export const FeaturedGrid: React.FC = () => {
  const { data, isLoading } = useProducts({ limit: 4, sort: 'newest' });
  
  if (isLoading || !data?.data?.products) {
      return <div className="py-24 text-center">Loading collections...</div>;
  }

  const displayProducts = data.data.products.slice(0, 4);

  return (
    <section className="py-16 lg:py-24 bg-ivory-50 px-6 lg:px-12 max-w-[1920px] mx-auto">
      <div className="text-center mb-10 lg:mb-16 space-y-4">
        <span className="text-gold-600 uppercase tracking-widest text-xs font-bold">Curated For You</span>
        <h3 className="font-serif text-3xl lg:text-5xl text-navy-900">Trending Essentials</h3>
        <div className="w-24 h-0.5 bg-gold-400 mx-auto mt-6"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
        {displayProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};