-- Persist company and investor signup metadata and safely expose only
-- public network-card fields to logged-out visitors.
--
-- Production drift found during audit:
-- * public.profiles did not yet have the investor/company metadata columns.
-- * the live auth trigger saved only name, username, country and role.
-- * anon had broad table privileges but no RLS policy to read showcase rows.
--
-- Keep the public showcase intentionally narrow. It exposes only display
-- fields for company/investor accounts and does not expose email, bio, check
-- sizes, thesis, LinkedIn, website, or other profile data to anon.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS website TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS fund_name TEXT,
  ADD COLUMN IF NOT EXISTS investor_type TEXT,
  ADD COLUMN IF NOT EXISTS check_min INTEGER,
  ADD COLUMN IF NOT EXISTS check_max INTEGER,
  ADD COLUMN IF NOT EXISTS focus_sectors TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS company_name TEXT,
  ADD COLUMN IF NOT EXISTS company_type TEXT,
  ADD COLUMN IF NOT EXISTS company_size TEXT,
  ADD COLUMN IF NOT EXISTS hiring_needs TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  chapter_id UUID;
  user_country TEXT;
  chapter_name TEXT;
  selected_role TEXT;
BEGIN
  -- Public role choices are limited to the three self-service account types.
  -- Admin access must be assigned through a trusted administrative process.
  selected_role := CASE
    WHEN NEW.raw_user_meta_data->>'role' IN ('builder', 'investor', 'company')
      THEN NEW.raw_user_meta_data->>'role'
    ELSE 'builder'
  END;

  INSERT INTO public.profiles (
    id, username, full_name, country, role, bio, website, linkedin_url,
    fund_name, investor_type, check_min, check_max, focus_sectors,
    company_name, company_type, company_size, hiring_needs
  )
  VALUES (
    NEW.id,
    split_part(COALESCE(NEW.email, 'user'), '@', 1)
      || '_' || substr(NEW.id::TEXT, 1, 6),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'country', ''),
    selected_role,
    NULLIF(NEW.raw_user_meta_data->>'bio', ''),
    NULLIF(NEW.raw_user_meta_data->>'website', ''),
    NULLIF(NEW.raw_user_meta_data->>'linkedin_url', ''),
    NULLIF(NEW.raw_user_meta_data->>'fund_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'investor_type', ''),
    CASE
      WHEN pg_catalog.regexp_replace(COALESCE(NEW.raw_user_meta_data->>'check_min', ''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
      THEN pg_catalog.regexp_replace(NEW.raw_user_meta_data->>'check_min', '[^0-9]', '', 'g')::INTEGER
      ELSE NULL
    END,
    CASE
      WHEN pg_catalog.regexp_replace(COALESCE(NEW.raw_user_meta_data->>'check_max', ''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
      THEN pg_catalog.regexp_replace(NEW.raw_user_meta_data->>'check_max', '[^0-9]', '', 'g')::INTEGER
      ELSE NULL
    END,
    CASE
      WHEN pg_catalog.jsonb_typeof(NEW.raw_user_meta_data->'focus_sectors') = 'array'
      THEN ARRAY(
        SELECT pg_catalog.jsonb_array_elements_text(NEW.raw_user_meta_data->'focus_sectors')
      )
      ELSE ARRAY[]::TEXT[]
    END,
    NULLIF(NEW.raw_user_meta_data->>'company_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'company_type', ''),
    NULLIF(NEW.raw_user_meta_data->>'company_size', ''),
    CASE
      WHEN pg_catalog.jsonb_typeof(NEW.raw_user_meta_data->'needs') = 'array'
      THEN ARRAY(
        SELECT pg_catalog.jsonb_array_elements_text(NEW.raw_user_meta_data->'needs')
      )
      ELSE ARRAY[]::TEXT[]
    END
  );

  -- Keep the VIBR country chapter assignment behaviour in the canonical schema.
  user_country := COALESCE(NEW.raw_user_meta_data->>'country', '');
  chapter_name := CASE
    WHEN user_country ILIKE '%nigeria%'      THEN 'Nigeria Hub'
    WHEN user_country ILIKE '%kenya%'        THEN 'Kenya Hub'
    WHEN user_country ILIKE '%ghana%'        THEN 'Ghana Hub'
    WHEN user_country ILIKE '%south africa%' THEN 'South Africa Hub'
    WHEN user_country ILIKE '%ethiopia%'     THEN 'Ethiopia Hub'
    WHEN user_country ILIKE '%senegal%'      THEN 'Senegal Hub'
    WHEN user_country ILIKE '%rwanda%'       THEN 'Rwanda Hub'
    WHEN user_country ILIKE '%egypt%'        THEN 'Egypt Hub'
    ELSE NULL
  END;

  IF chapter_name IS NOT NULL THEN
    SELECT id INTO chapter_id
    FROM public.chapters
    WHERE name = chapter_name;

    IF chapter_id IS NOT NULL THEN
      INSERT INTO public.chapter_memberships (chapter_id, user_id)
      VALUES (chapter_id, NEW.id)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- Backfill only company/investor profile fields from existing Auth user metadata.
-- Existing profile names, role, avatar and builder data are not overwritten.
UPDATE public.profiles AS p
SET
  fund_name = COALESCE(NULLIF(p.fund_name, ''), NULLIF(u.raw_user_meta_data->>'fund_name', '')),
  investor_type = COALESCE(NULLIF(p.investor_type, ''), NULLIF(u.raw_user_meta_data->>'investor_type', '')),
  check_min = COALESCE(p.check_min, CASE
    WHEN pg_catalog.regexp_replace(COALESCE(u.raw_user_meta_data->>'check_min', ''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
    THEN pg_catalog.regexp_replace(u.raw_user_meta_data->>'check_min', '[^0-9]', '', 'g')::INTEGER
    ELSE NULL
  END),
  check_max = COALESCE(p.check_max, CASE
    WHEN pg_catalog.regexp_replace(COALESCE(u.raw_user_meta_data->>'check_max', ''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
    THEN pg_catalog.regexp_replace(u.raw_user_meta_data->>'check_max', '[^0-9]', '', 'g')::INTEGER
    ELSE NULL
  END),
  focus_sectors = CASE
    WHEN pg_catalog.coalesce(pg_catalog.array_length(p.focus_sectors, 1), 0) = 0
      AND pg_catalog.jsonb_typeof(u.raw_user_meta_data->'focus_sectors') = 'array'
    THEN ARRAY(SELECT pg_catalog.jsonb_array_elements_text(u.raw_user_meta_data->'focus_sectors'))
    ELSE p.focus_sectors
  END,
  company_name = COALESCE(NULLIF(p.company_name, ''), NULLIF(u.raw_user_meta_data->>'company_name', '')),
  company_type = COALESCE(NULLIF(p.company_type, ''), NULLIF(u.raw_user_meta_data->>'company_type', '')),
  company_size = COALESCE(NULLIF(p.company_size, ''), NULLIF(u.raw_user_meta_data->>'company_size', '')),
  hiring_needs = CASE
    WHEN pg_catalog.coalesce(pg_catalog.array_length(p.hiring_needs, 1), 0) = 0
      AND pg_catalog.jsonb_typeof(u.raw_user_meta_data->'needs') = 'array'
    THEN ARRAY(SELECT pg_catalog.jsonb_array_elements_text(u.raw_user_meta_data->'needs'))
    ELSE p.hiring_needs
  END,
  bio = COALESCE(NULLIF(p.bio, ''), NULLIF(u.raw_user_meta_data->>'bio', '')),
  website = COALESCE(NULLIF(p.website, ''), NULLIF(u.raw_user_meta_data->>'website', '')),
  linkedin_url = COALESCE(NULLIF(p.linkedin_url, ''), NULLIF(u.raw_user_meta_data->>'linkedin_url', ''))
FROM auth.users AS u
WHERE u.id = p.id
  AND p.role IN ('investor', 'company');

-- Allow logged-out users to browse only the public showcase profiles.
-- First remove the previous broad anon table grants, then permit only fields
-- actually rendered by the Investor and Company signup carousels.
REVOKE ALL PRIVILEGES ON TABLE public.profiles FROM anon;
GRANT SELECT (
  id,
  full_name,
  avatar_url,
  country,
  role,
  fund_name,
  investor_type,
  company_name,
  company_type,
  created_at
) ON TABLE public.profiles TO anon;

DROP POLICY IF EXISTS "Public investor and company showcase" ON public.profiles;
CREATE POLICY "Public investor and company showcase"
  ON public.profiles
  FOR SELECT
  TO anon
  USING (role IN ('investor', 'company'));

-- This function is trigger-only. Prevent direct RPC execution by API roles.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;
