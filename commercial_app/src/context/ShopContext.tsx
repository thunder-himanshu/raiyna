
import React, { createContext, useContext, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product, CartItem } from '../utils/types';
import { useCart as useBackendCart } from '../hooks/useCart';
import { useProducts } from '../hooks/useProducts';
import { useWishlist as useBackendWishlist } from '../hooks/useWishlist';

interface ShopContextType {
  cart: CartItem[];
  wishlist: any[];
  products: Product[]; // Added global products
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string | number) => boolean;
  moveToWishlist: (cartId: string) => void;
  navigateTo: (path: string, category?: string) => void; // Added navigation helper
  isCartLoading?: boolean;
  isWishlistLoading?: boolean;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  
  // Use backend cart
  const backendCart = useBackendCart();
  
  // Use backend wishlist
  const backendWishlist = useBackendWishlist();
  
  // Fetch default products for global context (e.g. for featured sections)
  const { data: productData } = useProducts({ limit: 20, sort: 'newest' });
  const products = productData?.data?.products || [];

  // Transform backend cart items to frontend CartItem format
  const cart: CartItem[] = backendCart.cart.map((item: any) => ({
    id: item.product?._id || '',
    cartId: item._id || '', // Use backend item ID as cartId
    name: item.product?.name || '',
    slug: item.product?.slug || '',
    price: item.price_at_add || 0, // Keep full price object
    quantity: item.quantity || 1,
    // Backend can send images in different fields: jewellery_images, images, or image_versions
    images: item.product?.jewellery_images || item.product?.images || 
            (item.product?.image_versions?.map((v: any) => v.compressed || v.original) || []),
    description: item.product?.description || '',
    // Add other fields as needed
    material: item.product?.material,
    purity: item.product?.purity,
    weight: item.product?.weight,
    gender: item.product?.jewellery_gender || 'unisex',
    category: item.product?.jewellery_type?.slug || 'all',
  }));

  const addToCart = (product: Product, quantity = 1) => {
    // Backend DTO provides 'id', but use _id as fallback
    const productId = String(product.id || product._id || '');
    if (!productId) {
      console.error('Product must have id or _id');
      return;
    }
    // Use backend API
    backendCart.addToCart(productId, quantity);
  };

  const removeFromCart = (cartId: string) => {
    // cartId is actually the backend item _id
    backendCart.removeItem(cartId);
  };

  const updateQuantity = (cartId: string, quantity: number) => {
    if (quantity < 1) return;
    backendCart.updateQuantity(cartId, quantity);
  };

  const clearCart = () => {
    backendCart.clearCart();
  };

  const moveToWishlist = (cartId: string) => {
    backendCart.moveToWishlist(cartId);
  };

  const navigateTo = (path: string, param?: string) => {
      if (param) {
          navigate(`/${path}/${param}`);
      } else {
          navigate(`/${path}`);
      }
  };

  return (
    <ShopContext.Provider value={{
      cart,
      wishlist: backendWishlist.wishlist,
      products,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      moveToWishlist,
      addToWishlist: backendWishlist.addToWishlist,
      removeFromWishlist: backendWishlist.removeFromWishlist,
      toggleWishlist: backendWishlist.toggleWishlist,
      isInWishlist: backendWishlist.isInWishlist,
      navigateTo,
      isCartLoading: backendCart.isLoading,
      isWishlistLoading: backendWishlist.isLoading,
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used within ShopProvider");
  return context;
};
