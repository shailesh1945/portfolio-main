-- Run once on a new Supabase project, then run seed.sql.
BEGIN;
CREATE SCHEMA IF NOT EXISTS portfolio_private;
REVOKE ALL ON SCHEMA portfolio_private FROM PUBLIC, anon, authenticated;
CREATE TABLE portfolio_private.admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);
REVOKE ALL ON portfolio_private.admins FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.is_portfolio_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM portfolio_private.admins WHERE user_id = (SELECT auth.uid())); $$;
REVOKE ALL ON FUNCTION public.is_portfolio_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_portfolio_admin() TO authenticated;

CREATE TABLE public.profiles (
  id text PRIMARY KEY CHECK (id = 'main'),
  name text NOT NULL, headline text NOT NULL, roles text[] NOT NULL CHECK (cardinality(roles)>0),
  tagline text NOT NULL DEFAULT '', bio text[] NOT NULL DEFAULT '{}',
  photo text NOT NULL DEFAULT '', resume_url text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '', location text NOT NULL DEFAULT '',
  footer_name text NOT NULL DEFAULT '', code_skills text[] NOT NULL DEFAULT '{}',
  cloud_slugs text[] NOT NULL DEFAULT '{}'
);
CREATE TABLE public.experiences (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text, title text NOT NULL, company text NOT NULL,
  period text NOT NULL, description text NOT NULL DEFAULT '', icon text NOT NULL DEFAULT 'Code2',
  sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false
);
CREATE TABLE public.education (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text, school text NOT NULL, degree text NOT NULL,
  mascot text NOT NULL DEFAULT '📘', year text NOT NULL, achievements text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '', sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false
);
CREATE TABLE public.projects (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text, title text NOT NULL, description text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '', color text NOT NULL DEFAULT '#5196fd',
  github_url text NOT NULL DEFAULT '', live_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false,
  CONSTRAINT project_color CHECK (color ~ '^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$')
);
CREATE TABLE public.skill_categories (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text, title text NOT NULL,
  icon text NOT NULL DEFAULT 'Code2', color text NOT NULL DEFAULT 'text-blue-400',
  sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false
);
CREATE TABLE public.skills (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  category_id text NOT NULL REFERENCES public.skill_categories(id) ON DELETE RESTRICT,
  name text NOT NULL, icon text NOT NULL DEFAULT 'Code2', icon_color text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false
);
CREATE INDEX skills_category_idx ON public.skills(category_id);
CREATE TABLE public.certifications (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text, title text NOT NULL, issuer text NOT NULL,
  date text NOT NULL DEFAULT '', credential_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false
);
CREATE TABLE public.social_links (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text, platform text NOT NULL, url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false
);

-- Remove any Supabase default table grants before granting the intended privileges.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','experiences','education','projects','skill_categories','skills','certifications','social_links'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated',t);
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated',t);
    EXECUTE format('GRANT INSERT, UPDATE, DELETE ON public.%I TO authenticated',t);
    EXECUTE format('CREATE POLICY admin_manage ON public.%I FOR ALL TO authenticated USING ((SELECT public.is_portfolio_admin())) WITH CHECK ((SELECT public.is_portfolio_admin()))',t);
    IF t = 'profiles' THEN
      EXECUTE format('CREATE POLICY public_read ON public.%I FOR SELECT TO anon, authenticated USING (true)',t);
    ELSIF t = 'skills' THEN
      EXECUTE 'CREATE POLICY public_read ON public.skills FOR SELECT TO anon, authenticated USING (is_published AND EXISTS (SELECT 1 FROM public.skill_categories c WHERE c.id = category_id AND c.is_published))';
    ELSE
      EXECUTE format('CREATE POLICY public_read ON public.%I FOR SELECT TO anon, authenticated USING (is_published)',t);
    END IF;
  END LOOP;
END $$;

-- This bucket is PUBLIC: only upload material intended for portfolio visitors.
-- No SVG/HTML; immutable random object names prevent stale resume caching.
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
VALUES ('portfolio-media','portfolio-media',true,10485760,ARRAY['image/jpeg','image/png','image/webp','image/gif','application/pdf']);
CREATE POLICY portfolio_media_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id='portfolio-media' AND (SELECT public.is_portfolio_admin()));
CREATE POLICY portfolio_media_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id='portfolio-media' AND (SELECT public.is_portfolio_admin()));
CREATE POLICY portfolio_media_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id='portfolio-media' AND (SELECT public.is_portfolio_admin()));
COMMIT;
