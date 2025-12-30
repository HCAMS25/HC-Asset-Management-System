-- ============================================================================
-- FAMS Schema Updates for:
-- 1. Asset ID Generation (FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE})
-- 2. QR Code Management
-- 3. Acquisition Cost/Date Basis Fields
-- ============================================================================

-- Add new columns to assets table for Asset ID format and basis fields
ALTER TABLE assets 
  -- Asset ID Management (Immutable, system-generated)
  ADD COLUMN division_code VARCHAR(10) NOT NULL COMMENT 'Division code embedded in Asset ID',
  ADD COLUMN asset_class_code VARCHAR(10) NOT NULL COMMENT 'Asset class code (LND, BLD, PLT, EQP, FUR, ITA)',
  ADD COLUMN recognition_year INT NOT NULL COMMENT 'Year asset was first registered',
  ADD COLUMN sequence_number INT UNSIGNED NOT NULL COMMENT 'Auto-incremented sequence per division/class/year',
  
  -- Acquisition Basis Fields (Mandatory for IPSAS 17 compliance)
  ADD COLUMN acquisition_cost_basis ENUM(
    'ORIGINAL_COST',
    'ESTIMATED_HISTORICAL_COST', 
    'FAIR_VALUE_AT_RECOGNITION',
    'REPLACEMENT_COST',
    'DEEMED_COST'
  ) NOT NULL COMMENT 'Basis for cost valuation',
  
  ADD COLUMN acquisition_date_basis ENUM(
    'ORIGINAL_ACQUISITION_DATE',
    'DATE_OF_RECOGNITION'
  ) NOT NULL COMMENT 'Basis for acquisition date',
  
  ADD COLUMN depreciation_start_date DATE NOT NULL COMMENT 'Always equals acquisition_date per IPSAS 17',
  
  -- QR Code Fields
  ADD COLUMN qr_code_generated_at TIMESTAMP NULL COMMENT 'When QR was first generated',
  ADD COLUMN qr_status ENUM('PENDING', 'GENERATED', 'PRINTED', 'TAGGED', 'REPRINTED') DEFAULT 'PENDING',
  ADD COLUMN qr_print_count INT DEFAULT 0 COMMENT 'Number of times QR label was printed',
  ADD COLUMN qr_last_printed_at TIMESTAMP NULL,
  
  -- Indexes for performance
  ADD INDEX idx_division_class_year_seq (division_code, asset_class_code, recognition_year, sequence_number),
  ADD INDEX idx_qr_status (qr_status),
  ADD INDEX idx_depreciation_start (depreciation_start_date);

-- Add constraint to ensure asset_id format matches pattern
ALTER TABLE assets
  ADD CONSTRAINT chk_asset_id_format 
  CHECK (asset_id REGEXP '^FHC-[A-Z0-9]+-[A-Z]+-[0-9]{4}-[0-9]{6}$');

-- Add constraint to ensure depreciation_start_date equals acquisition_date
ALTER TABLE assets
  ADD CONSTRAINT chk_depreciation_start_equals_acquisition
  CHECK (depreciation_start_date = acquisition_date);

-- Prevent asset_id modification after creation
CREATE TRIGGER prevent_asset_id_update
BEFORE UPDATE ON assets
FOR EACH ROW
BEGIN
  IF OLD.asset_id IS NOT NULL AND NEW.asset_id != OLD.asset_id THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Asset ID cannot be modified after creation';
  END IF;
END;

