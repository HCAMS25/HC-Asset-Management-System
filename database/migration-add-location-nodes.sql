-- V0 Prompt 7: Migration to add new location node columns while maintaining backward compatibility
-- This migration adds nullable columns for the new location hierarchy system

-- Add new nullable location node columns to assets table
ALTER TABLE assets
ADD COLUMN context_node_id CHAR(36) NULL COMMENT 'Reference to administrative context node (e.g., State Division)',
ADD COLUMN premises_node_id CHAR(36) NULL COMMENT 'Reference to premises/building node',
ADD COLUMN location_node_id CHAR(36) NULL COMMENT 'Reference to deepest physical location node (room/floor)',
ADD INDEX idx_context_node (context_node_id),
ADD INDEX idx_premises_node (premises_node_id),
ADD INDEX idx_location_node (location_node_id);

-- Add foreign key constraints if location_node table exists
-- Commented out as we don't want to block if table doesn't exist
-- ALTER TABLE assets
-- ADD CONSTRAINT fk_asset_context_node FOREIGN KEY (context_node_id) REFERENCES location_node(id) ON DELETE SET NULL,
-- ADD CONSTRAINT fk_asset_premises_node FOREIGN KEY (premises_node_id) REFERENCES location_node(id) ON DELETE SET NULL,
-- ADD CONSTRAINT fk_asset_location_node FOREIGN KEY (location_node_id) REFERENCES location_node(id) ON DELETE SET NULL;

-- Create migration tracking table
CREATE TABLE IF NOT EXISTS location_migration_log (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id CHAR(36) NOT NULL,
    migration_status ENUM('SUCCESS', 'PARTIAL', 'FAILED', 'SKIPPED') NOT NULL,
    inference_method VARCHAR(50),
    context_node_inferred BOOLEAN DEFAULT FALSE,
    premises_node_inferred BOOLEAN DEFAULT FALSE,
    location_node_inferred BOOLEAN DEFAULT FALSE,
    error_message TEXT,
    migrated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_status (migration_status),
    INDEX idx_asset (asset_id),
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;
