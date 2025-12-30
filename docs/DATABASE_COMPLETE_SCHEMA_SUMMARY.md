# FAMS Complete Database Schema Summary

## Overview
Complete MariaDB database schema for the Fixed Asset Management System (FAMS) with 40+ normalized tables covering all frontend requirements.

## Table Categories

### 1. Core System Tables (8 tables)
- `organizations` - MDAs and government entities
- `users` - System users with roles
- `user_sessions` - Active login sessions
- `system_settings` - Global configuration
- `env_variables` - Environment variables (deprecated, use environment_variables)
- `environment_variables` - Runtime configuration
- `lookup_values` - System-wide dropdown values
- `dashboard_preferences` - Per-user dashboard settings

### 2. Reference Data Tables (5 tables)
- `locations` - Hierarchical location tree (State → LGA → Building → Room)
- `departments` - Organizational units within MDAs
- `custodians` - Asset custodians/responsible persons
- `valuers` - Professional valuers for revaluation
- `asset_categories` - Asset classification with depreciation rules

### 3. Asset Management Tables (4 tables)
- `assets` - Main asset register
- `asset_photos` - Asset images
- `qr_codes` - QR code generation and tracking
- `asset_movements` - Comprehensive movement history

### 4. Maintenance Tables (1 table)
- `maintenance_logs` - Service records and repairs

### 5. Depreciation Tables (2 tables)
- `depreciation_schedules` - Period-by-period depreciation
- `impairments` - Asset impairment records

### 6. Disposal Workflow Tables (2 tables)
- `disposal_requests` - Disposal initiation and approval
- `disposal_attachments` - Supporting documents

### 7. Transfer Workflow Tables (1 table)
- `transfer_requests` - Location/custodian transfers

### 8. Revaluation Workflow Tables (1 table)
- `revaluation_requests` - Fair value adjustments

### 9. Verification Tables (2 tables)
- `verification_exercises` - Physical verification campaigns
- `verification_entries` - Individual asset verification records

### 10. Approval Workflow Tables (3 tables)
- `approval_workflows` - Workflow definitions
- `approval_instances` - Active approval processes
- `team_assignments` - Team member assignments

### 11. Reporting Tables (2 tables)
- `report_configurations` - Custom report definitions
- `report_executions` - Report generation history

### 12. Document Management Tables (1 table)
- `documents` - Central file attachment storage

### 13. Communication Tables (2 tables)
- `notifications` - In-app notifications
- `email_queue` - Outbound email queue

### 14. Audit & Compliance Tables (4 tables)
- `audit_logs` - Complete audit trail
- `user_activity` - User activity tracking
- `comments` - Entity comments/notes
- `data_export_logs` - Export compliance tracking

### 15. Integration Tables (3 tables)
- `api_configurations` - External API settings
- `backup_logs` - Backup history
- `environment_variables` - Dynamic env vars

## Key Features

### Referential Integrity
- All foreign keys with proper ON DELETE/UPDATE actions
- Cascading deletes where appropriate
- SET NULL for historical references

### Performance Optimization
- Strategic indexes on frequently queried columns
- Composite indexes for multi-column queries
- Covering indexes for read-heavy operations

### Audit Trail
- `created_at`, `updated_at` timestamps on all tables
- `created_by`, `updated_by` user tracking
- Comprehensive `audit_logs` table
- Immutable audit records

### Data Validation
- ENUM types for constrained values
- CHECK constraints for business rules
- NOT NULL constraints on required fields
- UNIQUE constraints for business keys

### IPSAS 17 Compliance
- Revaluation surplus tracking
- Depreciation method flexibility
- Impairment loss recording
- Full PPE reconciliation support

## Views (3 views)

1. **vw_asset_full_details** - Complete asset information with joins
2. **vw_asset_movement_summary** - Movement statistics per asset
3. **vw_pending_approvals** - Unified pending approvals across workflows

## Total Tables: 42

## Schema Files
- `database/schema.sql` - Main schema (28 tables)
- `database/additional-tables.sql` - Supplementary tables (14 tables)

## Next Steps
1. Execute schema.sql on MariaDB server
2. Execute additional-tables.sql for remaining tables
3. Configure database connection in backend API
4. Populate reference data (categories, locations, lookup values)
5. Create initial admin user
6. Run data migration scripts if converting from existing system