-- ============================================================================
-- Asset ID Sequence Table (Per Division/Class/Year combination)
-- ============================================================================
CREATE TABLE asset_id_sequences (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    institution_code VARCHAR(10) DEFAULT 'FHC' NOT NULL,
    division_code VARCHAR(10) NOT NULL,
    asset_class_code VARCHAR(10) NOT NULL,
    recognition_year INT NOT NULL,
    last_sequence INT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_division_class_year (institution_code, division_code, asset_class_code, recognition_year),
    INDEX idx_lookup (division_code, asset_class_code, recognition_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- QR Code Scans Table (Enhanced for verification workflow)
-- ============================================================================
CREATE TABLE qr_code_scans (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    asset_id CHAR(36) NOT NULL,
    scanned_by CHAR(36) NOT NULL,
    scan_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    scan_location_gps VARCHAR(100) COMMENT 'Latitude,Longitude from device',
    scan_device_type VARCHAR(100) COMMENT 'Mobile, Tablet, Desktop',
    ip_address VARCHAR(45),
    user_agent TEXT,
    action_context ENUM('VIEW', 'VERIFY', 'MOVE_REQUEST', 'ISSUE_REPORTED') DEFAULT 'VIEW',
    verification_exercise_id CHAR(36) NULL COMMENT 'Link to verification if part of exercise',
    scan_result ENUM('success', 'disposed_asset', 'error') DEFAULT 'success',
    notes TEXT,
    
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (scanned_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (verification_exercise_id) REFERENCES verification_exercises(id) ON DELETE SET NULL,
    
    INDEX idx_asset_scans (asset_id, scan_timestamp),
    INDEX idx_user_scans (scanned_by, scan_timestamp),
    INDEX idx_verification (verification_exercise_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- QR Code Print Jobs Table (Batch printing support)
-- ============================================================================
CREATE TABLE qr_print_jobs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    job_name VARCHAR(255) NOT NULL,
    print_type ENUM('SINGLE', 'BATCH') NOT NULL,
    filter_criteria JSON COMMENT 'Division, class, date range, status filters',
    total_assets INT NOT NULL,
    print_format ENUM('PDF_A4', 'THERMAL_LABEL', 'LETTER') DEFAULT 'PDF_A4',
    label_template VARCHAR(100) DEFAULT 'STANDARD_FHC',
    
    status ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED') DEFAULT 'PENDING',
    generated_file_url VARCHAR(500),
    
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Asset ID Generation Stored Procedure
-- ============================================================================
DELIMITER $$

CREATE PROCEDURE sp_generate_asset_id(
    IN p_division_code VARCHAR(10),
    IN p_asset_class_code VARCHAR(10),
    IN p_recognition_year INT,
    OUT p_asset_id VARCHAR(50),
    OUT p_sequence_number INT
)
BEGIN
    DECLARE v_institution_code VARCHAR(10) DEFAULT 'FHC';
    DECLARE v_last_sequence INT DEFAULT 0;
    
    -- Lock the sequence row to prevent concurrent inserts
    START TRANSACTION;
    
    -- Get or create sequence record
    SELECT last_sequence INTO v_last_sequence
    FROM asset_id_sequences
    WHERE institution_code = v_institution_code
      AND division_code = p_division_code
      AND asset_class_code = p_asset_class_code
      AND recognition_year = p_recognition_year
    FOR UPDATE;
    
    -- If no record exists, insert it
    IF v_last_sequence IS NULL THEN
        INSERT INTO asset_id_sequences (
            institution_code,
            division_code,
            asset_class_code,
            recognition_year,
            last_sequence
        ) VALUES (
            v_institution_code,
            p_division_code,
            p_asset_class_code,
            p_recognition_year,
            1
        );
        SET v_last_sequence = 1;
    ELSE
        -- Increment sequence
        SET v_last_sequence = v_last_sequence + 1;
        
        UPDATE asset_id_sequences
        SET last_sequence = v_last_sequence,
            updated_at = CURRENT_TIMESTAMP
        WHERE institution_code = v_institution_code
          AND division_code = p_division_code
          AND asset_class_code = p_asset_class_code
          AND recognition_year = p_recognition_year;
    END IF;
    
    -- Generate Asset ID with zero-padded sequence
    SET p_asset_id = CONCAT(
        v_institution_code, '-',
        p_division_code, '-',
        p_asset_class_code, '-',
        p_recognition_year, '-',
        LPAD(v_last_sequence, 6, '0')
    );
    
    SET p_sequence_number = v_last_sequence;
    
    COMMIT;
END$$

DELIMITER ;

-- ============================================================================
-- QR Code Generation Stored Procedure
-- ============================================================================
DELIMITER $$

CREATE PROCEDURE sp_generate_qr_code(
    IN p_asset_id VARCHAR(50),
    IN p_base_url VARCHAR(255)
)
BEGIN
    DECLARE v_qr_url VARCHAR(500);
    DECLARE v_asset_pk CHAR(36);
    
    -- Get asset primary key
    SELECT id INTO v_asset_pk
    FROM assets
    WHERE asset_id = p_asset_id;
    
    IF v_asset_pk IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Asset not found';
    END IF;
    
    -- Generate QR URL
    SET v_qr_url = CONCAT(p_base_url, '/a/', p_asset_id);
    
    -- Update asset QR status
    UPDATE assets
    SET qr_code_url = v_qr_url,
        qr_code_generated_at = CURRENT_TIMESTAMP,
        qr_status = 'GENERATED'
    WHERE id = v_asset_pk;
    
    -- Log the generation
    INSERT INTO audit_logs (
        user_id,
        action_type,
        table_name,
        record_id,
        action_description,
        ip_address
    ) VALUES (
        (SELECT created_by FROM assets WHERE id = v_asset_pk),
        'QR_GENERATED',
        'assets',
        v_asset_pk,
        CONCAT('QR code generated for asset ', p_asset_id),
        NULL
    );
END$$

DELIMITER ;

-- ============================================================================
-- Asset Registration Workflow Trigger
-- ============================================================================
DELIMITER $$

CREATE TRIGGER tr_asset_after_approval
AFTER UPDATE ON assets
FOR EACH ROW
BEGIN
    -- When asset status changes to REGISTERED, generate Asset ID and QR Code
    IF OLD.status != 'REGISTERED' AND NEW.status = 'REGISTERED' AND NEW.asset_id IS NULL THEN
        
        DECLARE v_asset_id VARCHAR(50);
        DECLARE v_sequence_number INT;
        DECLARE v_base_url VARCHAR(255) DEFAULT 'https://far.fhc.gov.ng';
        
        -- Generate Asset ID
        CALL sp_generate_asset_id(
            NEW.division_code,
            NEW.asset_class_code,
            NEW.recognition_year,
            v_asset_id,
            v_sequence_number
        );
        
        -- Update asset with generated ID and sequence
        UPDATE assets
        SET asset_id = v_asset_id,
            sequence_number = v_sequence_number
        WHERE id = NEW.id;
        
        -- Generate QR Code
        CALL sp_generate_qr_code(v_asset_id, v_base_url);
        
    END IF;
END$$

DELIMITER ;

-- ============================================================================
-- Data Migration Script (For existing assets without basis fields)
-- ============================================================================

-- Set default values for existing assets
UPDATE assets
SET 
    acquisition_cost_basis = 'DEEMED_COST',
    acquisition_date_basis = 'DATE_OF_RECOGNITION',
    depreciation_start_date = acquisition_date,
    division_code = 'ABJ01', -- Default division, should be updated per asset
    asset_class_code = CASE 
        WHEN category LIKE '%Building%' THEN 'BLD'
        WHEN category LIKE '%Vehicle%' THEN 'VHC'
        WHEN category LIKE '%Land%' THEN 'LND'
        WHEN category LIKE '%IT%' OR category LIKE '%Equipment%' THEN 'ITA'
        WHEN category LIKE '%Furniture%' THEN 'FUR'
        ELSE 'EQP'
    END,
    recognition_year = YEAR(COALESCE(acquisition_date, created_at)),
    qr_status = CASE
        WHEN qr_code_url IS NOT NULL THEN 'GENERATED'
        ELSE 'PENDING'
    END
WHERE acquisition_cost_basis IS NULL;

-- ============================================================================
-- Views for Dashboard and Reporting
-- ============================================================================

CREATE OR REPLACE VIEW vw_assets_with_qr_status AS
SELECT 
    a.id,
    a.asset_id,
    a.asset_name,
    a.division_code,
    a.asset_class_code,
    a.recognition_year,
    a.sequence_number,
    a.acquisition_cost,
    a.acquisition_cost_basis,
    a.acquisition_date,
    a.acquisition_date_basis,
    a.depreciation_start_date,
    a.qr_code_url,
    a.qr_status,
    a.qr_print_count,
    a.qr_last_printed_at,
    COALESCE(s.scan_count, 0) AS total_scans,
    s.last_scan_date,
    a.status,
    a.created_at
FROM assets a
LEFT JOIN (
    SELECT 
        asset_id,
        COUNT(*) AS scan_count,
        MAX(scan_timestamp) AS last_scan_date
    FROM qr_code_scans
    GROUP BY asset_id
) s ON a.id = s.asset_id;

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

-- QR scan performance
CREATE INDEX idx_qr_scans_timestamp ON qr_code_scans(scan_timestamp);
CREATE INDEX idx_qr_scans_asset_user ON qr_code_scans(asset_id, scanned_by);

-- Asset ID lookup performance  
CREATE INDEX idx_assets_asset_id ON assets(asset_id);

-- Sequence lookup performance
CREATE INDEX idx_sequences_year ON asset_id_sequences(recognition_year);
