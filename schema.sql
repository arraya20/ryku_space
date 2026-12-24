-- Ryku Space — global leaderboard schema for Cloudflare D1.
-- The database is shared with the other Raiku games. Apply this file once:
--   wrangler d1 execute raiku-arcade-leaderboard --remote --file=./schema.sql
-- (or paste it into the D1 console in the Cloudflare dashboard)

CREATE TABLE IF NOT EXISTS space_scores (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  score      INTEGER NOT NULL,
  wave       INTEGER NOT NULL,
  mode       TEXT NOT NULL DEFAULT 'classic',
  date       INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_space_scores_rank ON space_scores (score DESC, wave DESC, date ASC);
