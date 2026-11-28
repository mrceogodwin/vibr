-- VIBR Market Pulse ticker
-- Private server-side quote configuration and cache. Public reads go through
-- api/market-pulse.js so the MyStocks data key is never exposed to browsers.

CREATE TABLE IF NOT EXISTS public.market_pulse_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  title TEXT NOT NULL DEFAULT 'MARKET PULSE',
  subtitle TEXT NOT NULL DEFAULT 'AFRICAN MARKETS · 15-MINUTE DELAYED',
  refresh_interval_seconds INTEGER NOT NULL DEFAULT 900
    CHECK (refresh_interval_seconds BETWEEN 900 AND 3600),
  items JSONB NOT NULL DEFAULT '[]'::JSONB,
  cached_quotes JSONB NOT NULL DEFAULT '[]'::JSONB,
  cached_at TIMESTAMPTZ,
  last_synced_at TIMESTAMPTZ,
  last_sync_error TEXT,
  not_found_symbols TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.market_pulse_settings ENABLE ROW LEVEL SECURITY;

-- No anon/authenticated policy or grant: server-side service role only.
INSERT INTO public.market_pulse_settings
  (id, enabled, title, subtitle, refresh_interval_seconds, items)
VALUES
  (1, TRUE, 'MARKET PULSE', 'AFRICAN MARKETS · 15-MINUTE DELAYED', 900,
  '[
    {"id":"ngx-dangcem","label":"Dangote Cement","symbol":"DANGCEM.NG","market":"NGX","enabled":true},
    {"id":"ngx-mtnn","label":"MTN Nigeria","symbol":"MTNN.NG","market":"NGX","enabled":true},
    {"id":"ngx-gtco","label":"GTCO","symbol":"GTCO.NG","market":"NGX","enabled":true},
    {"id":"ngx-zenith","label":"Zenith Bank","symbol":"ZENITH.NG","market":"NGX","enabled":true},
    {"id":"ngx-access","label":"Access Holdings","symbol":"ACCESS.NG","market":"NGX","enabled":true},
    {"id":"ngx-bua","label":"BUA Foods","symbol":"BUAFOODS.NG","market":"NGX","enabled":true},
    {"id":"ngx-airtel","label":"Airtel Africa","symbol":"AIRTELAFRI.NG","market":"NGX","enabled":true},
    {"id":"nse-safaricom","label":"Safaricom","symbol":"SCOM.KE","market":"NSE","enabled":true},
    {"id":"nse-equity","label":"Equity Group","symbol":"EQTY.KE","market":"NSE","enabled":true},
    {"id":"nse-absa","label":"Absa Bank Kenya","symbol":"ABSA.KE","market":"NSE","enabled":true},
    {"id":"jse-mtn","label":"MTN Group","symbol":"MTN.ZA","market":"JSE","enabled":true},
    {"id":"jse-naspers","label":"Naspers","symbol":"NPN.ZA","market":"JSE","enabled":true},
    {"id":"jse-absa","label":"Absa Group","symbol":"ABG.ZA","market":"JSE","enabled":true},
    {"id":"jse-nedbank","label":"Nedbank","symbol":"NED.ZA","market":"JSE","enabled":true},
    {"id":"gse-gcb","label":"GCB Bank","symbol":"GCB.GH","market":"GSE","enabled":true},
    {"id":"brvm-sonatel","label":"Sonatel","symbol":"SNTS.CI","market":"BRVM","enabled":true},
    {"id":"luse-zanaco","label":"Zanaco","symbol":"ZANACO.ZM","market":"LuSE","enabled":true},
    {"id":"nse-kcb","label":"KCB Group","symbol":"KCB.KE","market":"NSE","enabled":true},
    {"id":"nse-eabl","label":"East African Breweries","symbol":"EABL.KE","market":"NSE","enabled":true},
    {"id":"nse-scbk","label":"Standard Chartered Kenya","symbol":"SCBK.KE","market":"NSE","enabled":true},
    {"id":"nse-coop","label":"Co-operative Bank","symbol":"COOP.KE","market":"NSE","enabled":true}
  ]'::JSONB)
ON CONFLICT (id) DO NOTHING;


-- Mixed live application activity controls for the VIBR ticker.
ALTER TABLE public.market_pulse_settings
  ADD COLUMN IF NOT EXISTS ticker_categories TEXT[] NOT NULL DEFAULT ARRAY[
    'markets','projects','discussions','votes','collaborations',
    'bounties','challenges','builders','news'
  ]::TEXT[],
  ADD COLUMN IF NOT EXISTS ticker_max_items SMALLINT NOT NULL DEFAULT 32
    CHECK (ticker_max_items BETWEEN 12 AND 50),
  ADD COLUMN IF NOT EXISTS ticker_rotation_seconds SMALLINT NOT NULL DEFAULT 24
    CHECK (ticker_rotation_seconds BETWEEN 10 AND 120),
  ADD COLUMN IF NOT EXISTS ticker_randomize BOOLEAN NOT NULL DEFAULT TRUE;

COMMENT ON COLUMN public.market_pulse_settings.ticker_categories IS
  'Super Admin-selected live VIBR activity categories included in the homepage ticker.';
COMMENT ON COLUMN public.market_pulse_settings.ticker_max_items IS
  'Maximum number of mixed market and app activity entries returned to the homepage.';
COMMENT ON COLUMN public.market_pulse_settings.ticker_rotation_seconds IS
  'Seconds between randomized ticker item order rotations in the browser.';
