
import React from 'react';
import { Button } from './Button';
import HeroImage from '../assets/images/hero_main.png';
import { useShop } from '../context/ShopContext';

export const Hero: React.FC = () => {
  const { navigateTo } = useShop();

  return (
    <section className="relative w-full min-h-[85vh] lg:h-[95vh] overflow-hidden bg-navy-900 flex items-center">
      {/* Background Image with subtle parallax scaling via CSS (can be enhanced with JS) */}
      <div className="absolute inset-0">
        <img 
          src={HeroImage} 
          alt="Luxury Jewelry" 
          className="w-full h-full object-cover object-center opacity-60 scale-105 animate-[kenburns_30s_ease-in-out_infinite_alternate]"
        />
        <style>{`
          @keyframes kenburns {
            0% { transform: scale(1.05); }
            100% { transform: scale(1.15); }
          }
        `}</style>
      </div>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-900/90 via-navy-900/40 to-transparent" />

      {/* Content */}
      <div className="relative w-full max-w-[1920px] mx-auto px-6 lg:px-12 z-10 pt-20 lg:pt-0">
        <div className="max-w-xl lg:max-w-2xl space-y-6 lg:space-y-8 fade-in-up text-center lg:text-left mx-auto lg:mx-0">
          <span className="text-gold-400 tracking-[0.2em] text-xs lg:text-sm font-bold uppercase block mb-2">
            The Royal Heritage Collection
          </span>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif text-white leading-tight">
            Timeless 925 Silver.<br/>
            <span className="italic font-light text-gray-300">Crafted to Shine.</span>
          </h2>
          <p className="text-gray-300 text-base md:text-lg font-light max-w-md mx-auto lg:mx-0 leading-relaxed">
            Hallmarked precision meets ethical sourcing. Discover sterling silver designs curated for your most precious moments.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start">
            <Button variant="gold" onClick={() => navigateTo('category', 'Her')} className="w-full sm:w-auto">Shop Women</Button>
            <Button variant="outline" className="text-white border-white hover:bg-white hover:text-navy-900 w-full sm:w-auto" onClick={() => navigateTo('category', 'Him')}>
              Shop Men
            </Button>
          </div>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-white/50 animate-bounce hidden lg:block">
        <span className="text-[10px] uppercase tracking-widest">Scroll</span>
      </div>
    </section>
  );
};
