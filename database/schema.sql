-- ===================================================
-- FAMS (Fixed Asset Management System) Database Schema
-- MariaDB 10.6+ compatible
-- Version: 2.0 - Complete Implementation
-- ===================================================

-- Drop existing tables (in reverse order of dependencies)
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS verification_entries;
DROP TABLE IF EXISTS verification_exercises;
DROP TABLE IF EXISTS revaluation_requests;
DROP TABLE IF EXISTS transfer_requests;
DROP TABLE IF EXISTS disposal_requests;
DROP TABLE IF EXISTS depreciation_schedules;
DROP TABLE IF EXISTS maintenance_logs;
DROP TABLE IF EXISTS asset_photos;
DROP TABLE IF EXISTS assets;
DROP TABLE IF EXISTS lookup_values;
DROP TABLE IF EXISTS env_variables;
DROP TABLE IF EXISTS system_settings;
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS organizations;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS approval_workflows;
DROP TABLE IF EXISTS approval_instances;
DROP TABLE IF EXISTS team_assignments;
DROP TABLE IF EXISTS report_configurations;
DROP TABLE IF EXISTS report_executions;
DROP TABLE IF EXISTS api_configurations;
DROP TABLE IF EXISTS environment_variables;
DROP TABLE IF EXISTS backup_logs;
DROP TABLE IF EXISTS data_export_logs;

-- ===================================================
-- 1. ORGANIZATIONS TABLE
-- ===================================================
CREATE TABLE organizations (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(50),
    organization_type ENUM('Federal', 'State', 'LGA', 'Parastatal') NOT NULL,
    parent_id CHAR(36),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_org_parent (parent_id),
    INDEX idx_org_type (organization_type),
    INDEX idx_org_active (is_active),
    FOREIGN KEY (parent_id) REFERENCES organizations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 2. USERS TABLE
-- ===================================================
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('Super Admin', 'Admin', 'Asset Officer', 'Finance Officer', 'Senior Approver', 'Department Head', 'Field Officer', 'Viewer') NOT NULL,
    organization_id CHAR(36),
    department VARCHAR(100),
    phone_number VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role),
    INDEX idx_user_org (organization_id),
    INDEX idx_user_active (is_active),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 3. USER SESSIONS TABLE
