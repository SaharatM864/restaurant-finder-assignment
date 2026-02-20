import axios from 'axios';
import type { ApiResponse, RestaurantSearchResult } from '@/types/types';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  timeout: 10000,
});

export async function searchRestaurants(
  keyword: string,
): Promise<RestaurantSearchResult> {
  const response = await apiClient.get<ApiResponse<RestaurantSearchResult>>(
    '/restaurants',
    { params: { keyword } },
  );

  return response.data.data; // unwrap TransformInterceptor wrapper
}
