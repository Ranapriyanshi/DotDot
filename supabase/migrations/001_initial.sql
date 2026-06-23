-- Enable PostGIS for geo queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- ── Walks ──────────────────────────────────────────────────────────────────

CREATE TABLE walks (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id    TEXT NOT NULL,
  shape            TEXT NOT NULL CHECK (shape IN ('heart','circle','infinity','star','triangle','square')),
  distance_km      FLOAT NOT NULL,
  duration_seconds INTEGER,
  route            GEOMETRY(LINESTRING, 4326),
  completed        BOOLEAN NOT NULL DEFAULT FALSE,
  share_image_url  TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX walks_clerk_user_idx  ON walks (clerk_user_id);
CREATE INDEX walks_route_gist_idx  ON walks USING GIST (route);

ALTER TABLE walks ENABLE ROW LEVEL SECURITY;

-- Users can only read and write their own walks
CREATE POLICY walks_select ON walks FOR SELECT USING (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');
CREATE POLICY walks_insert ON walks FOR INSERT WITH CHECK (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');
CREATE POLICY walks_update ON walks FOR UPDATE USING (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- ── Memory Dots ────────────────────────────────────────────────────────────

CREATE TABLE memory_dots (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  title         TEXT NOT NULL,
  note          TEXT,
  photo_url     TEXT,
  lat           DOUBLE PRECISION NOT NULL,
  lng           DOUBLE PRECISION NOT NULL,
  location      GEOMETRY(POINT, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat), 4326)) STORED,
  visited_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX memory_dots_clerk_user_idx ON memory_dots (clerk_user_id);
CREATE INDEX memory_dots_location_idx   ON memory_dots USING GIST (location);

ALTER TABLE memory_dots ENABLE ROW LEVEL SECURITY;

CREATE POLICY dots_select ON memory_dots FOR SELECT USING (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');
CREATE POLICY dots_insert ON memory_dots FOR INSERT WITH CHECK (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');
CREATE POLICY dots_update ON memory_dots FOR UPDATE USING (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');
CREATE POLICY dots_delete ON memory_dots FOR DELETE USING (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- ── Storage buckets (run via Supabase Dashboard or CLI) ────────────────────
-- supabase storage create share-cards --public
-- supabase storage create memory-photos --public
