-- =============================================
-- FAMS Complete Database Schema
-- Fixed Asset Management System - IPSAS 17 Compliant
-- Version: 2.0
-- =============================================

-- Drop existing database if exists and create new
DROP DATABASE IF EXISTS fams_db;
CREATE DATABASE fams_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fams_db;

-- =============================================
-- SECTION 1: ADDITIONAL MISSING TABLES
-- =============================================

-- Table: asset_photos
-- Stores multiple photos for each asset
CREATE TABLE asset_photos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    asset_id BIGINT UNSIGNED NOT NULL,
    photo_url VARCHAR(500) NOT NULL,
    caption VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_by BIGINT UNSIGNED,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    file_size INT UNSIGNED COMMENT 'Size in bytes',
    mime_type VARCHAR(100),
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id),
    INDEX idx_asset_primary (asset_id, is_primary),
    INDEX idx_uploaded_at (uploaded_at DESC)
) ENGINE=InnoDB;

-- Table: bulk_import_batches
-- Tracks bulk upload sessions
CREATE TABLE bulk_import_batches (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    batch_reference VARCHAR(50) UNIQUE NOT NULL,
    uploaded_by BIGINT UNSIGNED NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    file_name VARCHAR(255) NOT NULL,
    total_rows INT UNSIGNED NOT NULL,
    successful_imports INT UNSIGNED DEFAULT 0,
    failed_imports INT UNSIGNED DEFAULT 0,
    validation_errors JSON COMMENT 'Array of validation error details',
    processing_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (uploaded_by) REFERENCES users(id),
    INDEX idx_status (processing_status),
    INDEX idx_upload_date (upload_date DESC)
) ENGINE=InnoDB;

-- Table: bulk_import_errors
-- Detailed error log for failed bulk imports
CREATE TABLE bulk_import_errors (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    batch_id BIGINT UNSIGNED NOT NULL,
    row_number INT UNSIGNED NOT NULL,
    field_name VARCHAR(100),
    error_type VARCHAR(50) NOT NULL,
    error_message TEXT NOT NULL,
    row_data JSON COMMENT 'Full row data for reference',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES bulk_import_batches(id) ON DELETE CASCADE,
    INDEX idx_batch (batch_id),
    INDEX idx_error_type (error_type)
) ENGINE=InnoDB;

-- Table: qr_code_scans
-- Tracks QR code scan history for verification
CREATE TABLE qr_code_scans (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    qr_code_id BIGINT UNSIGNED NOT NULL,
    asset_id BIGINT UNSIGNED NOT NULL,
    scanned_by BIGINT UNSIGNED NOT NULL,
    scan_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    scan_location_gps VARCHAR(100) COMMENT 'Latitude,Longitude',
    scan_device_info VARCHAR(255) COMMENT 'Device details',
    verification_exercise_id BIGINT UNSIGNED NULL,
    scan_result ENUM('success', 'mismatch', 'error') DEFAULT 'success',
    notes TEXT,
    FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id),
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (scanned_by) REFERENCES users(id),
    FOREIGN KEY (verification_exercise_id) REFERENCES verification_exercises(id),
    INDEX idx_scan_timestamp (scan_timestamp DESC),
    INDEX idx_verification (verification_exercise_id)
) ENGINE=InnoDB;

-- Table: depreciation_exceptions
-- Stores depreciation calculation exceptions
CREATE TABLE depreciation_exceptions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    asset_id BIGINT UNSIGNED NOT NULL,
    exception_type VARCHAR(100) NOT NULL COMMENT 'e.g., missing_acquisition_date, negative_nbv',
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    description TEXT NOT NULL,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    resolved_by BIGINT UNSIGNED NULL,
    resolution_notes TEXT,
    status ENUM('open', 'in_progress', 'resolved', 'ignored') DEFAULT 'open',
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (resolved_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_severity (severity),
    INDEX idx_detected_at (detected_at DESC)
) ENGINE=InnoDB;

-- Table: asset_tags
-- Flexible tagging system for assets
CREATE TABLE asset_tags (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tag_name VARCHAR(100) NOT NULL UNIQUE,
    tag_category VARCHAR(50) COMMENT 'e.g., project, department, priority',
    color_code VARCHAR(7) COMMENT 'Hex color for UI display',
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_category (tag_category)
) ENGINE=InnoDB;

-- Table: asset_tag_assignments
-- Many-to-many relationship for asset tags
CREATE TABLE asset_tag_assignments (
    asset_id BIGINT UNSIGNED NOT NULL,
    tag_id BIGINT UNSIGNED NOT NULL,
    assigned_by BIGINT UNSIGNED NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (asset_id, tag_id),
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES asset_tags(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id),
    INDEX idx_tag (tag_id)
) ENGINE=InnoDB;

