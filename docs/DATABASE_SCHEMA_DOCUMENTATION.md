# FAMS Database Schema Documentation

## Overview
This document provides comprehensive documentation for the Fixed Asset Management System (FAMS) MariaDB database schema.

## Database Design Principles

### 1. Normalization
- Schema is normalized to 3NF (Third Normal Form)
- Reduces data redundancy
- Ensures data integrity through foreign key constraints

### 2. Audit Trail
- All major tables include audit fields (created_at, updated_at, created_by, updated_by)
- Immutable audit_logs table captures all system changes
- Soft deletes implemented via deleted_at column

### 3. Performance Optimization
- Strategic indexes on frequently queried columns
- Composite indexes for multi-column queries
- Full-text indexes for search functionality
- Partitioning consideration for large tables (audit_logs, depreciation_schedules)

### 4. Data Integrity
- Foreign key constraints ensure referential integrity
- ENUM types for controlled vocabularies
- NOT NULL constraints on critical fields
- Unique constraints prevent duplicates

## Entity Relationship Overview

```
organizations (1) --- (N) users
users (1) --- (N) assets (custodian)
users (1) --- (N) disposal_requests (initiator/approver)
users (1) --- (N) transfer_requests (initiator/approver)
users (1) --- (N) revaluation_requests (initiator/approver)
users (1) --- (N) verification_exercises (creator)

assets (1) --- (N) asset_photos
assets (1) --- (N) maintenance_logs
assets (1) --- (N) depreciation_schedules
assets (1) --- (N) disposal_requests
assets (1) --- (N) transfer_requests
assets (1) --- (N) revaluation_requests
assets (1) --- (N) verification_entries

verification_exercises (1) --- (N) verification_entries
disposal_requests (1) --- (N) disposal_attachments
```

## Table Descriptions

### Core Tables

#### 1. **organizations**
- Stores MDA (Ministries, Departments, Agencies) hierarchical structure
- Supports multi-tenant architecture
- Enables inter-MDA transfers

#### 2. **users**
- Central authentication and authorization
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Session management

#### 3. **assets**
- Core entity representing physical assets
- Comprehensive location hierarchy
- Financial tracking (cost, NBV, accumulated depreciation)
- Flexible attributes via JSON for category-specific fields
- Full-text search capability

### Workflow Tables

#### 4. **disposal_requests**
- Complete disposal lifecycle tracking
- Multi-stage approval workflow
- Automatic gain/loss calculation
- Document attachment support

#### 5. **transfer_requests**
- Asset movement tracking
- Location, custodian, and inter-MDA transfers
- Validation checks for active entities
- Approval workflow

#### 6. **revaluation_requests**
- Fair value adjustments per IPSAS 17
- Professional valuer certification
- Surplus/deficit calculation
- Prospective depreciation recalculation

#### 7. **verification_exercises**
- Physical verification campaigns
- Team assignments and scope definition
- Real-time progress tracking
- Exception management

### Financial Tables

#### 8. **depreciation_schedules**
- Period-by-period depreciation tracking
- Multiple depreciation methods support
- Posting control for financial close
- Historical schedule preservation

#### 9. **maintenance_logs**
- Asset maintenance history
- Cost tracking
- Scheduled maintenance reminders

### System Tables

#### 10. **audit_logs**
- Immutable transaction log
- Complete before/after value capture
- Session and IP tracking
- Compliance and forensic analysis

#### 11. **system_settings**
- Dynamic configuration management
- Category-based grouping
- Encrypted storage for sensitive settings

#### 12. **lookup_values**
- System-wide controlled vocabularies
- Easy dropdown management
- Active/inactive status for soft deletes

## Index Strategy

### Primary Indexes
- UUID primary keys for all tables
- Enables distributed systems and merging

### Foreign Key Indexes
- Automatic indexing on all foreign keys
- Optimizes JOIN operations

### Search Indexes
- Full-text index on assets (name, ID, location)
- Composite indexes on (status, date) pairs
- Covering indexes for frequent queries

### Performance Considerations
```sql
-- Example: Optimized asset search query
SELECT * FROM assets 
WHERE MATCH(asset_name, asset_id, location_full_path) 
AGAINST ('laptop' IN NATURAL LANGUAGE MODE)
AND status = 'Active'
LIMIT 50;

-- Uses: ft_asset_search + idx_asset_status
```

## Security Measures

### 1. Password Security
- bcrypt hashing with cost factor 10
- Password complexity enforcement via settings
- Reset token expiration

### 2. Session Management
- Secure token generation
- Session expiration tracking
- IP and user agent logging

### 3. Role-Based Access Control
```
Super Admin > Admin > Asset Officer > Finance Officer > Approver > Field Officer > Viewer
```

