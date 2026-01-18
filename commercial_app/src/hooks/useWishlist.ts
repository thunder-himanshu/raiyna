import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishlistApi, WishlistItem } from '../api/wishlistApi';
import { useAuth } from '../context/AuthContext';

export const useWishlist = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  // Fetch wishlist
  const { data, isLoading, error } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistApi.getWishlist,
    enabled: isAuthenticated, // Only fetch if user is logged in
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const wishlist = data?.wishlist || [];

  // Add to wishlist mutation
  const addMutation = useMutation({
    mutationFn: (productId: string) => wishlistApi.addToWishlist(productId),
    onMutate: async (productId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });

      // Snapshot previous value
      const previousWishlist = queryClient.getQueryData(['wishlist']);

      // Optimistically update (if we had the full product, but we'll just refetch)

      return { previousWishlist };
    },
    onError: (err, productId, context) => {
      // Rollback on error
      if (context?.previousWishlist) {
        queryClient.setQueryData(['wishlist'], context.previousWishlist);
      }
    },
    onSettled: () => {
      // Refetch after mutation
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  // Remove from wishlist mutation
  const removeMutation = useMutation({
    mutationFn: (productId: string) => wishlistApi.removeFromWishlist(productId),
    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });
      const previousWishlist = queryClient.getQueryData(['wishlist']);
      
      // Optimistically remove item
      queryClient.setQueryData(['wishlist'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          wishlist: old.wishlist.filter((item: WishlistItem) => item._id !== productId),
          count: old.count - 1,
        };
      });

      return { previousWishlist };
    },
    onError: (err, productId, context) => {
      if (context?.previousWishlist) {
        queryClient.setQueryData(['wishlist'], context.previousWishlist);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  // Clear wishlist mutation
  const clearMutation = useMutation({
    mutationFn: wishlistApi.clearWishlist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  // Helper to check if product is in wishlist
  const isInWishlist = (productId: string | number): boolean => {
    return wishlist.some((item: WishlistItem) => item._id === productId.toString());
  };

  // Helper to toggle wishlist
  const toggleWishlist = (productId: string) => {
    if (isInWishlist(productId)) {
      removeMutation.mutate(productId);
    } else {
      addMutation.mutate(productId);
    }
  };

  return {
    wishlist,
    isLoading,
    error,
    addToWishlist: addMutation.mutate,
    removeFromWishlist: removeMutation.mutate,
    clearWishlist: clearMutation.mutate,
    isInWishlist,
    toggleWishlist,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
};
