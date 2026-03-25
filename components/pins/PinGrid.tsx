'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PinGridProps {
  children: ReactNode;
  className?: string;
}

export function PinGrid({ children, className }: PinGridProps) {
  return (
    <div className={cn('masonry-grid animate-stagger', className)}>
      {children}
    </div>
  );
}
