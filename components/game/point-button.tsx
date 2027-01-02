'use client';

import { cn } from '@/lib/utils';
import type { PointValue } from '@/lib/types';

interface PointButtonProps {
  points: PointValue;
  completed: boolean;
  teamHsl: string;
  /** hsl of scoring team, 'none' if nobody, undefined if not completed */
  resultHsl?: string | 'none';
  onClick: () => void;
}

/**
 * A single point-value button on the game board (250 / 500 / 750). When
 * completed it goes gray and disabled. The accent color follows the team it
 * belongs to via an inline HSL string.
 *
 * The click handler is wired here, but the question popup itself is a future
 * feature — for now clicking just marks the slot as completed so the board
 * state is fully exercised.
 */
export function PointButton({
  points,
  completed,
  teamHsl,
  resultHsl,
  onClick,
}: PointButtonProps) {
  return (
    <button
      type="button"
      disabled={completed}
      onClick={onClick}
      className={cn(
        'group relative flex h-14 w-full items-center justify-center rounded-xl text-2xl font-black transition-all duration-200 sm:h-16 sm:text-3xl',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        completed
          ? 'cursor-not-allowed border-[3px] border-foreground text-white'
          : 'brutal-btn active:scale-95'
      )}
      style={
        completed
          ? { backgroundColor: resultHsl && resultHsl !== 'none' ? `hsl(${resultHsl})` : '#9a9484' }
          : { backgroundColor: `hsl(${teamHsl})`, color: '#fff' }
      }
      aria-label={`${points} نقطة${completed ? ' — مكتمل' : ''}`}
    >
      {completed ? <span className="text-3xl font-black">{resultHsl === 'none' ? '✗' : '✓'}</span> : <span className="tabular-nums tracking-tight">{points}</span>}
    </button>
  );
}
