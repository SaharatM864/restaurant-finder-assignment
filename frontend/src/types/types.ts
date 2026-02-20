// Restaurant entity — ตรงกับ Prisma schema ฝั่ง Backend
export interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string;
  imageUrl: string | null;
  rating: number | null;
  lat: number | null;
  lng: number | null;
  createdAt: string;
  updatedAt: string;
}

// API wrapper response จาก TransformInterceptor
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// Response เฉพาะจาก endpoint GET /restaurants
export interface RestaurantSearchResult {
  source: 'CACHE' | 'DATABASE';
  data: Restaurant[];
}

// Error response จาก GlobalExceptionFilter
export interface ApiError {
  success: false;
  statusCode: number;
  message: string;
  errors: string[] | null;
  timestamp: string;
  path: string;
}
