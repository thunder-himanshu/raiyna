
import React from 'react';
import { useShop } from '../context/ShopContext';
import GiftAnniversary from '../assets/images/gift_anniversary.png';
import GiftBirthday from '../assets/images/gift_birthday.png';
import GiftWedding from '../assets/images/gift_wedding.png';
import GiftCorporate from '../assets/images/gift_corporate.png';

const gifts = [
  { title: "Anniversary", image: GiftAnniversary, filter: "Gifting" },
  { title: "Birthday", image: GiftBirthday, filter: "Gifting" },
  { title: "Wedding", image: GiftWedding, filter: "Wedding" },
  { title: "Corporate", image: GiftCorporate, filter: "Office Wear" },
];

export const GiftStore: React.FC = () => {
  const { navigateTo } = useShop();

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-b from-ivory-50 to-white">
      <div className="max-w-[1920px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 lg:mb-16">
          <div className="max-w-xl">
             <span className="text-gold-600 uppercase tracking-widest text-xs font-bold">The Gift Store</span>
             <h3 className="font-serif text-3xl lg:text-5xl text-navy-900 mt-4">Unwrap Happiness</h3>
             <p className="mt-4 text-gray-500 font-light">Perfectly packaged memories for every occasion.</p>
          </div>
          <button 
            onClick={() => navigateTo('gift-store')}
            className="hidden md:block text-navy-900 uppercase font-bold tracking-widest text-xs border-b border-navy-900 pb-1 hover:text-gold-600 hover:border-gold-600 transition-all"
          >
            View All Gifts
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {gifts.map((gift, idx) => (
            <div 
              key={idx} 
              onClick={() => navigateTo('category', gift.filter)}
              className="relative group cursor-pointer h-80 lg:h-96 rounded-lg overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
            >
              <img 
                src={gift.image} 
                alt={gift.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-transparent flex items-end justify-center pb-8">
                <div className="text-center">
                    <h4 className="text-white font-serif text-2xl mb-2 group-hover:text-gold-200 transition-colors">{gift.title}</h4>
                    <span className="text-gold-300 text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0 block">
                        Shop Now
                    </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Mobile View All Button */}
        <div className="mt-8 text-center md:hidden">
            <button 
                onClick={() => navigateTo('gift-store')}
                className="text-navy-900 uppercase font-bold tracking-widest text-xs border-b border-navy-900 pb-1"
            >
                View All Gifts
            </button>
        </div>
      </div>
    </section>
  );
};
