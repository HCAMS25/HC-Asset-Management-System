CREATE TABLE IF NOT EXISTS user_location_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  location_node_id INTEGER NOT NULL REFERENCES location_node(id) ON DELETE CASCADE,
  used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usage_count INTEGER NOT NULL DEFAULT 1,
  context TEXT, -- 'asset_create', 'asset_edit', 'transfer', etc.
  
  CONSTRAINT unique_user_location_context UNIQUE (user_id, location_node_id, context)
);

-- Index for fast lookups of user's recent locations
CREATE INDEX idx_user_location_history_user_context 
  ON user_location_history(user_id, context, used_at DESC);

-- Function to update or insert location usage
CREATE OR REPLACE FUNCTION record_location_usage(
  p_user_id INTEGER,
  p_location_node_id INTEGER,
  p_context TEXT
) RETURNS void AS $$
BEGIN
  INSERT INTO user_location_history (user_id, location_node_id, context, used_at, usage_count)
  VALUES (p_user_id, p_location_node_id, p_context, CURRENT_TIMESTAMP, 1)
  ON CONFLICT (user_id, location_node_id, context)
  DO UPDATE SET
    used_at = CURRENT_TIMESTAMP,
    usage_count = user_location_history.usage_count + 1;
END;
$$ LANGUAGE plpgsql;

-- Cleanup old history (keep last 100 per user per context)
CREATE OR REPLACE FUNCTION cleanup_old_location_history() RETURNS void AS $$
BEGIN
  DELETE FROM user_location_history
  WHERE id IN (
    SELECT id FROM (
      SELECT id,
        ROW_NUMBER() OVER (
          PARTITION BY user_id, context 
          ORDER BY used_at DESC
        ) as rn
      FROM user_location_history
    ) ranked
    WHERE rn > 100
  );
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE user_location_history IS 'Tracks user location usage for recent/frequent shortcuts';
COMMENT ON FUNCTION record_location_usage IS 'Records or updates location usage by user';
