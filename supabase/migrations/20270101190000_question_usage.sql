-- Anonymous question usage counting (bank stewardship).
--
-- question_usage holds ONLY aggregate play counts per question id — no
-- player, device, or session data. Visitors may only call the
-- increment_question_usage RPC, which bumps the counter for an existing
-- question and returns nothing. Direct table access is admin-only
-- (public.is_admin() from the secure-admin migration); anon/authenticated
-- non-admins get no table privileges at all.
--
-- Safe to re-run.

CREATE TABLE IF NOT EXISTS public.question_usage (
  question_id text PRIMARY KEY,
  plays integer NOT NULL DEFAULT 0 CHECK (plays >= 0),
  last_played_at timestamptz
);

ALTER TABLE public.question_usage ENABLE ROW LEVEL SECURITY;

-- No direct access for visitors; admins (authenticated + in admin_users)
-- may read counts for bank-health checks. Writes happen only through the
-- SECURITY DEFINER function below.
REVOKE ALL ON public.question_usage FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Admins read question usage" ON public.question_usage;
CREATE POLICY "Admins read question usage"
  ON public.question_usage
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

GRANT SELECT ON public.question_usage TO authenticated;

CREATE OR REPLACE FUNCTION public.increment_question_usage(qid text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only count real bank questions; silently ignore anything else so the
  -- RPC cannot be used to stuff the table with arbitrary ids.
  IF qid IS NULL OR NOT EXISTS (SELECT 1 FROM public.questions WHERE id = qid) THEN
    RETURN;
  END IF;

  INSERT INTO public.question_usage (question_id, plays, last_played_at)
  VALUES (qid, 1, now())
  ON CONFLICT (question_id)
  DO UPDATE SET plays = public.question_usage.plays + 1,
                last_played_at = now();
END;
$$;

REVOKE ALL ON FUNCTION public.increment_question_usage(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_question_usage(text) TO anon, authenticated;
