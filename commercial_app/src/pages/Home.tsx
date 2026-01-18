
import React from 'react';
import { Hero } from '../components/Hero';
import { FeaturedGrid } from '../components/FeaturedGrid';
import { Collections } from '../components/Collections';
import { GiftStore } from '../components/GiftStore';
import { Newsletter } from '../components/Newsletter';
import { useShop } from '../context/ShopContext';
import TempleBanner from '../assets/images/temple_banner.png';

export const Home: React.FC = () => {
  const { navigateTo } = useShop();

  return (
    <div className="animate-in fade-in duration-500">
      <Hero />
      
      <div className="py-6 lg:py-8 border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
           {['Hallmarked 925 Silver', 'Lifetime Plating Service', 'Easy 7-Day Returns', 'Insured Shipping'].map((feat, idx) => (
             <div key={idx} className="flex items-center justify-center">
               <span className="text-[10px] md:text-[11px] uppercase font-bold tracking-[0.15em] text-gold-600 leading-tight">{feat}</span>
             </div>
           ))}
        </div>
      </div>

      <FeaturedGrid />
      <Collections />
      
      <section className="py-16 lg:py-24 relative overflow-hidden">
         <div className="absolute inset-0">
           <img src={TempleBanner} alt="Temple" className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
         </div>
         <div className="relative max-w-[1920px] mx-auto px-6 lg:px-12 h-full flex items-center min-h-[400px] lg:min-h-[500px]">
            <div className="max-w-xl text-white">
              <span className="text-gold-400 uppercase tracking-widest text-xs font-bold block mb-3 lg:mb-4">Temple Collection</span>
              <h2 className="font-serif text-4xl lg:text-6xl mb-4 lg:mb-6 leading-tight">Sacred Geometry</h2>
              <p className="text-gray-200 font-light text-base lg:text-lg mb-6 lg:mb-8 max-w-md">Bring home prosperity with our pure silver idols of Ganesha, Lakshmi, and Krishna. Handcrafted with devotion.</p>
              <button 
                onClick={() => navigateTo('category', 'Indian God Idols')}
                className="bg-white text-navy-900 px-6 py-3 lg:px-8 lg:py-3 uppercase text-xs font-bold tracking-widest hover:bg-gold-400 hover:text-white transition-colors"
              >
                Shop Idols
              </button>
            </div>
         </div>
      </section>

      <GiftStore />
      <Newsletter />
    </div>
  );
};
