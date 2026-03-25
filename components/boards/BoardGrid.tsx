'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BoardGridProps {
  children: ReactNode;
  className?: string;
}

export function BoardGrid({ children, className }: BoardGridProps) {
  return (
    <div className={cn(
      'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4',
      className
    )}>
      {children}
    </div>
  );
}
