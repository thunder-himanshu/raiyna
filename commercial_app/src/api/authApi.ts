import client from './client';
import { User } from '../utils/types';

interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await client.post<AuthResponse>('/auth/customer/login', { email, password });
    return response.data;
  },

  register: async (name: string, email: string, password: string, mobile: string): Promise<AuthResponse> => {
    const response = await client.post<AuthResponse>('/auth/customer/register', { name, email, password, mobile });
    return response.data;
  },
};
