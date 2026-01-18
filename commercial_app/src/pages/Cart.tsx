import React from 'react';
import { useShop } from '../context/ShopContext';
import { Trash2, Plus, Minus, ArrowRight, Heart } from 'lucide-react';
import { Button } from '../components/Button';
import { BackendImage } from '../components/BackendImage';
import { useNavigate } from 'react-router-dom';

export const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, moveToWishlist } = useShop();
  const navigate = useNavigate();

  const getPrice = (item: any) => {
    if (typeof item.price === 'object' && item.price?.final) return item.price.final;
    if (typeof item.price === 'number') return item.price;
    return 0;
  };

  const subtotal = cart.reduce((acc, item) => acc + (getPrice(item) * item.quantity), 0);
  const shipping = subtotal > 5000 ? 0 : 500;

  const handleMoveToWishlist = (item: any) => {
    // Use the new moveToWishlist API that handles both operations atomically
    moveToWishlist(item.cartId);
  };

  if (cart.length === 0) {
    return (
      <div className="pt-32 min-h-[60vh] flex flex-col items-center justify-center bg-ivory-50">
        <h2 className="font-serif text-3xl text-navy-900 mb-4">Your Bag is Empty</h2>
        <p className="text-gray-500 mb-8 font-light">Looks like you haven't found your perfect piece yet.</p>
        <Button onClick={() => navigate('/shop')}>Start Shopping</Button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen bg-ivory-50 animate-in fade-in duration-500">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <h1 className="font-serif text-4xl text-navy-900 mb-12">Shopping Bag</h1>

        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Cart Items */}
          <div className="flex-1 space-y-6">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
               {cart.map((item) => (
                 <div key={item.cartId} className="p-6 border-b border-gray-100 last:border-0 flex gap-6 items-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-md overflow-hidden flex-shrink-0 cursor-pointer" onClick={() => navigate(`/shop/${item.gender || 'unisex'}/${item.category || 'all'}/${item.slug}`)}>
                       <BackendImage
                         src={item.images?.[0]}
                         alt={item.name}
                         className="w-full h-full object-cover"
                         fallback="https://via.placeholder.com/96x96?text=No+Image"
                       />
                    </div>
                    
                    <div className="flex-1">
                       <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-serif text-lg text-navy-900 mb-1 cursor-pointer hover:text-gold-600" onClick={() => navigate(`/shop/${item.gender || 'unisex'}/${item.category || 'all'}/${item.slug}`)}>{item.name}</h3>
                            <p className="text-gray-500 text-sm">{item.material || 'Sterling Silver'}</p>
                          </div>
                          <span className="font-medium text-lg text-navy-900">₹{(getPrice(item) * item.quantity).toLocaleString('en-IN')}</span>
                       </div>
                       
                       <div className="flex justify-between items-center mt-4">
                          <div className="flex items-center border border-gray-200 rounded-sm">
                             <button className="p-2 hover:bg-gray-50 text-gray-500" onClick={() => updateQuantity(item.cartId, item.quantity - 1)}>
                               <Minus size={14} />
                             </button>
                             <span className="px-4 text-sm font-medium">{item.quantity}</span>
                             <button className="p-2 hover:bg-gray-50 text-gray-500" onClick={() => updateQuantity(item.cartId, item.quantity + 1)}>
                               <Plus size={14} />
                             </button>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex gap-4">
                            <button 
                              className="text-gray-400 hover:text-gold-600 transition-colors flex items-center gap-1 text-xs uppercase tracking-wider font-bold group"
                              onClick={() => handleMoveToWishlist(item)}
                              title="Move to Wishlist"
                            >
                              <Heart size={14} className="group-hover:fill-gold-600 transition-all" /> 
                              <span className="hidden sm:inline">Wishlist</span>
                            </button>
                            <button 
                              className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 text-xs uppercase tracking-wider font-bold" 
                              onClick={() => removeFromCart(item.cartId)}
                            >
                              <Trash2 size={14} /> 
                              <span className="hidden sm:inline">Remove</span>
                            </button>
                          </div>
                       </div>
                    </div>
                 </div>
               ))}
            </div>
            
            <button className="flex items-center gap-2 text-navy-900 font-bold uppercase text-xs tracking-widest hover:text-gold-600 transition-colors" onClick={() => navigate('/shop')}>
               ← Continue Shopping
            </button>
          </div>

          {/* Summary */}
          <div className="lg:w-96 flex-shrink-0">
             <div className="bg-white p-8 rounded-lg shadow-lg sticky top-32">
                <h3 className="font-serif text-xl text-navy-900 mb-6 border-b border-gray-100 pb-4">Order Summary</h3>
                
                <div className="space-y-4 mb-6 text-sm">
                   <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{subtotal.toLocaleString('en-IN')}</span>
                   </div>
                   <div className="flex justify-between text-gray-600">
                      <span>Shipping Estimate</span>
                      <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                   </div>
                   <div className="flex justify-between text-navy-900 font-bold text-lg pt-4 border-t border-gray-100">
                      <span>Total</span>
                      <span>₹{(subtotal + shipping).toLocaleString('en-IN')}</span>
                   </div>
                </div>

                <div className="mb-6">
                   <div className="flex gap-2">
                      <input type="text" placeholder="Coupon Code" className="flex-1 bg-gray-50 border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-gold-500" />
                      <button className="px-4 bg-navy-900 text-white text-xs font-bold uppercase">Apply</button>
                   </div>
                </div>

                <Button fullWidth onClick={() => navigate('/checkout')} variant="gold">
                   Proceed to Checkout <ArrowRight size={16} className="ml-2 inline" />
                </Button>
                
                <p className="text-center text-xs text-gray-400 mt-4">
                   Secure Checkout. 30-Day Money-Back Guarantee.
                </p>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};