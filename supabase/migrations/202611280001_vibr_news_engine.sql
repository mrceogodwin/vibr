-- VIBR News Engine
-- Additive migration. Public users can only read published summaries.
-- All writes are performed by the server using the Supabase service role.

CREATE TABLE IF NOT EXISTS public.news_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id TEXT NOT NULL,
  source_name TEXT NOT NULL,
  canonical_url TEXT UNIQUE,
  origin_type TEXT NOT NULL DEFAULT 'external'
    CHECK (origin_type IN ('external', 'vibr')),
  title TEXT NOT NULL,
  summary TEXT,
  category TEXT NOT NULL DEFAULT 'Technology',
  tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  image_url TEXT,
  published_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'published', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS news_articles_public_feed_idx
  ON public.news_articles (status, published_at DESC);

CREATE INDEX IF NOT EXISTS news_articles_category_idx
  ON public.news_articles (category, status, published_at DESC);

ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published news" ON public.news_articles;
CREATE POLICY "Public can read published news"
  ON public.news_articles
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

GRANT SELECT (
  id, source_name, canonical_url, origin_type, title, summary, category,
  tags, image_url, published_at
) ON public.news_articles TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.news_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  auto_publish BOOLEAN NOT NULL DEFAULT FALSE,
  topics TEXT[] NOT NULL DEFAULT ARRAY[
    'AI', 'Technology', 'Business', 'Startups', 'Funding', 'Africa', 'Fintech', 'Science'
  ]::TEXT[],
  max_items_per_run INTEGER NOT NULL DEFAULT 30
    CHECK (max_items_per_run BETWEEN 5 AND 60),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.news_settings ENABLE ROW LEVEL SECURITY;

INSERT INTO public.news_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- No anon/authenticated policies or grants for settings. The server uses
-- the service role after validating a trusted Super Admin identity.
