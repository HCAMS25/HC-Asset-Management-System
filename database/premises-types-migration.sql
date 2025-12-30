-- Premises Types Support Migration
-- Adds premises_type field to locations table for PREMISES-level nodes

-- Add premises_type ENUM column to locations table
ALTER TABLE locations 
ADD COLUMN premises_type ENUM('COURT', 'RESIDENCE', 'GUEST_HOUSE', 'WAREHOUSE', 'ANNEX', 'OTHER') NULL
COMMENT 'Type of premises - only applicable when location_type = building/premises';

-- Create index for filtering by premises type
CREATE INDEX idx_premises_type ON locations(premises_type) WHERE premises_type IS NOT NULL;

-- Add validation trigger to ensure premises_type is only set for building-level locations
DELIMITER //
CREATE TRIGGER validate_premises_type_before_insert
BEFORE INSERT ON locations
FOR EACH ROW
BEGIN
  -- If premises_type is set, location_type must be 'building' or similar premises level
  IF NEW.premises_type IS NOT NULL AND NEW.location_type NOT IN ('building', 'premise', 'site') THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'premises_type can only be set for building/premises-level locations';
  END IF;
END//

CREATE TRIGGER validate_premises_type_before_update
BEFORE UPDATE ON locations
FOR EACH ROW
BEGIN
  IF NEW.premises_type IS NOT NULL AND NEW.location_type NOT IN ('building', 'premise', 'site') THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'premises_type can only be set for building/premises-level locations';
  END IF;
END//
DELIMITER ;

-- Update existing building records to have default premises_type
UPDATE locations 
SET premises_type = 'OTHER'
WHERE location_type = 'building' AND premises_type IS NULL;

COMMENT ON COLUMN locations.premises_type IS 'Premises classification: COURT, RESIDENCE, GUEST_HOUSE, WAREHOUSE, ANNEX, or OTHER';
