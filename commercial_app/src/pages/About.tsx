import React from 'react';
import { useShop } from '../context/ShopContext';
import { Button } from '../components/Button';
import { ShieldCheck, Hammer, HeartHandshake, Leaf } from 'lucide-react';
import LifestyleImage from '../assets/images/about_lifestyle.png';
import ArtisansImage from '../assets/images/about_artisans.png';
import PackagingImage from '../assets/images/about_packaging.png';

export const About: React.FC = () => {
  const { navigateTo } = useShop();

  return (
    <div className="pt-24 min-h-screen bg-ivory-50 animate-in fade-in duration-700">
      
      {/* 1. HERO SECTION */}
      <section className="relative py-20 lg:py-32 text-center px-6 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-30">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gold-100 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
            <h1 className="font-serif text-5xl lg:text-7xl font-bold text-navy-900 tracking-tight">
                About <span className="text-gold-foil">RAIYNA</span>
            </h1>
            <div className="w-24 h-0.5 bg-gold-400 mx-auto opacity-60"></div>
            <p className="font-sans text-lg lg:text-2xl text-gray-500 font-light tracking-wide max-w-2xl mx-auto">
                Crafted with purity. Designed with emotion.
            </p>
        </div>
      </section>

      {/* 2. STORY BLOCK */}
      <section className="py-20 max-w-[1600px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Text Side */}
            <div className="order-2 lg:order-1 space-y-8">
                <span className="text-gold-600 uppercase tracking-[0.2em] text-xs font-bold block">Our Story</span>
                <h2 className="font-serif text-4xl lg:text-5xl text-navy-900 leading-tight">
                    Where Tradition Meets <br/> Modern Minimalism.
                </h2>
                <div className="space-y-6 text-gray-600 font-light text-lg leading-relaxed">
                    <p>
                        RAIYNA was born with a simple idea — bring purity, elegance, and meaningful craftsmanship to everyday life. 
                        In a world of fast fashion, we paused to appreciate the timeless allure of 925 Sterling Silver.
                    </p>
                    <p>
                        Every piece is made from ethically sourced materials, handcrafted by artisans with decades of experience in Jaipur and Kolkata.
                        We blend modern minimal design philosophies with the warmth of traditional Indian artistry to create jewelry that feels personal.
                    </p>
                </div>
              
            </div>

            {/* Image Side */}
            <div className="order-1 lg:order-2 relative group">
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden shadow-2xl transform transition-transform duration-700 hover:scale-[1.01]">
                    <img 
                        src={LifestyleImage} 
                        alt="RAIYNA Lifestyle" 
                        className="w-full h-full object-cover"
                    />
                    {/* Floating Frame Effect */}
                    <div className="absolute inset-4 border border-white/20 rounded-sm pointer-events-none"></div>
                </div>
                {/* Decorative Shadow Blur */}
                <div className="absolute -bottom-10 -right-10 w-full h-full bg-gold-200/20 rounded-full blur-3xl -z-10"></div>
            </div>
        </div>
      </section>

      {/* 3. MISSION + VALUES */}
      <section className="py-24 bg-white relative">
         <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Value 1 */}
                <div className="bg-ivory-50 p-10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group border border-gray-100">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
                        <ShieldCheck size={32} className="text-navy-900 group-hover:text-gold-600 transition-colors" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl text-navy-900 mb-4">Purity & Quality</h3>
                    <p className="text-gray-500 font-light leading-relaxed">
                        Every piece is Hallmarked 925 Silver. We rigorously test and authenticate our materials to ensure they remain timeless and tarnish-resistant.
                    </p>
                </div>

                {/* Value 2 */}
                <div className="bg-ivory-50 p-10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group border border-gray-100">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
                        <Hammer size={32} className="text-navy-900 group-hover:text-gold-600 transition-colors" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl text-navy-900 mb-4">Craftsmanship</h3>
                    <p className="text-gray-500 font-light leading-relaxed">
                        Handcrafted by skilled Indian artisans. We preserve age-old techniques while innovating with modern precision casting.
                    </p>
                </div>

                {/* Value 3 */}
                <div className="bg-ivory-50 p-10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group border border-gray-100">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform">
                        <HeartHandshake size={32} className="text-navy-900 group-hover:text-gold-600 transition-colors" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-2xl text-navy-900 mb-4">Trust & Transparency</h3>
                    <p className="text-gray-500 font-light leading-relaxed">
                        We believe in honest pricing and lifetime support. Our polishing services ensure your silver shines forever.
                    </p>
                </div>
            </div>
         </div>
      </section>

      {/* 4. ARTISANS SECTION */}
      <section className="relative h-[600px] flex items-center overflow-hidden">
          <div className="absolute inset-0">
              <img src={ArtisansImage} alt="Artisan working" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-navy-900/70"></div>
          </div>
          
          <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-8">
              <h2 className="font-serif text-4xl lg:text-6xl text-gold-200">Crafted by Master Artisans</h2>
              <p className="text-gray-200 text-lg lg:text-xl font-light leading-relaxed max-w-2xl mx-auto">
                  "Our artisans blend generations of ancient techniques with modern precision, creating pieces that feel personal, heavy with culture, and timeless."
              </p>
              <div className="inline-block border-l-2 border-gold-400 pl-6 text-left mt-8">
                  <p className="text-white font-serif italic text-2xl">"Every piece carries a story — yours."</p>
              </div>
          </div>
      </section>

      {/* 5. SUSTAINABILITY */}
      <section className="py-20 bg-gradient-to-br from-green-50/50 to-ivory-50">
          <div className="max-w-4xl mx-auto px-6 text-center">
              <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-800">
                      <Leaf size={32} strokeWidth={1.5} />
                  </div>
              </div>
              <h2 className="font-serif text-3xl text-navy-900 mb-4">Conscious Luxury</h2>
              <p className="text-gray-600 font-light text-lg">
                  We are committed to the planet. By using recycled silver and eco-conscious, plastic-free packaging, we ensure that beauty doesn't come at the earth's cost.
              </p>
          </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="py-24 px-6">
         <div className="max-w-[1400px] mx-auto bg-navy-900 rounded-2xl overflow-hidden relative shadow-2xl text-center py-20 px-6">
             {/* Abstract BG */}
             <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#d4af37 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
             
             <div className="relative z-10 space-y-8">
                 <h2 className="font-serif text-4xl lg:text-5xl text-white">Discover the RAIYNA Experience</h2>
                 <p className="text-gray-300 font-light text-lg max-w-xl mx-auto">
                     Explore our latest collections and find the piece that speaks to your soul.
                 </p>
                 <Button variant="gold" onClick={() => navigateTo('products')}>Explore Collections</Button>
             </div>
         </div>
      </section>

    </div>
  );
};