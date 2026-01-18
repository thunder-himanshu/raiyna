// src/hooks/useCart.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '../api/cart';
import { useAuth } from '../context/AuthContext';

export const useCart = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  // Fetch cart - only when authenticated
  const { data, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await cartApi.getCart();
      return response.data;
    },
    enabled: isAuthenticated, // Only fetch if logged in
    retry: 1,
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity?: number }) =>
      cartApi.addItem(productId, quantity || 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error: any) => {
      console.error('Add to cart failed:', error);
    },
  });

  // Update quantity mutation
  const updateQuantityMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartApi.updateItem(itemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error: any) => {
      console.error('Update quantity failed:', error);
    },
  });

  // Remove item mutation
  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error: any) => {
      console.error('Remove item failed:', error);
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error: any) => {
      console.error('Clear cart failed:', error);
    },
  });

  // Move to wishlist mutation
  const moveToWishlistMutation = useMutation({
    mutationFn: (itemId: string) => cartApi.moveToWishlist(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
    onError: (error: any) => {
      console.error('Move to wishlist failed:', error);
    },
  });

  return {
    // Cart data
    cart: data?.items || [],
    summary: data?.summary || { subtotal: 0, totalItems: 0 },
    cartId: data?._id,
    isLoading,
    error,
    isAuthenticated,

    // Mutations
    addToCart: (productId: string, quantity?: number) => {
      if (!isAuthenticated) {
        console.warn('User must be logged in to add to cart');
        return;
      }
      addToCartMutation.mutate({ productId, quantity });
    },

    updateQuantity: (itemId: string, quantity: number) => {
      if (!isAuthenticated) return;
      updateQuantityMutation.mutate({ itemId, quantity });
    },

    removeItem: (itemId: string) => {
      if (!isAuthenticated) return;
      removeItemMutation.mutate(itemId);
    },

    clearCart: () => {
      if (!isAuthenticated) return;
      clearCartMutation.mutate();
    },

    moveToWishlist: (itemId: string) => {
      if (!isAuthenticated) return;
      moveToWishlistMutation.mutate(itemId);
    },

    // Loading states
    isAdding: addToCartMutation.isPending,
    isUpdating: updateQuantityMutation.isPending,
    isRemoving: removeItemMutation.isPending,
    isClearing: clearCartMutation.isPending,
    isMovingToWishlist: moveToWishlistMutation.isPending,
  };
};
