import client from './client';
import { User } from '../utils/types';

interface UpdateProfileData {
  name: string;
  email: string;
  mobile: string;
  dob?: string;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  user: User;
}

export const profileApi = {
  getProfile: async (): Promise<ProfileResponse> => {
    const response = await client.get<ProfileResponse>('/customer/profile');
    return response.data;
  },

  updateProfile: async (data: UpdateProfileData): Promise<ProfileResponse> => {
    const response = await client.put<ProfileResponse>('/customer/profile', data);
    return response.data;
  },
};
