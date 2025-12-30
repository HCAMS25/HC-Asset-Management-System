-- ============================================================================
-- LOCATION TEMPLATES FEATURE
-- V0 Prompt 2: Predefine location bundles for rapid asset entry
-- ============================================================================

-- Location templates table
CREATE TABLE location_template (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tenant_id INT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_tenant_active (tenant_id, is_active),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Location template bindings table
CREATE TABLE location_template_binding (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    template_id INT UNSIGNED NOT NULL,
    context_node_id INT UNSIGNED NOT NULL COMMENT 'Division/Dept node the template is based on',
    premises_node_id INT UNSIGNED NULL,
    building_node_id INT UNSIGNED NULL,
    floor_node_id INT UNSIGNED NULL,
    room_node_id INT UNSIGNED NULL,
    notes TEXT NULL,
    
    FOREIGN KEY (template_id) REFERENCES location_template(id) ON DELETE CASCADE,
    FOREIGN KEY (context_node_id) REFERENCES locations(id) ON DELETE RESTRICT,
    FOREIGN KEY (premises_node_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (building_node_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (floor_node_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (room_node_id) REFERENCES locations(id) ON DELETE SET NULL,
    
    INDEX idx_template (template_id),
    INDEX idx_context (context_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Validation trigger: Ensure all bound nodes belong to same tenant branch
DELIMITER $$

CREATE TRIGGER trg_validate_template_binding_insert
BEFORE INSERT ON location_template_binding
FOR EACH ROW
BEGIN
    DECLARE context_path VARCHAR(1000);
    DECLARE premises_path VARCHAR(1000);
    DECLARE building_path VARCHAR(1000);
    DECLARE floor_path VARCHAR(1000);
    DECLARE room_path VARCHAR(1000);
    
    -- Get context node full_path
    SELECT full_path INTO context_path 
    FROM locations 
    WHERE id = NEW.context_node_id;
    
    -- Validate premises node is under context
    IF NEW.premises_node_id IS NOT NULL THEN
        SELECT full_path INTO premises_path 
        FROM locations 
        WHERE id = NEW.premises_node_id;
        
        IF premises_path NOT LIKE CONCAT(context_path, '%') THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Premises node must be a descendant of context node';
        END IF;
    END IF;
    
    -- Validate building node is under premises (if both provided)
    IF NEW.building_node_id IS NOT NULL AND NEW.premises_node_id IS NOT NULL THEN
        SELECT full_path INTO building_path 
        FROM locations 
        WHERE id = NEW.building_node_id;
        
        IF building_path NOT LIKE CONCAT(premises_path, '%') THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Building node must be a descendant of premises node';
        END IF;
    END IF;
    
    -- Validate floor node is under building (if both provided)
    IF NEW.floor_node_id IS NOT NULL AND NEW.building_node_id IS NOT NULL THEN
        SELECT full_path INTO floor_path 
        FROM locations 
        WHERE id = NEW.floor_node_id;
        
        IF floor_path NOT LIKE CONCAT(building_path, '%') THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Floor node must be a descendant of building node';
        END IF;
    END IF;
    
    -- Validate room node is under floor (if both provided)
    IF NEW.room_node_id IS NOT NULL AND NEW.floor_node_id IS NOT NULL THEN
        SELECT full_path INTO room_path 
        FROM locations 
        WHERE id = NEW.room_node_id;
        
        IF room_path NOT LIKE CONCAT(floor_path, '%') THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Room node must be a descendant of floor node';
        END IF;
    END IF;
END$$

DELIMITER ;

-- View for template details with computed display path
CREATE OR REPLACE VIEW vw_location_template_details AS
SELECT 
    lt.id AS template_id,
    lt.tenant_id,
    lt.name AS template_name,
    lt.description,
    lt.is_active,
    lt.created_by,
    lt.created_at,
    lt.updated_at,
    
    ltb.id AS binding_id,
    ltb.context_node_id,
    l_context.location_name AS context_name,
    l_context.full_path AS context_path,
    
    ltb.premises_node_id,
    l_premises.location_name AS premises_name,
    l_premises.full_path AS premises_path,
    
    ltb.building_node_id,
    l_building.location_name AS building_name,
    
    ltb.floor_node_id,
    l_floor.location_name AS floor_name,
    
    ltb.room_node_id,
    l_room.location_name AS room_name,
    
    ltb.notes,
    
    -- Computed display path
    CONCAT_WS(' > ',
        l_context.location_name,
        l_premises.location_name,
        l_building.location_name,
        l_floor.location_name,
        l_room.location_name
    ) AS display_path
    
FROM location_template lt
LEFT JOIN location_template_binding ltb ON lt.id = ltb.template_id
LEFT JOIN locations l_context ON ltb.context_node_id = l_context.id
LEFT JOIN locations l_premises ON ltb.premises_node_id = l_premises.id
LEFT JOIN locations l_building ON ltb.building_node_id = l_building.id
LEFT JOIN locations l_floor ON ltb.floor_node_id = l_floor.id
LEFT JOIN locations l_room ON ltb.room_node_id = l_room.id;
