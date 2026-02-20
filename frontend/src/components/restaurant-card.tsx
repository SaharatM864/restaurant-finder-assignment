import { useState } from 'react';
import Image from 'next/image';
import { MapPin, Star, UtensilsCrossed } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Restaurant } from '@/types/types';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const [isImageLoading, setIsImageLoading] = useState(true);

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
      {/* รูปภาพ */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        {restaurant.imageUrl ? (
          <>
            {isImageLoading && (
              <Skeleton className="absolute inset-0 z-10 size-full rounded-none" />
            )}
            <Image
              src={restaurant.imageUrl}
              alt={restaurant.name}
              fill
              className={`object-cover transition-all duration-300 group-hover:scale-105 ${
                isImageLoading ? 'opacity-0 blur-sm' : 'blur-0 opacity-100'
              }`}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onLoad={() => setIsImageLoading(false)}
            />
          </>
        ) : (
          <div className="flex size-full items-center justify-center">
            <UtensilsCrossed className="size-12 text-muted-foreground/40" />
          </div>
        )}
      </div>

      <CardContent className="space-y-2 p-4">
        {/* ชื่อร้าน + Rating */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold text-card-foreground">
            {restaurant.name}
          </h3>
          {restaurant.rating !== null && (
            <div className="flex shrink-0 items-center gap-1">
              <Star className="size-4 fill-yellow-500 text-yellow-500" />
              <span className="text-sm font-medium text-card-foreground">
                {restaurant.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* ที่อยู่ */}
        <div className="flex items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0" />
          <span className="line-clamp-1">{restaurant.address}</span>
        </div>

        {/* คำอธิบาย */}
        {restaurant.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {restaurant.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
