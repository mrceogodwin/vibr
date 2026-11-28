-- Persist investor signup metadata on the public profile row.
-- Apply this migration to the VIBR Supabase production project.
--
-- The Investor signup showcase reads fund_name, investor_type, country and
-- avatar_url from public.profiles. Previously, the auth trigger copied only
-- the user's name, email, country and role, leaving investor cards incomplete.

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  chapter_id  UUID;
  user_country TEXT;
  chapter_name TEXT;
BEGIN
  INSERT INTO public.profiles (
    id, email, full_name, role, country, username,
    fund_name, investor_type, check_min, check_max, focus_sectors,
    linkedin_url, website
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'builder'),
    COALESCE(NEW.raw_user_meta_data->>'country', ''),
    LOWER(REPLACE(COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),' ','_'))
       || '_' || SUBSTRING(NEW.id::TEXT, 1, 4),
    NULLIF(NEW.raw_user_meta_data->>'fund_name',''),
    NULLIF(NEW.raw_user_meta_data->>'investor_type',''),
    CASE
      WHEN REGEXP_REPLACE(COALESCE(NEW.raw_user_meta_data->>'check_min',''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
      THEN REGEXP_REPLACE(NEW.raw_user_meta_data->>'check_min', '[^0-9]', '', 'g')::INTEGER
      ELSE NULL
    END,
    CASE
      WHEN REGEXP_REPLACE(COALESCE(NEW.raw_user_meta_data->>'check_max',''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
      THEN REGEXP_REPLACE(NEW.raw_user_meta_data->>'check_max', '[^0-9]', '', 'g')::INTEGER
      ELSE NULL
    END,
    CASE
      WHEN jsonb_typeof(NEW.raw_user_meta_data->'focus_sectors') = 'array'
      THEN ARRAY(SELECT jsonb_array_elements_text(NEW.raw_user_meta_data->'focus_sectors'))
      ELSE ARRAY[]::TEXT[]
    END,
    NULLIF(NEW.raw_user_meta_data->>'linkedin_url',''),
    NULLIF(NEW.raw_user_meta_data->>'website','')
  );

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
    SELECT id INTO chapter_id FROM public.chapters WHERE name = chapter_name;
    IF chapter_id IS NOT NULL THEN
      INSERT INTO public.chapter_memberships (chapter_id, user_id)
      VALUES (chapter_id, NEW.id)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Backfill investor profiles created before this trigger update from auth metadata.
UPDATE public.profiles AS p
SET
  fund_name = COALESCE(NULLIF(p.fund_name,''), NULLIF(u.raw_user_meta_data->>'fund_name','')),
  investor_type = COALESCE(NULLIF(p.investor_type,''), NULLIF(u.raw_user_meta_data->>'investor_type','')),
  check_min = COALESCE(p.check_min, CASE
    WHEN REGEXP_REPLACE(COALESCE(u.raw_user_meta_data->>'check_min',''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
    THEN REGEXP_REPLACE(u.raw_user_meta_data->>'check_min', '[^0-9]', '', 'g')::INTEGER
    ELSE NULL
  END),
  check_max = COALESCE(p.check_max, CASE
    WHEN REGEXP_REPLACE(COALESCE(u.raw_user_meta_data->>'check_max',''), '[^0-9]', '', 'g') ~ '^[0-9]{1,9}$'
    THEN REGEXP_REPLACE(u.raw_user_meta_data->>'check_max', '[^0-9]', '', 'g')::INTEGER
    ELSE NULL
  END),
  focus_sectors = COALESCE(p.focus_sectors, CASE
    WHEN jsonb_typeof(u.raw_user_meta_data->'focus_sectors') = 'array'
    THEN ARRAY(SELECT jsonb_array_elements_text(u.raw_user_meta_data->'focus_sectors'))
    ELSE ARRAY[]::TEXT[]
  END),
  linkedin_url = COALESCE(NULLIF(p.linkedin_url,''), NULLIF(u.raw_user_meta_data->>'linkedin_url','')),
  website = COALESCE(NULLIF(p.website,''), NULLIF(u.raw_user_meta_data->>'website',''))
FROM auth.users AS u
WHERE u.id = p.id
  AND p.role = 'investor';
