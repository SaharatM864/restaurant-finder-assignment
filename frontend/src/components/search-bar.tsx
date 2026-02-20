'use client';

import { useState, type FormEvent } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SearchBarProps {
  defaultValue: string;
  onSearch: (keyword: string) => void;
  isLoading?: boolean;
}

export function SearchBar({
  defaultValue,
  onSearch,
  isLoading,
}: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) {
      onSearch(trimmed);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full gap-2">
      <div className="relative flex-1">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="ค้นหาร้านอาหาร เช่น Bang Sue, noodle, seafood..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="pl-10"
          id="search-input"
        />
      </div>
      <Button
        type="submit"
        disabled={isLoading || !value.trim()}
        id="search-button"
      >
        {isLoading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Search className="size-4" />
        )}
        <span className="ml-2 hidden sm:inline">ค้นหา</span>
      </Button>
    </form>
  );
}
