/**
 * Per-device seen-question tracking (anti-repeat across matches).
 *
 * Stored in localStorage only — no account, no server copy. When a question
 * is opened in a match its id is recorded; the board draw prefers questions
 * this device has never seen for that (category, points) cell. Only when
 * every question in the cell has been seen does a new cycle start for that
 * cell (its seen ids are cleared, then the drawn question is marked again).
 */

export const SEEN_QUESTIONS_KEY = 'al3bm3:seen-questions:v1';

function readSeenIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === 'string');
  } catch {
    return [];
  }
}

function writeSeenIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEEN_QUESTIONS_KEY, JSON.stringify(ids));
  } catch {
    // Storage full/blocked — anti-repeat degrades gracefully to per-match only.
  }
}

export function getSeenQuestionIds(): string[] {
  return readSeenIds();
}

export function getSeenQuestionCount(): number {
  return readSeenIds().length;
}

export function markQuestionSeen(questionId: string): void {
  const ids = readSeenIds();
  if (!ids.includes(questionId)) {
    ids.push(questionId);
    writeSeenIds(ids);
  }
}

/** Remove specific ids (used when a cell's cycle resets). */
export function clearSeenQuestionIds(questionIds: string[]): void {
  if (questionIds.length === 0) return;
  const drop = new Set(questionIds);
  writeSeenIds(readSeenIds().filter((id) => !drop.has(id)));
}

export function clearAllSeenQuestions(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SEEN_QUESTIONS_KEY);
  } catch {
    // ignore
  }
}
