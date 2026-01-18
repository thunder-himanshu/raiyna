
import React from 'react';
import { Button } from './Button';
import WorkwearImage from '../assets/images/collection_workwear.png';
import DivineImage from '../assets/images/collection_divine.png';
import { useShop } from '../context/ShopContext';

export const Collections: React.FC = () => {
  const { navigateTo } = useShop();

  return (
    <section className="py-12 lg:py-20 bg-white overflow-hidden">
      {/* Editorial Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:min-h-[600px]">
        <div className="relative h-[400px] lg:h-auto overflow-hidden group">
          <img 
            src={WorkwearImage} 
            alt="Office Wear" 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col justify-center items-start px-6 py-12 lg:px-24 lg:py-16 bg-ivory-50">
          <span className="text-gold-600 uppercase tracking-[0.2em] text-xs font-bold mb-3: lg:mb-4">The Workwear Edit</span>
          <h3 className="font-serif text-3xl lg:text-5xl text-navy-900 mb-4 lg:mb-6 leading-tight">
            Sophistication from<br/>9 to 5.
          </h3>
          <p className="text-gray-600 text-base lg:text-lg font-light leading-relaxed mb-6 lg:mb-8 max-w-md">
            Minimalist silver pieces designed to complement your professional aura. Subtle, elegant, and effortlessly powerful.
          </p>
          <Button variant="outline" onClick={() => navigateTo('category', 'Office Wear')}>Explore Office Wear</Button>
        </div>
      </div>

      {/* Editorial Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:min-h-[600px]">
        <div className="flex flex-col justify-center items-start px-6 py-12 lg:px-24 lg:py-16 bg-navy-900 order-2 lg:order-1">
          <span className="text-gold-400 uppercase tracking-[0.2em] text-xs font-bold mb-3 lg:mb-4">Divine Collection</span>
          <h3 className="font-serif text-3xl lg:text-5xl text-white mb-4 lg:mb-6 leading-tight">
            Blessings Cast in<br/>Pure Silver.
          </h3>
          <p className="text-gray-300 text-base lg:text-lg font-light leading-relaxed mb-6 lg:mb-8 max-w-md">
            Intricately crafted idols and spiritual jewelry. Bring home the divine energy with our hallmarked temple collection.
          </p>
          <Button variant="gold" onClick={() => navigateTo('category', 'Indian God Idols')}>View God Idols</Button>
        </div>
        <div className="relative h-[400px] lg:h-auto overflow-hidden group order-1 lg:order-2">
          <img 
            src={DivineImage} 
            alt="Spiritual Jewelry" 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gold-900/10 mix-blend-overlay"></div>
        </div>
      </div>
    </section>
  );
};