-- ===================================================
CREATE TABLE user_sessions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    session_token VARCHAR(255) NOT NULL UNIQUE,
    refresh_token VARCHAR(255),
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_token (session_token),
    INDEX idx_session_user (user_id),
    INDEX idx_session_expires (expires_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 4. SYSTEM SETTINGS TABLE
-- ===================================================
CREATE TABLE system_settings (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    setting_type ENUM('financial', 'general', 'security', 'dataGovernance') NOT NULL,
    description TEXT,
    is_encrypted BOOLEAN DEFAULT FALSE,
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key),
    INDEX idx_setting_type (setting_type),
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 5. ENVIRONMENT VARIABLES TABLE
-- ===================================================
CREATE TABLE env_variables (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    var_key VARCHAR(100) NOT NULL UNIQUE,
    var_value TEXT,
    var_category ENUM('API & Services', 'Database', 'Authentication', 'Integrations', 'Feature Flags') NOT NULL,
    security_level ENUM('public', 'server', 'secret') DEFAULT 'server',
    description TEXT,
    is_required BOOLEAN DEFAULT FALSE,
    is_encrypted BOOLEAN DEFAULT FALSE,
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_env_key (var_key),
    INDEX idx_env_category (var_category),
    INDEX idx_env_security (security_level),
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 6. LOOKUP VALUES TABLE
-- ===================================================
CREATE TABLE lookup_values (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    category ENUM('Asset Condition', 'Disposal Type', 'Department', 'Location', 'Asset Category', 'Transfer Type', 'Valuation Method') NOT NULL,
    value VARCHAR(255) NOT NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_lookup_category (category),
    INDEX idx_lookup_active (is_active),
    INDEX idx_lookup_sort (sort_order),
    UNIQUE KEY unique_category_value (category, value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 7. ASSETS TABLE (Core Entity)
-- ===================================================
CREATE TABLE assets (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id VARCHAR(50) NOT NULL UNIQUE,
    asset_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    sub_category VARCHAR(100),
    
    -- Acquisition Details
    acquisition_date DATE NOT NULL,
    acquisition_cost DECIMAL(15, 2) NOT NULL,
    supplier VARCHAR(255),
    
    -- Location Hierarchy
    location_country VARCHAR(100),
    location_state VARCHAR(100),
    location_lga VARCHAR(100),
    location_facility VARCHAR(255),
    location_room VARCHAR(100),
    location_full_path TEXT,
    
    -- Custodian Details
    custodian_id CHAR(36),
    custodian_name VARCHAR(255),
    custodian_email VARCHAR(255),
    custodian_department VARCHAR(100),
    
    -- Status and Condition
    status ENUM('Active', 'In-Use', 'Under Maintenance', 'Missing', 'Disposed') DEFAULT 'Active',
    condition_rating ENUM('Excellent', 'Good', 'Fair', 'Poor', 'Unknown') DEFAULT 'Good',
    
    -- Financial Values
    current_nbv DECIMAL(15, 2) DEFAULT 0.00,
    accumulated_depreciation DECIMAL(15, 2) DEFAULT 0.00,
    residual_value DECIMAL(15, 2) DEFAULT 0.00,
    
    -- Depreciation Configuration
    depreciation_method ENUM('Straight-Line', 'Reducing Balance', 'Sum-of-Years-Digits') DEFAULT 'Straight-Line',
    useful_life_years INT,
    depreciation_rate DECIMAL(5, 2),
    depreciation_frequency ENUM('monthly', 'quarterly', 'yearly') DEFAULT 'monthly',
    
    -- QR Code and Photos
    qr_code_url VARCHAR(255),
    
    -- Metadata
    attributes JSON,
    notes TEXT,
    
    -- Audit Fields
    organization_id CHAR(36),
    created_by CHAR(36),
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Indexes for Performance
    INDEX idx_asset_id (asset_id),
    INDEX idx_asset_name (asset_name),
    INDEX idx_asset_category (category),
    INDEX idx_asset_status (status),
    INDEX idx_asset_location (location_facility, location_room),
    INDEX idx_asset_custodian (custodian_id),
    INDEX idx_asset_org (organization_id),
    INDEX idx_asset_acq_date (acquisition_date),
    INDEX idx_asset_deleted (deleted_at),
    FULLTEXT INDEX ft_asset_search (asset_name, asset_id, location_full_path),
    
    FOREIGN KEY (custodian_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 8. ASSET PHOTOS TABLE
-- ===================================================
CREATE TABLE asset_photos (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id CHAR(36) NOT NULL,
    photo_url VARCHAR(500) NOT NULL,
    photo_type ENUM('main', 'additional', 'verification', 'maintenance') DEFAULT 'additional',
    caption TEXT,
    uploaded_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_photo_asset (asset_id),
    INDEX idx_photo_type (photo_type),
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 9. MAINTENANCE LOGS TABLE
-- ===================================================
CREATE TABLE maintenance_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id CHAR(36) NOT NULL,
    
    -- Maintenance Details
    maintenance_type ENUM('Preventive Maintenance', 'Repairs', 'Inspection', 'Upgrade', 'Other') NOT NULL,
    description TEXT NOT NULL,
    maintenance_date DATE NOT NULL,
    
    -- Cost Details
    cost DECIMAL(15, 2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'NGN',
    
    -- Technician/Vendor Details
    technician_name VARCHAR(255),
    vendor_name VARCHAR(255),
    vendor_contact VARCHAR(100),
    
    -- Status
    status ENUM('Scheduled', 'In Progress', 'Completed', 'Cancelled') DEFAULT 'Completed',
    
    -- Documents
    supporting_documents JSON,
    
    -- Next Maintenance
    next_maintenance_date DATE,
    
    -- Audit
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_maint_asset (asset_id),
    INDEX idx_maint_date (maintenance_date),
    INDEX idx_maint_type (maintenance_type),
    INDEX idx_maint_status (status),
    INDEX idx_maint_created_by (created_by),
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 10. DEPRECIATION SCHEDULES TABLE
-- ===================================================
CREATE TABLE depreciation_schedules (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id CHAR(36) NOT NULL,
    period VARCHAR(20) NOT NULL,
    period_start_date DATE NOT NULL,
    period_end_date DATE NOT NULL,
    
    -- Depreciation Calculation
    opening_cost DECIMAL(15, 2) NOT NULL,
    depreciation_rate DECIMAL(5, 2) NOT NULL,
    depreciation_expense DECIMAL(15, 2) NOT NULL,
    accumulated_depreciation DECIMAL(15, 2) NOT NULL,
    net_book_value DECIMAL(15, 2) NOT NULL,
    
    -- Metadata
    is_posted BOOLEAN DEFAULT FALSE,
    posted_at TIMESTAMP NULL,
    posted_by CHAR(36),
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_dep_asset (asset_id),
    INDEX idx_dep_period (period),
    INDEX idx_dep_dates (period_start_date, period_end_date),
    INDEX idx_dep_posted (is_posted),
    UNIQUE KEY unique_asset_period (asset_id, period),
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 11. DISPOSAL REQUESTS TABLE
-- ===================================================
CREATE TABLE disposal_requests (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    request_id VARCHAR(50) NOT NULL UNIQUE,
    asset_id CHAR(36) NOT NULL,
    
    -- Disposal Details
    disposal_type ENUM('Sale', 'Donation', 'Scrap/Write-Off', 'Loss/Theft', 'Damage beyond repair') NOT NULL,
    reason TEXT NOT NULL,
    proposed_date DATE NOT NULL,
    actual_date DATE,
    
    -- Financial Details
    asset_nbv DECIMAL(15, 2) NOT NULL,
    proposed_proceeds DECIMAL(15, 2) DEFAULT 0.00,
    actual_proceeds DECIMAL(15, 2),
    gain_loss DECIMAL(15, 2),
    
    -- Status and Workflow
    status ENUM('Pending Approval', 'Approved', 'Rejected', 'Completed') DEFAULT 'Pending Approval',
    
    -- Approval Details
    initiator_id CHAR(36) NOT NULL,
    initiator_name VARCHAR(255) NOT NULL,
    initiator_email VARCHAR(255),
    
    approver_id CHAR(36),
    approver_name VARCHAR(255),
    approver_email VARCHAR(255),
    approved_at TIMESTAMP NULL,
    approval_notes TEXT,
    rejection_remarks TEXT,
    
    -- Completion Details
    completed_by CHAR(36),
    completed_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_disp_request_id (request_id),
    INDEX idx_disp_asset (asset_id),
    INDEX idx_disp_status (status),
    INDEX idx_disp_type (disposal_type),
    INDEX idx_disp_initiator (initiator_id),
    INDEX idx_disp_approver (approver_id),
    INDEX idx_disp_dates (proposed_date, actual_date),
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (initiator_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (completed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 12. DISPOSAL ATTACHMENTS TABLE
-- ===================================================
CREATE TABLE disposal_attachments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    disposal_id CHAR(36) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),
    file_size INT,
    uploaded_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_attach_disposal (disposal_id),
    FOREIGN KEY (disposal_id) REFERENCES disposal_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 13. TRANSFER REQUESTS TABLE
-- ===================================================
CREATE TABLE transfer_requests (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    request_id VARCHAR(50) NOT NULL UNIQUE,
    asset_id CHAR(36) NOT NULL,
    
    -- Transfer Details
    transfer_type ENUM('Location Transfer', 'Custodian Transfer', 'Inter-MDA Transfer') NOT NULL,
    reason TEXT NOT NULL,
    request_date DATE NOT NULL,
    effective_date DATE NOT NULL,
    
    -- From Details
    from_location VARCHAR(500),
    from_custodian_id CHAR(36),
    from_custodian_name VARCHAR(255),
    from_mda_id CHAR(36),
    from_mda_name VARCHAR(255),
    
    -- To Details
    to_location VARCHAR(500),
    to_custodian_id CHAR(36),
    to_custodian_name VARCHAR(255),
    to_mda_id CHAR(36),
    to_mda_name VARCHAR(255),
    
    -- Status and Workflow
    status ENUM('Pending Approval', 'Approved', 'Rejected', 'Completed') DEFAULT 'Pending Approval',
    requires_inter_mda_acceptance BOOLEAN DEFAULT FALSE,
    
    -- Validations
    new_location_active BOOLEAN DEFAULT TRUE,
    new_custodian_active BOOLEAN DEFAULT TRUE,
    
    -- Approval Details
    initiator_id CHAR(36) NOT NULL,
    initiator_name VARCHAR(255) NOT NULL,
    initiator_email VARCHAR(255),
    
    approver_id CHAR(36),
    approver_name VARCHAR(255),
    approver_email VARCHAR(255),
    approved_at TIMESTAMP NULL,
    approval_notes TEXT,
    rejection_remarks TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_trans_request_id (request_id),
    INDEX idx_trans_asset (asset_id),
    INDEX idx_trans_status (status),
    INDEX idx_trans_type (transfer_type),
    INDEX idx_trans_initiator (initiator_id),
    INDEX idx_trans_approver (approver_id),
    INDEX idx_trans_from_custodian (from_custodian_id),
    INDEX idx_trans_to_custodian (to_custodian_id),
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (initiator_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (from_custodian_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (to_custodian_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (from_mda_id) REFERENCES organizations(id) ON DELETE SET NULL,
    FOREIGN KEY (to_mda_id) REFERENCES organizations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 14. REVALUATION REQUESTS TABLE
-- ===================================================
CREATE TABLE revaluation_requests (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    request_id VARCHAR(50) NOT NULL UNIQUE,
    asset_id CHAR(36) NOT NULL,
    
    -- Valuation Details
    valuation_date DATE NOT NULL,
    valuation_method ENUM('Market Approach', 'Income Approach', 'Cost Approach') NOT NULL,
    valuer_name VARCHAR(255) NOT NULL,
    valuer_credentials VARCHAR(255),
    
    -- Financial Details
    current_nbv DECIMAL(15, 2) NOT NULL,
    new_fair_value DECIMAL(15, 2) NOT NULL,
    revaluation_surplus DECIMAL(15, 2) NOT NULL,
    surplus_percentage DECIMAL(5, 2),
    
    -- Certificate
    certificate_filename VARCHAR(255),
    certificate_url VARCHAR(500),
    
    -- Status and Workflow
    status ENUM('Pending Approval', 'Approved', 'Rejected') DEFAULT 'Pending Approval',
    
    -- Approval Details
    initiator_id CHAR(36) NOT NULL,
    initiator_name VARCHAR(255) NOT NULL,
    initiator_email VARCHAR(255),
    
    approver_id CHAR(36),
    approver_name VARCHAR(255),
    approver_email VARCHAR(255),
    approved_at TIMESTAMP NULL,
    approval_notes TEXT,
    rejection_remarks TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_reval_request_id (request_id),
    INDEX idx_reval_asset (asset_id),
    INDEX idx_reval_status (status),
    INDEX idx_reval_date (valuation_date),
    INDEX idx_reval_initiator (initiator_id),
    INDEX idx_reval_approver (approver_id),
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (initiator_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 15. VERIFICATION EXERCISES TABLE
-- ===================================================
CREATE TABLE verification_exercises (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    exercise_id VARCHAR(50) NOT NULL UNIQUE,
    exercise_name VARCHAR(255) NOT NULL,
    
    -- Schedule
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Status
    status ENUM('Active', 'Completed', 'Cancelled') DEFAULT 'Active',
    
    -- Scope
    scope_categories JSON,
    scope_locations JSON,
    scope_asset_ids JSON,
    
    -- Team Assignments
    team_assignments JSON,
    
    -- Progress Metrics
    total_assets INT DEFAULT 0,
    verified_count INT DEFAULT 0,
    unverified_count INT DEFAULT 0,
    missing_count INT DEFAULT 0,
    misplaced_count INT DEFAULT 0,
    percentage_complete DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Closure Details
    final_remarks TEXT,
    overall_accuracy DECIMAL(5, 2),
    report_url VARCHAR(500),
    closed_at TIMESTAMP NULL,
    closed_by CHAR(36),
    
    -- Audit
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_verif_exercise_id (exercise_id),
    INDEX idx_verif_status (status),
    INDEX idx_verif_dates (start_date, end_date),
    INDEX idx_verif_created_by (created_by),
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (closed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 16. VERIFICATION ENTRIES TABLE
-- ===================================================
CREATE TABLE verification_entries (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    exercise_id CHAR(36) NOT NULL,
    asset_id CHAR(36) NOT NULL,
    
    -- Verification Details
    expected_location VARCHAR(500),
    actual_location VARCHAR(500),
    status ENUM('Verified', 'Missing', 'Misplaced', 'Unverified') DEFAULT 'Unverified',
    condition_rating ENUM('Excellent', 'Good', 'Fair', 'Poor', 'Unknown'),
    
    -- Field Report
    notes TEXT,
    photos JSON,
    
    -- Resolution (for exceptions)
    resolution_action ENUM('Write-Off', 'Transfer', 'Continue Search', 'Found') NULL,
    resolution_notes TEXT,
    resolved_at TIMESTAMP NULL,
    resolved_by CHAR(36),
    
    -- Verification Metadata
    verified_by CHAR(36),
    verified_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_verif_entry_exercise (exercise_id),
    INDEX idx_verif_entry_asset (asset_id),
    INDEX idx_verif_entry_status (status),
    INDEX idx_verif_entry_verified_by (verified_by),
    UNIQUE KEY unique_exercise_asset (exercise_id, asset_id),
    
    FOREIGN KEY (exercise_id) REFERENCES verification_exercises(id) ON DELETE CASCADE,
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 17. AUDIT LOGS TABLE (Immutable)
-- ===================================================
CREATE TABLE audit_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Transaction Details
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- User Details
    user_id CHAR(36),
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_role VARCHAR(50),
    
    -- Action Details
    action ENUM('Created', 'Updated', 'Deleted', 'Approved', 'Rejected', 'Transferred', 'Disposed', 'Revalued', 'Verified', 'Login', 'Logout', 'Config Changed') NOT NULL,
    module ENUM('Assets', 'Disposals', 'Transfers', 'Revaluations', 'Verification', 'Admin', 'Depreciation', 'Auth', 'System') NOT NULL,
    
    -- Object Details
    object_id VARCHAR(100),
    object_type VARCHAR(50),
    
    -- Change Details
    before_values JSON,
    after_values JSON,
    
    -- Session Details
    ip_address VARCHAR(45),
    user_agent TEXT,
    session_id VARCHAR(255),
    
    -- Additional Context
    notes TEXT,
    
    INDEX idx_audit_timestamp (timestamp),
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_module (module),
    INDEX idx_audit_object (object_id, object_type),
    INDEX idx_audit_session (session_id),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 18. DOCUMENTS TABLE (Central Document Store)
-- ===================================================
CREATE TABLE documents (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Document Metadata
    document_name VARCHAR(500) NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    file_size_kb INT,
    mime_type VARCHAR(100),
    
    -- Document Classification
    category ENUM('Invoice', 'Receipt', 'Certificate', 'Report', 'Photo', 'Policy', 'Contract', 'Other') NOT NULL,
    
    -- Linked Entity
    entity_type ENUM('Asset', 'Disposal', 'Transfer', 'Revaluation', 'Verification', 'Maintenance', 'Other') NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    
    -- Access Control
    is_public BOOLEAN DEFAULT FALSE,
    allowed_roles JSON,
    
    -- Versioning
    version INT DEFAULT 1,
    parent_document_id CHAR(36),
    
    -- Retention
    retention_expiry_date DATE,
    is_archived BOOLEAN DEFAULT FALSE,
    archived_at TIMESTAMP NULL,
    
    -- Audit
    uploaded_by CHAR(36) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_doc_entity (entity_type, entity_id),
    INDEX idx_doc_type (document_type),
    INDEX idx_doc_category (category),
    INDEX idx_doc_uploaded_by (uploaded_by),
    INDEX idx_doc_archived (is_archived),
    
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (parent_document_id) REFERENCES documents(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 19. NOTIFICATIONS TABLE
-- ===================================================
CREATE TABLE notifications (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Recipient
    user_id CHAR(36) NOT NULL,
    
    -- Notification Content
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM('Info', 'Success', 'Warning', 'Error', 'Action Required') DEFAULT 'Info',
    
    -- Action Link
    action_url VARCHAR(500),
    action_label VARCHAR(100),
    
    -- Related Entity
    entity_type VARCHAR(50),
    entity_id VARCHAR(100),
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    
    -- Priority
    priority ENUM('Low', 'Normal', 'High', 'Urgent') DEFAULT 'Normal',
    
    -- Expiry
    expires_at TIMESTAMP NULL,
    
    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_read (is_read),
    INDEX idx_notif_type (notification_type),
    INDEX idx_notif_priority (priority),
    INDEX idx_notif_created (created_at),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 20. APPROVAL WORKFLOWS TABLE
-- ===================================================
CREATE TABLE approval_workflows (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Workflow Definition
    workflow_name VARCHAR(255) NOT NULL,
    workflow_type ENUM('Disposal', 'Transfer', 'Revaluation', 'Purchase', 'Budget', 'Other') NOT NULL,
    
    -- Approval Steps (JSON Array)
    approval_steps JSON NOT NULL,
    /*
    Example structure:
    [
      {
        "step": 1,
        "role": "Asset Officer",
        "action": "Initiate",
        "required": true
      },
      {
        "step": 2,
        "role": "Department Head",
        "action": "Review",
        "required": true
      },
      {
        "step": 3,
        "role": "Finance Officer",
        "action": "Approve",
        "required": true
      }
    ]
    */
    
    -- Conditions
    conditions JSON,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_workflow_type (workflow_type),
    INDEX idx_workflow_active (is_active),
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 21. APPROVAL INSTANCES TABLE
-- ===================================================
CREATE TABLE approval_instances (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    workflow_id CHAR(36) NOT NULL,
    
    -- Request Details
    request_type ENUM('Disposal', 'Transfer', 'Revaluation', 'Other') NOT NULL,
    request_id CHAR(36) NOT NULL,
    
    -- Current Status
    current_step INT NOT NULL DEFAULT 1,
    overall_status ENUM('Pending', 'Approved', 'Rejected', 'Cancelled') DEFAULT 'Pending',
    
    -- Step History
    approval_history JSON,
    
    -- Timing
    initiated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    -- Audit
    initiated_by CHAR(36) NOT NULL,
    
    INDEX idx_approval_inst_workflow (workflow_id),
    INDEX idx_approval_inst_request (request_type, request_id),
    INDEX idx_approval_inst_status (overall_status),
    INDEX idx_approval_inst_initiated (initiated_by),
    
    FOREIGN KEY (workflow_id) REFERENCES approval_workflows(id) ON DELETE RESTRICT,
    FOREIGN KEY (initiated_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 22. TEAM ASSIGNMENTS TABLE
-- ===================================================
CREATE TABLE team_assignments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Assignment Context
    assignment_type ENUM('Verification', 'Audit', 'Maintenance', 'Project', 'Other') NOT NULL,
    assignment_id CHAR(36) NOT NULL,
    
    -- Team Member
    user_id CHAR(36) NOT NULL,
    role_in_assignment VARCHAR(100),
    
    -- Scope
    scope_description TEXT,
    assigned_assets JSON,
    assigned_locations JSON,
    
    -- Status
    status ENUM('Assigned', 'In Progress', 'Completed', 'Cancelled') DEFAULT 'Assigned',
    
    -- Progress Tracking
    progress_percentage DECIMAL(5, 2) DEFAULT 0.00,
    last_activity_at TIMESTAMP NULL,
    
    -- Timing
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date DATE,
    completed_at TIMESTAMP NULL,
    
    -- Audit
    assigned_by CHAR(36) NOT NULL,
    
    INDEX idx_team_assign_type (assignment_type, assignment_id),
    INDEX idx_team_assign_user (user_id),
    INDEX idx_team_assign_status (status),
    INDEX idx_team_assign_due (due_date),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 23. REPORT CONFIGURATIONS TABLE
-- ===================================================
CREATE TABLE report_configurations (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Report Definition
    report_name VARCHAR(255) NOT NULL UNIQUE,
    report_type VARCHAR(100) NOT NULL,
    report_description TEXT,
    
    -- Parameters Schema (JSON)
    parameters_schema JSON,
    
    -- Query/Logic
    sql_query TEXT,
    data_source VARCHAR(100),
    
    -- Output Format
    supported_formats JSON, -- ['PDF', 'Excel', 'CSV']
    
    -- Access Control
    required_role VARCHAR(100),
    is_public BOOLEAN DEFAULT FALSE,
    
    -- Scheduling
    can_be_scheduled BOOLEAN DEFAULT FALSE,
    default_schedule VARCHAR(50),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_report_config_type (report_type),
    INDEX idx_report_config_active (is_active),
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 24. REPORT EXECUTIONS TABLE
-- ===================================================
CREATE TABLE report_executions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    report_config_id CHAR(36) NOT NULL,
    
    -- Execution Parameters
    parameters_used JSON,
    
    -- Output
    output_file_path VARCHAR(1000),
    output_format VARCHAR(20),
    file_size_kb INT,
    
    -- Status
    status ENUM('Running', 'Completed', 'Failed') NOT NULL,
    error_message TEXT,
    
    -- Performance
    execution_time_ms INT,
    rows_returned INT,
    
    -- Audit
    executed_by CHAR(36) NOT NULL,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_report_exec_config (report_config_id),
    INDEX idx_report_exec_status (status),
    INDEX idx_report_exec_user (executed_by),
    INDEX idx_report_exec_date (executed_at),
    
    FOREIGN KEY (report_config_id) REFERENCES report_configurations(id) ON DELETE CASCADE,
    FOREIGN KEY (executed_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 25. API CONFIGURATIONS TABLE
-- ===================================================
CREATE TABLE api_configurations (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- API Details
    api_name VARCHAR(255) NOT NULL UNIQUE,
    api_category ENUM('Assets', 'Depreciation', 'Disposal', 'Transfer', 'Revaluation', 'Verification', 'Reports', 'Admin', 'Auth', 'Other') NOT NULL,
    base_url VARCHAR(500) NOT NULL,
    
    -- Authentication
    auth_method ENUM('Bearer Token', 'API Key', 'OAuth 2.0', 'Basic Auth', 'None') DEFAULT 'Bearer Token',
    auth_credentials JSON, -- Encrypted storage
    
    -- Configuration
    timeout_seconds INT DEFAULT 30,
    retry_attempts INT DEFAULT 3,
    rate_limit_per_minute INT,
    
    -- SSL/TLS
    verify_ssl BOOLEAN DEFAULT TRUE,
    ssl_certificate TEXT,
    
    -- Headers & Options
    default_headers JSON,
    custom_options JSON,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_tested_at TIMESTAMP NULL,
    last_test_status ENUM('Success', 'Failed', 'Not Tested') DEFAULT 'Not Tested',
    
    -- Audit
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_api_config_category (api_category),
    INDEX idx_api_config_active (is_active),
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 26. ENVIRONMENT VARIABLES TABLE
-- ===================================================
CREATE TABLE environment_variables (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Variable Details
    var_key VARCHAR(255) NOT NULL UNIQUE,
    var_value TEXT,
    var_type ENUM('API & Services', 'Database', 'Authentication', 'Integrations', 'Feature Flags', 'Other') NOT NULL,
    
    -- Security Classification
    is_secret BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    
    -- Description
    description TEXT,
    
    -- Validation
    requires_server_restart BOOLEAN DEFAULT FALSE,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_updated_by CHAR(36),
    
    INDEX idx_env_var_type (var_type),
    INDEX idx_env_var_active (is_active),
    INDEX idx_env_var_secret (is_secret),
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (last_updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 27. BACKUP LOGS TABLE
-- ===================================================
CREATE TABLE backup_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Backup Details
    backup_type ENUM('Full', 'Incremental', 'Differential') NOT NULL,
    backup_location VARCHAR(1000) NOT NULL,
    backup_size_mb DECIMAL(10, 2),
    
    -- Status
    status ENUM('Running', 'Completed', 'Failed') NOT NULL,
    error_message TEXT,
    
    -- Timing
    started_at TIMESTAMP NOT NULL,
    completed_at TIMESTAMP NULL,
    duration_minutes INT,
    
    -- Verification
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP NULL,
    
    -- Retention
    retention_expiry_date DATE,
    
    -- Audit
    initiated_by CHAR(36),
    
    INDEX idx_backup_status (status),
    INDEX idx_backup_date (started_at),
    INDEX idx_backup_expiry (retention_expiry_date),
    
    FOREIGN KEY (initiated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- 28. DATA EXPORT LOGS TABLE
-- ===================================================
CREATE TABLE data_export_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Export Details
    export_type VARCHAR(100) NOT NULL,
    export_format ENUM('CSV', 'Excel', 'PDF', 'JSON') NOT NULL,
    
    -- Filters Applied
    filters_applied JSON,
    
    -- Output
    file_path VARCHAR(1000),
    file_size_kb INT,
    records_exported INT,
    
    -- Watermarking
    is_watermarked BOOLEAN DEFAULT FALSE,
    watermark_text VARCHAR(255),
    
    -- Status
    status ENUM('Processing', 'Completed', 'Failed') NOT NULL,
    error_message TEXT,
    
    -- Audit & Compliance
    exported_by CHAR(36) NOT NULL,
    exported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    purpose TEXT,
    ip_address VARCHAR(45),
    
    INDEX idx_export_type (export_type),
    INDEX idx_export_user (exported_by),
    INDEX idx_export_date (exported_at),
    
    FOREIGN KEY (exported_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- VIEWS FOR REPORTING
-- ===================================================

-- Asset Summary View
CREATE OR REPLACE VIEW v_asset_summary AS
SELECT 
    a.id,
    a.asset_id,
    a.asset_name,
    a.category,
    a.status,
    a.acquisition_cost,
    a.current_nbv,
    a.accumulated_depreciation,
    a.location_full_path,
    a.custodian_name,
    o.name as organization_name,
    a.created_at
FROM assets a
LEFT JOIN organizations o ON a.organization_id = o.id
WHERE a.deleted_at IS NULL;

-- IPSAS PPE Schedule View
CREATE OR REPLACE VIEW v_ipsas_ppe_schedule AS
SELECT 
    a.category,
    SUM(a.acquisition_cost) as opening_balance,
    SUM(CASE WHEN YEAR(a.acquisition_date) = YEAR(CURDATE()) THEN a.acquisition_cost ELSE 0 END) as additions,
    SUM(CASE WHEN d.status = 'Completed' AND YEAR(d.actual_date) = YEAR(CURDATE()) THEN a.acquisition_cost ELSE 0 END) as disposals,
    SUM(CASE WHEN r.status = 'Approved' THEN r.revaluation_surplus ELSE 0 END) as revaluations,
    SUM(a.accumulated_depreciation) as depreciation,
    SUM(a.current_nbv) as net_book_value
FROM assets a
LEFT JOIN disposal_requests d ON a.id = d.asset_id
LEFT JOIN revaluation_requests r ON a.id = r.asset_id
WHERE a.deleted_at IS NULL
GROUP BY a.category;

-- ===================================================
-- STORED PROCEDURES
-- ===================================================

DELIMITER //

-- Procedure to run depreciation for a period
CREATE PROCEDURE sp_run_depreciation(
    IN p_period VARCHAR(20),
    IN p_posted_by CHAR(36)
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_asset_id CHAR(36);
    DECLARE v_opening_cost DECIMAL(15,2);
    DECLARE v_depreciation_rate DECIMAL(5,2);
    DECLARE v_depreciation_expense DECIMAL(15,2);
    DECLARE v_accumulated_dep DECIMAL(15,2);
    DECLARE v_nbv DECIMAL(15,2);
    
    DECLARE cur_assets CURSOR FOR 
        SELECT id, current_nbv, depreciation_rate, accumulated_depreciation
        FROM assets 
        WHERE status IN ('Active', 'In-Use') 
        AND deleted_at IS NULL;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN cur_assets;
    
    read_loop: LOOP
        FETCH cur_assets INTO v_asset_id, v_opening_cost, v_depreciation_rate, v_accumulated_dep;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- Calculate depreciation expense
        SET v_depreciation_expense = v_opening_cost * (v_depreciation_rate / 100);
        SET v_accumulated_dep = v_accumulated_dep + v_depreciation_expense;
        SET v_nbv = v_opening_cost - v_accumulated_dep;
        
        -- Insert depreciation schedule entry
        INSERT INTO depreciation_schedules (
            asset_id, period, period_start_date, period_end_date,
            opening_cost, depreciation_rate, depreciation_expense,
            accumulated_depreciation, net_book_value,
            is_posted, posted_by, posted_at
        ) VALUES (
            v_asset_id, p_period, CURDATE(), LAST_DAY(CURDATE()),
            v_opening_cost, v_depreciation_rate, v_depreciation_expense,
            v_accumulated_dep, v_nbv,
            TRUE, p_posted_by, NOW()
        )
        ON DUPLICATE KEY UPDATE
            depreciation_expense = v_depreciation_expense,
            accumulated_depreciation = v_accumulated_dep,
            net_book_value = v_nbv;
        
        -- Update asset
        UPDATE assets 
        SET 
            accumulated_depreciation = v_accumulated_dep,
            current_nbv = v_nbv
        WHERE id = v_asset_id;
        
    END LOOP;
    
    CLOSE cur_assets;
END //

DELIMITER ;

-- ===================================================
-- SEED DATA (Optional)
-- ===================================================

-- Insert default organization
INSERT INTO organizations (id, name, short_name, organization_type, is_active) VALUES
('00000000-0000-0000-0000-000000000001', 'Federal Government of Nigeria', 'FGN', 'Federal', TRUE);

-- Insert default admin user (password: Admin@123)
INSERT INTO users (id, email, password_hash, full_name, role, organization_id, is_active, email_verified) VALUES
('00000000-0000-0000-0000-000000000001', 'admin@fams.gov.ng', '$2a$10$XqQzW8Y9Zw6fZN8YxL5aD.zK5L2vX9Y8qH5pW7fJ9K6L3nP2mQ1hK', 'System Administrator', 'Super Admin', '00000000-0000-0000-0000-000000000001', TRUE, TRUE);

-- Insert default lookup values
INSERT INTO lookup_values (category, value, sort_order, is_active) VALUES
('Asset Condition', 'Excellent', 1, TRUE),
('Asset Condition', 'Good', 2, TRUE),
('Asset Condition', 'Fair', 3, TRUE),
('Asset Condition', 'Poor', 4, TRUE),
('Asset Condition', 'Unknown', 5, TRUE),
('Disposal Type', 'Sale', 1, TRUE),
('Disposal Type', 'Donation', 2, TRUE),
('Disposal Type', 'Scrap/Write-Off', 3, TRUE),
('Disposal Type', 'Loss/Theft', 4, TRUE),
('Disposal Type', 'Damage beyond repair', 5, TRUE),
('Asset Category', 'Buildings', 1, TRUE),
('Asset Category', 'Vehicles', 2, TRUE),
('Asset Category', 'IT Equipment', 3, TRUE),
('Asset Category', 'Furniture', 4, TRUE),
('Asset Category', 'Machinery', 5, TRUE),
('Asset Category', 'Land', 6, TRUE),
('Transfer Type', 'Location Transfer', 1, TRUE),
('Transfer Type', 'Custodian Transfer', 2, TRUE),
('Transfer Type', 'Inter-MDA Transfer', 3, TRUE),
('Valuation Method', 'Market Approach', 1, TRUE),
('Valuation Method', 'Income Approach', 2, TRUE),
('Valuation Method', 'Cost Approach', 3, TRUE);

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description) VALUES
('default_depreciation_method', 'Straight-Line', 'financial', 'Default depreciation method for new assets'),
('default_depreciation_frequency', 'monthly', 'financial', 'Default depreciation frequency'),
('default_useful_life_buildings', '40', 'financial', 'Default useful life for buildings in years'),
('default_useful_life_vehicles', '5', 'financial', 'Default useful life for vehicles in years'),
('default_useful_life_it_equipment', '3', 'financial', 'Default useful life for IT equipment in years'),
('default_useful_life_furniture', '10', 'financial', 'Default useful life for furniture in years'),
('default_residual_value_rate', '10', 'financial', 'Default residual value percentage'),
('asset_id_prefix', 'FGN-', 'general', 'Prefix for auto-generated asset IDs'),
('asset_id_length', '8', 'general', 'Length of numeric portion of asset ID'),
('password_min_length', '8', 'security', 'Minimum password length'),
('password_require_uppercase', 'true', 'security', 'Require uppercase letters in password'),
('password_require_numbers', 'true', 'security', 'Require numbers in password'),
('session_timeout_minutes', '30', 'security', 'Session timeout in minutes'),
('audit_retention_years', '7', 'dataGovernance', 'Audit log retention period in years'),
('document_retention_years', '5', 'dataGovernance', 'Document retention period in years');

-- ===================================================
-- END OF SCHEMA
-- ===================================================
