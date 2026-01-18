
import React from 'react';
import { Facebook, Instagram, Twitter, Youtube, MapPin, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-100 pt-20 pb-10">
      <div className="max-w-[1920px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
            
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-6">
                <Link to="/" className="font-serif text-3xl text-gold-gradient font-bold cursor-pointer">RAIYNA</Link>
                <p className="text-gray-500 font-light max-w-sm leading-relaxed">
                    Crafting elegance in sterling silver. We believe in ethical luxury, timeless design, and preserving the heritage of Indian craftsmanship.
                </p>
                <div className="flex gap-4 text-gray-400">
                    <Facebook size={20} className="hover:text-gold-600 cursor-pointer transition-colors" />
                    <Instagram size={20} className="hover:text-gold-600 cursor-pointer transition-colors" />
                    <Twitter size={20} className="hover:text-gold-600 cursor-pointer transition-colors" />
                    <Youtube size={20} className="hover:text-gold-600 cursor-pointer transition-colors" />
                </div>
            </div>

            {/* Links Columns */}
            <div className="space-y-6">
                <h4 className="font-serif text-lg text-navy-900">Shop</h4>
                <ul className="space-y-3 text-sm text-gray-500 font-light">
                    <li><Link to="/shop/women" className="hover:text-gold-600 transition-colors">Women's Jewelry</Link></li>
                    <li><Link to="/shop/men" className="hover:text-gold-600 transition-colors">Men's Collection</Link></li>
                    <li><Link to="/shop/kids" className="hover:text-gold-600 transition-colors">Kid's Silver</Link></li>
                    <li><Link to="/shop/all/god-idols" className="hover:text-gold-600 transition-colors">God Idols</Link></li>
                    <li><Link to="/shop/all/silver-coins" className="hover:text-gold-600 transition-colors">Silver Coins</Link></li>
                </ul>
            </div>

            <div className="space-y-6">
                <h4 className="font-serif text-lg text-navy-900">Help</h4>
                <ul className="space-y-3 text-sm text-gray-500 font-light">
                    <li><Link to="/account" className="hover:text-gold-600 transition-colors">Track Order</Link></li>
                    <li><a href="#" className="hover:text-gold-600 transition-colors">Shipping Policy</a></li>
                    <li><a href="#" className="hover:text-gold-600 transition-colors">Returns & Exchanges</a></li>
                    <li><a href="#" className="hover:text-gold-600 transition-colors">Warranty</a></li>
                    <li><a href="#" className="hover:text-gold-600 transition-colors">Ring Size Guide</a></li>
                    <li><Link to="/about" className="hover:text-gold-600 transition-colors">About Us</Link></li>
                </ul>
            </div>

            <div className="space-y-6">
                <h4 className="font-serif text-lg text-navy-900">Contact</h4>
                <ul className="space-y-4 text-sm text-gray-500 font-light">
                    <li className="flex items-start gap-3">
                        <MapPin size={16} className="mt-1 flex-shrink-0" />
                        <span>123 Silver Street, Jewelry District,<br/>Mumbai, India 400001</span>
                    </li>
                    <li className="flex items-center gap-3">
                        <Mail size={16} />
                        <span>concierge@raiyna.com</span>
                    </li>
                    <li className="flex items-center gap-3">
                        <Phone size={16} />
                        <span>+91 98765 43210</span>
                    </li>
                </ul>
            </div>
        </div>

        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 uppercase tracking-widest">
            <p>&copy; 2024 RAIYNA Jewelry. All Rights Reserved.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-navy-900">Privacy Policy</a>
                <a href="#" className="hover:text-navy-900">Terms of Service</a>
            </div>
        </div>
      </div>
    </footer>
  );
};
