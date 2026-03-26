'use client';

import { cn } from '@/lib/cn';
import type { PromptCategory } from '@/services/prompts';
import { Clapperboard, User, MapPin, Package, Video, Mic2, Palette, PenLine } from 'lucide-react';

interface PromptCategoryTabsProps {
  active: PromptCategory;
  onChange: (category: PromptCategory) => void;
  counts?: Record<PromptCategory, number>;
}

const CATEGORIES: { id: PromptCategory; label: string; icon: typeof Clapperboard }[] = [
  { id: 'storyboard_generation', label: '分镜生成', icon: Clapperboard },
  { id: 'character_image', label: '角色生图', icon: User },
  { id: 'scene_image', label: '场景生图', icon: MapPin },
  { id: 'prop_image', label: '道具生图', icon: Package },
  { id: 'video_generation', label: '视频生成', icon: Video },
  { id: 'voiceover_generation', label: '配音生成', icon: Mic2 },
  { id: 'style_inference', label: '风格反推', icon: Palette },
  { id: 'script_rewrite', label: '剧本改写', icon: PenLine },
];

export function PromptCategoryTabs({ active, onChange, counts: _counts }: PromptCategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all',
            active === id
              ? 'bg-accent text-white shadow-md shadow-accent/30'
              : 'border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}
