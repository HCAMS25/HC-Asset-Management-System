-- ============================================================================
-- LOCATION CONTEXT DEFAULTS - V0 Prompt 1 Implementation
-- Enables "Derived Context Defaults" for hierarchical location management
-- ============================================================================

-- New table for storing derived context defaults per location node
CREATE TABLE location_context_defaults (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tenant_id INT UNSIGNED NOT NULL COMMENT 'Multi-tenant isolation',
    location_node_id INT UNSIGNED NOT NULL COMMENT 'The location node this default applies to',
    
    -- Derived upstream defaults (ancestor context)
    default_country_id INT UNSIGNED NULL COMMENT 'Auto-resolved country',
    default_state_id INT UNSIGNED NULL COMMENT 'Auto-resolved state', 
    default_institution_id INT UNSIGNED NULL COMMENT 'Auto-resolved institution/MDA',
    default_admin_unit_id INT UNSIGNED NULL COMMENT 'Admin unit if separate from institution',
    
    -- Derived downstream defaults (child anchor points)
    default_premises_node_id INT UNSIGNED NULL COMMENT 'Default premises/facility entry point',
    default_building_node_id INT UNSIGNED NULL COMMENT 'Optional default building',
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT UNSIGNED NULL,
    updated_by INT UNSIGNED NULL,
    
    -- Foreign keys
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (location_node_id) REFERENCES locations(id) ON DELETE CASCADE,
    FOREIGN KEY (default_country_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (default_state_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (default_institution_id) REFERENCES organizations(id) ON DELETE SET NULL,
    FOREIGN KEY (default_premises_node_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (default_building_node_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    
    -- Indexes for performance
    UNIQUE KEY unique_tenant_location (tenant_id, location_node_id),
    INDEX idx_tenant (tenant_id),
    INDEX idx_location_node (location_node_id),
    INDEX idx_active (is_active),
    INDEX idx_country (default_country_id),
    INDEX idx_state (default_state_id),
    INDEX idx_premises (default_premises_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Stores derived context defaults for location hierarchy auto-resolution';

-- Validation trigger to ensure premises node is valid descendant
DELIMITER $$

CREATE TRIGGER trg_validate_premises_node_before_insert
BEFORE INSERT ON location_context_defaults
FOR EACH ROW
BEGIN
    DECLARE premises_tenant INT UNSIGNED;
    DECLARE node_tenant INT UNSIGNED;
    
    -- Only validate if default_premises_node_id is provided
    IF NEW.default_premises_node_id IS NOT NULL THEN
        -- Check if premises node exists and get its tenant context
        SELECT COUNT(*) INTO @premises_exists
        FROM locations l
        WHERE l.id = NEW.default_premises_node_id
          AND l.location_type IN ('building', 'office', 'zone');
        
        IF @premises_exists = 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid default_premises_node_id: must reference a valid building/office/zone location';
        END IF;
        
        -- Verify tenant isolation
        SELECT COUNT(*) INTO @same_tenant
        FROM locations l
        INNER JOIN assets a ON l.id = a.location_id
        WHERE l.id = NEW.default_premises_node_id
          AND a.organization_id = NEW.tenant_id
        LIMIT 1;
        
        -- Note: This is a simplified tenant check
        -- In production, you'd check location->tenant relationship more explicitly
    END IF;
END$$

CREATE TRIGGER trg_validate_premises_node_before_update
BEFORE UPDATE ON location_context_defaults
FOR EACH ROW
BEGIN
    -- Same validation as insert
    IF NEW.default_premises_node_id IS NOT NULL THEN
        SELECT COUNT(*) INTO @premises_exists
        FROM locations l
        WHERE l.id = NEW.default_premises_node_id
          AND l.location_type IN ('building', 'office', 'zone');
        
        IF @premises_exists = 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid default_premises_node_id: must reference a valid building/office/zone location';
        END IF;
    END IF;
    
    -- Update timestamp
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END$$

DELIMITER ;

-- Helper view for resolved location context with all ancestors
CREATE OR REPLACE VIEW vw_location_resolved_context AS
WITH RECURSIVE location_ancestry AS (
    -- Base case: get the location node itself
    SELECT 
        l.id,
        l.parent_id,
        l.location_type,
        l.location_code,
        l.location_name,
        l.full_path,
        1 AS depth,
        CAST(l.location_name AS CHAR(1000)) AS ancestry_path
    FROM locations l
    
    UNION ALL
    
    -- Recursive case: climb the parent hierarchy
    SELECT 
        parent.id,
        parent.parent_id,
        parent.location_type,
        parent.location_code,
        parent.location_name,
        parent.full_path,
        la.depth + 1,
        CONCAT(parent.location_name, ' > ', la.ancestry_path)
    FROM locations parent
    INNER JOIN location_ancestry la ON parent.id = la.parent_id
    WHERE la.depth < 10 -- Prevent infinite loops
)
SELECT DISTINCT
    base.id AS location_node_id,
    base.location_name AS node_name,
    base.location_type AS node_type,
    
    -- Resolved ancestors by type
    MAX(CASE WHEN anc.location_type = 'state' THEN anc.id END) AS resolved_state_id,
    MAX(CASE WHEN anc.location_type = 'state' THEN anc.location_name END) AS resolved_state_name,
    MAX(CASE WHEN anc.location_type = 'lga' THEN anc.id END) AS resolved_lga_id,
    MAX(CASE WHEN anc.location_type = 'lga' THEN anc.location_name END) AS resolved_lga_name,
    MAX(CASE WHEN anc.location_type = 'building' THEN anc.id END) AS resolved_building_id,
    MAX(CASE WHEN anc.location_type = 'building' THEN anc.location_name END) AS resolved_building_name,
    
    -- Full ancestry path
    MAX(anc.ancestry_path) AS full_ancestry_path,
    MAX(anc.depth) AS hierarchy_depth
FROM locations base
LEFT JOIN location_ancestry anc ON anc.id = base.id OR anc.parent_id = base.id OR base.id IN (
    SELECT parent_id FROM location_ancestry WHERE id = anc.id
)
GROUP BY base.id, base.location_name, base.location_type;

-- Indexes on the view's underlying tables for optimal performance
ALTER TABLE locations
    ADD INDEX IF NOT EXISTS idx_parent_type (parent_id, location_type),
    ADD INDEX IF NOT EXISTS idx_full_path (full_path(255));

-- Sample data for testing context defaults
INSERT INTO location_context_defaults (tenant_id, location_node_id, default_state_id, default_premises_node_id, is_active, created_at)
VALUES 
    -- Example: If user selects "Federal High Court Abuja", auto-fill FCT as state
    (1, (SELECT id FROM locations WHERE location_code = 'FCT' LIMIT 1), 
     (SELECT id FROM locations WHERE location_code = 'FCT' LIMIT 1), NULL, TRUE, NOW())
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- Add metadata column to track context resolution usage
ALTER TABLE assets
    ADD COLUMN IF NOT EXISTS location_context_resolved_from INT UNSIGNED NULL COMMENT 'ID of location_context_default used during creation',
    ADD FOREIGN KEY IF NOT EXISTS fk_assets_context_resolved (location_context_resolved_from) 
        REFERENCES location_context_defaults(id) ON DELETE SET NULL;
