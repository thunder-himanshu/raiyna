
import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Button } from './Button';
import { FilterState, PriceRangeKey, OCCASION_CONFIGS, PRICE_RANGE_OPTIONS } from '../types/filters';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onToggleOccasion: (slug: string) => void;
  onTogglePriceRange: (rangeKey: PriceRangeKey) => void;
  onClearFilters: () => void;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({ 
  isOpen, 
  onClose, 
  filters,
  onToggleOccasion,
  onTogglePriceRange,
  onClearFilters
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      const timer = setTimeout(() => setIsVisible(false), 300); // Match transition duration
      document.body.style.overflow = 'auto';
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] lg:hidden">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-navy-900/40 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      ></div>

      {/* Drawer Panel */}
      <div 
        className={`absolute bottom-0 left-0 w-full bg-ivory-50 rounded-t-[30px] shadow-2xl transform transition-transform duration-300 ease-out flex flex-col max-h-[90vh] ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        {/* Handle for visual affordance */}
        <div className="w-full flex justify-center pt-3 pb-1" onClick={onClose}>
            <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
        </div>

        {/* Header */}
        <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100 bg-white/50 backdrop-blur-md rounded-t-[30px]">
           <h2 className="font-serif text-2xl text-navy-900">Filters</h2>
           <button 
             onClick={onClose}
             className="p-2 bg-gray-100 rounded-full text-navy-900 hover:bg-gold-50 hover:text-gold-600 transition-colors"
           >
             <X size={20} />
           </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
           
           {/* Section: Price */}
           <div className="space-y-4">
              <h3 className="font-serif text-lg text-navy-900 border-b border-gray-200 pb-2 inline-block pr-8 relative">
                Price Range
                <span className="absolute bottom-[-1px] left-0 w-1/2 h-[2px] bg-gold-400"></span>
              </h3>
              <div className="space-y-2">
                 {PRICE_RANGE_OPTIONS.map((range) => {
                    const isSelected = filters.priceRanges.includes(range.key);
                    return (
                       <label key={range.key} className="flex items-center gap-3 py-2 cursor-pointer group">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                             isSelected ? 'bg-gold-500 border-gold-500' : 'border-gray-300 group-hover:border-gold-400'
                          }`}>
                             {isSelected && <Check size={14} className="text-white" />}
                          </div>
                          <span className={`text-sm ${isSelected ? 'text-navy-900 font-bold' : 'text-gray-600'}`}>
                             {range.label}
                          </span>
                          <input 
                             type="checkbox" 
                             className="hidden" 
                             checked={isSelected}
                             onChange={() => onTogglePriceRange(range.key)}
                          />
                       </label>
                    );
                 })}
              </div>
           </div>

           {/* Section: Categories */}
           <div className="space-y-4">
              <h3 className="font-serif text-lg text-navy-900 border-b border-gray-200 pb-2 inline-block pr-8 relative">
                Category
                <span className="absolute bottom-[-1px] left-0 w-1/2 h-[2px] bg-gold-400"></span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                 {['Rings', 'Earrings', 'Necklaces', 'Bracelets', 'Anklets', 'Idols'].map((cat, idx) => (
                    <label key={cat} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 bg-white cursor-pointer active:scale-95 transition-transform">
                       <div className={`w-5 h-5 rounded border flex items-center justify-center ${idx === 0 ? 'bg-gold-500 border-gold-500 text-white' : 'border-gray-300 bg-white'}`}>
                          {idx === 0 && <Check size={12} />}
                       </div>
                       <span className={`text-sm ${idx === 0 ? 'text-navy-900 font-bold' : 'text-gray-600'}`}>{cat}</span>
                       <input type="checkbox" className="hidden" defaultChecked={idx === 0} />
                    </label>
                 ))}
              </div>
           </div>

           {/* Section: Occasion */}
           <div className="space-y-4">
              <h3 className="font-serif text-lg text-navy-900 border-b border-gray-200 pb-2 inline-block pr-8 relative">
                Occasion
                <span className="absolute bottom-[-1px] left-0 w-1/2 h-[2px] bg-gold-400"></span>
              </h3>
              <div className="flex flex-wrap gap-2">
                 {OCCASION_CONFIGS.map((config) => {
                    const isSelected = filters.occasions.includes(config.slug);
                    return (
                       <button 
                          key={config.slug}
                          onClick={() => onToggleOccasion(config.slug)}
                          className={`px-4 py-2 rounded-full border text-sm transition-all ${
                             isSelected 
                                ? 'border-gold-500 bg-gold-500 text-white' 
                                : 'border-gray-200 text-gray-600 hover:border-gold-400 hover:text-gold-600 hover:bg-gold-50 bg-white'
                          }`}
                       >
                          {config.label}
                       </button>
                    );
                 })}
              </div>
           </div>

           {/* Section: Material */}
           <div className="space-y-4">
              <h3 className="font-serif text-lg text-navy-900 border-b border-gray-200 pb-2 inline-block pr-8 relative">
                Material
                <span className="absolute bottom-[-1px] left-0 w-1/2 h-[2px] bg-gold-400"></span>
              </h3>
              <div className="space-y-2">
                 {['925 Sterling Silver', 'Oxidized Silver', 'Gold Plated', 'Rose Gold'].map((mat) => (
                    <label key={mat} className="flex items-center gap-3 py-2 cursor-pointer">
                       <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-gold-500 focus:ring-gold-400" />
                       <span className="text-gray-600 text-sm">{mat}</span>
                    </label>
                 ))}
              </div>
           </div>
        </div>

        {/* Sticky Bottom Actions */}
        <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t border-gray-100 flex gap-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-20">
           <Button variant="outline" fullWidth onClick={onClearFilters} className="border-gray-300 text-gray-500">
             Reset
           </Button>
           <Button variant="gold" fullWidth onClick={onClose}>
             Apply Filters
           </Button>
        </div>

      </div>
    </div>
  );
};
