-- Ryku Space — global leaderboard schema for Cloudflare D1.
-- Create the database, then apply this file:
--   wrangler d1 execute ryku-space --remote --file=./schema.sql
-- (or paste it into the D1 console in the Cloudflare dashboard)

CREATE TABLE IF NOT EXISTS scores (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  score      INTEGER NOT NULL,
  wave       INTEGER NOT NULL,
  mode       TEXT NOT NULL DEFAULT 'classic',
  date       INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_scores_rank ON scores (score DESC, wave DESC, date ASC);
