
import React, { useState, useEffect } from 'react';
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown, ChevronRight, LogOut } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../hooks/useNavigation';
import { OCCASIONS, SPECIAL_COLLECTIONS } from '../utils/constants';
import { toSlug } from '../utils/slugs';
import { SearchOverlay } from './SearchOverlay';

interface NavigationItem {
  label: string;
  slug: string;
}

interface NavigationGroup {
  label: string;
  slug: string;
  items: NavigationItem[];
}

export const Header: React.FC = () => {
  const { data: navigation = [] } = useNavigation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDesktopMenu, setActiveDesktopMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedSection, setMobileExpandedSection] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  const { cart, isCartLoading } = useShop();
  const { isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Use backend cart count if available, otherwise calculate from local cart
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Scroll Effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock Body Scroll
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [mobileMenuOpen]);

  // Close menus on route change
  useEffect(() => {
      setMobileMenuOpen(false);
      setActiveDesktopMenu(null);
      setIsSearchOpen(false);
  }, [location]);

  const toggleMobileSection = (section: string) => {
    setMobileExpandedSection(mobileExpandedSection === section ? null : section);
  };


  return (
    <>
      {/* --- HEADER BAR --- */}
      <header 
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          isScrolled || isSearchOpen
            ? 'glass-nav h-20 shadow-sm' 
            : 'h-24 bg-gradient-to-b from-white/90 to-transparent'
        }`}
        onMouseLeave={() => setActiveDesktopMenu(null)}
      >
        <div className="max-w-[1920px] mx-auto px-6 lg:px-12 h-full flex items-center justify-between relative">
          
          {/* LEFT: Logo/Hamburger */}
          <div className="flex items-center gap-4 z-50">
            <button 
              className="lg:hidden p-2 text-navy-900 hover:text-gold-600 transition-colors"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={28} strokeWidth={1.5} />
            </button>

            <Link 
              to="/"
              className={`hidden lg:block cursor-pointer transition-opacity duration-300 ${isSearchOpen ? 'opacity-0' : 'opacity-100'}`} 
            >
              <h1 className="font-display text-3xl tracking-wide font-bold text-gold-foil">
                RAIYNA
              </h1>
            </Link>
          </div>

          {/* CENTER: Navigation (Desktop) */}
          <nav 
            className={`hidden lg:flex items-center gap-8 xl:gap-10 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 h-full transition-opacity duration-300 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          >
            <div 
                className="h-full flex items-center relative group"
                onMouseEnter={() => setActiveDesktopMenu(null)}
            >
                <Link to="/" className="text-[12px] xl:text-[13px] uppercase tracking-[0.15em] font-sans font-medium text-navy-900 hover:text-gold-600 transition-colors py-2">Home</Link>
            </div>

            <div 
                className="h-full flex items-center relative group"
                onMouseEnter={() => setActiveDesktopMenu('Shop')}
            >
                <button className="text-[12px] xl:text-[13px] uppercase tracking-[0.15em] font-sans font-medium text-navy-900 hover:text-gold-600 transition-colors flex items-center gap-1 py-2">
                  Shop <ChevronDown size={10} className={`transition-transform duration-300 ${activeDesktopMenu === 'Shop' ? 'rotate-180' : ''}`} />
                </button>
                <span className="absolute bottom-[35%] left-0 w-full h-[1px] bg-gold-600 transition-all duration-300 scale-x-0 group-hover:scale-x-100"></span>
            </div>

            <div 
                className="h-full flex items-center relative group"
                onMouseEnter={() => setActiveDesktopMenu(null)}
            >
                <Link to="/collections" className="text-[12px] xl:text-[13px] uppercase tracking-[0.15em] font-sans font-medium text-navy-900 hover:text-gold-600 transition-colors py-2">Collection</Link>
            </div>

            <div 
                className="h-full flex items-center relative group"
                onMouseEnter={() => setActiveDesktopMenu(null)}
            >
                <Link to="/about" className="text-[12px] xl:text-[13px] uppercase tracking-[0.15em] font-sans font-medium text-navy-900 hover:text-gold-600 transition-colors py-2">About</Link>
            </div>
             <div 
                className="h-full flex items-center relative group"
                onMouseEnter={() => setActiveDesktopMenu(null)}
            >
                <Link to="/gift-store" className="text-[12px] xl:text-[13px] uppercase tracking-[0.15em] font-sans font-medium text-navy-900 hover:text-gold-600 transition-colors py-2">Gift Store</Link>
            </div>
          </nav>

          {/* CENTER: Logo (Mobile) */}
          <Link 
            to="/"
            className="lg:hidden absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-40"
          >
            <h1 className="font-display text-2xl tracking-wide font-bold text-gold-foil">
              RAIYNA
            </h1>
          </Link>


          {/* RIGHT: Icons */}
          <div className="flex items-center gap-5 lg:gap-8 text-navy-900 z-50">
            {!isSearchOpen && (
              <>
                <div className="cursor-pointer hover:text-gold-600 transition-colors" onClick={() => setIsSearchOpen(true)}>
                    <Search size={22} strokeWidth={1.5} />
                </div>
                <Link to="/account?view=wishlist" className="hidden lg:block cursor-pointer hover:text-gold-600 transition-colors">
                   <Heart size={22} strokeWidth={1.5} />
                </Link>
                {!authLoading && (
                  isAuthenticated ? (
                    <Link to="/account" className="hidden lg:block cursor-pointer hover:text-gold-600 transition-colors">
                      <User size={22} strokeWidth={1.5} />
                    </Link>
                  ) : (
                    <Link to="/login" className="hidden lg:block cursor-pointer hover:text-gold-600 transition-colors">
                      <User size={22} strokeWidth={1.5} />
                    </Link>
                  )
                )}
                <Link to="/cart" className="relative cursor-pointer hover:text-gold-600 transition-colors group">
                  <ShoppingBag size={22} strokeWidth={1.5} />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-2 bg-gold-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-sm">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </>
            )}
          </div>
        </div>

        {/* --- DESKTOP MEGA MENU --- */}
        <div 
          className={`absolute top-full left-0 w-full bg-gradient-to-b from-[#F8F8F8] to-[#FFFFFF] backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-t border-gray-100 overflow-hidden transition-all duration-500 ease-in-out origin-top z-30 ${
            activeDesktopMenu === 'Shop' && !isSearchOpen ? 'max-h-[500px] opacity-100 visible' : 'max-h-0 opacity-0 invisible'
          }`}
          onMouseEnter={() => setActiveDesktopMenu('Shop')}
          onMouseLeave={() => setActiveDesktopMenu(null)}
        >
          <div className="max-w-[1920px] mx-auto px-12 py-8">
            <div className="grid grid-cols-12 gap-8">
              
              {/* Column 1: Categories */}
              <div className="col-span-4 grid grid-cols-2 gap-x-8 relative">
                <div className="absolute right-[-1rem] top-0 h-full w-[2px] bg-gradient-to-b from-transparent via-gray-200 to-transparent opacity-50"></div>
                {navigation.map((group: NavigationGroup) => (
                  <div key={group.slug} className="mb-6 break-inside-avoid">
                    <Link 
                        to={`/shop/${group.slug}`}
                        className="font-display text-lg font-semibold text-navy-900 mb-3 inline-block hover:text-gold-600 transition-colors tracking-wide"
                    >
                      {group.label}
                    </Link>
                    <ul className="space-y-2">
                      {group.items.map((item: NavigationItem) => (
                        <li key={item.slug}>
                          <Link 
                            to={`/shop/${group.slug}/${item.slug}`}
                            className="font-sans text-sm font-normal text-gray-600 hover:text-navy-900 hover:opacity-100 opacity-90 transition-all duration-300 flex items-center group" 
                          >
                            <span className="group-hover:translate-x-1 transition-transform duration-300 inline-block">
                                {item.label}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Column 2: Occasions & Special */}
              <div className="col-span-3 space-y-8 relative pl-6">
                 <div className="absolute right-[-1rem] top-0 h-full w-[2px] bg-gradient-to-b from-transparent via-gray-200 to-transparent opacity-50"></div>
                <div>
                    <h3 className="font-display text-lg font-semibold text-navy-900 tracking-wide mb-3">Shop By Occasion</h3>
                    <ul className="space-y-2">
                    {OCCASIONS.map(item => (
                        <li key={item}>
                        <Link 
                            to={`/shop?occasion=${toSlug(item)}`}
                            className="font-sans text-sm font-normal text-gray-600 hover:text-navy-900 opacity-90 transition-all duration-300 flex items-center gap-2 group" 
                        >
                            <span className="w-1.5 h-1.5 bg-gold-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                            <span className="group-hover:translate-x-1 transition-transform duration-300">{item}</span>
                        </Link>
                        </li>
                    ))}
                    </ul>
                </div>

                <div>
                    <h3 className="font-display text-lg font-semibold text-navy-900 tracking-wide mb-3">Special Collection</h3>
                    <ul className="space-y-2">
                    {SPECIAL_COLLECTIONS.map(item => (
                        <li key={item}>
                        <Link 
                            to={`/shop?collection=${toSlug(item)}`}
                            className="font-sans text-sm font-normal text-gray-600 hover:text-navy-900 opacity-90 transition-all duration-300 flex items-center gap-2 group" 
                        >
                             <span className="w-1.5 h-1.5 bg-gold-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                            <span className="group-hover:translate-x-1 transition-transform duration-300">{item}</span>
                        </Link>
                        </li>
                    ))}
                    </ul>
                </div>
              </div>

              {/* Column 3: Featured Visuals */}
              <div className="col-span-5 grid grid-cols-2 gap-6 pl-6">
                 <Link to="/shop/women/rings" className="group cursor-pointer relative">
                    <div className="h-64 overflow-hidden rounded-lg relative shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all duration-700 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.15)] group-hover:-translate-y-1">
                      <img src="https://picsum.photos/600/800?random=88" alt="New Arrivals" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-all duration-500"></div>
                      <div className="absolute bottom-5 left-5 text-white transform transition-transform duration-500 group-hover:translate-y-[-5px]">
                          <span className="block text-[10px] uppercase tracking-[0.2em] font-bold text-gold-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">Fresh Styles</span>
                          <h4 className="font-display text-xl font-medium tracking-wide">New Arrivals</h4>
                      </div>
                    </div>
                 </Link>
                 
                 <Link to="/gift-store" className="group cursor-pointer relative">
                    <div className="h-64 overflow-hidden rounded-lg relative shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all duration-700 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.15)] group-hover:-translate-y-1">
                      <img src="https://picsum.photos/600/800?random=89" alt="Gift Store" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                       <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-all duration-500"></div>
                       <div className="absolute bottom-5 left-5 text-white transform transition-transform duration-500 group-hover:translate-y-[-5px]">
                          <span className="block text-[10px] uppercase tracking-[0.2em] font-bold text-gold-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">For Loved Ones</span>
                          <h4 className="font-display text-xl font-medium tracking-wide">The Gift Store</h4>
                      </div>
                    </div>
                 </Link>
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* --- MOBILE DRAWER --- */}
      <div 
        className={`fixed inset-0 bg-navy-900/40 backdrop-blur-sm z-[60] transition-opacity duration-500 lg:hidden ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <div 
        className={`fixed top-0 left-0 w-[85%] max-w-[400px] h-full glass-drawer z-[70] shadow-2xl transform transition-transform duration-500 ease-out lg:hidden overflow-y-auto ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-10 border-b border-gray-100 pb-6">
            <span className="font-display text-2xl text-gold-foil font-bold">MENU</span>
            <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-navy-900 hover:text-red-500 transition-colors">
              <X size={24} />
            </button>
          </div>

          <nav className="space-y-6">
            <div>
                <Link to="/" className="block font-serif text-xl text-navy-900 hover:text-gold-600 transition-colors w-full text-left">Home</Link>
            </div>
            
            {/* Mobile Shop Accordion */}
            <div>
                <button 
                  className="w-full flex justify-between items-center text-left font-serif text-xl text-navy-900"
                  onClick={() => toggleMobileSection('Shop')}
                >
                  Shop
                  <ChevronRight size={18} className={`text-gold-500 transition-transform duration-300 ${mobileExpandedSection === 'Shop' ? 'rotate-90' : ''}`} />
                </button>
                
                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${mobileExpandedSection === 'Shop' ? 'max-h-[1000px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                    <div className="pl-4 border-l-2 border-gold-200 space-y-8">
                        {navigation.map((group: NavigationGroup) => (
                           <div key={group.slug}>
                             <Link to={`/shop/${group.slug}`} className="font-bold text-xs uppercase tracking-widest text-gold-600 mb-3 block">{group.label}</Link>
                             <ul className="space-y-3">
                               {group.items.map((sub: NavigationItem) => (
                                 <li key={sub.slug}>
                                   <Link to={`/shop/${group.slug}/${sub.slug}`} className="text-gray-600 text-sm hover:text-navy-900 block">
                                     {sub.label}
                                   </Link>
                                 </li>
                               ))}
                             </ul>
                           </div>
                         ))}
                    </div>
                </div>
            </div>

            <Link to="/collections" className="block font-serif text-xl text-navy-900 hover:text-gold-600 transition-colors">Collection</Link>
            <Link to="/about" className="block font-serif text-xl text-navy-900 hover:text-gold-600 transition-colors">About</Link>
            <Link to="/gift-store" className="block font-serif text-xl text-navy-900 hover:text-gold-600 transition-colors">Gift Store</Link>
          </nav>

          <div className="mt-16 pt-8 border-t border-gray-100 space-y-6">
             <div className="flex flex-col gap-4 text-sm text-gray-500 font-medium">
                <Link to="/account?view=wishlist" className="flex items-center gap-3 hover:text-gold-600"><Heart size={18} /> Wishlist</Link>
                {!authLoading && (
                  isAuthenticated ? (
                    <>
                      <Link to="/account" className="flex items-center gap-3 hover:text-gold-600"><User size={18} /> My Account</Link>
                      <button 
                        onClick={() => {
                          setMobileMenuOpen(false);
                          logout(() => navigate('/'));
                        }}
                        className="flex items-center gap-3 hover:text-red-600 text-left"
                      >
                        <LogOut size={18} /> Logout
                      </button>
                    </>
                  ) : (
                    <Link to="/login" className="flex items-center gap-3 hover:text-gold-600"><User size={18} /> Login / Sign Up</Link>
                  )
                )}
             </div>
          </div>
        </div>
      </div>

      {/* Search Overlay - New Production-Ready Component */}
      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};
