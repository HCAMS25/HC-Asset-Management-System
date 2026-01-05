-- Migration: Add Asset-Tags Junction Table
-- Purpose: Many-to-many relationship between assets and tags
-- Date: 2025-01-23
-- IPSAS Compliance: Does not affect existing asset structure or financial calculations

CREATE TABLE IF NOT EXISTS asset_tags (
  asset_id INT NOT NULL,
  tag_id INT NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_by INT NULL,
  
  -- Primary key on both columns for junction table
  PRIMARY KEY (asset_id, tag_id),
  
  -- Foreign key to assets table
  CONSTRAINT fk_asset_tags_asset FOREIGN KEY (asset_id) 
    REFERENCES assets(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  
  -- Foreign key to tags table
  CONSTRAINT fk_asset_tags_tag FOREIGN KEY (tag_id) 
    REFERENCES tags(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indexes for performance
CREATE INDEX idx_asset_tags_asset ON asset_tags(asset_id);
CREATE INDEX idx_asset_tags_tag ON asset_tags(tag_id);
CREATE INDEX idx_asset_tags_assigned_at ON asset_tags(assigned_at);

-- Comments for documentation
ALTER TABLE asset_tags COMMENT = 'Junction table linking assets to their assigned tags';
