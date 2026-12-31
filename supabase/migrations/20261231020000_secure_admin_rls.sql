/*
  Secure the admin panel and question bank.

  This migration is intentionally self-contained for the live project, where
  the normalized questions/categories tables were never created and the data
  still lives in the app_state.admin-data JSON blob. It first creates those
  tables, copies the blob data into them, and keeps the original app_state
  rows untouched as a fallback. Only then does it lock down access.

  Legacy point values are mapped to the current board values:
  200 -> 250, 400 -> 500, 600 -> 750.
*/

-- ---------------------------------------------------------------------------
-- Backup + normalized tables + one-time blob migration
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF to_regclass('public.app_state_backup_20261231') IS NULL THEN
    EXECUTE 'CREATE TABLE public.app_state_backup_20261231 AS SELECT * FROM public.app_state';
  END IF;
END $$;

ALTER TABLE public.app_state_backup_20261231 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.app_state_backup_20261231 FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.questions (
  id text PRIMARY KEY,
  category text NOT NULL,
  points integer NOT NULL,
  difficulty text NOT NULL DEFAULT 'medium',
  question text NOT NULL,
  question_type text NOT NULL DEFAULT 'normal',
  option_a text,
  option_b text,
  option_c text,
  option_d text,
  answer text NOT NULL,
  image text,
  audio text,
  video text,
  tmdb_id integer,
  tmdb_media text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  glyph text NOT NULL DEFAULT '',
  gradient text NOT NULL DEFAULT '',
  image text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.categories (id, name, description, glyph, gradient, image)
SELECT
  c->>'id',
  COALESCE(NULLIF(c->>'name', ''), c->>'id'),
  COALESCE(c->>'description', ''),
  COALESCE(NULLIF(c->>'glyph', ''), '🎯'),
  COALESCE(NULLIF(c->>'gradient', ''), 'from-blue-500/80 to-indigo-700/80'),
  NULLIF(c->>'image', '')
FROM public.app_state,
     jsonb_array_elements(
       CASE
         WHEN jsonb_typeof(data->'categories') = 'array' THEN data->'categories'
         ELSE '[]'::jsonb
       END
     ) AS c
WHERE id = 'admin-data'
  AND NULLIF(c->>'id', '') IS NOT NULL
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.questions (
  id, category, points, difficulty, question, question_type,
  option_a, option_b, option_c, option_d, answer, image, audio, video,
  tmdb_id, tmdb_media
)
SELECT
  q->>'id',
  q->>'categoryId',
  CASE COALESCE((q->>'points')::integer, 500)
    WHEN 200 THEN 250
    WHEN 400 THEN 500
    WHEN 600 THEN 750
    ELSE COALESCE((q->>'points')::integer, 500)
  END,
  CASE
    WHEN q->>'difficulty' IN ('easy', 'medium', 'hard') THEN q->>'difficulty'
    ELSE 'medium'
  END,
  q->>'question',
  CASE
    WHEN q->>'questionType' = 'multiple_choice' THEN 'multiple_choice'
    ELSE 'normal'
  END,
  NULLIF(q->>'optionA', ''),
  NULLIF(q->>'optionB', ''),
  NULLIF(q->>'optionC', ''),
  NULLIF(q->>'optionD', ''),
  q->>'answer',
  NULLIF(q->>'image', ''),
  NULLIF(q->>'audio', ''),
  NULLIF(q->>'video', ''),
  NULLIF(q->>'tmdb_id', '')::integer,
  NULLIF(q->>'tmdb_media', '')
FROM public.app_state,
     jsonb_array_elements(
       CASE
         WHEN jsonb_typeof(data->'questions') = 'array' THEN data->'questions'
         ELSE '[]'::jsonb
       END
     ) AS q
WHERE id = 'admin-data'
  AND NULLIF(q->>'id', '') IS NOT NULL
  AND NULLIF(q->>'categoryId', '') IS NOT NULL
  AND NULLIF(q->>'question', '') IS NOT NULL
  AND NULLIF(q->>'answer', '') IS NOT NULL
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_questions_category ON public.questions (category);
CREATE INDEX IF NOT EXISTS idx_questions_category_points ON public.questions (category, points);
CREATE INDEX IF NOT EXISTS idx_questions_updated_at ON public.questions (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_categories_name ON public.categories (name);

-- ---------------------------------------------------------------------------
-- Admin allow-list
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read their own admin row" ON public.admin_users;
CREATE POLICY "Admins can read their own admin row"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Deliberately no INSERT/UPDATE/DELETE policies: manage admins only from the
-- Supabase Dashboard / SQL editor, never from the browser.
REVOKE ALL ON TABLE public.admin_users FROM anon;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ---------------------------------------------------------------------------
-- Remove every old permissive policy on the app tables, then recreate the
-- least-privilege set. This also removes policies created manually with
-- names that are not present in this repository.
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'app_state',
        'questions',
        'categories',
        'admin_questions',
        'admin_categories'
      )
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON public.%I',
      policy_record.policyname,
      policy_record.tablename
    );
  END LOOP;
