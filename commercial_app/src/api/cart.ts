// src/api/cart.ts
import client from './client';

export interface BackendCartItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    slug: string;
    images?: string[];
    jewellery_type?: {
      name: string;
      slug: string;
    };
    material?: string;
    purity?: string;
    weight?: number;
    status?: string;
    is_hosted?: boolean;
  };
  quantity: number;
  price_at_add: {
    mrp: number;
    final: number;
  };
  added_at: string;
}

export interface BackendCart {
  _id: string;
  items: BackendCartItem[];
  summary: {
    subtotal: number;
    totalItems: number;
  };
  expires_at: string;
}

export interface CartResponse {
  success: boolean;
  data: BackendCart;
  message?: string;
}

export const cartApi = {
  // Get user's cart
  getCart: async (): Promise<CartResponse> => {
    const response = await client.get<CartResponse>('/customer/cart');
    return response.data;
  },

  // Add item to cart
  addItem: async (productId: string, quantity: number = 1): Promise<CartResponse> => {
    const response = await client.post<CartResponse>('/customer/cart/items', {
      productId,
      quantity,
    });
    return response.data;
  },

  // Update item quantity
  updateItem: async (itemId: string, quantity: number): Promise<CartResponse> => {
    const response = await client.patch<CartResponse>(`/customer/cart/items/${itemId}`, {
      quantity,
    });
    return response.data;
  },

  // Remove item from cart
  removeItem: async (itemId: string): Promise<CartResponse> => {
    const response = await client.delete<CartResponse>(`/customer/cart/items/${itemId}`);
    return response.data;
  },

  // Clear entire cart
  clearCart: async (): Promise<CartResponse> => {
    const response = await client.delete<CartResponse>('/customer/cart');
    return response.data;
  },

  // Move item to wishlist
  moveToWishlist: async (itemId: string): Promise<CartResponse> => {
    const response = await client.post<CartResponse>(`/customer/cart/items/${itemId}/move-to-wishlist`);
    return response.data;
  },
};
