// src/hooks/useAddresses.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addressApi, AddressFormData } from '../api/addressApi';
import { useAuth } from '../context/AuthContext';

export const useAddresses = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  // Fetch all addresses
  const { data, isLoading, error } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressApi.getAddresses,
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const addresses = data?.data || [];

  // Add address mutation
  const addMutation = useMutation({
    mutationFn: (data: AddressFormData) => addressApi.addAddress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      queryClient.invalidateQueries({ queryKey: ['defaultAddress'] });
    },
  });

  // Update address mutation
  const updateMutation = useMutation({
    mutationFn: ({ addressId, data }: { addressId: string; data: Partial<AddressFormData> }) =>
      addressApi.updateAddress(addressId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      queryClient.invalidateQueries({ queryKey: ['defaultAddress'] });
    },
  });

  // Delete address mutation
  const deleteMutation = useMutation({
    mutationFn: (addressId: string) => addressApi.deleteAddress(addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      queryClient.invalidateQueries({ queryKey: ['defaultAddress'] });
    },
  });

  // Set default address mutation
  const setDefaultMutation = useMutation({
    mutationFn: (addressId: string) => addressApi.setDefaultAddress(addressId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      queryClient.invalidateQueries({ queryKey: ['defaultAddress'] });
    },
  });

  return {
    addresses,
    isLoading,
    error,
    addAddress: addMutation.mutate,
    updateAddress: updateMutation.mutate,
    deleteAddress: deleteMutation.mutate,
    setDefaultAddress: setDefaultMutation.mutate,
    isAdding: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isSettingDefault: setDefaultMutation.isPending,
  };
};

// Hook for default address
export const useDefaultAddress = () => {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['defaultAddress'],
    queryFn: addressApi.getDefaultAddress,
    enabled: isAuthenticated,
    retry: false, // Don't retry if no default address
  });

  return {
    defaultAddress: data?.data,
    isLoading,
    error,
  };
};
