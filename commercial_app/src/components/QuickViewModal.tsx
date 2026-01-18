import React from 'react';
import { X, ShoppingBag, Star, Check, Heart } from 'lucide-react';
import { Product } from '../utils/types';
import { Button } from './Button';
import { BackendImage } from './BackendImage';
import { useShop } from '../context/ShopContext';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, isOpen, onClose }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const [isAdded, setIsAdded] = React.useState(false);

  if (!isOpen || !product) return null;

  const productId = String(product._id || product.id);
  const inWishlist = isInWishlist(productId);

  const handleAddToCart = () => {
    addToCart(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const formattedPrice = typeof product.price === 'object' && product.price?.final 
    ? product.price.final.toLocaleString('en-IN') 
    : (typeof product.price === 'number' ? product.price.toLocaleString('en-IN') : '0');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-navy-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white w-full max-w-4xl rounded-xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 animate-in zoom-in-95 fade-in duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 rounded-full hover:bg-white text-navy-900 transition-colors shadow-sm"
        >
          <X size={20} />
        </button>

        {/* Left: Image */}
        <div className="bg-ivory-50 relative h-64 md:h-auto">
          <BackendImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.isNew && (
            <span className="absolute top-6 left-6 bg-navy-900 text-white text-[10px] uppercase font-bold px-3 py-1 tracking-widest">
              New In
            </span>
          )}
        </div>

        {/* Right: Details */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">{product.category}</p>
          <h2 className="font-serif text-3xl text-navy-900 mb-4">{product.name}</h2>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="text-xl font-medium text-navy-900">₹{formattedPrice}</span>
            <div className="h-4 w-[1px] bg-gray-200"></div>
            <div className="flex items-center gap-1 text-gold-500">
              <Star size={14} fill="currentColor" />
              <span className="text-gray-400 text-xs ml-1">{product.rating} ({product.reviews} reviews)</span>
            </div>
          </div>

          <p className="text-gray-600 font-light leading-relaxed mb-8 text-sm">
            {product.description}
          </p>

          <div className="space-y-4 mt-auto">
            <div className="flex items-center gap-2 text-xs text-green-700 font-bold uppercase tracking-widest mb-4">
               <span className="w-2 h-2 rounded-full bg-green-500"></span> In Stock & Ready to Ship
            </div>

            <div className="flex gap-3">
              <Button 
                fullWidth 
                onClick={handleAddToCart} 
                variant={isAdded ? "outline" : "primary"}
                className="flex items-center justify-center gap-2 flex-1"
              >
                {isAdded ? (
                  <>
                    <Check size={18} /> Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} /> Add to Cart
                  </>
                )}
              </Button>

              <button 
                onClick={() => toggleWishlist(productId)}
                className={`w-12 h-12 flex items-center justify-center border rounded-sm transition-colors ${
                  inWishlist 
                    ? 'border-red-200 bg-red-50 text-red-500' 
                    : 'border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white'
                }`}
                title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={20} fill={inWishlist ? "currentColor" : "none"} />
              </button>
            </div>
            
            <button 
              onClick={() => {
                onClose();
              }}
              className="w-full text-center text-xs text-gray-400 uppercase tracking-widest hover:text-navy-900 transition-colors mt-4"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};