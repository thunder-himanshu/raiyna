import client from './client';

export interface WishlistItem {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  price: {
    INR: number;
    USD: number;
  };
  material: string;
  purity: string;
  weight: number;
  category: string;
  stock: number;
}

export interface WishlistResponse {
  success: boolean;
  message: string;
  wishlist: WishlistItem[];
  count: number;
}

export const wishlistApi = {
  getWishlist: async (): Promise<WishlistResponse> => {
    const response = await client.get<WishlistResponse>('/customer/wishlist');
    return response.data;
  },

  addToWishlist: async (productId: string): Promise<{ success: boolean; message: string }> => {
    const response = await client.post(`/customer/wishlist/${productId}`);
    return response.data;
  },

  removeFromWishlist: async (productId: string): Promise<{ success: boolean; message: string }> => {
    const response = await client.delete(`/customer/wishlist/${productId}`);
    return response.data;
  },

  clearWishlist: async (): Promise<{ success: boolean; message: string }> => {
    const response = await client.delete('/customer/wishlist');
    return response.data;
  },
};
