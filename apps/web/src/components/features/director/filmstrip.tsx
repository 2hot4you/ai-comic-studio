'use client';

import { cn } from '@/lib/cn';
import type { StoryboardWithAssets } from '@/services/storyboards';
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { useRef } from 'react';

interface FilmstripProps {
  storyboards: StoryboardWithAssets[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function Filmstrip({ storyboards, activeId, onSelect }: FilmstripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = direction === 'left' ? -200 : 200;
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
          分镜胶片条 / {storyboards.length} 个分镜
        </h2>
        <div className="flex gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="flex h-7 w-7 items-center justify-center rounded border border-border transition-colors hover:bg-muted"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="flex h-7 w-7 items-center justify-center rounded border border-border transition-colors hover:bg-muted"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-3"
        style={{ scrollbarWidth: 'none' }}
      >
        {storyboards.map((sb) => {
          const isActive = sb.id === activeId;
          return (
            <button
              key={sb.id}
              onClick={() => onSelect(sb.id)}
              className={cn(
                'group shrink-0 cursor-pointer transition-all',
                isActive ? 'scale-105' : '',
              )}
            >
              <div
                className={cn(
                  'aspect-video w-40 overflow-hidden rounded-lg border-2 transition-all',
                  isActive
                    ? 'border-accent shadow-[0_0_20px_rgba(93,33,223,0.3)]'
                    : 'border-transparent hover:border-border',
                )}
              >
                {sb.videoThumbnailUrl || sb.videoUrl ? (
                  <img
                    src={sb.videoThumbnailUrl || ''}
                    alt={`Shot ${sb.sortOrder}`}
                    className={cn(
                      'h-full w-full object-cover transition-opacity',
                      isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-100',
                    )}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted/50">
                    <ImageIcon
                      className={cn(
                        'h-5 w-5',
                        isActive ? 'text-accent' : 'text-muted-foreground/40',
                      )}
                    />
                  </div>
                )}
              </div>
              <div className="mt-1.5 text-center">
                <span
                  className={cn(
                    'text-[10px] font-bold',
                    isActive ? 'text-accent' : 'text-muted-foreground',
                  )}
                >
                  {isActive ? `● 分镜 ${sb.sortOrder}` : `分镜 ${sb.sortOrder}`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
