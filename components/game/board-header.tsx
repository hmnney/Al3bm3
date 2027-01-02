'use client';

import { cn } from '@/lib/utils';
import NumberFlow from '@number-flow/react';
import { motion, useReducedMotion } from 'motion/react';
import type { Team, TeamColor } from '@/lib/types';
import { TEAM_COLOR_MAP } from '@/lib/constants';
import { Crown } from 'lucide-react';

interface BoardHeaderProps {
  currentTeam: Team;
  opponentTeam: Team;
  completedCount: number;
  totalCount: number;
  showCounter: boolean;
  className?: string;
}

/**
 * Compact board header: the team whose turn it is (highlighted, right side in
 * RTL), a small progress indicator in the middle, and the opponent (left side).
 */
export function BoardHeader({
  currentTeam,
  opponentTeam,
  completedCount,
  totalCount,
  showCounter,
  className,
}: BoardHeaderProps) {
  const pct = totalCount ? (completedCount / totalCount) * 100 : 0;

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-3xl bg-card p-4 brutal lg:flex-row lg:items-center lg:justify-between',
        className
      )}
    >
      <TeamBlock team={currentTeam} color={TEAM_COLOR_MAP[currentTeam.colorId]} active leading={currentTeam.score > opponentTeam.score} />

      <div className={cn('order-last flex flex-col items-center gap-1.5 lg:order-none', !showCounter && 'invisible lg:invisible')}>
        <span className="text-xs font-semibold text-muted-foreground">
          {completedCount} / {totalCount} سؤال
        </span>
        <div className="h-3 w-36 overflow-hidden rounded-full border-2 border-foreground bg-card">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <TeamBlock team={opponentTeam} color={TEAM_COLOR_MAP[opponentTeam.colorId]} leading={opponentTeam.score > currentTeam.score} />
    </div>
  );
}

function TeamBlock({
  team,
  color,
  active,
  leading,
}: {
  team: Team;
  color: TeamColor;
  active?: boolean;
  leading?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      animate={reduce ? undefined : { scale: active ? 1.03 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={cn(
        'flex items-center gap-4 rounded-2xl px-4 py-3 transition-colors',
        active ? 'brutal-sm bg-warning/25' : 'border-[3px] border-transparent opacity-70'
      )}

    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="max-w-[12rem] truncate text-lg font-black text-foreground sm:text-xl">
            {team.name}
          </span>
          {leading && <Crown className="h-6 w-6 shrink-0 text-warning" fill="currentColor" aria-label="المتصدر" />}
          {active && (
            <span className="rounded-full border-2 border-foreground bg-primary px-2.5 py-0.5 text-xs font-black text-white">
              الدور الحالي
            </span>
          )}
        </div>
        <span className="text-xs font-bold" style={{ color: `hsl(${color.hsl})` }}>
          {color.name}
        </span>
      </div>
      <div
        dir="ltr"
        className={cn(
          'ms-auto flex min-w-[6rem] items-center justify-center rounded-xl border-[3px] border-foreground px-3 py-1.5 text-4xl font-black tabular-nums text-white sm:text-5xl'
        )}
        style={{ backgroundColor: `hsl(${color.hsl})` }}
      >
        <NumberFlow value={team.score} />
      </div>
    </motion.div>
  );
}