-- Table: scheduled_reports
-- Automated report generation schedule
CREATE TABLE scheduled_reports (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
    report_type VARCHAR(100) NOT NULL,
    schedule_frequency ENUM('daily', 'weekly', 'monthly', 'quarterly', 'annually') NOT NULL,
    schedule_day_of_week TINYINT COMMENT '1-7 for weekly',
    schedule_day_of_month TINYINT COMMENT '1-31 for monthly',
    schedule_time TIME NOT NULL,
    parameters JSON COMMENT 'Report parameters and filters',
    recipients JSON COMMENT 'Email addresses array',
    export_format VARCHAR(20) DEFAULT 'pdf',
    is_active BOOLEAN DEFAULT TRUE,
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_run_at TIMESTAMP NULL,
    next_run_at TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_next_run (next_run_at),
    INDEX idx_active (is_active)
) ENGINE=InnoDB;

-- Table: user_preferences
-- User-specific UI preferences and settings
CREATE TABLE user_preferences (
    user_id BIGINT UNSIGNED PRIMARY KEY,
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'en',
    date_format VARCHAR(20) DEFAULT 'YYYY-MM-DD',
    time_zone VARCHAR(50) DEFAULT 'UTC',
    rows_per_page INT DEFAULT 25,
    default_dashboard VARCHAR(50),
    notification_preferences JSON,
    custom_settings JSON,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Table: system_alerts
-- System-wide alerts and announcements
CREATE TABLE system_alerts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    alert_type ENUM('info', 'warning', 'error', 'success') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP NULL,
    is_dismissible BOOLEAN DEFAULT TRUE,
    target_audience ENUM('all', 'admins', 'finance', 'asset_officers') DEFAULT 'all',
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_active_alerts (start_date, end_date),
    INDEX idx_target (target_audience)
) ENGINE=InnoDB;

