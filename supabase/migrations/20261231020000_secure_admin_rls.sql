/*
  Secure the admin panel and question bank.

  Before applying this migration:
  1. Create the admin account in Supabase Dashboard > Authentication > Users.
  2. Disable public sign-ups in Authentication settings.
  3. After this migration, add that user's UUID to public.admin_users using
     the SQL editor (see SECURITY_SETUP.md). No admin is created automatically,
     because this migration must never invent or embed a credential.

  Result:
  - Visitors can read questions, categories, interactive categories, and
    question media so the game keeps working without an account.
  - Only accounts listed in admin_users can insert, update, or delete data.
  - Admin settings (including any legacy AI key) are no longer public.
*/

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
