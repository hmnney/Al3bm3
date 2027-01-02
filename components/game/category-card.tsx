'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/types';
import { CategoryArt } from './category-art';

interface CategoryCardProps {
  category: Category;
  selected: boolean;
  selectionIndex?: number;
  disabled?: boolean;
  onSelect: (id: Category['id']) => void;
}

/**
 * Selectable category card used on the Categories page. Clicking toggles
 * selection; the card shows a numbered badge once chosen and dims when the
 * 6-category limit is reached and this card isn't one of them.
 */
export function CategoryCard({
  category,
  selected,
  selectionIndex,
  disabled,
  onSelect,
}: CategoryCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(category.id)}
      disabled={disabled && !selected}
      aria-pressed={selected}
      className={cn(
        'group relative flex aspect-square flex-col overflow-hidden rounded-2xl bg-card text-right brutal-sm transition-all duration-200',
        'hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-warning',
        selected
          ? '-translate-y-1 bg-warning/25'
          : '',
        disabled && !selected && 'cursor-not-allowed opacity-40 grayscale'
      )}
    >
      {/* Art */}
      <div className="relative min-h-0 w-full flex-1 overflow-hidden border-b-[3px] border-foreground">
        <CategoryArt
          category={category}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />

        {/* Selected overlay + number badge */}
        {selected && (
          <div className="absolute inset-0 bg-warning/20">
            <div className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-foreground bg-primary text-base font-black text-white animate-count-pop">
              {typeof selectionIndex === 'number' ? selectionIndex + 1 : <Check className="h-5 w-5" />}
            </div>
          </div>
        )}

        {/* Disabled "limit reached" hint */}
        {disabled && !selected && (
          <div className="absolute inset-0 flex items-center justify-center bg-card text-xs font-black text-foreground">
            اكتمل العدد
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col gap-0.5 p-2.5">
        <h3 className="text-sm font-black leading-tight sm:text-base text-foreground">
          {category.name}
        </h3>
        <p className="hidden text-xs text-muted-foreground line-clamp-1 lg:block">{category.description}</p>
      </div>
    </button>
  );
}
