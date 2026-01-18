
import React, { useState, useRef } from 'react';
import { useShop } from '../context/ShopContext';
import { Button } from '../components/Button';
import { 
  Gift, Heart, Calendar, Briefcase, Star, 
  ChevronRight, ChevronLeft, PenTool, Check, 
  Package
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import GiftStoreHero from '../assets/images/gift_store_hero.png';
import GiftAnniversary from '../assets/images/gift_anniversary.png';
import GiftBirthday from '../assets/images/gift_birthday.png';
import GiftWedding from '../assets/images/gift_wedding.png';
import GiftBaby from '../assets/images/gift_baby.png';
import GiftCorporate from '../assets/images/gift_corporate.png';
import FestiveImage from '../assets/images/collection_divine.png';
import GiftEngraving from '../assets/images/gift_engraving.png';
import PackagingImage from '../assets/images/about_packaging.png';

export const GiftStorePage: React.FC = () => {
  const { navigateTo, products } = useShop();
  const [engravingText, setEngravingText] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Scroll function for carousel
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = 350; // Width of card + gap
      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Mock Data for Occasions
  const occasions = [
    { title: "Anniversary", image: GiftAnniversary, subtitle: "Celebrate milestones" },
    { title: "Birthday", image: GiftBirthday, subtitle: "Make their day shine" },
    { title: "Wedding", image: GiftWedding, subtitle: "Eternal blessings" },
    { title: "Baby Gifts", image: GiftBaby, subtitle: "Welcome the little one" },
    { title: "Corporate", image: GiftCorporate, subtitle: "Professional elegance" },
    { title: "Festive", image: FestiveImage, subtitle: "Traditional joy" },
  ];

  // Navigation Handler for Occasions
  const handleOccasionClick = (title: string) => {
    switch(title) {
        case "Anniversary":
        case "Birthday":
            navigateTo('category', 'Gifting');
            break;
        case "Wedding":
            navigateTo('category', 'Wedding');
            break;
        case "Baby Gifts":
            navigateTo('category', 'Kids');
            break;
        case "Corporate":
            navigateTo('category', 'Office Wear');
            break;
        case "Festive":
            navigateTo('category', 'Festival Collection');
            break;
        default:
            navigateTo('products');
    }
  };

  // Mock Bundles
  const bundles = [
    { title: "The Elegant Set", price: 8999, image: GiftWedding, desc: "Necklace + Earring Pair" },
    { title: "Corporate Elite", price: 4499, image: GiftCorporate, desc: "Silver Pen + Coin" },
    { title: "Divine Hamper", price: 12999, image: FestiveImage, desc: "Ganesha Idol + Diya" },
  ];

  const faqs = [
    { q: "Delivery Timelines for Gifts", a: "Standard delivery takes 3-5 days. Express shipping is available at checkout for 24-48 hour delivery in metro cities." },
    { q: "Is Gift Wrapping available?", a: "Yes! Every order from the Gift Store comes in our signature premium packaging with a handwritten note card option." },
    { q: "Engraving Details", a: "Personalized engraving adds 2-3 business days to the processing time. Character limits apply based on product size." },
  ];

  return (
    <div className="pt-24 min-h-screen bg-ivory-50 animate-in fade-in duration-500">
      
      {/* 1. HERO BANNER */}
      <section className="relative h-[85vh] w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={GiftStoreHero} alt="Gifting Background" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy-900/40"></div>
        </div>

        <div className="relative z-10 w-full max-w-7xl px-6">
          <div className="max-w-2xl mx-auto text-center bg-white/10 backdrop-blur-xl border border-white/20 p-12 rounded-2xl shadow-2xl">
            <span className="text-gold-400 uppercase tracking-[0.2em] text-xs font-bold block mb-4">The Art of Gifting</span>
            <h1 className="font-serif text-5xl lg:text-7xl text-white mb-6 drop-shadow-md">
              RAIYNA <span className="text-gold-foil">Gift Store</span>
            </h1>
            <p className="text-gray-100 font-light text-lg lg:text-xl mb-10 leading-relaxed">
              Timeless sterling silver gifts, crafted to turn moments into memories.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" onClick={() => navigateTo('category', 'Her')}>Shop Gifts for Her</Button>
              <Button variant="outline" className="text-white border-white hover:bg-white hover:text-navy-900" onClick={() => navigateTo('category', 'Him')}>Shop Gifts for Him</Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OCCASION CARDS (Updated Premium Design) */}
      <section className="py-24 max-w-[1920px] mx-auto px-6 lg:px-12">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl text-navy-900">Shop by Occasion</h2>
          <div className="w-24 h-0.5 bg-gold-400 mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {occasions.map((occ, idx) => (
            <div 
              key={idx} 
              className="group relative h-[450px] rounded-2xl overflow-hidden cursor-pointer transition-all duration-700 hover:-translate-y-3 shadow-[0_10px_30px_rgba(0,0,0,0.1)] hover:shadow-[0_30px_60px_rgba(17,34,64,0.3)]"
              onClick={() => handleOccasionClick(occ.title)}
            >
              {/* Image with Depth of Field Simulation */}
              <img 
                src={occ.image} 
                alt={occ.title} 
                className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110 blur-[0px] group-hover:blur-[1px]" 
              />
              
              {/* Gradient Overlay - Subtle top to bottom for text visibility */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-navy-900/10 to-navy-900/90 opacity-80 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Glassmorphism Hover Overlay (adds texture) */}
              <div className="absolute inset-0 bg-navy-900/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

              {/* Content Container */}
              <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col items-start transform transition-transform duration-500">
                
                {/* Subtitle */}
                <p className="font-sans text-gold-200 text-xs uppercase tracking-[0.2em] font-medium mb-3 opacity-80 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-500 delay-100">
                  {occ.subtitle}
                </p>
                
                {/* Title */}
                <h3 className="font-serif text-3xl lg:text-4xl text-white mb-4 drop-shadow-lg relative group-hover:text-gold-100 transition-colors duration-500">
                  {occ.title}
                  {/* Animated Gold Underline */}
                  <span className="absolute -bottom-2 left-0 w-12 h-[2px] bg-gold-400 transition-all duration-500 group-hover:w-full"></span>
                </h3>

                {/* CTA Button - Floating Matte Gold Circle */}
                <div className="absolute bottom-8 right-8 w-14 h-14 rounded-full bg-gold-500/20 backdrop-blur-md border border-gold-400/50 flex items-center justify-center text-gold-100 shadow-lg transition-all duration-500 group-hover:bg-gold-500 group-hover:text-white group-hover:scale-110">
                   <ChevronRight size={24} strokeWidth={1.5} className="group-hover:translate-x-1 transition-transform duration-300" />
                </div>

              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TOP GIFT PICKS CAROUSEL */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-[1920px] mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-end mb-12">
             <div>
               <span className="text-gold-600 uppercase tracking-widest text-xs font-bold">Most Loved</span>
               <h2 className="font-serif text-4xl text-navy-900 mt-2">Top Gift Picks</h2>
             </div>
             <div className="flex gap-2">
                <button 
                  onClick={() => scrollCarousel('left')}
                  className="p-3 border border-gray-200 rounded-full hover:border-navy-900 hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={() => scrollCarousel('right')}
                  className="p-3 border border-gray-200 rounded-full hover:border-navy-900 hover:bg-gray-50 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
             </div>
          </div>
          
          {/* Horizontal Scroll Container */}
          <div 
            ref={carouselRef}
            className="flex gap-8 overflow-x-auto pb-12 snap-x custom-scrollbar scroll-smooth"
          >
            {products.slice(0, 6).map((product) => (
              <div key={product.id} className="min-w-[280px] md:min-w-[350px] snap-start">
                 <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. GIFT BUNDLES */}
      <section className="py-24 bg-ivory-100">
         <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <h2 className="font-serif text-4xl text-navy-900 text-center mb-16">Curated Gift Bundles</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
               {bundles.map((bundle, idx) => (
                  <div key={idx} className="bg-white p-6 rounded-sm shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100">
                     <div className="aspect-square bg-gray-100 mb-6 overflow-hidden relative group">
                        <img src={bundle.image} alt={bundle.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute top-4 right-4 bg-navy-900 text-white text-xs font-bold px-3 py-1 uppercase tracking-widest">
                           Set
                        </div>
                     </div>
                     <h3 className="font-serif text-2xl text-navy-900 mb-2">{bundle.title}</h3>
                     <p className="text-gray-500 text-sm mb-4">{bundle.desc}</p>
                     <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                        <span className="font-bold text-lg text-navy-900">₹{bundle.price.toLocaleString('en-IN')}</span>
                        <Button variant="outline" className="py-2 px-4 text-xs">View Set</Button>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* 5. PERSONALIZATION */}
      <section className="py-24 relative overflow-hidden bg-navy-900">
         <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#d4af37 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
         
         <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
               <span className="text-gold-400 uppercase tracking-widest text-xs font-bold block">Make It Yours</span>
               <h2 className="font-serif text-4xl lg:text-5xl text-white leading-tight">Personalize Your Gift</h2>
               <p className="text-gray-300 font-light text-lg">
                  Add a name, date, or special message to our engravable collection. A small touch that means the world.
               </p>
               
               <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-xl space-y-6">
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-gold-200">Engraving Text</label>
                     <div className="relative">
                        <input 
                          type="text" 
                          maxLength={15}
                          value={engravingText}
                          onChange={(e) => setEngravingText(e.target.value)}
                          placeholder="E.g. Love, Aman" 
                          className="w-full bg-navy-800/50 border border-gray-600 text-white px-4 py-3 rounded-md focus:border-gold-400 focus:outline-none font-serif text-lg tracking-wide placeholder-gray-500"
                        />
                        <PenTool className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                     </div>
                     <p className="text-xs text-gray-400 flex justify-between">
                        <span>Max 15 characters</span>
                        <span>{engravingText.length}/15</span>
                     </p>
                  </div>
                  
                  {engravingText && (
                     <div className="bg-white p-4 rounded text-center">
                        <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Preview on Ring</p>
                        <p className="font-serif italic text-2xl text-navy-900">"{engravingText}"</p>
                     </div>
                  )}

                  <Button variant="gold" fullWidth>Shop Engravable Jewelry</Button>
               </div>
            </div>

            <div className="relative h-[600px] rounded-lg overflow-hidden shadow-2xl border-4 border-white/10">
               <img src={GiftEngraving} alt="Engraving" className="w-full h-full object-cover opacity-80" />
               <div className="absolute inset-0 bg-gradient-to-t from-navy-900 to-transparent"></div>
            </div>
         </div>
      </section>

      {/* 6. FILTER SECTION (Visual Only) */}
      <section className="py-12 border-b border-gray-100">
         <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center gap-4 lg:gap-8">
            <button 
                onClick={() => navigateTo('products')}
                className="px-6 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gold-400 hover:text-gold-600 hover:bg-gold-50 transition-all font-medium uppercase tracking-wide"
            >
                Under ₹2,000
            </button>
            <button 
                onClick={() => navigateTo('category', 'Him')}
                className="px-6 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gold-400 hover:text-gold-600 hover:bg-gold-50 transition-all font-medium uppercase tracking-wide"
            >
                For Him
            </button>
            <button 
                onClick={() => navigateTo('category', 'Her')}
                className="px-6 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gold-400 hover:text-gold-600 hover:bg-gold-50 transition-all font-medium uppercase tracking-wide"
            >
                For Her
            </button>
            <button 
                onClick={() => navigateTo('category', 'Sterling Silver Coins')}
                className="px-6 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gold-400 hover:text-gold-600 hover:bg-gold-50 transition-all font-medium uppercase tracking-wide"
            >
                Silver Coins
            </button>
            <button 
                onClick={() => navigateTo('category', 'Indian God Idols')}
                className="px-6 py-3 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gold-400 hover:text-gold-600 hover:bg-gold-50 transition-all font-medium uppercase tracking-wide"
            >
                Idols
            </button>
         </div>
      </section>

      {/* 7. PACKAGING SHOWCASE */}
      <section className="py-24 bg-white">
         <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
             <div className="relative group">
                <div className="aspect-[4/3] bg-navy-50 rounded-lg overflow-hidden">
                   <img src={PackagingImage} alt="Packaging" className="w-full h-full object-cover" />
                </div>
             </div>
             <div className="space-y-8">
                <div className="w-16 h-16 bg-navy-900 rounded-full flex items-center justify-center text-gold-400 mb-6">
                   <Package size={32} strokeWidth={1.5} />
                </div>
                <h2 className="font-serif text-4xl lg:text-5xl text-navy-900 leading-tight">Wrapped in Luxury.</h2>
                <div className="w-20 h-1 bg-gold-400"></div>
                <p className="text-gray-600 font-light text-lg leading-relaxed">
                   The anticipation of opening a gift is just as important as the gift itself. 
                   Every RAIYNA order arrives in our signature navy and gold box, cushioned in velvet, 
                   complete with an authenticity certificate and a blank card for your handwritten note.
                </p>
                <ul className="space-y-4 pt-4">
                   <li className="flex items-center gap-4 text-navy-900">
                      <Check className="text-gold-500" size={20} /> Premium Hardcover Box
                   </li>
                   <li className="flex items-center gap-4 text-navy-900">
                      <Check className="text-gold-500" size={20} /> Velvet Pouch Protection
                   </li>
                   <li className="flex items-center gap-4 text-navy-900">
                      <Check className="text-gold-500" size={20} /> Personalized Note Card
                   </li>
                </ul>
             </div>
         </div>
      </section>

      {/* 8. FAQ */}
      <section className="py-24 bg-ivory-50">
         <div className="max-w-3xl mx-auto px-6">
            <h2 className="font-serif text-3xl text-center text-navy-900 mb-12">Gifting FAQs</h2>
            <div className="space-y-4">
               {faqs.map((item, idx) => (
                  <div key={idx} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                     <button 
                       className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                       onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                     >
                        <span className="font-serif text-lg text-navy-900">{item.q}</span>
                        <ChevronRight size={20} className={`text-gray-400 transition-transform duration-300 ${activeFaq === idx ? 'rotate-90' : ''}`} />
                     </button>
                     <div className={`px-6 transition-all duration-300 overflow-hidden ${activeFaq === idx ? 'max-h-40 py-5 opacity-100' : 'max-h-0 py-0 opacity-0'}`}>
                        <p className="text-gray-600 font-light">{item.a}</p>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* 9. CTA BANNER */}
      <section className="py-24 bg-gradient-to-r from-navy-900 via-blue-900 to-navy-900 text-center relative overflow-hidden">
          <div className="absolute inset-0">
             <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          </div>
          <div className="relative z-10 max-w-4xl mx-auto px-6 space-y-8">
             <h2 className="font-serif text-4xl lg:text-5xl text-gold-200">Make Every Occasion Special</h2>
             <p className="text-gray-300 font-light text-xl">Find the perfect token of love today.</p>
             <Button variant="gold" className="px-12 py-4 text-sm" onClick={() => navigateTo('products')}>Explore All Gifts</Button>
          </div>
      </section>

    </div>
  );
};
