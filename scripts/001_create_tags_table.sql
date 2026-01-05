-- Migration: Add Tags Table for Asset Subcategory System
-- Purpose: Implement flexible tag system that can act as subcategories
-- Date: 2025-01-23
-- IPSAS Compliance: Does not affect existing IPSAS categories or depreciation logic

CREATE TABLE IF NOT EXISTS tags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  scope_category_id INT NULL,
  tag_type VARCHAR(50) DEFAULT 'SUBCATEGORY',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by INT NULL,
  
  -- Foreign key to asset_categories table
  CONSTRAINT fk_tags_category FOREIGN KEY (scope_category_id) 
    REFERENCES asset_categories(id) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE,
  
  -- Unique constraint: same tag name cannot exist twice within same category scope
  -- NULL scope_category_id means global tag
  CONSTRAINT uk_tags_name_scope UNIQUE (name, scope_category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indexes for performance
CREATE INDEX idx_tags_scope_category ON tags(scope_category_id);
CREATE INDEX idx_tags_active ON tags(is_active);
CREATE INDEX idx_tags_type ON tags(tag_type);
CREATE INDEX idx_tags_name ON tags(name);

-- Comments for documentation
ALTER TABLE tags COMMENT = 'Tags for asset subcategory classification and flexible categorization';
