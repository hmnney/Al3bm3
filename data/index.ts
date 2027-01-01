import type { CategoryId, PointValue, Question } from '@/lib/types';

/**
 * Draw one random unused question for a (category, points) slot from the
 * provided pool. Returns null only if every question at that tier has
 * already been used this match — the board treats that as "level exhausted"
 * and disables the button.
 *
 * The game draws ONLY from the persisted admin question bank — the static
 * demo QUESTION_BANK is no longer used anywhere in the draw path.
 *
 * Pure function: callers pass the current used-id set so the draw stays in sync
 * with reducer state without the bank holding any mutable state of its own.
 */
export function drawQuestionForSlot(
  categoryId: CategoryId,
  points: PointValue,
  usedQuestionIds: string[],
  pool: Question[]
): Question | null {
  const available = pool.filter(
    (q) =>
      q.categoryId === categoryId &&
      q.points === points &&
      !usedQuestionIds.includes(q.id)
  );
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}

export interface SeenAwareDraw {
  question: Question;
  /**
   * Ids whose seen mark must be cleared because the cell's unseen pool was
   * exhausted and a new cycle started. Empty when an unseen question was drawn.
   */
  cycleResetIds: string[];
}

/**
 * Anti-repeat draw across matches: prefer questions this device has never
 * seen (seenQuestionIds, persisted in localStorage) within the cell, while
 * still excluding questions used in the current match. When every question
 * in the cell has been seen, a new cycle starts for that cell only: the
 * caller clears cycleResetIds from the seen store, then marks the drawn
 * question seen as usual. Returns null only when the cell has no questions
 * left unused this match at all.
 */
export function drawQuestionForSlotSeenAware(
  categoryId: CategoryId,
  points: PointValue,
  usedQuestionIds: string[],
  seenQuestionIds: string[],
  pool: Question[],
  random: () => number = Math.random
): SeenAwareDraw | null {
  const cell = pool.filter(
    (q) => q.categoryId === categoryId && q.points === points
  );
  const available = cell.filter((q) => !usedQuestionIds.includes(q.id));
  if (available.length === 0) return null;

  const seen = new Set(seenQuestionIds);
  const unseen = available.filter((q) => !seen.has(q.id));
  if (unseen.length > 0) {
    return {
      question: unseen[Math.floor(random() * unseen.length)],
      cycleResetIds: [],
    };
  }

  // Whole cell seen on this device — start a new cycle for this cell.
  return {
    question: available[Math.floor(random() * available.length)],
    cycleResetIds: cell.map((q) => q.id),
  };
}