END $$;

ALTER TABLE public.app_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Questions and categories: public read for gameplay, admin-only writes.
CREATE POLICY "Public can read questions"
  ON public.questions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert questions"
  ON public.questions FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update questions"
  ON public.questions FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete questions"
  ON public.questions FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Public can read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert categories"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories"
  ON public.categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete categories"
  ON public.categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- app_state contains both public interactive categories and private admin
-- settings. Visitors may read only the interactive-categories row; admins
-- may read and write every row.
CREATE POLICY "Public can read interactive categories"
  ON public.app_state FOR SELECT
  TO anon, authenticated
  USING (id = 'interactive-categories');

CREATE POLICY "Admins can read all app state"
  ON public.app_state FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert app state"
  ON public.app_state FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update app state"
  ON public.app_state FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete app state"
  ON public.app_state FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Legacy per-row admin tables, if they still exist: admin-only, no public
-- access at all.
DO $$
BEGIN
  IF to_regclass('public.admin_questions') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.admin_questions ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "Admins manage legacy questions" ON public.admin_questions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())';
    EXECUTE 'REVOKE ALL ON TABLE public.admin_questions FROM anon';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.admin_questions TO authenticated';
  END IF;

  IF to_regclass('public.admin_categories') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.admin_categories ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "Admins manage legacy categories" ON public.admin_categories FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())';
    EXECUTE 'REVOKE ALL ON TABLE public.admin_categories FROM anon';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.admin_categories TO authenticated';
  END IF;
END $$;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.questions FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.categories FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.app_state FROM anon;

GRANT SELECT ON TABLE public.questions TO anon, authenticated;
GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT SELECT ON TABLE public.app_state TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.questions TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.categories TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.app_state TO authenticated;

-- Strip secrets that older builds synced inside the admin-settings blob.
-- The new frontend also refuses to sync the AI key.
UPDATE public.app_state
SET data = (data #- '{security,adminPassword}') #- '{ai,apiKey}'
WHERE id = 'admin-settings'
  AND jsonb_typeof(data) = 'object';

-- ---------------------------------------------------------------------------
-- Storage: question media is publicly readable for gameplay, but only admins
-- may upload/change/delete it. The legacy app-state bucket stays private.
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('question-media', 'question-media', true),
  ('app-state', 'app-state', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

DROP POLICY IF EXISTS "Public can read question media" ON storage.objects;
CREATE POLICY "Public can read question media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'question-media');

DROP POLICY IF EXISTS "Admins can upload question media" ON storage.objects;
CREATE POLICY "Admins can upload question media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'question-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update question media" ON storage.objects;
CREATE POLICY "Admins can update question media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'question-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'question-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete question media" ON storage.objects;
CREATE POLICY "Admins can delete question media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'question-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins manage app-state storage" ON storage.objects;
CREATE POLICY "Admins manage app-state storage"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'app-state' AND public.is_admin())
  WITH CHECK (bucket_id = 'app-state' AND public.is_admin());
