import { hasSupabaseConfig, supabase } from './supabase-client';

/**
 * Anonymous usage counting: fire-and-forget increment via the
 * increment_question_usage RPC (see supabase/migrations/*_question_usage.sql).
 * Sends only the question id — no player/device data. Failures are silent so
 * gameplay never blocks on analytics (e.g. before the migration is applied).
 */
export function recordQuestionUsage(questionId: string): void {
  if (!hasSupabaseConfig || !questionId) return;
  try {
    void supabase
      .rpc('increment_question_usage', { qid: questionId })
      .then(
        () => undefined,
        () => undefined
      );
  } catch {
    // ignore — counting must never break a match
  }
}
