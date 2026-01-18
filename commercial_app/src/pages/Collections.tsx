
import React from 'react';
import { Link } from 'react-router-dom';
import { SPECIAL_COLLECTIONS, OCCASIONS } from '../utils/constants';
import { CATEGORY_METADATA } from '../utils/types';
import { toSlug } from '../utils/slugs';
import { ArrowRight, Sparkles, Gem } from 'lucide-react';

export const Collections: React.FC = () => {
  // Combine all collections we want to show
  const collections = SPECIAL_COLLECTIONS;
  const occasionCollections = OCCASIONS;

  const getMetadata = (name: string) => {
      const key = Object.keys(CATEGORY_METADATA).find(k => k.toLowerCase() === name.toLowerCase()) || name;
      return CATEGORY_METADATA[key] || {
          title: name,
          description: "Explore our exclusive collection.",
          image: "https://picsum.photos/600/800?random=" + Math.floor(Math.random() * 1000)
      };
  };

  return (
    <div className="pt-24 min-h-screen bg-ivory-50 animate-in fade-in duration-700 overflow-x-hidden">
      
      {/* Background Ambience */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-gold-100/40 rounded-full blur-[120px]"></div>
         <div className="absolute bottom-[10%] left-[-10%] w-[35%] h-[35%] bg-blue-50/60 rounded-full blur-[120px]"></div>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 text-center px-6 z-10">
        <div className="max-w-4xl mx-auto space-y-6">
            <span className="inline-flex items-center gap-2 text-gold-600 uppercase tracking-[0.2em] text-xs font-bold bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-gold-200/50 shadow-sm">
                 <Sparkles size={12} /> Curated Series
            </span>
            <h1 className="font-serif text-5xl lg:text-7xl font-bold text-navy-900 tracking-tight leading-tight">
                The Collections
            </h1>
            <p className="font-sans text-lg lg:text-2xl text-gray-500 font-light tracking-wide max-w-2xl mx-auto leading-relaxed">
                Discover pieces that tell a story. Handcrafted with precision, designed for the soul.
            </p>
        </div>
      </section>

      {/* Signature Collections - Grid Layout like About 'Values' but for Images */}
      <div className="relative z-10 max-w-[1600px] mx-auto px-6 lg:px-12 pb-32">
         
         <div className="text-center mb-16 lg:mb-24">
            <h2 className="font-serif text-3xl lg:text-4xl text-navy-900 mb-4">Signature Series</h2>
            <div className="w-16 h-[2px] bg-gold-400 mx-auto opacity-60"></div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
             {collections.map((name, index) => {
                 const meta = getMetadata(name);
                 const slug = toSlug(name);
                 // Alternating layout logic for visual interest if needed, but keeping it clean grid for 'Apple' vibe
                 
                 return (
                     <Link 
                        to={`/shop/all/${slug}`} 
                        key={name}
                        className="group flex flex-col items-center text-center space-y-6"
                     >
                        {/* Image Container with Elegant Hover */}
                        <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-xl transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-2 bg-white">
                             <img 
                                src={meta.image} 
                                alt={meta.title}
                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                            />
                            {/* Inner Border/Glow */}
                            <div className="absolute inset-0 border border-black/5 rounded-2xl pointer-events-none z-20"></div>
                            
                             {/* Overlay for Text Contrast (Subtle) */}
                            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"></div>
                            
                             <div className="absolute bottom-6 left-0 w-full text-white opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0 z-20">
                                <span className="inline-flex items-center gap-2 font-bold tracking-widest text-xs uppercase">
                                    View Collection <ArrowRight size={14} className="text-gold-400" />
                                </span>
                             </div>
                        </div>

                        {/* Text Below Image (Clean, Apple Style spacing) */}
                        <div className="space-y-2 px-4 max-w-sm mx-auto">
                            <h3 className="font-serif text-2xl lg:text-3xl text-navy-900 group-hover:text-gold-600 transition-colors">
                                {meta.title}
                            </h3>
                            <p className="text-gray-500 font-light text-sm lg:text-base leading-relaxed line-clamp-2 min-h-[3rem]">
                                {meta.description}
                            </p>
                        </div>
                     </Link>
                 );
             })}
         </div>
      </div>

      {/* Occasions Section - Alternating Layout with Large Visuals */}
      <section className="relative py-24 bg-white z-10">
         <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
             <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                <div className="max-w-xl">
                    <span className="text-gold-600 uppercase tracking-[0.2em] text-xs font-bold block mb-3">Shop By Moment</span>
                    <h2 className="font-serif text-4xl lg:text-5xl text-navy-900">For Every Occasion</h2>
                </div>
                <div className="hidden md:block">
                     <Link to="/shop" className="text-navy-900 hover:text-gold-600 font-medium border-b border-navy-900 pb-1 hover:border-gold-600 transition-all">View All Products</Link>
                </div>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                 {occasionCollections.map((name, i) => {
                     const meta = getMetadata(name);
                     const slug = toSlug(name);

                     return (
                         <Link 
                            to={`/shop/all/${slug}`} 
                            key={name}
                            className="group relative overflow-hidden rounded-xl aspect-square md:aspect-[4/3] shadow-md hover:shadow-xl transition-all duration-500"
                         >
                             <img 
                                src={meta.image} 
                                alt={meta.title} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                             />
                             <div className="absolute inset-0 bg-navy-900/20 group-hover:bg-navy-900/40 transition-colors duration-500"></div>
                             
                             <div className="absolute inset-0 flex flex-col justify-end p-8">
                                <span className="text-gold-300 text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transform -translate-y-2 group-hover:translate-y-0 transition-all duration-500 delay-100 mb-2">
                                     Explore
                                </span>
                                <div className="flex justify-between items-end">
                                    <h3 className="font-serif text-2xl lg:text-3xl text-white transform group-hover:-translate-y-1 transition-transform duration-500">
                                        {name}
                                    </h3>
                                    <div className="bg-white/20 backdrop-blur-md p-2 rounded-full text-white opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-500">
                                        <ArrowRight size={20} />
                                    </div>
                                </div>
                             </div>
                         </Link>
                     );
                 })}
             </div>
             
             <div className="mt-12 text-center md:hidden">
                 <Link to="/shop" className="inline-block text-navy-900 hover:text-gold-600 font-medium border-b border-navy-900 pb-1 hover:border-gold-600 transition-all">View All Products</Link>
             </div>
         </div>
      </section>

      {/* Decorative Footer Spacer */}
      <div className="h-24 bg-white"></div>
    </div>
  );
};
