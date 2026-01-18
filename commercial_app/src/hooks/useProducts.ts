import { useQuery, keepPreviousData } from '@tanstack/react-query';
import client from '../api/client';
import { Product } from '../utils/types';

interface FetchProductsParams {
  gender?: string;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  material?: string;
  occasion?: string;
  special_collection?: string;
}

interface FetchProductsResponse {
  success: boolean;
  data: {
    products: Product[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalCount: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
    filters: {
        applied: Record<string, string | number>;
        available: {
           types: Array<{ _id: string; name: string; slug: string; image?: string }>;
           materials: string[];
           purities: string[];
           weightRange: { minWeight: number; maxWeight: number };
        };
    }
  };
}

const fetchProducts = async (params: FetchProductsParams): Promise<FetchProductsResponse> => {
  // Normalize parameters for API
  const queryParams: Record<string, any> = {};
  
  if (params.gender && params.gender !== 'all') queryParams.gender = params.gender;
  if (params.category && params.category !== 'all') queryParams.jewellery_type = params.category; // Backend expects jewellery_type
  if (params.search) queryParams.search = params.search;
  if (params.minPrice) queryParams.min_price = params.minPrice;
  if (params.maxPrice) queryParams.max_price = params.maxPrice;
  if (params.sort) queryParams.sort_by = params.sort; // Backend expects sort_by or similar, handled in logic below
  if (params.page) queryParams.page = params.page;
  if (params.limit) queryParams.limit = params.limit;
  if (params.material) queryParams.material = params.material;
  if (params.occasion) queryParams.occasion = params.occasion;
  if (params.special_collection) queryParams.special_collection = params.special_collection;

  // Map frontend sort keys to backend sort keys
  if (params.sort === 'price-low-high') {
    queryParams.sort_by = 'price';
    queryParams.sort_order = 'asc';
  } else if (params.sort === 'price-high-low') {
    queryParams.sort_by = 'price';
    queryParams.sort_order = 'desc';
  } else if (params.sort === 'newest') {
    queryParams.sort_by = 'createdAt';
    queryParams.sort_order = 'desc';
  } else {
    // Featured / Default
    queryParams.sort_by = 'createdAt'; 
    queryParams.sort_order = 'desc';
  }

  const { data } = await client.get('/customer/products', { params: queryParams });
  return data;
};

export const useProducts = (params: FetchProductsParams) => {
  return useQuery<FetchProductsResponse>({
    queryKey: ['products', params],
    queryFn: () => fetchProducts(params),
    placeholderData: keepPreviousData, // Keep showing old data while fetching new to prevent flash
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};
