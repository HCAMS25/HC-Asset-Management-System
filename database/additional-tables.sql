-- ============================================================================
-- ADDITIONAL FAMS DATABASE TABLES
-- Missing tables identified from frontend analysis
-- ============================================================================

-- ----------------------------------------------------------------------------
-- REFERENCE DATA TABLES
-- ----------------------------------------------------------------------------

-- Locations hierarchy (States, LGAs, Buildings, Rooms)
CREATE TABLE locations (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    parent_id INT UNSIGNED NULL,
    location_type ENUM('state', 'lga', 'building', 'room', 'zone', 'office') NOT NULL,
    location_code VARCHAR(50) UNIQUE NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    full_path VARCHAR(1000) NULL COMMENT 'Hierarchical path for quick lookup',
    address TEXT NULL,
    gps_coordinates VARCHAR(100) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT UNSIGNED NULL,
    
    FOREIGN KEY (parent_id) REFERENCES locations(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_parent (parent_id),
    INDEX idx_type (location_type),
    INDEX idx_active (is_active),
    INDEX idx_code (location_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Departments/Units within MDAs
CREATE TABLE departments (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    organization_id INT UNSIGNED NOT NULL,
    parent_department_id INT UNSIGNED NULL,
    department_code VARCHAR(50) UNIQUE NOT NULL,
    department_name VARCHAR(255) NOT NULL,
    department_type ENUM('directorate', 'department', 'unit', 'section') NOT NULL,
    head_user_id INT UNSIGNED NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    FOREIGN KEY (head_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_org (organization_id),
    INDEX idx_parent (parent_department_id),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Asset Custodians (People responsible for assets)
CREATE TABLE custodians (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NULL COMMENT 'Link to users table if custodian is a user',
    staff_id VARCHAR(50) UNIQUE NULL,
    full_name VARCHAR(255) NOT NULL,
    designation VARCHAR(255) NULL,
    department_id INT UNSIGNED NULL,
    email VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    location_id INT UNSIGNED NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_dept (department_id),
    INDEX idx_active (is_active),
    INDEX idx_name (full_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Professional Valuers for revaluation
CREATE TABLE valuers (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    valuer_name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NULL,
    registration_number VARCHAR(100) UNIQUE NULL,
    professional_body VARCHAR(255) NULL COMMENT 'e.g., NIESV, RICS',
    email VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    address TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_active (is_active),
    INDEX idx_name (valuer_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Asset Categories with depreciation rules
CREATE TABLE asset_categories (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    parent_category_id INT UNSIGNED NULL,
    category_code VARCHAR(50) UNIQUE NOT NULL,
    category_name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    depreciation_method ENUM('straight_line', 'reducing_balance', 'units_of_production', 'none') DEFAULT 'straight_line',
    default_useful_life_years INT NULL,
    default_residual_value_rate DECIMAL(5,2) DEFAULT 0.00 COMMENT 'Percentage',
    is_depreciable BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (parent_category_id) REFERENCES asset_categories(id) ON DELETE RESTRICT,
    INDEX idx_parent (parent_category_id),
    INDEX idx_active (is_active),
    INDEX idx_code (category_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- TRANSACTION TRACKING TABLES
-- ----------------------------------------------------------------------------

-- Asset History/Movement Log (comprehensive audit trail)
CREATE TABLE asset_movements (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    asset_id INT UNSIGNED NOT NULL,
    movement_type ENUM('acquisition', 'location_transfer', 'custodian_change', 'status_change', 'maintenance', 'verification', 'revaluation', 'depreciation', 'disposal') NOT NULL,
    movement_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Before state
    previous_location_id INT UNSIGNED NULL,
    previous_custodian_id INT UNSIGNED NULL,
    previous_status VARCHAR(50) NULL,
    previous_value DECIMAL(15,2) NULL,
    
    -- After state  
    new_location_id INT UNSIGNED NULL,
    new_custodian_id INT UNSIGNED NULL,
    new_status VARCHAR(50) NULL,
    new_value DECIMAL(15,2) NULL,
    
    -- Transaction reference
    reference_type VARCHAR(50) NULL COMMENT 'transfer_request, disposal_request, etc.',
    reference_id INT UNSIGNED NULL,
    
    reason TEXT NULL,
    performed_by INT UNSIGNED NULL,
    approved_by INT UNSIGNED NULL,
    notes TEXT NULL,
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (previous_location_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (previous_custodian_id) REFERENCES custodians(id) ON DELETE SET NULL,
    FOREIGN KEY (new_location_id) REFERENCES locations(id) ON DELETE SET NULL,
    FOREIGN KEY (new_custodian_id) REFERENCES custodians(id) ON DELETE SET NULL,
    FOREIGN KEY (performed_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_asset (asset_id),
    INDEX idx_type (movement_type),
    INDEX idx_date (movement_date),
    INDEX idx_reference (reference_type, reference_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Impairment records for assets
CREATE TABLE impairments (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    asset_id INT UNSIGNED NOT NULL,
    impairment_date DATE NOT NULL,
    carrying_amount_before DECIMAL(15,2) NOT NULL,
    recoverable_amount DECIMAL(15,2) NOT NULL,
    impairment_loss DECIMAL(15,2) NOT NULL,
    reason TEXT NOT NULL,
    assessment_method ENUM('value_in_use', 'fair_value_less_disposal', 'market_comparison') NOT NULL,
    assessor_name VARCHAR(255) NULL,
    supporting_document_id INT UNSIGNED NULL,
    is_reversed BOOLEAN DEFAULT FALSE,
    reversal_date DATE NULL,
    reversal_amount DECIMAL(15,2) NULL,
    created_by INT UNSIGNED NULL,
    approved_by INT UNSIGNED NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (supporting_document_id) REFERENCES documents(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_asset (asset_id),
    INDEX idx_date (impairment_date),
    INDEX idx_reversed (is_reversed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- QR Code tracking
CREATE TABLE qr_codes (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    asset_id INT UNSIGNED NOT NULL,
    qr_code_data TEXT NOT NULL,
    qr_image_path VARCHAR(500) NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    print_count INT DEFAULT 0,
    last_printed_at TIMESTAMP NULL,
    last_scanned_at TIMESTAMP NULL,
    scanned_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    UNIQUE KEY unique_asset (asset_id),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- WORKFLOW & COLLABORATION TABLES
-- ----------------------------------------------------------------------------

-- Comments/Notes on various entities
CREATE TABLE comments (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    entity_type VARCHAR(50) NOT NULL COMMENT 'asset, disposal_request, transfer_request, etc.',
    entity_id INT UNSIGNED NOT NULL,
    comment_text TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT TRUE COMMENT 'Internal vs external stakeholder visibility',
    created_by INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Email notifications queue
CREATE TABLE email_queue (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    recipient_email VARCHAR(255) NOT NULL,
    recipient_user_id INT UNSIGNED NULL,
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    template_name VARCHAR(100) NULL,
    template_data JSON NULL,
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    status ENUM('pending', 'sent', 'failed', 'cancelled') DEFAULT 'pending',
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 3,
    error_message TEXT NULL,
    scheduled_at TIMESTAMP NULL,
    sent_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (recipient_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_scheduled (scheduled_at),
    INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User activity log (separate from audit_logs for performance)
CREATE TABLE user_activity (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    activity_type VARCHAR(100) NOT NULL,
    activity_description VARCHAR(500) NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    session_id VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_type (activity_type),
    INDEX idx_created (created_at),
    INDEX idx_session (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dashboard widgets/preferences per user
CREATE TABLE dashboard_preferences (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    widget_config JSON NULL COMMENT 'Chart types, visibility, order',
    default_filters JSON NULL COMMENT 'Saved filter preferences',
    refresh_interval INT DEFAULT 300 COMMENT 'Seconds',
    theme VARCHAR(50) DEFAULT 'light',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Add missing composite indexes on main assets table
ALTER TABLE assets
    ADD INDEX idx_location_category (location_id, category_id),
    ADD INDEX idx_custodian_status (custodian_id, status),
    ADD INDEX idx_acquisition_date (acquisition_date),
    ADD INDEX idx_disposal_date (disposal_date);

-- Add indexes for verification queries
ALTER TABLE verification_entries
    ADD INDEX idx_exercise_status (exercise_id, verification_status),
    ADD INDEX idx_verifier_date (verified_by, verified_at);

-- Add indexes for financial reports
ALTER TABLE depreciation_schedules
    ADD INDEX idx_period_asset (period_year, period_month, asset_id),
    ADD INDEX idx_asset_period (asset_id, period_year, period_month);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Current asset status with full details
CREATE OR REPLACE VIEW vw_asset_full_details AS
SELECT 
    a.*,
    c.category_name,
    c.category_code,
    l.location_name,
    l.location_code,
    l.full_path AS location_path,
    cust.full_name AS custodian_name,
    cust.staff_id AS custodian_staff_id,
    cust.designation AS custodian_designation,
    o.organization_name AS mda_name,
    d.department_name,
    (a.acquisition_cost - COALESCE(a.accumulated_depreciation, 0)) AS net_book_value,
    COALESCE(ml.last_maintenance_date, NULL) AS last_maintenance_date,
    COALESCE(ve.last_verification_date, NULL) AS last_verification_date,
    COALESCE(ve.verification_status, 'unverified') AS last_verification_status
FROM assets a
LEFT JOIN asset_categories c ON a.category_id = c.id
LEFT JOIN locations l ON a.location_id = l.id
LEFT JOIN custodians cust ON a.custodian_id = cust.id
LEFT JOIN departments d ON cust.department_id = d.id
LEFT JOIN organizations o ON a.organization_id = o.id
LEFT JOIN (
    SELECT asset_id, MAX(maintenance_date) AS last_maintenance_date
    FROM maintenance_logs
    GROUP BY asset_id
) ml ON a.id = ml.asset_id
LEFT JOIN (
    SELECT asset_id, MAX(verified_at) AS last_verification_date, 
           verification_status
    FROM verification_entries
    WHERE verification_status IS NOT NULL
    GROUP BY asset_id
) ve ON a.id = ve.asset_id;

-- Asset movements summary
CREATE OR REPLACE VIEW vw_asset_movement_summary AS
SELECT 
    a.id AS asset_id,
    a.asset_name,
    COUNT(DISTINCT am.id) AS total_movements,
    COUNT(DISTINCT CASE WHEN am.movement_type = 'location_transfer' THEN am.id END) AS location_transfers,
    COUNT(DISTINCT CASE WHEN am.movement_type = 'custodian_change' THEN am.id END) AS custodian_changes,
    MAX(am.movement_date) AS last_movement_date,
    MAX(CASE WHEN am.movement_type = 'location_transfer' THEN am.movement_date END) AS last_transfer_date
FROM assets a
LEFT JOIN asset_movements am ON a.id = am.asset_id
GROUP BY a.id, a.asset_name;

-- Pending approvals summary
CREATE OR REPLACE VIEW vw_pending_approvals AS
SELECT 
    'disposal' AS request_type,
    dr.id AS request_id,
    dr.request_code AS request_code,
    a.asset_name,
    dr.disposal_type,
    dr.status,
    dr.created_at AS request_date,
    u.full_name AS initiator_name
FROM disposal_requests dr
JOIN assets a ON dr.asset_id = a.id
JOIN users u ON dr.requested_by = u.id
WHERE dr.status = 'pending_approval'

UNION ALL

SELECT 
    'transfer' AS request_type,
    tr.id AS request_id,
    tr.request_code AS request_code,
    a.asset_name,
    tr.transfer_type AS disposal_type,
    tr.status,
    tr.created_at AS request_date,
    u.full_name AS initiator_name
FROM transfer_requests tr
JOIN assets a ON tr.asset_id = a.id
JOIN users u ON tr.requested_by = u.id
WHERE tr.status = 'pending_approval'

UNION ALL

SELECT 
    'revaluation' AS request_type,
    rr.id AS request_id,
    rr.request_code AS request_code,
    a.asset_name,
    rr.valuation_method AS disposal_type,
    rr.status,
    rr.created_at AS request_date,
    u.full_name AS initiator_name
FROM revaluation_requests rr
JOIN assets a ON rr.asset_id = a.id
JOIN users u ON rr.requested_by = u.id
WHERE rr.status = 'pending_approval';

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Insert sample asset categories
INSERT INTO asset_categories (category_code, category_name, depreciation_method, default_useful_life_years, default_residual_value_rate) VALUES
('LAND', 'Land', 'none', NULL, 0.00),
('BLDG', 'Buildings', 'straight_line', 50, 10.00),
('VHCL', 'Motor Vehicles', 'straight_line', 5, 20.00),
('ITEQ', 'IT Equipment', 'straight_line', 3, 5.00),
('FURN', 'Furniture & Fixtures', 'straight_line', 10, 5.00),
('MACH', 'Machinery', 'straight_line', 15, 10.00);

-- Insert sample locations
INSERT INTO locations (location_type, location_code, location_name, full_path) VALUES
('state', 'KAN', 'Kano State', 'Kano State'),
('state', 'LAG', 'Lagos State', 'Lagos State'),
('state', 'FCT', 'FCT Abuja', 'FCT Abuja'),
('state', 'RIV', 'Rivers State', 'Rivers State');
