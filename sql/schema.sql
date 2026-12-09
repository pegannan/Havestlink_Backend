-- HarvestLink Board schema (PostgreSQL)
-- Safe to re-run locally: drops and recreates everything.
-- Do NOT run against a database that holds data you want to keep.

DROP TABLE IF EXISTS inquiries CASCADE;
DROP TABLE IF EXISTS listings  CASCADE;
DROP TABLE IF EXISTS guides    CASCADE;
DROP TABLE IF EXISTS users     CASCADE;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(10)  NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin')),
  region        VARCHAR(100),
  market        VARCHAR(150),
  phone         VARCHAR(30),
  bio           TEXT,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);
-- Case-insensitive unique email (always lowercase emails in code too)
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

CREATE TABLE listings (
  id                  SERIAL PRIMARY KEY,
  seller_id           INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  produce_name        VARCHAR(100)  NOT NULL,
  variety             VARCHAR(100),
  quantity            NUMERIC(12,2) NOT NULL CHECK (quantity >= 0),          -- remaining stock
  initial_quantity    NUMERIC(12,2) NOT NULL CHECK (initial_quantity > 0),
  low_stock_threshold NUMERIC(12,2) NOT NULL CHECK (low_stock_threshold >= 0),
  unit                VARCHAR(30)   NOT NULL,                                -- kg, crate, bag, bunch...
  unit_price          NUMERIC(12,2) NOT NULL CHECK (unit_price > 0),
  currency            CHAR(3)       NOT NULL DEFAULT 'GHS',
  market              VARCHAR(150)  NOT NULL,
  region              VARCHAR(100),
  freshness           VARCHAR(20)   NOT NULL
                      CHECK (freshness IN ('fresh_harvest', 'sell_soon', 'sold_out')),
  available_from      DATE,
  available_until     DATE,
  notes               TEXT,
  removed             BOOLEAN       NOT NULL DEFAULT false,
  created_at          TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ   NOT NULL DEFAULT now(),
  -- Sold Out if and only if nothing is left
  CHECK ((freshness = 'sold_out') = (quantity = 0)),
  CHECK (available_from IS NULL OR available_until IS NULL OR available_until >= available_from)
);
CREATE INDEX listings_produce_idx   ON listings (lower(produce_name));
CREATE INDEX listings_market_idx    ON listings (lower(market));
CREATE INDEX listings_freshness_idx ON listings (freshness);
CREATE INDEX listings_seller_idx    ON listings (seller_id);

CREATE TABLE inquiries (
  id                 SERIAL PRIMARY KEY,
  listing_id         INTEGER       NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  buyer_id           INTEGER       NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  quantity_requested NUMERIC(12,2) NOT NULL CHECK (quantity_requested > 0),
  message            TEXT,
  status             VARCHAR(10)   NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'accepted', 'declined')),
  response_note      TEXT,
  created_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
  responded_at       TIMESTAMPTZ
);
-- A buyer can have only ONE pending inquiry per listing
CREATE UNIQUE INDEX inquiries_one_pending
  ON inquiries (listing_id, buyer_id) WHERE status = 'pending';
CREATE INDEX inquiries_buyer_idx   ON inquiries (buyer_id);
CREATE INDEX inquiries_listing_idx ON inquiries (listing_id);

CREATE TABLE guides (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(200) NOT NULL,
  crop       VARCHAR(100) NOT NULL,
  topic      VARCHAR(30)  NOT NULL
             CHECK (topic IN ('drying', 'crate_handling', 'storage_conditions',
                              'reducing_spoilage', 'general')),
  body       TEXT         NOT NULL,
  sources    TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX guides_crop_idx  ON guides (lower(crop));
CREATE INDEX guides_topic_idx ON guides (topic);