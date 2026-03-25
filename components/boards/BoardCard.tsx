'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import type { Board } from '@/lib/types';
import { cn } from '@/lib/utils';

interface BoardCardProps {
  board: Board;
  showEdit?: boolean;
}

export function BoardCard({ board, showEdit }: BoardCardProps) {
  return (
    <Link 
      href={`/boards/${board.id}`}
      className="group block"
    >
      <div className={cn(
        'relative overflow-hidden rounded-lg bg-[var(--color-border)]',
        'transition-all duration-200 hover:shadow-card-hover hover:scale-[1.02]'
      )}>
        {board.cover_image ? (
          <Image
            src={board.cover_image}
            alt={board.title}
            width={300}
            height={200}
            className="w-full h-32 object-cover"
          />
        ) : (
          <div className="w-full h-32 bg-gradient-to-br from-lavender/30 to-lavender/10" />
        )}

        {!board.is_public && (
          <div className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full">
            <Lock className="w-3 h-3 text-white" />
          </div>
        )}

        <div className="p-4">
          <h3 className="font-medium text-[var(--color-text)] group-hover:text-lavender transition-colors truncate">
            {board.title}
          </h3>
          {board.description && (
            <p className="mt-1 text-sm text-[var(--color-text-secondary)] line-clamp-2">
              {board.description}
            </p>
          )}
          <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
            {board._count?.pins || 0} {board._count?.pins === 1 ? 'pin' : 'pins'}
          </p>
        </div>
      </div>
    </Link>
  );
}
