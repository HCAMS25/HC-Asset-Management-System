-- Asset Issues Table for QR Label and Field Issues
CREATE TABLE IF NOT EXISTS asset_issues (
  issue_id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id VARCHAR(50) NOT NULL,
  issue_type ENUM('QR_LABEL_ISSUE', 'LOCATION_MISMATCH', 'CONDITION_ISSUE', 'ASSET_MISSING', 'OTHER') NOT NULL,
  description TEXT NOT NULL,
  reported_by INT NOT NULL,
  gps_latitude DECIMAL(10, 8) NULL,
  gps_longitude DECIMAL(11, 8) NULL,
  photo_evidence VARCHAR(500) NULL,
  status ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED') DEFAULT 'OPEN',
  resolved_by INT NULL,
  resolved_at TIMESTAMP NULL,
  resolution_notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (asset_id) REFERENCES assets(asset_id) ON DELETE CASCADE,
  FOREIGN KEY (reported_by) REFERENCES users(user_id),
  FOREIGN KEY (resolved_by) REFERENCES users(user_id),
  INDEX idx_asset_issues_asset (asset_id),
  INDEX idx_asset_issues_status (status),
  INDEX idx_asset_issues_type (issue_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
