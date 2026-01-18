// src/api/addressApi.ts
import client from './client';

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  deliveryInstructions?: string;
  addressType: 'Home' | 'Work' | 'Other';
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressFormData {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  deliveryInstructions?: string;
  addressType?: 'Home' | 'Work' | 'Other';
  isDefault?: boolean;
}

export interface AddressResponse {
  success: boolean;
  data?: Address;
  message?: string;
}

export interface AddressesResponse {
  success: boolean;
  data?: Address[];
  count?: number;
  message?: string;
}

export const addressApi = {
  // Get all addresses
  getAddresses: async (): Promise<AddressesResponse> => {
    const response = await client.get<AddressesResponse>('/customer/addresses');
    return response.data;
  },

  // Get default address
  getDefaultAddress: async (): Promise<AddressResponse> => {
    const response = await client.get<AddressResponse>('/customer/addresses/default');
    return response.data;
  },

  // Get single address
  getAddress: async (addressId: string): Promise<AddressResponse> => {
    const response = await client.get<AddressResponse>(`/customer/addresses/${addressId}`);
    return response.data;
  },

  // Add address
  addAddress: async (data: AddressFormData): Promise<AddressResponse> => {
    const response = await client.post<AddressResponse>('/customer/addresses', data);
    return response.data;
  },

  // Update address
  updateAddress: async (addressId: string, data: Partial<AddressFormData>): Promise<AddressResponse> => {
    const response = await client.patch<AddressResponse>(`/customer/addresses/${addressId}`, data);
    return response.data;
  },

  // Delete address
  deleteAddress: async (addressId: string): Promise<{ success: boolean; message: string }> => {
    const response = await client.delete(`/customer/addresses/${addressId}`);
    return response.data;
  },

  // Set default address
  setDefaultAddress: async (addressId: string): Promise<AddressResponse> => {
    const response = await client.patch<AddressResponse>(`/customer/addresses/${addressId}/set-default`);
    return response.data;
  },
};
