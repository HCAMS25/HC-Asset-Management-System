-- Asset Location Depth Rules
-- Configurable minimum location detail requirements per asset class

CREATE TABLE IF NOT EXISTS asset_location_rule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  asset_class VARCHAR(100) NOT NULL,
  min_depth VARCHAR(20) NOT NULL CHECK (min_depth IN ('CONTEXT_ONLY', 'PREMISES', 'BUILDING', 'FLOOR', 'ROOM')),
  require_premises_type VARCHAR(50),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(tenant_id, asset_class)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_asset_location_rule_tenant_class ON asset_location_rule(tenant_id, asset_class) WHERE is_active = true;

-- Seed data with sensible defaults
INSERT INTO asset_location_rule (tenant_id, asset_class, min_depth, require_premises_type, is_active)
SELECT 
  '00000000-0000-0000-0000-000000000001'::UUID, -- Default tenant
  asset_class,
  min_depth,
  require_premises_type,
  true
FROM (VALUES
  ('Land', 'PREMISES', 'COURT'),
  ('Buildings', 'PREMISES', NULL),
  ('Furniture', 'BUILDING', NULL),
  ('IT Equipment', 'ROOM', NULL),
  ('Machinery', 'BUILDING', NULL),
  ('Vehicles', 'PREMISES', NULL),
  ('Motor Vehicles', 'PREMISES', NULL),
  ('Plant & Machinery', 'BUILDING', NULL),
  ('Equipment', 'BUILDING', NULL)
) AS defaults(asset_class, min_depth, require_premises_type)
ON CONFLICT (tenant_id, asset_class) DO NOTHING;

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_asset_location_rule_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER asset_location_rule_updated_at
BEFORE UPDATE ON asset_location_rule
FOR EACH ROW
EXECUTE FUNCTION update_asset_location_rule_updated_at();

COMMENT ON TABLE asset_location_rule IS 'Configurable location depth requirements per asset class';
COMMENT ON COLUMN asset_location_rule.min_depth IS 'Minimum location hierarchy depth required: CONTEXT_ONLY, PREMISES, BUILDING, FLOOR, or ROOM';
COMMENT ON COLUMN asset_location_rule.require_premises_type IS 'Optional specific premises type required (e.g., COURT, RESIDENCE)';
