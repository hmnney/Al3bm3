-- 2027-01-01: Remove the 2026-12-31 media question bank (ids like
-- 'media20261231-%') so it can be rebuilt from scratch.
--
-- Safety: every matching row is first copied to
-- public.questions_backup_media20261231. The backup table has RLS enabled
-- and no grants for anon/authenticated, so it is only reachable with the
-- service role / SQL editor. To restore later:
--   INSERT INTO public.questions SELECT * FROM public.questions_backup_media20261231
--   ON CONFLICT (id) DO NOTHING;
--
-- Idempotent: re-running copies nothing new and deletes nothing.
-- Run manually in the Supabase SQL editor; not executed by the app.

BEGIN;

CREATE TABLE IF NOT EXISTS public.questions_backup_media20261231
  (LIKE public.questions INCLUDING ALL);

ALTER TABLE public.questions_backup_media20261231 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.questions_backup_media20261231 FROM PUBLIC, anon, authenticated;

-- Back up matching rows (skip any already backed up).
INSERT INTO public.questions_backup_media20261231
SELECT q.*
FROM public.questions q
WHERE q.id LIKE 'media20261231-%'
  AND NOT EXISTS (
    SELECT 1
    FROM public.questions_backup_media20261231 b
    WHERE b.id = q.id
  );

-- Delete the media bank from the live table.
DELETE FROM public.questions
WHERE id LIKE 'media20261231-%';

COMMIT;

-- Verification: media_remaining should be 0; backup_rows is what was saved.
SELECT count(*) AS total_questions FROM public.questions;
SELECT count(*) AS media_remaining
FROM public.questions
WHERE id LIKE 'media20261231-%';
SELECT count(*) AS backup_rows FROM public.questions_backup_media20261231;
