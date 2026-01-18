import { useQuery } from '@tanstack/react-query';
import client from '../api/client';

export interface NavigationItem {
  label: string;
  slug: string;
}

export interface NavigationGroup {
  label: string;
  slug: string;
  items: NavigationItem[];
}

interface NavigationResponse {
  success: boolean;
  navigation: NavigationGroup[];
}

const fetchNavigation = async (): Promise<NavigationGroup[]> => {
  const { data } = await client.get<NavigationResponse>('/customer/products/navigation');
  return data.navigation;
};

export const useNavigation = () => {
  return useQuery({
    queryKey: ['navigation'],
    queryFn: fetchNavigation,
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });
};