### 4. Audit Trail
- All critical operations logged
- Immutable audit log (no UPDATE/DELETE)
- IP address and user agent capture

## Backup and Recovery

### Backup Strategy
1. **Full Backup**: Daily at midnight
2. **Incremental Backup**: Every 6 hours
3. **Binary Log**: Continuous replication
4. **Retention**: 30 days online, 7 years archive

### Recovery Procedures
```sql
-- Point-in-time recovery
mysqlbinlog --start-datetime="2024-01-01 00:00:00" \
            --stop-datetime="2024-01-01 23:59:59" \
            binlog.000001 | mysql -u root -p fams_db

-- Verify data integrity
CHECKSUM TABLE assets, disposal_requests, transfer_requests;
```

## Performance Tuning

### Query Optimization
```sql
-- Enable query profiling
SET profiling = 1;

-- Example: Optimized IPSAS PPE Schedule query
SELECT 
    category,
    SUM(acquisition_cost) as total_cost,
    SUM(current_nbv) as total_nbv
FROM assets
WHERE deleted_at IS NULL
  AND organization_id = ?
GROUP BY category;

-- Uses: idx_asset_org + idx_asset_deleted
```

### Table Partitioning (for scale)
```sql
-- Partition audit_logs by year
ALTER TABLE audit_logs 
PARTITION BY RANGE (YEAR(timestamp)) (
    PARTITION p2023 VALUES LESS THAN (2024),
    PARTITION p2024 VALUES LESS THAN (2025),
    PARTITION p2025 VALUES LESS THAN (2026),
    PARTITION pmax VALUES LESS THAN MAXVALUE
);
```

## Data Migration

### From Existing Systems
```sql
-- Example: Import assets from CSV
LOAD DATA INFILE '/tmp/assets.csv'
INTO TABLE assets
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(asset_id, asset_name, category, acquisition_date, acquisition_cost, ...);
```

### Data Validation
```sql
-- Check for orphaned records
SELECT a.id FROM assets a
LEFT JOIN organizations o ON a.organization_id = o.id
WHERE a.organization_id IS NOT NULL AND o.id IS NULL;

-- Check for invalid foreign keys
SELECT COUNT(*) FROM disposal_requests d
LEFT JOIN assets a ON d.asset_id = a.id
WHERE a.id IS NULL;
```

## Compliance and Standards

### IPSAS 17 Compliance
- Proper asset classification
- Cost capitalization tracking
- Depreciation according to useful life
- Impairment testing support
- Revaluation model support

### Audit Requirements
- Complete transaction history
- User accountability
- Change tracking (before/after)
- 7-year retention minimum
- Non-repudiation

## Maintenance Tasks

### Daily
- Backup verification
- Index fragmentation check
- Slow query log review

### Weekly
- Optimize tables
- Update statistics
- Review audit logs

### Monthly
- Archive old audit logs
- Purge expired sessions
- Vacuum deleted records

### Yearly
- Review retention policies
- Archive completed exercises
- Rebuild indexes

## Connection Configuration

### Application Settings
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fams_db
DB_USER=fams_app
DB_PASSWORD=<secure_password>
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci
DB_POOL_MIN=5
DB_POOL_MAX=20
DB_TIMEOUT=30000
```

### Connection Pool
- Min connections: 5
- Max connections: 20
- Idle timeout: 10 minutes
- Connection lifetime: 30 minutes

## Troubleshooting

### Common Issues

#### 1. Slow Queries
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- Analyze slow queries
SELECT * FROM mysql.slow_log ORDER BY query_time DESC LIMIT 10;
```

#### 2. Deadlocks
```sql
-- Check InnoDB status
SHOW ENGINE INNODB STATUS;

-- Prevention: Always lock tables in same order
-- Use row-level locking with SELECT ... FOR UPDATE
```

#### 3. Foreign Key Violations
```sql
-- Temporarily disable FK checks (use with caution)
SET FOREIGN_KEY_CHECKS=0;
-- ... perform operations ...
SET FOREIGN_KEY_CHECKS=1;
```

## API Integration Points

### REST API Endpoints → Database Tables
- `GET /api/assets` → assets
- `POST /api/disposals` → disposal_requests
- `GET /api/depreciation/schedule` → depreciation_schedules
- `POST /api/verification/exercises` → verification_exercises
- `GET /api/audit-logs` → audit_logs

### Stored Procedures
- `sp_run_depreciation()` - Monthly depreciation processing
- Future: `sp_close_verification()`, `sp_calculate_nbv()`

## Version History

- **v1.0.0** (2024-01-15): Initial schema design
- Complete table definitions
- Indexes and constraints
- Views and stored procedures
- Seed data

## Contact

For schema questions or modifications:
- Database Administrator: dba@fams.gov.ng
- Development Team: dev@fams.gov.ng
