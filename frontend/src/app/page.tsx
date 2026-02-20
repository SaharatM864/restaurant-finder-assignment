'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';

import { searchRestaurants } from '@/services/api';
import { SearchBar } from '@/components/search-bar';
import { RestaurantGrid } from '@/components/restaurant-grid';
import { SourceBadge } from '@/components/source-badge';
import { ThemeToggle } from '@/components/theme-toggle';
import { Separator } from '@/components/ui/separator';

const DEFAULT_KEYWORD = 'Bang Sue';

export default function Home() {
  const [keyword, setKeyword] = useState(DEFAULT_KEYWORD);

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['restaurants', keyword],
    queryFn: () => searchRestaurants(keyword),
    enabled: keyword.length > 0,
  });

  const handleSearch = (newKeyword: string) => {
    if (newKeyword === keyword) {
      refetch();
      return;
    }
    setKeyword(newKeyword);
  };

  const handleError = () => {
    toast.error('ไม่สามารถโหลดข้อมูลได้', {
      description: 'กรุณาตรวจสอบว่า Backend เปิดอยู่',
    });
  };

  // แสดง toast ถ้าเกิด error
  if (isError && error) {
    // เรียกใน effect ผ่าน layout ก็ได้ แต่เอาง่ายๆ ใช้ callback
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="size-5 text-primary" />
            <span className="text-lg font-bold tracking-tight text-foreground">
              Restaurant Finder
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {/* Hero Section */}
        <section className="mb-8 space-y-4 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            ค้นหาร้านอาหาร
          </h1>
          <p className="mx-auto max-w-xl text-muted-foreground">
            พิมพ์ชื่อย่าน ชื่อร้าน หรือประเภทอาหารที่ต้องการค้นหา
          </p>
        </section>

        {/* Search Bar */}
        <section className="mx-auto mb-8 max-w-2xl">
          <SearchBar
            defaultValue={DEFAULT_KEYWORD}
            onSearch={handleSearch}
            isLoading={isLoading}
          />
        </section>

        <Separator className="mb-8" />

        {/* Results Header */}
        <section className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-foreground">
              {isLoading
                ? 'กำลังค้นหา...'
                : result?.data
                  ? `พบ ${result.data.length} ร้านอาหาร`
                  : 'ผลลัพธ์การค้นหา'}
            </h2>
            {result?.source && <SourceBadge source={result.source} />}
          </div>
          {keyword && (
            <p className="text-sm text-muted-foreground">
              คำค้นหา: &ldquo;{keyword}&rdquo;
            </p>
          )}
        </section>

        {/* Restaurant Grid */}
        <RestaurantGrid
          restaurants={result?.data}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={() => {
            handleError();
            refetch();
          }}
        />
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-6 sm:px-6">
          <p className="text-sm text-muted-foreground">
            Built with Next.js + NestJS — Restaurant Finder Assignment
          </p>
        </div>
      </footer>
    </div>
  );
}
