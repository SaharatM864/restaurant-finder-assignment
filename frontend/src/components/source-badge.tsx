import { Database, HardDrive } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SourceBadgeProps {
  source: 'CACHE' | 'DATABASE';
}

export function SourceBadge({ source }: SourceBadgeProps) {
  if (source === 'CACHE') {
    return (
      <Badge variant="secondary" className="gap-1">
        <Database className="size-3" />
        Cached
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="gap-1">
      <HardDrive className="size-3" />
      Database
    </Badge>
  );
}
