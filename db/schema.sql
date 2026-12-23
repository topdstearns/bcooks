-- Apply once in the chosen Neon branch before enabling the studio.
-- CREATE IF NOT EXISTS also allows a repeat run in the same database.
BEGIN;
CREATE TABLE IF NOT EXISTS records (
  key text PRIMARY KEY,
  value text NOT NULL,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0)
);
CREATE TABLE IF NOT EXISTS totals (
  key text PRIMARY KEY,
  count bigint NOT NULL CHECK (count >= 0),
  expires_at bigint
);
ALTER TABLE totals ADD COLUMN IF NOT EXISTS expires_at bigint;
CREATE INDEX IF NOT EXISTS totals_expiry ON totals(expires_at) WHERE expires_at IS NOT NULL;
CREATE TABLE IF NOT EXISTS photos (
  id uuid PRIMARY KEY,
  data bytea NOT NULL CHECK (octet_length(data) BETWEEN 5 AND 1048576),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS studio_sessions (
  token_hash text PRIMARY KEY,
  expires_at bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS studio_session_expiry ON studio_sessions(expires_at);
COMMIT;
