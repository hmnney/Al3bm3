'use client';

import { cn } from '@/lib/utils';
import NumberFlow from '@number-flow/react';
import { motion, useReducedMotion } from 'motion/react';
import type { Team, TeamColor } from '@/lib/types';
import { TEAM_COLOR_MAP } from '@/lib/constants';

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
        'flex flex-col gap-3 rounded-2xl border border-border/60 bg-card/85 p-4 lg:flex-row lg:items-center lg:justify-between',
        className
      )}
    >
      <TeamBlock team={currentTeam} color={TEAM_COLOR_MAP[currentTeam.colorId]} active />

      <div className={cn('order-last flex flex-col items-center gap-1.5 lg:order-none', !showCounter && 'invisible lg:invisible')}>
        <span className="text-xs font-semibold text-muted-foreground">
          {completedCount} / {totalCount} سؤال
        </span>
        <div className="h-2 w-32 overflow-hidden rounded-full bg-muted/40">
          <div
            className="h-full rounded-full bg-brand-gradient transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <TeamBlock team={opponentTeam} color={TEAM_COLOR_MAP[opponentTeam.colorId]} />
    </div>
  );
}

function TeamBlock({
  team,
  color,
  active,
}: {
  team: Team;
  color: TeamColor;
  active?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      animate={reduce ? undefined : { scale: active ? 1.03 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={cn(
        'flex items-center gap-4 rounded-2xl border-2 px-4 py-3 transition-colors',
        active ? 'shadow-lg' : 'border-transparent opacity-60'
      )}
      style={
        active
          ? {
              borderColor: `hsl(${color.hsl})`,
              backgroundColor: `hsl(${color.hsl} / 0.14)`,
              boxShadow: `0 0 0 1px hsl(${color.hsl} / 0.5), 0 10px 36px -14px hsl(${color.hsl} / 0.7)`,
            }
          : undefined
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="max-w-[12rem] truncate text-lg font-black text-foreground sm:text-xl">
            {team.name}
          </span>
          {active && (
            <span className="rounded-full bg-brand-gradient px-2.5 py-0.5 text-xs font-black text-white">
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
          'ms-auto flex min-w-[5.5rem] items-center justify-center rounded-xl bg-gradient-to-br px-3 py-1.5 text-3xl font-black tabular-nums text-white shadow sm:text-4xl',
          color.gradient
        )}
      >
        <NumberFlow value={team.score} />
      </div>
    </motion.div>
  );
}
