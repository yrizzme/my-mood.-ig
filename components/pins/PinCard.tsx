'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Pin } from '@/lib/types';
import { Avatar, Tooltip } from '@/components/ui';

interface PinCardProps {
  pin: Pin;
  onClick?: () => void;
  onLike?: () => void;
  onSave?: () => void;
  isLiked?: boolean;
  isSaved?: boolean;
}

export function PinCard({ pin, onClick, onLike, onSave, isLiked, isSaved }: PinCardProps) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="masonry-item group">
      <div 
        className={cn(
          'relative overflow-hidden rounded-lg bg-[var(--color-border)] cursor-pointer',
          'transition-all duration-200 hover:shadow-card-hover hover:scale-[1.02]'
        )}
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative w-full">
          {!isImageLoaded && (
            <div className="absolute inset-0 bg-[var(--color-border)] animate-pulse" />
          )}
          <Image
            src={pin.image_url}
            alt={pin.description || 'Pin image'}
            width={400}
            height={Math.floor(Math.random() * 300) + 300}
            className={cn(
              'w-full h-auto object-cover transition-opacity duration-300',
              isImageLoaded ? 'opacity-100' : 'opacity-0'
            )}
            onLoad={() => setIsImageLoaded(true)}
            loading="lazy"
          />
        </div>

        {isHovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="absolute bottom-0 left-0 right-0 p-4">
              {pin.description && (
                <p className="text-white text-sm font-medium line-clamp-2 mb-2">
                  {pin.description}
                </p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {pin.user && (
                    <Tooltip content={pin.user.username} position="bottom">
                      <div className="flex items-center gap-2">
                        <Avatar src={pin.user.avatar} alt={pin.user.username} size="xs" />
                      </div>
                    </Tooltip>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Tooltip content={isLiked ? 'Unlike' : 'Like'} position="bottom">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onLike?.();
                      }}
                      className={cn(
                        'p-2 rounded-full transition-colors',
                        isLiked 
                          ? 'bg-lavender text-dark' 
                          : 'bg-white/20 text-white hover:bg-white/30'
                      )}
                    >
                      <Heart className={cn('w-4 h-4', isLiked && 'fill-current')} />
                    </button>
                  </Tooltip>
                  <Tooltip content={isSaved ? 'Unsave' : 'Save'} position="bottom">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSave?.();
                      }}
                      className={cn(
                        'p-2 rounded-full transition-colors',
                        isSaved 
                          ? 'bg-lavender text-dark' 
                          : 'bg-white/20 text-white hover:bg-white/30'
                      )}
                    >
                      <Bookmark className={cn('w-4 h-4', isSaved && 'fill-current')} />
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>
        )}

        {pin.link && isHovered && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs truncate max-w-[60%]">
            {new URL(pin.link).hostname}
          </div>
        )}
      </div>
    </div>
  );
}
