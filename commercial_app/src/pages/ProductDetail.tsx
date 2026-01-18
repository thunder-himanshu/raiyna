
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { Star, Shield, Truck, RefreshCw, Heart, Loader2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useProductBySlug } from '../hooks/useProductBySlug';
import { SEO } from '../components/SEO';
import { BackendImage } from '../components/BackendImage';

export const ProductDetail: React.FC = () => {
  const { productSlug } = useParams();
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('details');

  const { data: product, isLoading, isError } = useProductBySlug(productSlug);

  if (isLoading) {
    return (
        <div className="min-h-screen pt-32 flex justify-center items-center">
            <Loader2 className="animate-spin text-gold-500" size={48} />
        </div>
    );
  }

  if (isError || !product) {
      return (
          <div className="min-h-[70vh] pt-32 flex flex-col items-center justify-center text-center px-4">
              <h1 className="font-serif text-3xl text-navy-900 mb-4">Product Not Found</h1>
              <p className="text-gray-600 mb-8">The product you are looking for does not exist or has been moved.</p>
              <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
          </div>
      );
  }

  const inWishlist = isInWishlist(product.id);
  console.log("==========================rrr=====================")
  console.log(product)

  return (
    <div className="pt-24 pb-16 bg-white min-h-screen animate-in fade-in duration-500">
      <SEO 
        title={product.name} 
        description={product.description?.slice(0, 160) || `Buy ${product.name} at Ra iyna Jewellery.`}
        image={product.images?.[0]}
      />
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        
        <div className="mb-8">
          <Breadcrumbs />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          
          {/* Image Gallery */}
          <div className="space-y-4">
             <div className="aspect-[1/1] overflow-hidden bg-ivory-50 rounded-lg shadow-sm">
                <BackendImage
                  src={product.images?.[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
             </div>
             {product.images && product.images.length > 1 && (
                 <div className="grid grid-cols-4 gap-4">
                    {product.images.map((img, idx) => (
                      <div 
                        key={idx} 
                        className={`aspect-square cursor-pointer rounded-md overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-navy-900' : 'border-transparent hover:border-gray-200'}`}
                        onClick={() => setSelectedImage(idx)}
                      >
                         <BackendImage 
                           src={img} 
                           alt="" 
                           className="w-full h-full object-cover" 
                         />
                      </div>
                    ))}
                 </div>
             )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-center">
             <div className="mb-2 flex items-center gap-2">
               <span className="bg-gold-100 text-gold-700 text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-sm">Silver 925</span>
               {product.isNew && <span className="bg-navy-900 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-sm">New In</span>}
             </div>
             
             <h1 className="font-serif text-4xl lg:text-5xl text-navy-900 mb-4">{product.name}</h1>
             
             <div className="flex items-center gap-4 mb-6">
                <span className="text-2xl font-light text-navy-900">
                  ₹{product.price?.final?.toLocaleString('en-IN') || 0}
                </span>
                {product.price?.mrp && product.price.mrp > product.price.final && (
                  <>
                    <div className="h-4 w-[1px] bg-gray-300"></div>
                    <span className="text-gray-400 line-through">
                      ₹{product.price.mrp.toLocaleString('en-IN')}
                    </span>
                  </>
                )}
             </div>

             <p className="text-gray-600 font-light leading-relaxed mb-8 text-lg">
                {product.description || product.shortDescription}
             </p>

             <div className="mb-8 p-4 bg-ivory-50 rounded-lg border border-gray-100 space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield size={18} className="text-gold-600" />
                  <span>{product.details?.purity || '925'} {product.details?.material || 'Sterling Silver'} authentication certificate included.</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Truck size={18} className="text-gold-600" />
                  <span>Free insured shipping on orders over ₹5,000.</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <RefreshCw size={18} className="text-gold-600" />
                  <span>Easy 7-Day Returns & exchange.</span>
                </div>
             </div>

             <div className="flex gap-4">
                <Button fullWidth onClick={() => addToCart(product)}>Add to Cart</Button>
                <button 
                  className={`p-3 border rounded-sm transition-colors ${inWishlist ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-200 hover:border-gold-600 hover:text-gold-600'}`}
                  onClick={() => {
                     const id = product._id || product.id;
                     if(id) toggleWishlist(String(id));
                  }}
                >
                   <Heart size={20} fill={inWishlist ? "currentColor" : "none"} />
                </button>
             </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mt-24">
           <div className="flex border-b border-gray-200 mb-8">
              {['Details', 'Shipping', 'Care'].map(tab => (
                 <button 
                   key={tab}
                   className={`px-8 py-4 text-xs font-bold uppercase tracking-widest transition-all ${
                     activeTab === tab.toLowerCase() ? 'border-b-2 border-navy-900 text-navy-900' : 'text-gray-400 hover:text-navy-900'
                   }`}
                   onClick={() => setActiveTab(tab.toLowerCase())}
                 >
                   {tab}
                 </button>
              ))}
           </div>
           
           <div className="max-w-3xl text-gray-600 font-light leading-relaxed">
              {activeTab === 'details' && (
                <div className="space-y-4">
                   <p>Crafted from high-quality {product.details?.material || 'Sterling Silver'}, this piece is designed to last a lifetime. Each curve and contour is hand-polished to perfection by our master artisans.</p>
                   <ul className="list-disc pl-5 space-y-1">
                      <li>Material: {product.details?.material || '925 Sterling Silver'}</li>
                      <li>Purity: {product.details?.purity || '925'}</li>
                      <li>Weight: {product.details?.weight || 'N/A'}</li>
                      <li>Plating: {product.details?.plating || 'None'}</li>
                   </ul>
                </div>
              )}
              {activeTab === 'shipping' && (
                <p>We ship all orders via insured express courier. Domestic orders typically arrive within 3-5 business days. International shipping is available to select countries.</p>
              )}
              {activeTab === 'care' && (
                <p>To maintain the luster of your silver jewelry, avoid direct contact with perfumes, lotions, and harsh chemicals. Store in the provided zip-lock bag when not in use to prevent oxidation.</p>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};
