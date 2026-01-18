
import React from 'react';
import { useShop } from '../context/ShopContext';
import { Product } from '../utils/types';
import { ShoppingBag, Eye, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toSlug } from '../utils/slugs';
import { BackendImage } from './BackendImage';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const navigate = useNavigate();
  const productId = product._id || product.id;
  const inWishlist = isInWishlist(productId);

  // Construct URL
  const genderSlug = product.details?.gender ? toSlug(product.details.gender) : 'all';
  const categorySlug = product.typeSlug || (product.type ? toSlug(product.type) : 'all');
  const productSlug = toSlug(product.name);
  const productUrl = `/shop/${genderSlug}/${categorySlug}/${productSlug}`;

  return (
    <div className="group cursor-pointer">
      <div 
        className="relative aspect-[4/5] overflow-hidden rounded-sm mb-6 bg-white shadow-sm transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-2"
        onClick={() => navigate(productUrl)}
      >
        <BackendImage
          src={product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.isNew && (
            <span className="bg-navy-900 text-white text-[10px] uppercase font-bold px-3 py-1 tracking-widest">New</span>
          )}
          {product.isBestseller && (
            <span className="bg-gold-500 text-white text-[10px] uppercase font-bold px-3 py-1 tracking-widest">Best Seller</span>
          )}
        </div>
        
        {/* Hover Overlay Buttons */}
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full transition-transform duration-300 group-hover:translate-y-0 bg-white/90 backdrop-blur-sm border-t border-gray-100 flex justify-between items-center gap-2">
          <button 
            className="flex-1 uppercase text-xs font-bold tracking-widest hover:text-gold-600 flex items-center justify-center gap-2 py-2"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product);
            }}
          >
            <ShoppingBag size={14} /> Add
          </button>
          
          <div className="h-4 w-[1px] bg-gray-300"></div>

          {onQuickView && (
            <>
              <button 
                className="p-2 hover:text-gold-600 transition-colors tooltip"
                title="Quick View"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickView(product);
                }}
              >
                <Eye size={18} strokeWidth={1.5} />
              </button>
              <div className="h-4 w-[1px] bg-gray-300"></div>
            </>
          )}

          <button 
             className={`p-2 transition-all duration-300 ${inWishlist ? 'text-red-500 scale-110' : 'text-navy-900 hover:text-gold-600 hover:scale-110'}`}
             title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
             onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(productId);
                
             }}
          >
             <Heart size={18} strokeWidth={1.5} fill={inWishlist ? "currentColor" : "none"} className="transition-all" />
          </button>
        </div>
      </div>
      
      <div className="text-center space-y-1">
        <p className="text-gray-500 text-xs uppercase tracking-widest">{product.type || product.category || 'Jewellery'}</p>
        <Link to={productUrl} className="block font-serif text-lg text-navy-900 group-hover:text-gold-600 transition-colors">
            {product.name}
        </Link>
        <p className="font-sans font-medium text-navy-900">
          ₹{typeof product.price === 'object' && product.price?.final 
            ? product.price.final.toLocaleString('en-IN') 
            : (typeof product.price === 'number' ? product.price.toLocaleString('en-IN') : '0')}
        </p>
      </div>
    </div>
  );
};
