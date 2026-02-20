import { AlertCircle, SearchX } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RestaurantCard } from '@/components/restaurant-card';
import type { Restaurant } from '@/types/types';

interface RestaurantGridProps {
  restaurants?: Restaurant[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  onRetry: () => void;
}

// Skeleton card สำหรับ loading state
function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <Skeleton className="aspect-video w-full" />
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-5 w-10" />
        </div>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}

export function RestaurantGrid({
  restaurants,
  isLoading,
  isError,
  error,
  onRetry,
}: RestaurantGridProps) {
  // Loading State
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <AlertCircle className="size-8 text-destructive" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">
            เกิดข้อผิดพลาด
          </h3>
          <p className="max-w-md text-sm text-muted-foreground">
            {error?.message ||
              'ไม่สามารถโหลดข้อมูลร้านอาหารได้ กรุณาลองใหม่อีกครั้ง'}
          </p>
        </div>
        <Button variant="outline" onClick={onRetry}>
          ลองใหม่
        </Button>
      </div>
    );
  }

  // Empty State
  if (!restaurants || restaurants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="rounded-full bg-muted p-4">
          <SearchX className="size-8 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">
            ไม่พบร้านอาหาร
          </h3>
          <p className="max-w-md text-sm text-muted-foreground">
            ไม่พบร้านอาหารที่ตรงกับคำค้นหาของคุณ ลองใช้คำค้นหาอื่นดูนะครับ
          </p>
        </div>
      </div>
    );
  }

  // Success State
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {restaurants.map((restaurant) => (
        <RestaurantCard key={restaurant.id} restaurant={restaurant} />
      ))}
    </div>
  );
}