-- Table: user_alert_dismissals
-- Track which users dismissed which alerts
CREATE TABLE user_alert_dismissals (
    user_id BIGINT UNSIGNED NOT NULL,
    alert_id BIGINT UNSIGNED NOT NULL,
    dismissed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, alert_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (alert_id) REFERENCES system_alerts(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================
-- SECTION 2: STORED PROCEDURES
-- =============================================

DELIMITER //

-- Procedure: Calculate Asset Depreciation
CREATE PROCEDURE sp_calculate_asset_depreciation(
    IN p_asset_id BIGINT UNSIGNED,
    IN p_calculation_date DATE,
    OUT p_depreciation_amount DECIMAL(15,2),
    OUT p_new_nbv DECIMAL(15,2)
)
BEGIN
    DECLARE v_acquisition_cost DECIMAL(15,2);
    DECLARE v_residual_value DECIMAL(15,2);
    DECLARE v_useful_life_years INT;
    DECLARE v_depreciation_method VARCHAR(50);
    DECLARE v_accumulated_depreciation DECIMAL(15,2);
    DECLARE v_acquisition_date DATE;
    DECLARE v_months_elapsed INT;
    
    -- Get asset details
    SELECT acquisition_cost, residual_value, useful_life_years, 
           depreciation_method, accumulated_depreciation, acquisition_date
    INTO v_acquisition_cost, v_residual_value, v_useful_life_years,
         v_depreciation_method, v_accumulated_depreciation, v_acquisition_date
    FROM assets
    WHERE id = p_asset_id;
    
    -- Calculate months elapsed
    SET v_months_elapsed = TIMESTAMPDIFF(MONTH, v_acquisition_date, p_calculation_date);
    
    IF v_depreciation_method = 'straight_line' THEN
        -- Straight line: (Cost - Residual) / Useful Life / 12 months
        SET p_depreciation_amount = (v_acquisition_cost - v_residual_value) / v_useful_life_years / 12;
    ELSEIF v_depreciation_method = 'reducing_balance' THEN
        -- Reducing balance at 20% per annum
        SET p_depreciation_amount = (v_acquisition_cost - v_accumulated_depreciation) * 0.20 / 12;
    ELSE
        SET p_depreciation_amount = 0;
    END IF;
    
    -- Calculate new NBV
    SET p_new_nbv = v_acquisition_cost - v_accumulated_depreciation - p_depreciation_amount;
    
    -- Ensure NBV doesn't go below residual value
    IF p_new_nbv < v_residual_value THEN
        SET p_new_nbv = v_residual_value;
        SET p_depreciation_amount = v_acquisition_cost - v_accumulated_depreciation - v_residual_value;
    END IF;
END//

-- Procedure: Run Depreciation for Period
CREATE PROCEDURE sp_run_depreciation_period(
    IN p_period_year INT,
    IN p_period_month INT,
    IN p_run_by BIGINT UNSIGNED
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_asset_id BIGINT UNSIGNED;
    DECLARE v_depreciation_amount DECIMAL(15,2);
    DECLARE v_new_nbv DECIMAL(15,2);
    DECLARE v_calculation_date DATE;
    DECLARE v_assets_processed INT DEFAULT 0;
    DECLARE v_exceptions_count INT DEFAULT 0;
    
    DECLARE asset_cursor CURSOR FOR 
        SELECT id FROM assets 
        WHERE status = 'active' AND is_depreciable = TRUE;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    SET v_calculation_date = LAST_DAY(CONCAT(p_period_year, '-', LPAD(p_period_month, 2, '0'), '-01'));
    
    START TRANSACTION;
    
    OPEN asset_cursor;
    
    read_loop: LOOP
        FETCH asset_cursor INTO v_asset_id;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- Calculate depreciation
        CALL sp_calculate_asset_depreciation(v_asset_id, v_calculation_date, v_depreciation_amount, v_new_nbv);
        
        -- Insert depreciation schedule entry
        INSERT INTO depreciation_schedule (
            asset_id, period_year, period_month, depreciation_amount,
            opening_nbv, closing_nbv, calculated_by, calculation_date
        ) VALUES (
            v_asset_id, p_period_year, p_period_month, v_depreciation_amount,
            (SELECT net_book_value FROM assets WHERE id = v_asset_id),
            v_new_nbv, p_run_by, v_calculation_date
        );
        
        -- Update asset accumulated depreciation and NBV
        UPDATE assets 
        SET accumulated_depreciation = accumulated_depreciation + v_depreciation_amount,
            net_book_value = v_new_nbv,
            last_depreciation_date = v_calculation_date,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_asset_id;
        
        SET v_assets_processed = v_assets_processed + 1;
    END LOOP;
    
    CLOSE asset_cursor;
    
    -- Count exceptions
    SELECT COUNT(*) INTO v_exceptions_count
    FROM depreciation_exceptions
    WHERE status = 'open' AND detected_at >= v_calculation_date;
    
    COMMIT;
    
    SELECT v_assets_processed AS assets_processed, v_exceptions_count AS exceptions_found;
END//

-- Procedure: Approve Disposal
CREATE PROCEDURE sp_approve_disposal(
    IN p_disposal_id BIGINT UNSIGNED,
    IN p_approved_by BIGINT UNSIGNED,
    IN p_approval_notes TEXT
)
BEGIN
    DECLARE v_asset_id BIGINT UNSIGNED;
    
    START TRANSACTION;
    
    -- Get asset ID
    SELECT asset_id INTO v_asset_id FROM disposals WHERE id = p_disposal_id;
    
    -- Update disposal status
    UPDATE disposals 
    SET approval_status = 'approved',
        approved_by = p_approved_by,
        approved_at = CURRENT_TIMESTAMP,
        approval_notes = p_approval_notes
    WHERE id = p_disposal_id;
    
    -- Update asset status
    UPDATE assets 
    SET status = 'pending_disposal',
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_asset_id;
    
    -- Create notification
    INSERT INTO notifications (user_id, title, message, notification_type, reference_type, reference_id)
    SELECT 
        initiated_by,
        'Disposal Request Approved',
        CONCAT('Your disposal request #DR-', LPAD(p_disposal_id, 5, '0'), ' has been approved'),
        'success',
        'disposal',
        p_disposal_id
    FROM disposals WHERE id = p_disposal_id;
    
    COMMIT;
END//

-- Procedure: Complete Disposal with Gain/Loss Calculation
CREATE PROCEDURE sp_complete_disposal(
    IN p_disposal_id BIGINT UNSIGNED,
    IN p_actual_proceeds DECIMAL(15,2),
    IN p_actual_disposal_date DATE,
    IN p_completed_by BIGINT UNSIGNED
)
BEGIN
    DECLARE v_asset_id BIGINT UNSIGNED;
    DECLARE v_current_nbv DECIMAL(15,2);
    DECLARE v_gain_loss DECIMAL(15,2);
    
    START TRANSACTION;
    
    -- Get asset details
    SELECT asset_id, current_net_book_value 
    INTO v_asset_id, v_current_nbv
    FROM disposals 
    WHERE id = p_disposal_id;
    
    -- Calculate gain/loss
    SET v_gain_loss = p_actual_proceeds - v_current_nbv;
    
    -- Update disposal record
    UPDATE disposals 
    SET actual_proceeds = p_actual_proceeds,
        actual_disposal_date = p_actual_disposal_date,
        gain_loss_amount = v_gain_loss,
        completion_status = 'completed',
        completed_by = p_completed_by,
        completed_at = CURRENT_TIMESTAMP
    WHERE id = p_disposal_id;
    
    -- Update asset status
    UPDATE assets 
    SET status = 'disposed',
        disposal_date = p_actual_disposal_date,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_asset_id;
    
    COMMIT;
    
    SELECT v_gain_loss AS gain_loss_amount;
END//

-- Procedure: Approve Transfer
CREATE PROCEDURE sp_approve_transfer(
    IN p_transfer_id BIGINT UNSIGNED,
    IN p_approved_by BIGINT UNSIGNED
)
BEGIN
    DECLARE v_asset_id BIGINT UNSIGNED;
    DECLARE v_new_location_id BIGINT UNSIGNED;
    DECLARE v_new_custodian_id BIGINT UNSIGNED;
    
    START TRANSACTION;
    
    -- Get transfer details
    SELECT asset_id, new_location_id, new_custodian_id
    INTO v_asset_id, v_new_location_id, v_new_custodian_id
    FROM transfers
    WHERE id = p_transfer_id;
    
    -- Update transfer status
    UPDATE transfers 
    SET approval_status = 'approved',
        approved_by = p_approved_by,
        approved_at = CURRENT_TIMESTAMP,
        completion_status = 'completed',
        completed_at = CURRENT_TIMESTAMP
    WHERE id = p_transfer_id;
    
    -- Update asset location and custodian
    UPDATE assets 
    SET location_id = v_new_location_id,
        custodian_id = v_new_custodian_id,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_asset_id;
    
    -- Log movement in asset movements table
    INSERT INTO asset_movements (
        asset_id, movement_type, from_location_id, to_location_id,
        from_custodian_id, to_custodian_id, movement_date, moved_by
    ) VALUES (
        v_asset_id, 'transfer', 
        (SELECT old_location_id FROM transfers WHERE id = p_transfer_id),
        v_new_location_id,
        (SELECT old_custodian_id FROM transfers WHERE id = p_transfer_id),
        v_new_custodian_id,
        CURRENT_TIMESTAMP,
        p_approved_by
    );
    
    COMMIT;
END//

-- Procedure: Approve and Post Revaluation
CREATE PROCEDURE sp_approve_revaluation(
    IN p_revaluation_id BIGINT UNSIGNED,
    IN p_approved_by BIGINT UNSIGNED
)
BEGIN
    DECLARE v_asset_id BIGINT UNSIGNED;
    DECLARE v_new_fair_value DECIMAL(15,2);
    DECLARE v_current_nbv DECIMAL(15,2);
    DECLARE v_revaluation_surplus DECIMAL(15,2);
    DECLARE v_remaining_life INT;
    
    START TRANSACTION;
    
    -- Get revaluation details
    SELECT asset_id, new_fair_value, current_net_book_value, revaluation_surplus, remaining_useful_life
    INTO v_asset_id, v_new_fair_value, v_current_nbv, v_revaluation_surplus, v_remaining_life
    FROM revaluations
    WHERE id = p_revaluation_id;
    
    -- Update revaluation status
    UPDATE revaluations 
    SET approval_status = 'approved',
        approved_by = p_approved_by,
        approved_at = CURRENT_TIMESTAMP
    WHERE id = p_revaluation_id;
    
    -- Update asset with new fair value (carrying amount)
    UPDATE assets 
    SET carrying_amount = v_new_fair_value,
        net_book_value = v_new_fair_value,
        revalued_amount = v_revaluation_surplus,
        last_revaluation_date = CURRENT_TIMESTAMP,
        useful_life_years = v_remaining_life,
        -- Reset accumulated depreciation to start fresh depreciation
        accumulated_depreciation = 0,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_asset_id;
    
    -- Record in revaluation surplus account (for financial reporting)
    INSERT INTO asset_movements (
        asset_id, movement_type, notes, movement_date, moved_by
    ) VALUES (
        v_asset_id, 'revaluation',
        CONCAT('Revaluation surplus: ', v_revaluation_surplus),
        CURRENT_TIMESTAMP,
        p_approved_by
    );
    
    COMMIT;
END//

-- Procedure: Create Verification Exercise
CREATE PROCEDURE sp_create_verification_exercise(
    IN p_exercise_name VARCHAR(255),
    IN p_scope_filters JSON,
    IN p_created_by BIGINT UNSIGNED,
    OUT p_exercise_id BIGINT UNSIGNED
)
BEGIN
    DECLARE v_total_assets INT;
    
    START TRANSACTION;
    
    -- Insert verification exercise
    INSERT INTO verification_exercises (
        exercise_name, scope_filters, status, created_by
    ) VALUES (
        p_exercise_name, p_scope_filters, 'planning', p_created_by
    );
    
    SET p_exercise_id = LAST_INSERT_ID();
    
    -- Count assets in scope (simplified - would need dynamic query based on filters)
    SELECT COUNT(*) INTO v_total_assets FROM assets WHERE status = 'active';
    
    UPDATE verification_exercises 
    SET total_assets = v_total_assets
    WHERE id = p_exercise_id;
    
    COMMIT;
END//

DELIMITER ;

-- =============================================
-- SECTION 3: STORED FUNCTIONS
-- =============================================

DELIMITER //

-- Function: Calculate NBV at specific date
CREATE FUNCTION fn_calculate_nbv_at_date(
    p_asset_id BIGINT UNSIGNED,
    p_calculation_date DATE
) RETURNS DECIMAL(15,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_acquisition_cost DECIMAL(15,2);
    DECLARE v_residual_value DECIMAL(15,2);
    DECLARE v_useful_life_years INT;
    DECLARE v_acquisition_date DATE;
    DECLARE v_months_elapsed INT;
    DECLARE v_annual_depreciation DECIMAL(15,2);
    DECLARE v_total_depreciation DECIMAL(15,2);
    DECLARE v_nbv DECIMAL(15,2);
    
    -- Get asset details
    SELECT acquisition_cost, residual_value, useful_life_years, acquisition_date
    INTO v_acquisition_cost, v_residual_value, v_useful_life_years, v_acquisition_date
    FROM assets
    WHERE id = p_asset_id;
    
    -- Calculate months elapsed
    SET v_months_elapsed = TIMESTAMPDIFF(MONTH, v_acquisition_date, p_calculation_date);
    
    -- Annual depreciation (straight line)
    SET v_annual_depreciation = (v_acquisition_cost - v_residual_value) / v_useful_life_years;
    
    -- Total depreciation up to date
    SET v_total_depreciation = (v_annual_depreciation / 12) * v_months_elapsed;
    
    -- Calculate NBV
    SET v_nbv = v_acquisition_cost - v_total_depreciation;
    
    -- Ensure doesn't go below residual value
    IF v_nbv < v_residual_value THEN
        SET v_nbv = v_residual_value;
    END IF;
    
    RETURN v_nbv;
END//

-- Function: Get Asset Age in Years
CREATE FUNCTION fn_get_asset_age_years(
    p_asset_id BIGINT UNSIGNED
) RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_acquisition_date DATE;
    DECLARE v_age_years DECIMAL(10,2);
    
    SELECT acquisition_date INTO v_acquisition_date
    FROM assets WHERE id = p_asset_id;
    
    SET v_age_years = TIMESTAMPDIFF(MONTH, v_acquisition_date, CURRENT_DATE) / 12;
    
    RETURN v_age_years;
END//

-- Function: Format Currency
CREATE FUNCTION fn_format_currency(
    p_amount DECIMAL(15,2)
) RETURNS VARCHAR(50)
DETERMINISTIC
BEGIN
    RETURN CONCAT('₦', FORMAT(p_amount, 2));
END//

-- Function: Get User Full Name
CREATE FUNCTION fn_get_user_fullname(
    p_user_id BIGINT UNSIGNED
) RETURNS VARCHAR(255)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_fullname VARCHAR(255);
    
    SELECT CONCAT(first_name, ' ', last_name) INTO v_fullname
    FROM users WHERE id = p_user_id;
    
    RETURN COALESCE(v_fullname, 'Unknown User');
END//

-- Function: Calculate Disposal Gain/Loss
CREATE FUNCTION fn_calculate_disposal_gain_loss(
    p_current_nbv DECIMAL(15,2),
    p_proceeds DECIMAL(15,2)
) RETURNS DECIMAL(15,2)
DETERMINISTIC
BEGIN
    RETURN p_proceeds - p_current_nbv;
END//

DELIMITER ;

-- =============================================
-- SECTION 4: TRIGGERS
-- =============================================

DELIMITER //

-- Trigger: Before Asset Insert - Generate Asset ID
CREATE TRIGGER trg_before_asset_insert
BEFORE INSERT ON assets
FOR EACH ROW
BEGIN
    IF NEW.asset_code IS NULL OR NEW.asset_code = '' THEN
        SET NEW.asset_code = CONCAT('AST-', LPAD((SELECT COALESCE(MAX(id), 0) + 1 FROM assets), 6, '0'));
    END IF;
    
    -- Set initial NBV to acquisition cost
    IF NEW.net_book_value IS NULL THEN
        SET NEW.net_book_value = NEW.acquisition_cost;
    END IF;
    
    -- Calculate carrying amount
    IF NEW.carrying_amount IS NULL THEN
        SET NEW.carrying_amount = NEW.acquisition_cost;
    END IF;
END//

-- Trigger: After Asset Insert - Create Audit Log
CREATE TRIGGER trg_after_asset_insert
AFTER INSERT ON assets
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (
        user_id, action, module, object_type, object_id,
        new_values, ip_address, user_agent
    ) VALUES (
        NEW.created_by, 'create', 'assets', 'asset', NEW.id,
        JSON_OBJECT(
            'asset_code', NEW.asset_code,
            'asset_name', NEW.asset_name,
            'acquisition_cost', NEW.acquisition_cost
        ),
        '127.0.0.1', 'System'
    );
END//

-- Trigger: After Asset Update - Create Audit Log
CREATE TRIGGER trg_after_asset_update
AFTER UPDATE ON assets
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (
        user_id, action, module, object_type, object_id,
        old_values, new_values, ip_address, user_agent
    ) VALUES (
        NEW.updated_by, 'update', 'assets', 'asset', NEW.id,
        JSON_OBJECT(
            'asset_name', OLD.asset_name,
            'status', OLD.status,
            'location_id', OLD.location_id,
            'custodian_id', OLD.custodian_id,
            'net_book_value', OLD.net_book_value
        ),
        JSON_OBJECT(
            'asset_name', NEW.asset_name,
            'status', NEW.status,
            'location_id', NEW.location_id,
            'custodian_id', NEW.custodian_id,
            'net_book_value', NEW.net_book_value
        ),
        '127.0.0.1', 'System'
    );
END//

-- Trigger: Before Depreciation Schedule Insert - Validate
CREATE TRIGGER trg_before_depreciation_insert
BEFORE INSERT ON depreciation_schedule
FOR EACH ROW
BEGIN
    -- Ensure depreciation doesn't make NBV negative
    IF NEW.closing_nbv < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Closing NBV cannot be negative';
    END IF;
    
    -- Check for duplicate period entry
    IF EXISTS (
        SELECT 1 FROM depreciation_schedule 
        WHERE asset_id = NEW.asset_id 
        AND period_year = NEW.period_year 
        AND period_month = NEW.period_month
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Depreciation already calculated for this period';
    END IF;
END//

-- Trigger: After Disposal Approval - Update Asset Status
CREATE TRIGGER trg_after_disposal_approval
AFTER UPDATE ON disposals
FOR EACH ROW
BEGIN
    IF NEW.approval_status = 'approved' AND OLD.approval_status != 'approved' THEN
        UPDATE assets 
        SET status = 'approved_for_disposal',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.asset_id;
    END IF;
END//

-- Trigger: After Transfer Completion - Log Movement
CREATE TRIGGER trg_after_transfer_complete
AFTER UPDATE ON transfers
FOR EACH ROW
BEGIN
    IF NEW.completion_status = 'completed' AND OLD.completion_status != 'completed' THEN
        INSERT INTO asset_movements (
            asset_id, movement_type, from_location_id, to_location_id,
            from_custodian_id, to_custodian_id, movement_date, notes
        ) VALUES (
            NEW.asset_id, 'transfer',
            NEW.old_location_id, NEW.new_location_id,
            NEW.old_custodian_id, NEW.new_custodian_id,
            CURRENT_TIMESTAMP,
            CONCAT('Transfer Request #', NEW.id, ' completed')
        );
    END IF;
END//

-- Trigger: Before Revaluation - Validate
CREATE TRIGGER trg_before_revaluation_insert
BEFORE INSERT ON revaluations
FOR EACH ROW
BEGIN
    DECLARE v_current_nbv DECIMAL(15,2);
    
    -- Get current NBV from assets table
    SELECT net_book_value INTO v_current_nbv
    FROM assets WHERE id = NEW.asset_id;
    
    -- Set current NBV if not provided
    IF NEW.current_net_book_value IS NULL THEN
        SET NEW.current_net_book_value = v_current_nbv;
    END IF;
    
    -- Calculate revaluation surplus/deficit
    SET NEW.revaluation_surplus = NEW.new_fair_value - NEW.current_net_book_value;
END//

-- Trigger: After Verification Exception Resolution
CREATE TRIGGER trg_after_verification_exception_resolved
AFTER UPDATE ON verification_exceptions
FOR EACH ROW
BEGIN
    IF NEW.resolution_status = 'resolved' AND OLD.resolution_status != 'resolved' THEN
        -- Update verification exercise stats
        UPDATE verification_exercises 
        SET resolved_exceptions = resolved_exceptions + 1
        WHERE id = NEW.exercise_id;
    END IF;
END//

DELIMITER ;

-- =============================================
-- SECTION 5: VIEWS
-- =============================================

-- View: Active Assets Summary
CREATE OR REPLACE VIEW v_active_assets_summary AS
SELECT 
    a.id,
    a.asset_code,
    a.asset_name,
    ac.category_name,
    l.location_hierarchy,
    CONCAT(c.first_name, ' ', c.last_name) AS custodian_name,
    a.acquisition_cost,
    a.accumulated_depreciation,
    a.net_book_value,
    a.status,
    a.condition,
    a.acquisition_date,
    TIMESTAMPDIFF(YEAR, a.acquisition_date, CURRENT_DATE) AS age_years,
    a.last_depreciation_date
FROM assets a
LEFT JOIN asset_categories ac ON a.category_id = ac.id
LEFT JOIN locations l ON a.location_id = l.id
LEFT JOIN custodians c ON a.custodian_id = c.id
WHERE a.status IN ('active', 'in_use', 'under_maintenance');

-- View: Depreciation Summary by Category
CREATE OR REPLACE VIEW v_depreciation_by_category AS
SELECT 
    ac.category_name,
    COUNT(a.id) AS asset_count,
    SUM(a.acquisition_cost) AS total_acquisition_cost,
    SUM(a.accumulated_depreciation) AS total_accumulated_depreciation,
    SUM(a.net_book_value) AS total_net_book_value,
    ROUND(SUM(a.accumulated_depreciation) / SUM(a.acquisition_cost) * 100, 2) AS depreciation_percentage
FROM assets a
INNER JOIN asset_categories ac ON a.category_id = ac.id
WHERE a.is_depreciable = TRUE
GROUP BY ac.category_name;

-- View: Pending Approvals Dashboard
CREATE OR REPLACE VIEW v_pending_approvals AS
SELECT 
    'disposal' AS approval_type,
    d.id AS request_id,
    CONCAT('DR-', LPAD(d.id, 5, '0')) AS request_number,
    a.asset_code,
    a.asset_name,
    d.disposal_type,
    d.initiated_at AS request_date,
    fn_get_user_fullname(d.initiated_by) AS initiator,
    d.approval_status AS status
FROM disposals d
INNER JOIN assets a ON d.asset_id = a.id
WHERE d.approval_status = 'pending'

UNION ALL

SELECT 
    'transfer' AS approval_type,
    t.id AS request_id,
    CONCAT('TR-', LPAD(t.id, 5, '0')) AS request_number,
    a.asset_code,
    a.asset_name,
    t.transfer_type,
    t.initiated_at AS request_date,
    fn_get_user_fullname(t.initiated_by) AS initiator,
    t.approval_status AS status
FROM transfers t
INNER JOIN assets a ON t.asset_id = a.id
WHERE t.approval_status = 'pending'

UNION ALL

SELECT 
    'revaluation' AS approval_type,
    r.id AS request_id,
    CONCAT('RV-', LPAD(r.id, 5, '0')) AS request_number,
    a.asset_code,
    a.asset_name,
    r.valuation_method,
    r.valuation_date AS request_date,
    fn_get_user_fullname(r.initiated_by) AS initiator,
    r.approval_status AS status
FROM revaluations r
INNER JOIN assets a ON r.asset_id = a.id
WHERE r.approval_status = 'pending';

-- View: Asset Movement History
CREATE OR REPLACE VIEW v_asset_movement_history AS
SELECT 
    am.id,
    am.asset_id,
    a.asset_code,
    a.asset_name,
    am.movement_type,
    l1.location_hierarchy AS from_location,
    l2.location_hierarchy AS to_location,
    CONCAT(c1.first_name, ' ', c1.last_name) AS from_custodian,
    CONCAT(c2.first_name, ' ', c2.last_name) AS to_custodian,
    am.movement_date,
    fn_get_user_fullname(am.moved_by) AS moved_by,
    am.notes
FROM asset_movements am
INNER JOIN assets a ON am.asset_id = a.id
LEFT JOIN locations l1 ON am.from_location_id = l1.id
LEFT JOIN locations l2 ON am.to_location_id = l2.id
LEFT JOIN custodians c1 ON am.from_custodian_id = c1.id
LEFT JOIN custodians c2 ON am.to_custodian_id = c2.id
ORDER BY am.movement_date DESC;

-- View: Verification Exercise Progress
CREATE OR REPLACE VIEW v_verification_progress AS
SELECT 
    ve.id AS exercise_id,
    ve.exercise_name,
    ve.total_assets,
    ve.verified_count,
    ve.missing_count,
    ve.misplaced_count,
    (ve.total_assets - ve.verified_count - ve.missing_count - ve.misplaced_count) AS unverified_count,
    ROUND((ve.verified_count / ve.total_assets) * 100, 2) AS verification_percentage,
    ve.status,
    ve.start_date,
    ve.end_date,
    fn_get_user_fullname(ve.created_by) AS coordinator
FROM verification_exercises ve;

-- View: Financial Dashboard Metrics
CREATE OR REPLACE VIEW v_financial_dashboard AS
SELECT 
    (SELECT COUNT(*) FROM assets WHERE status IN ('active', 'in_use')) AS total_active_assets,
    (SELECT SUM(net_book_value) FROM assets WHERE status IN ('active', 'in_use')) AS total_nbv,
    (SELECT SUM(accumulated_depreciation) FROM assets WHERE is_depreciable = TRUE) AS total_accumulated_depreciation,
    (SELECT COUNT(*) FROM assets WHERE status = 'under_maintenance') AS assets_under_maintenance,
    (SELECT COUNT(*) FROM disposals WHERE approval_status = 'pending') AS pending_disposals,
    (SELECT COUNT(*) FROM transfers WHERE approval_status = 'pending') AS pending_transfers,
    (SELECT COUNT(*) FROM revaluations WHERE approval_status = 'pending') AS pending_revaluations,
    (SELECT COUNT(*) FROM verification_exercises WHERE status = 'in_progress') AS active_verifications;

-- View: IPSAS PPE Schedule Data
CREATE OR REPLACE VIEW v_ipsas_ppe_schedule AS
SELECT 
    ac.category_name,
    SUM(CASE WHEN am.movement_type IS NULL THEN a.acquisition_cost ELSE 0 END) AS opening_balance,
    SUM(CASE WHEN am.movement_type = 'acquisition' AND YEAR(am.movement_date) = YEAR(CURRENT_DATE) 
        THEN a.acquisition_cost ELSE 0 END) AS additions,
    SUM(CASE WHEN a.status = 'disposed' AND YEAR(a.disposal_date) = YEAR(CURRENT_DATE) 
        THEN a.acquisition_cost ELSE 0 END) AS disposals,
    SUM(CASE WHEN am.movement_type = 'transfer' AND am.movement_date >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
        THEN a.net_book_value ELSE 0 END) AS transfers,
    SUM(CASE WHEN r.approval_status = 'approved' AND YEAR(r.approved_at) = YEAR(CURRENT_DATE)
        THEN r.revaluation_surplus ELSE 0 END) AS revaluations,
    SUM(CASE WHEN i.impairment_date >= DATE_SUB(CURRENT_DATE, INTERVAL 1 YEAR)
        THEN i.impairment_loss ELSE 0 END) AS impairments,
    SUM(a.accumulated_depreciation) AS depreciation,
    SUM(a.acquisition_cost) AS closing_balance_cost,
    SUM(a.net_book_value) AS closing_balance_nbv
FROM assets a
LEFT JOIN asset_categories ac ON a.category_id = ac.id
LEFT JOIN asset_movements am ON a.id = am.asset_id
LEFT JOIN revaluations r ON a.id = r.asset_id
LEFT JOIN impairments i ON a.id = i.asset_id
GROUP BY ac.category_name;

-- View: User Activity Summary
CREATE OR REPLACE VIEW v_user_activity_summary AS
SELECT 
    u.id AS user_id,
    CONCAT(u.first_name, ' ', u.last_name) AS user_name,
    u.email,
    r.role_name,
    COUNT(DISTINCT al.id) AS total_actions,
    MAX(al.timestamp) AS last_activity,
    COUNT(DISTINCT CASE WHEN al.action = 'create' THEN al.id END) AS creates,
    COUNT(DISTINCT CASE WHEN al.action = 'update' THEN al.id END) AS updates,
    COUNT(DISTINCT CASE WHEN al.action = 'delete' THEN al.id END) AS deletes
FROM users u
LEFT JOIN roles r ON u.role_id = r.id
LEFT JOIN audit_log al ON u.id = al.user_id
GROUP BY u.id, u.first_name, u.last_name, u.email, r.role_name;

-- =============================================
-- SECTION 6: INDEXES FOR PERFORMANCE
-- =============================================

-- Additional composite indexes for common queries
CREATE INDEX idx_assets_status_category ON assets(status, category_id);
CREATE INDEX idx_assets_location_custodian ON assets(location_id, custodian_id);
CREATE INDEX idx_assets_acquisition_date ON assets(acquisition_date DESC);
CREATE INDEX idx_depreciation_period ON depreciation_schedule(period_year, period_month);
CREATE INDEX idx_audit_timestamp_user ON audit_log(timestamp DESC, user_id);
CREATE INDEX idx_disposals_status_initiated ON disposals(approval_status, initiated_at DESC);
CREATE INDEX idx_transfers_status_initiated ON transfers(approval_status, initiated_at DESC);
CREATE INDEX idx_revaluations_status_date ON revaluations(approval_status, valuation_date DESC);

-- Full-text search indexes
CREATE FULLTEXT INDEX idx_assets_search ON assets(asset_name, asset_code, description);
CREATE FULLTEXT INDEX idx_locations_search ON locations(location_hierarchy);

-- =============================================
-- SECTION 7: INITIAL DATA SEED
-- =============================================

-- Insert default system roles
INSERT INTO roles (role_name, permissions) VALUES
('Super Admin', '["all"]'),
('Finance Officer', '["depreciation", "revaluation", "reports"]'),
('Asset Officer', '["assets", "transfers", "verification"]'),
('Department Head', '["transfers:approve", "disposals:approve"]'),
('Senior Approver', '["disposals:approve", "revaluations:approve"]');

-- Insert default asset categories with depreciation rules
INSERT INTO asset_categories (category_name, description, default_useful_life, default_depreciation_method, default_residual_rate) VALUES
('Land', 'Land and land improvements', 0, 'none', 0.00),
('Buildings', 'Office buildings and structures', 50, 'straight_line', 5.00),
('Vehicles', 'Motor vehicles and transport equipment', 5, 'straight_line', 10.00),
('IT Equipment', 'Computers, servers, and IT hardware', 3, 'straight_line', 5.00),
('Furniture', 'Office furniture and fixtures', 10, 'straight_line', 10.00),
('Machinery', 'Industrial machinery and equipment', 15, 'straight_line', 5.00);

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_category) VALUES
('depreciation_frequency', 'monthly', 'financial'),
('currency_code', 'NGN', 'financial'),
('financial_year_start', '01-01', 'financial'),
('asset_id_prefix', 'AST', 'general'),
('enable_asset_tagging', 'true', 'general'),
('require_disposal_approval', 'true', 'workflow'),
('require_transfer_approval', 'true', 'workflow'),
('audit_log_retention_days', '2555', 'data_governance');

-- Insert default lookup values
INSERT INTO lookup_values (lookup_type, value, sort_order, is_active) VALUES
('asset_condition', 'Excellent', 1, TRUE),
('asset_condition', 'Good', 2, TRUE),
('asset_condition', 'Fair', 3, TRUE),
('asset_condition', 'Poor', 4, TRUE),
('asset_condition', 'Unknown', 5, TRUE),
('disposal_type', 'Sale', 1, TRUE),
('disposal_type', 'Scrap/Obsolete', 2, TRUE),
('disposal_type', 'Theft/Loss', 3, TRUE),
('disposal_type', 'Donation', 4, TRUE),
('disposal_type', 'Trade-In', 5, TRUE),
('valuation_method', 'Market Approach', 1, TRUE),
('valuation_method', 'Income Approach', 2, TRUE),
('valuation_method', 'Cost Approach', 3, TRUE);

-- =============================================
-- END OF SCHEMA
-- =============================================
