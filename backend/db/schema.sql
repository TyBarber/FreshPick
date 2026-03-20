CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE region_states (
  id BIGSERIAL PRIMARY KEY,
  region_id TEXT NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  state_code CHAR(2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (region_id, state_code)
);

CREATE TABLE produce (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('fruit', 'vegetable')),
  short_description TEXT NOT NULL,
  long_description TEXT,
  image_url TEXT,
  image_alt TEXT,
  image_note TEXT,
  storage_tip TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE produce_buy_sources (
  id BIGSERIAL PRIMARY KEY,
  produce_id BIGINT NOT NULL REFERENCES produce(id) ON DELETE CASCADE,
  source_label TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE produce_picking_tips (
  id BIGSERIAL PRIMARY KEY,
  produce_id BIGINT NOT NULL REFERENCES produce(id) ON DELETE CASCADE,
  tip_text TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE produce_seasons (
  id BIGSERIAL PRIMARY KEY,
  produce_id BIGINT NOT NULL REFERENCES produce(id) ON DELETE CASCADE,
  region_id TEXT NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  start_month SMALLINT NOT NULL CHECK (start_month BETWEEN 1 AND 12),
  end_month SMALLINT NOT NULL CHECK (end_month BETWEEN 1 AND 12),
  source_confidence TEXT NOT NULL DEFAULT 'curated' CHECK (
    source_confidence IN ('estimated', 'curated', 'verified')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (produce_id, region_id)
);

CREATE TABLE data_sources (
  id BIGSERIAL PRIMARY KEY,
  source_name TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (
    source_type IN ('usda', 'manual', 'google', 'editorial', 'other')
  ),
  source_url TEXT,
  accessed_on DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE produce_source_links (
  id BIGSERIAL PRIMARY KEY,
  produce_id BIGINT NOT NULL REFERENCES produce(id) ON DELETE CASCADE,
  data_source_id BIGINT NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
  claim_type TEXT NOT NULL CHECK (
    claim_type IN ('seasonality', 'picking-tip', 'storage-tip', 'image', 'buy-source')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_produce_category ON produce(category);
CREATE INDEX idx_produce_seasons_region_id ON produce_seasons(region_id);
CREATE INDEX idx_produce_seasons_produce_id ON produce_seasons(produce_id);
CREATE INDEX idx_region_states_state_code ON region_states(state_code);
