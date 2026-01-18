
import { useQuery } from '@tanstack/react-query';
import client from '../api/client';
import { Product } from '../utils/types';

interface ProductResponse {
  success: boolean;
  data: Product;
}

const fetchProductBySlug = async (slug: string): Promise<Product> => {
  const { data } = await client.get<ProductResponse>(`/customer/products/slug/${slug}`);
  return data.data;
};

export const useProductBySlug = (slug: string | undefined) => {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug!),
    enabled: !!slug,
    retry: 1, // Only retry once, then fail to trigger error boundary or proper 404
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
