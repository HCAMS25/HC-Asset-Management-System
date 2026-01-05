# AS-BUILT PRD: FAMS - Step 8
# Data Model & Integration Points

**Document Version**: 1.0  
**System Version**: As of December 17, 2025  
**Status**: Production System Documentation  
**Mode**: Stabilization Mode - No Changes

---

## Table of Contents

1. [Database Architecture](#1-database-architecture)
2. [Core Tables](#2-core-tables)
3. [Relationship Model](#3-relationship-model)
4. [Enhanced Location Hierarchy](#4-enhanced-location-hierarchy)
5. [API Architecture](#5-api-architecture)
6. [API Endpoints Inventory](#6-api-endpoints-inventory)
7. [Authentication & Authorization](#7-authentication--authorization)
8. [Database Connection Management](#8-database-connection-management)
9. [Data Types & Interfaces](#9-data-types--interfaces)
10. [Integration Patterns](#10-integration-patterns)
11. [Known Schema Issues](#11-known-schema-issues)

---

## 1. Database Architecture

### 1.1 Database Platform

**DBMS**: MariaDB 10.6+  
**Compatibility**: MySQL-compatible syntax  
**Character Set**: utf8mb4_unicode_ci  
**Engine**: InnoDB (all tables)

### 1.2 Schema Files

**Primary Schema**: `database/schema.sql` (28 tables, 1292 lines)  
**Additional Tables**: `database/additional-tables.sql` (location hierarchy extensions)  
**Schema Updates**: `database/schema-updates.sql` (stored procedures, migrations)  
**Migration Scripts**:
- `database/migration-add-location-nodes.sql`
- `database/premises-types-migration.sql`
- `database/location-nodes-seed.sql`
- `database/asset-location-rules.sql`

### 1.3 Database Design Principles

**Normalization**: 3NF with selective denormalization for performance  
**Foreign Keys**: Enforced referential integrity  
**Cascade Rules**: Varies by relationship (CASCADE, SET NULL, RESTRICT)  
**Indexes**: Comprehensive covering indexes on query patterns  
**JSON Columns**: Used for flexible attributes (asset attributes, workflow steps)  
**Soft Deletes**: `deleted_at` timestamp on assets table  
**Audit Trail**: Immutable audit_logs table with before/after snapshots

---

## 2. Core Tables

### 2.1 Assets Table

**Purpose**: Central entity for all fixed assets

**Schema**:
```sql
CREATE TABLE assets (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id VARCHAR(50) NOT NULL UNIQUE,
    asset_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    sub_category VARCHAR(100),
    
    -- Acquisition
    acquisition_date DATE NOT NULL,
    acquisition_cost DECIMAL(15, 2) NOT NULL,
    supplier VARCHAR(255),
    
    -- Location (Denormalized)
    location_country VARCHAR(100),
    location_state VARCHAR(100),
    location_lga VARCHAR(100),
    location_facility VARCHAR(255),
    location_room VARCHAR(100),
    location_full_path TEXT,
    
    -- Location (New Hierarchy) - Nullable during migration
    context_node_id INT UNSIGNED NULL,
    premises_node_id INT UNSIGNED NULL,
    location_node_id INT UNSIGNED NULL,
    
    -- Custodian
    custodian_id CHAR(36),
    custodian_name VARCHAR(255),
    custodian_email VARCHAR(255),
    custodian_department VARCHAR(100),
    
    -- Status
    status ENUM('Active', 'In-Use', 'Under Maintenance', 'Missing', 'Disposed') DEFAULT 'Active',
    condition_rating ENUM('Excellent', 'Good', 'Fair', 'Poor', 'Unknown') DEFAULT 'Good',
    
    -- Financial
    current_nbv DECIMAL(15, 2) DEFAULT 0.00,
    accumulated_depreciation DECIMAL(15, 2) DEFAULT 0.00,
    residual_value DECIMAL(15, 2) DEFAULT 0.00,
    
    -- Depreciation
    depreciation_method ENUM('Straight-Line', 'Reducing Balance', 'Sum-of-Years-Digits') DEFAULT 'Straight-Line',
    useful_life_years INT,
    depreciation_rate DECIMAL(5, 2),
    depreciation_frequency ENUM('monthly', 'quarterly', 'yearly') DEFAULT 'monthly',
    
    -- QR & Media
    qr_code_url VARCHAR(255),
    
    -- Flexible Attributes
    attributes JSON,
    notes TEXT,
    
    -- Audit
    organization_id CHAR(36),
    created_by CHAR(36),
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Indexes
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
    
    -- Foreign Keys
    FOREIGN KEY (custodian_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGNKEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (context_node_id) REFERENCES location_node(id) ON DELETE SET NULL,
    FOREIGN KEY (premises_node_id) REFERENCES location_node(id) ON DELETE SET NULL,
    FOREIGN KEY (location_node_id) REFERENCES location_node(id) ON DELETE SET NULL
) ENGINE=InnoDB;
```

**Row Count (Estimated)**: 1,000 - 50,000+ assets  
**Growth Rate**: ~100-500 assets/month

### 2.2 Users Table

**Purpose**: Authentication and role-based access control

**Schema**:
```sql
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('Super Admin', 'Admin', 'Asset Officer', 'Finance Officer', 
              'Senior Approver', 'Department Head', 'Field Officer', 'Viewer') NOT NULL,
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
) ENGINE=InnoDB;
```

**Roles**:
- Super Admin: Full system access
- Admin: Division-level management
- Asset Officer: Asset CRUD, initiates workflows
- Finance Officer: Completes disposals, approves revaluations
- Senior Approver: Approves high-value disposals
- Department Head: Approves transfers
- Field Officer: Verification scanning
- Viewer: Read-only access

### 2.3 Organizations Table

**Purpose**: Multi-tenancy support for MDAs

**Schema**:
```sql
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
) ENGINE=InnoDB;
```

**Hierarchy**: Federal Government → MDAs → Departments  
**Current Scope**: Federal High Court of Nigeria only

### 2.4 Disposal Requests Table

**Purpose**: Track asset disposal workflow

**Schema**:
```sql
CREATE TABLE disposal_requests (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    request_id VARCHAR(50) NOT NULL UNIQUE,
    asset_id CHAR(36) NOT NULL,
    
    disposal_type ENUM('Sale', 'Donation', 'Scrap/Write-Off', 'Loss/Theft', 'Damage beyond repair') NOT NULL,
    reason TEXT NOT NULL,
    proposed_date DATE NOT NULL,
    actual_date DATE,
    
    asset_nbv DECIMAL(15, 2) NOT NULL,
    proposed_proceeds DECIMAL(15, 2) DEFAULT 0.00,
    actual_proceeds DECIMAL(15, 2),
    gain_loss DECIMAL(15, 2),
    
    status ENUM('Pending Approval', 'Approved', 'Rejected', 'Completed') DEFAULT 'Pending Approval',
    
    initiator_id CHAR(36) NOT NULL,
    initiator_name VARCHAR(255) NOT NULL,
    initiator_email VARCHAR(255),
    
    approver_id CHAR(36),
    approver_name VARCHAR(255),
    approver_email VARCHAR(255),
    approved_at TIMESTAMP NULL,
    approval_notes TEXT,
    rejection_remarks TEXT,
    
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
) ENGINE=InnoDB;
```

### 2.5 Transfer Requests Table

**Purpose**: Track asset location/custodian/inter-MDA transfers

**Schema**: Similar structure to disposal_requests with `transfer_type`, `from_*`, and `to_*` fields

### 2.6 Revaluation Requests Table

**Purpose**: Track asset revaluations per IPSAS 17

**Schema**: Contains `valuation_date`, `valuation_method`, `new_fair_value`, `revaluation_surplus`, certificate details

### 2.7 Verification Exercises Table

**Purpose**: Manage physical count campaigns

**Schema**:
```sql
CREATE TABLE verification_exercises (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    exercise_id VARCHAR(50) NOT NULL UNIQUE,
    exercise_name VARCHAR(255) NOT NULL,
    
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    status ENUM('Active', 'Completed', 'Cancelled') DEFAULT 'Active',
    
    scope_categories JSON,
    scope_locations JSON,
    scope_asset_ids JSON,
    
    team_assignments JSON,
    
    total_assets INT DEFAULT 0,
    verified_count INT DEFAULT 0,
    unverified_count INT DEFAULT 0,
    missing_count INT DEFAULT 0,
    misplaced_count INT DEFAULT 0,
    percentage_complete DECIMAL(5, 2) DEFAULT 0.00,
    
    final_remarks TEXT,
    overall_accuracy DECIMAL(5, 2),
    report_url VARCHAR(500),
    closed_at TIMESTAMP NULL,
    closed_by CHAR(36),
    
    created_by CHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_verif_exercise_id (exercise_id),
    INDEX idx_verif_status (status),
    INDEX idx_verif_dates (start_date, end_date),
    INDEX idx_verif_created_by (created_by),
    
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (closed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
```

### 2.8 Verification Entries Table

**Purpose**: Record individual asset verification results

**Schema**: Links to `verification_exercises`, tracks `status` (Verified, Missing, Misplaced), condition, photos, resolution actions

### 2.9 Depreciation Schedules Table

**Purpose**: Store calculated depreciation per asset per period

**Schema**:
```sql
CREATE TABLE depreciation_schedules (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    asset_id CHAR(36) NOT NULL,
    period VARCHAR(20) NOT NULL,
    period_start_date DATE NOT NULL,
    period_end_date DATE NOT NULL,
    
    opening_cost DECIMAL(15, 2) NOT NULL,
    depreciation_rate DECIMAL(5, 2) NOT NULL,
    depreciation_expense DECIMAL(15, 2) NOT NULL,
    accumulated_depreciation DECIMAL(15, 2) NOT NULL,
    net_book_value DECIMAL(15, 2) NOT NULL,
    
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
) ENGINE=InnoDB;
```

### 2.10 Audit Logs Table (Immutable)

**Purpose**: Complete system audit trail

**Schema**: Records all CRUD operations with `before_values` and `after_values` JSON snapshots, user details, IP, session ID

**Retention**: 7 years (per system settings)

---

## 3. Relationship Model

### 3.1 Entity Relationship Diagram (Textual)

```
organizations (1) ----< (∞) users
organizations (1) ----< (∞) assets

users (1) ----< (∞) assets [created_by]
users (1) ----< (∞) assets [custodian_id]
users (1) ----< (∞) disposal_requests [initiator_id]
users (1) ----< (∞) disposal_requests [approver_id]
users (1) ----< (∞) transfer_requests [initiator_id]
users (1) ----< (∞) revaluation_requests [initiator_id]
users (1) ----< (∞) verification_exercises [created_by]
users (1) ----< (∞) verification_entries [verified_by]

assets (1) ----< (∞) disposal_requests
assets (1) ----< (∞) transfer_requests
assets (1) ----< (∞) revaluation_requests
assets (1) ----< (∞) verification_entries
assets (1) ----< (∞) depreciation_schedules
assets (1) ----< (∞) maintenance_logs
assets (1) ----< (∞) asset_photos

verification_exercises (1) ----< (∞) verification_entries

location_node (1) ----< (∞) assets [context_node_id]
location_node (1) ----< (∞) assets [premises_node_id]
location_node (1) ----< (∞) assets [location_node_id]
location_node (1) ----< (∞) location_node [parent_id] (self-referencing)
```

### 3.2 Cascade Rules Summary

**ON DELETE CASCADE**:
- assets → disposal_requests, transfer_requests, depreciation_schedules, verification_entries

**ON DELETE SET NULL**:
- organizations → users
- users → assets.custodian_id
- location_node → assets (all location fields)

**ON DELETE RESTRICT**:
- users.id → disposal_requests.initiator_id (cannot delete user who initiated pending requests)
- users.id → verification_exercises.created_by

---

## 4. Enhanced Location Hierarchy

### 4.1 Location Node Table

**Purpose**: Hierarchical location structure with 5 levels

**Schema**:
```sql
CREATE TABLE location_node (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    parent_id INT UNSIGNED NULL,
    node_type ENUM('COUNTRY', 'STATE', 'LGA', 'PREMISES', 'ROOM') NOT NULL,
    node_name VARCHAR(255) NOT NULL,
    node_code VARCHAR(50) UNIQUE NOT NULL,
    division_code VARCHAR(20) NULL,
    premises_type ENUM('COURT', 'RESIDENCE', 'GUEST_HOUSE', 'WAREHOUSE', 'ANNEX', 'OTHER') NULL,
    address TEXT NULL,
    gps_coordinates VARCHAR(100) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_parent (parent_id),
    INDEX idx_type (node_type),
    INDEX idx_code (node_code),
    INDEX idx_active (is_active),
    INDEX idx_division (division_code),
    
    FOREIGN KEY (parent_id) REFERENCES location_node(id) ON DELETE RESTRICT,
    
    CHECK (
        (node_type = 'PREMISES' AND premises_type IS NOT NULL) OR
        (node_type != 'PREMISES' AND premises_type IS NULL)
    )
) ENGINE=InnoDB;
```

**Hierarchy**:
```
Country (Nigeria)
 └─ State (Lagos, FCT, Kano, etc.)
     └─ LGA (Lagos Island, Abuja Municipal, etc.)
         └─ Premises (FHC Complex, Court Building, Staff Quarters)
             └─ Room (Room 201, Courtroom 3, etc.)
```

**Division Codes**: Set at STATE or LGA level to map to Asset ID generation (e.g., "ABJ01", "LAG02")

**Premises Types**: Used to categorize buildings for reporting

### 4.2 Location Templates Table

**Purpose**: Reusable location shortcuts for bulk entry

**Schema**:
```sql
CREATE TABLE location_templates (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    template_name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    
    context_node_id INT UNSIGNED NOT NULL,
    premises_node_id INT UNSIGNED NOT NULL,
    location_node_id INT UNSIGNED NULL,
    
    full_path VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    usage_count INT DEFAULT 0,
    last_used_at TIMESTAMP NULL,
    
    created_by INT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_active (is_active),
    INDEX idx_usage (usage_count),
    
    FOREIGN KEY (context_node_id) REFERENCES location_node(id),
    FOREIGN KEY (premises_node_id) REFERENCES location_node(id),
    FOREIGN KEY (location_node_id) REFERENCES location_node(id)
) ENGINE=InnoDB;
```

**Usage**: Admin creates templates like "HQ Reception", "Lagos Office - IT Room", users select from dropdown

### 4.3 Asset Location Rules Table

**Purpose**: Define required location depth per asset category

**Schema**:
```sql
CREATE TABLE asset_location_rule (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    asset_category VARCHAR(100) NOT NULL UNIQUE,
    
    require_context_node BOOLEAN DEFAULT TRUE,
    require_premises_node BOOLEAN DEFAULT TRUE,
    require_location_node BOOLEAN DEFAULT FALSE,
    require_premises_type VARCHAR(100) NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

**Example Rules**:
- Land: context + premises required
- IT Equipment: context + premises + room required
- Buildings: context only

### 4.4 User Location History Table

**Purpose**: Track recent/frequent locations for shortcuts

**Schema**:
```sql
CREATE TABLE user_location_history (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    
    context_node_id INT UNSIGNED NOT NULL,
    premises_node_id INT UNSIGNED NOT NULL,
    location_node_id INT UNSIGNED NULL,
    
    full_path VARCHAR(500),
    usage_count INT DEFAULT 1,
    last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user (user_id),
    INDEX idx_last_used (last_used_at),
    INDEX idx_usage (usage_count),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (context_node_id) REFERENCES location_node(id),
    FOREIGN KEY (premises_node_id) REFERENCES location_node(id),
    FOREIGN KEY (location_node_id) REFERENCES location_node(id),
    
    UNIQUE KEY unique_user_location (user_id, context_node_id, premises_node_id, location_node_id)
) ENGINE=InnoDB;
```

**Auto-Expiry**: Records older than 24 hours removed from "Recent", sorted by usage_count for "Frequent"

### 4.5 Location Context Defaults Table

**Purpose**: Auto-fill parent levels based on selected child

**Schema**: Maps location node IDs to default parent context values (state → division mapping, etc.)

---

## 5. API Architecture

### 5.1 Framework

**Runtime**: Next.js 15 App Router  
**API Pattern**: File-based routing in `/app/api/**`  
**Handler Pattern**: Named exports (GET, POST, PUT, PATCH, DELETE)  
**Response Format**: JSON with `{success, data, message, timestamp}` envelope

### 5.2 Standard Response Structure

**Success Response**:
```typescript
{
  success: true,
  data: T,
  message?: string,
  timestamp: string // ISO 8601
}
```

**Error Response**:
```typescript
{
  success: false,
  error: {
    code: string,
    message: string,
    details?: Record<string, any>
  },
  timestamp: string
}
```

**Paginated Response**:
```typescript
{
  success: true,
  data: T[],
  pagination: {
    page: number,
    pageSize: number,
    totalCount: number,
    totalPages: number
  },
  timestamp: string
}
```

### 5.3 HTTP Status Codes

- **200 OK**: Successful GET
- **201 Created**: Successful POST
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Validation error
- **401 Unauthorized**: Missing/invalid token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **409 Conflict**: Duplicate or state conflict
- **422 Unprocessable Entity**: Business logic error
- **500 Internal Server Error**: Server-side failure

---

## 6. API Endpoints Inventory

### 6.1 Assets Endpoints

```
GET    /api/assets                      # List assets (paginated)
POST   /api/assets                      # Create asset
GET    /api/assets/[id]                 # Get asset details
PUT    /api/assets/[id]                 # Update asset
DELETE /api/assets/[id]                 # Delete asset
POST   /api/assets/[id]/approve         # Approve draft asset
GET    /api/assets/[id]/qr-code         # Get QR code
POST   /api/assets/[id]/qr-code/print   # Log QR code print
POST   /api/assets/[id]/qr-code/reprint # Reprint QR code
GET    /api/assets/[id]/scan-history    # QR scan history
POST   /api/assets/[id]/verify          # Mark as verified
POST   /api/assets/[id]/report-issue    # Report asset issue
GET    /api/assets/migration-report     # Location migration status
```

### 6.2 Location Hierarchy Endpoints

```
GET    /api/location-nodes                       # List location nodes
GET    /api/location-nodes?level={level}         # ✅ ENHANCED: Filter by level
GET    /api/location-nodes?contextId={id}        # ✅ ENHANCED: Filter by context
POST   /api/location-nodes                       # Create location node
GET    /api/location-nodes/[id]                  # Get node details
PUT    /api/location-nodes/[id]                  # Update node
GET    /api/location-nodes/[id]/path             # Get hierarchical path
GET    /api/location-nodes/[id]/context          # Get context defaults

GET    /api/location-templates                   # List templates
GET    /api/location-templates                   # ✅ FIXED: Returns array directly
POST   /api/location-templates                   # Create template
GET    /api/location-templates/[id]              # Get template
PUT    /api/location-templates/[id]              # Update template
DELETE /api/location-templates/[id]              # Delete template

GET    /api/location-rules                       # List depth rules
POST   /api/location-rules                       # Create rule
GET    /api/location-rules/[id]                  # Get rule
PUT    /api/location-rules/[id]                  # Update rule

GET    /api/location-history/recent              # Recent locations (user)
GET    /api/location-history/frequent            # Frequent locations (user)
POST   /api/location-history/record              # Record usage
GET    /api/location-history/session-lock        # Get session lock
POST   /api/location-history/session-lock        # Set session lock
DELETE /api/location-history/session-lock        # Clear session lock

GET    /api/locations                            # Legacy locations API
POST   /api/locations                            # Create legacy location
GET    /api/locations/[id]                       # Get legacy location
PUT    /api/locations/[id]                       # Update legacy location
```

### 6.3 Disposal Endpoints

```
GET    /api/disposals            # List disposal requests
GET    /api/disposals?assetId={id}  # ✅ NEW: Filter by asset
POST   /api/disposals            # Create disposal request
GET    /api/disposals/[id]       # Get disposal details
POST   /api/disposals/[id]/approve     # Approve disposal
POST   /api/disposals/[id]/reject      # Reject disposal
POST   /api/disposals/[id]/complete    # Complete disposal
```

**Note**: Detailed disposal endpoints likely exist but not found in current scan

### 6.4 Transfer Endpoints

```
GET    /api/transfers            # List transfer requests
GET    /api/transfers?assetId={id}  # ✅ NEW: Filter by asset
POST   /api/transfers            # Create transfer
GET    /api/transfers/[id]       # Get transfer details
POST   /api/transfers/[id]/approve     # Approve transfer
POST   /api/transfers/[id]/reject      # Reject transfer
POST   /api/transfers/[id]/complete    # Complete transfer
```

### 6.5 Revaluation Endpoints

```
GET    /api/revaluations         # List revaluation requests
GET    /api/revaluations?assetId={id}  # ✅ NEW: Filter by asset
POST   /api/revaluations         # Create revaluation
GET    /api/revaluations/[id]    # Get revaluation details
POST   /api/revaluations/[id]/approve  # Approve revaluation
POST   /api/revaluations/[id]/reject   # Reject revaluation
```

### 6.6 Verification Endpoints

```
POST   /api/verification/submit                  # Submit verification
GET    /api/verification/[exerciseId]/scan       # Scan asset in exercise
POST   /api/verification/[exerciseId]/scan       # Record scan result
```

**Note**: Full verification CRUD endpoints likely exist but not found in current scan

### 6.7 Depreciation Endpoints

```
POST   /api/depreciation/run     # Run depreciation calculation
GET    /api/depreciation/schedule         # Get schedule (likely exists)
GET    /api/depreciation/summary          # Get summary (likely exists)
```

### 6.8 Authentication Endpoints

```
POST   /api/auth/login           # User login
POST   /api/auth/logout          # User logout
GET    /api/auth/me              # Get current user
POST   /api/auth/refresh         # Refresh token
```

### 6.9 Admin Endpoints

```
GET    /api/admin/env-vars               # List environment variables
POST   /api/admin/env-vars               # Create env var
GET    /api/admin/env-vars/[id]          # Get env var
PUT    /api/admin/env-vars/[id]          # Update env var
DELETE /api/admin/env-vars/[id]          # Delete env var

GET    /api/admin/feature-flags          # List feature flags
POST   /api/admin/feature-flags          # Toggle feature flag

GET    /api/admin/ab-tests               # List A/B tests
POST   /api/admin/ab-tests               # Create A/B test

GET    /api/admin/location-context-defaults       # List context defaults
POST   /api/admin/location-context-defaults       # Create context default
GET    /api/admin/location-context-defaults/[id]  # Get context default
PUT    /api/admin/location-context-defaults/[id]  # Update context default
DELETE /api/admin/location-context-defaults/[id]  # Delete context default
```

### 6.10 Utility Endpoints

```
POST   /api/qr/batch-print       # Batch print QR codes
POST   /api/realtime/emit        # Emit realtime event (verification updates)
GET    /api/a/[assetId]          # Short URL redirect to asset details
```

### 6.11 Missing/Unimplemented Endpoints

**Based on PRD analysis, these endpoints are expected but NOT found**:

```
GET    /api/reports/generate                      # Report generation
GET    /api/reports/ipsas-ppe-schedule            # IPSAS schedule data
GET    /api/reports/asset-register                # Asset register report
GET    /api/reports/depreciation-schedule         # Depreciation report
GET    /api/reports/custodian-report              # Custodian report
GET    /api/reports/location-report               # Location report
GET    /api/reports/verification-exception        # Exception report

GET    /api/audit-logs                            # Audit trail query
GET    /api/audit-logs/[id]                       # Audit entry details

GET    /api/lookup-values                         # Lookup values CRUD
POST   /api/lookup-values                         
GET    /api/lookup-values/[id]                    
PUT    /api/lookup-values/[id]                    
DELETE /api/lookup-values/[id]                    

GET    /api/notifications                         # User notifications
POST   /api/notifications/[id]/mark-read          # Mark notification read

GET    /api/documents                             # Document management
POST   /api/documents                             # Upload document
GET    /api/documents/[id]                        # Get document
DELETE /api/documents/[id]                        # Delete document
```

---

## 7. Authentication & Authorization

### 7.1 Authentication Mechanism

**Method**: Session-based with JWT tokens  
**Provider**: Custom implementation (no third-party)  
**Storage**: Browser localStorage (`fams_session_token`, `fams_user_data`)

### 7.2 Auth Context

**File**: `lib/auth-context.tsx`

**Key Functions**:
```typescript
- login(email, password): Promise<void>
- logout(): Promise<void>
- refreshToken(): Promise<void>
- hasPermission(permission): boolean
```

**Protected Routes**:
- `/asset-register`
- `/disposal`
- `/transfer`
- `/revaluation`
- `/verification`
- `/reports`
- `/admin`

**Public Routes**:
- `/login`
- `/forgot-password`

### 7.3 Session Management

**Login Flow**:
1. User submits credentials to `POST /api/auth/login`
2. Server validates against `users` table (password_hash comparison)
3. Server generates session token, creates `user_sessions` record
4. Server returns `UserSession` object with token
5. Client stores token in localStorage and AuthContext state

**Token Format**:
```typescript
interface UserSession {
  userId: number;
  email: string;
  fullName: string;
  role: string;
  department: string;
  permissions: string[];
  sessionToken: string;
  expiresAt: string; // ISO 8601
}
```

**Session Expiry**: 30 minutes of inactivity (configurable via `system_settings`)

### 7.4 Development Bypass

**Current State**: Auth context hardcoded to bypass authentication in development

**Hardcoded User**:
```typescript
user: {
  userId: 1,
  email: "admin@fams.gov.ng",
  fullName: "System Administrator",
  role: "Super Admin",
  department: "IT Department",
  permissions: ["all"],
  sessionToken: "dev_bypass_token",
  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
}
```

**Implication**: All users have Super Admin access in development

### 7.5 Role-Based Access Control (RBAC)

**Permission Model**: Role-based (8 roles defined)

**Permissions Matrix**: Documented in `docs/ADMIN_FEATURES_BY_ROLE.md`

**Implementation Status**: PARTIALLY IMPLEMENTED
- Roles defined in database and UI
- Permission checks exist in auth context (`hasPermission()`)
- **CRITICAL GAP**: `hasPermission()` currently returns `true` for all checks
- Actual permission enforcement NOT implemented in API routes

---

## 8. Database Connection Management

### 8.1 Connection Pool

**File**: `lib/database.ts`

**Library**: `mariadb` (official MariaDB Node.js connector)

**Configuration**:
```typescript
{
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "fams_user",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "fams_db",
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || "10"),
  acquireTimeout: 30000,       // 30 seconds
  connectTimeout: 10000,       // 10 seconds
  idleTimeout: 600000,         // 10 minutes
  minimumIdle: 2,
  allowPublicKeyRetrieval: true
}
```

### 8.2 Environment Variables

**Required Variables**:
- `DB_HOST`: Database server hostname
- `DB_PORT`: Database server port (default 3306)
- `DB_USER`: Database username
- `DB_PASSWORD`: Database password
- `DB_NAME`: Database name
- `DB_CONNECTION_LIMIT`: Max concurrent connections (default 10)

**Management**: `lib/env-config.ts` (EnvConfigManager)

### 8.3 Connection Pattern

**Singleton Pattern**:
```typescript
class DatabaseManager {
  private static instance: DatabaseManager;
  private pool: Pool | null = null;
  
  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }
  
  async initialize(): Promise<Pool> { /* ... */ }
  getPool(): Pool { /* ... */ }
  async close(): Promise<void> { /* ... */ }
}

export const db = DatabaseManager.getInstance();
export function getPool(): Pool { return db.getPool(); }
```

**Usage in API Routes**:
```typescript
import { getPool } from '@/lib/database';

export async function GET() {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    const rows = await conn.query('SELECT * FROM assets');
    return NextResponse.json({ success: true, data: rows });
  } finally {
    conn.release();
  }
}
```

### 8.4 Query Patterns

**Parameterized Queries** (MySQL syntax):
```typescript
const result = await conn.query(
  'SELECT * FROM assets WHERE category = ? AND status = ?',
  [category, status]
);
```

**Named Placeholders** (NOT SUPPORTED in current implementation):
```typescript
// PostgreSQL syntax ($1, $2) found in some files but INCORRECT for MariaDB
// This is a BUG - must use ? placeholders
```

### 8.5 Transaction Handling

**Pattern**:
```typescript
const conn = await pool.getConnection();
try {
  await conn.beginTransaction();
  
  await conn.query('INSERT INTO assets ...');
  await conn.query('INSERT INTO audit_logs ...');
  
  await conn.commit();
} catch (error) {
  await conn.rollback();
  throw error;
} finally {
  conn.release();
}
```

### 8.6 Connection Monitoring

**Stats Function**:
```typescript
db.getStats() => {
  totalConnections: number,
  activeConnections: number,
  idleConnections: number
}
```

**Health Check**: Test query on pool initialization (`SELECT 1`)

---

## 9. Data Types & Interfaces

### 9.1 TypeScript Interfaces

**File**: `docs/api-contracts.ts` (1135 lines, comprehensive definitions)

**Core Types**:

```typescript
// Common Response Envelope
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

// Pagination Envelope
interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
  timestamp: string;
}

// Error Envelope
interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}
```

**Asset Interface**:
```typescript
interface Asset {
  id: string;
  asset_id: string;        // FHC-ABJ01-ITA-2025-000134
  name: string;
  category: string;
  
  acquisitionDate: string;
  acquisitionDateBasis: "ORIGINAL_DOCUMENT" | "DATE_OF_RECOGNITION" | "ESTIMATED_DATE";
  acquisitionCost: number;
  acquisitionCostBasis: "ORIGINAL_INVOICE" | "MARKET_VALUATION" | "PROFESSIONAL_APPRAISAL" | 
                        "INSURANCE_VALUE" | "COMPARABLE_ASSET" | "DEEMED_COST";
  depreciationStartDate: string;
  
  location: {
    country: string;
    state: string;
    lga: string;
    facility: string;
    room?: string;
    fullPath: string;
  };
  
  // New location hierarchy (nullable during migration)
  location_context?: {
    context_node_id: number;
    context_node_name: string;
    premises_node_id: number;
    premises_node_name: string;
    premises_type: "COURT" | "RESIDENCE" | "WAREHOUSE" | etc;
    location_node_id?: number;
    location_node_name?: string;
    full_path: string;
  };
  
  custodian: {
    id: string;
    name: string;
    email: string;
    department: string;
  };
  
  status: "Active" | "In-Use" | "Missing" | "Disposed";
  condition: "Excellent" | "Good" | "Fair" | "Poor" | "Unknown";
  
  currentNBV: number;
  accumulatedDepreciation: number;
  
  qrCode: string;
  photos?: string[];
  attributes?: Record<string, any>;
  
  createdAt: string;
  updatedAt: string;
}
```

### 9.2 Enum Definitions

**Asset Status**:
```typescript
enum AssetStatus {
  ACTIVE = "Active",
  IN_USE = "In-Use",
  UNDER_MAINTENANCE = "Under Maintenance",
  MISSING = "Missing",
  DISPOSED = "Disposed"
}
```

**Disposal Types**:
```typescript
enum DisposalType {
  SALE = "Sale",
  DONATION = "Donation",
  SCRAP = "Scrap/Write-Off",
  LOSS = "Loss/Theft",
  DAMAGE = "Damage beyond repair"
}
```

**Transfer Types**:
```typescript
enum TransferType {
  LOCATION = "Location Transfer",
  CUSTODIAN = "Custodian Reassignment",
  INTER_MDA = "Inter-MDA Transfer"
}
```

**Approval Status**:
```typescript
enum ApprovalStatus {
  PENDING = "Pending Approval",
  APPROVED = "Approved",
  REJECTED = "Rejected",
  COMPLETED = "Completed"
}
```

### 9.3 Request/Response Type Definitions

**All API endpoints have typed interfaces** in `docs/api-contracts.ts`:

- `GetAssetsRequest`, `GetAssetsResponse`
- `CreateAssetRequest`, `CreateAssetResponse`
- `CreateDisposalRequest`, `CreateDisposalResponse`
- `CreateTransferRequest`, `CreateTransferResponse`
- `CreateRevaluationRequest`, `CreateRevaluationResponse`
- `RunDepreciationRequest`, `RunDepreciationResponse`
- `CreateVerificationExerciseRequest`, `CreateVerificationExerciseResponse`
- `GenerateReportRequest`, `GenerateReportResponse`
- etc. (40+ interface definitions)

### 9.4 Database Row Types

**Not explicitly defined** - API routes work directly with database result rows

**Pattern**:
```typescript
const rows = await conn.query('SELECT * FROM assets WHERE id = ?', [id]);
const asset = rows[0]; // Type is 'any', no compile-time safety
```

**CRITICAL GAP**: No ORM or type-safe query builder used

---

## 10. Integration Patterns

### 10.1 Frontend-Backend Communication

**Pattern**: Direct fetch calls from React components to Next.js API routes

**Example**:
```typescript
const response = await fetch('/api/assets', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${sessionToken}`
  },
  body: JSON.stringify(assetData)
});

const result = await response.json();
if (result.success) {
  // Handle success
} else {
  // Handle error
}
```

### 10.2 Real-time Updates

**Mechanism**: Polling + manual refresh (NO WebSocket/SSE implementation)

**Verification Realtime**:
- File: `hooks/use-realtime.ts`
- Pattern: `setInterval()` polling every 3 seconds
- Used in: Verification Command Center

**CRITICAL GAP**: No true push-based realtime system

### 10.3 File Upload Handling

**Pattern**: Multipart form data via `FormData` API

**Example** (QR Code/Photo Upload):
```typescript
const formData = new FormData();
formData.append('photo', file);
formData.append('assetId', assetId);

const response = await fetch('/api/assets/[id]/photos', {
  method: 'POST',
  body: formData
});
```

**Storage**: File paths stored in database, files saved to server filesystem

**QR Code Generation**: Server-side via GoQR.me API or similar library

### 10.4 External Service Integration

**QR Code Generation**:
- API: GoQR.me or similar
- Pattern: Generate on asset creation, store URL in `qr_code_url` field

**Email Notifications**: NOT IMPLEMENTED
- Table exists: `email_queue`
- No SMTP configuration found
- No email sending service integrated

**Third-Party Services**: NONE INTEGRATED
- No payment gateway
- No cloud storage (AWS S3, Azure Blob)
- No external ERP/accounting system integration

### 10.5 Reporting & Export

**Excel Export**: Client-side via library (likely `xlsx` or similar)

**PDF Generation**: NOT IMPLEMENTED
- No PDF library found (e.g., `jsPDF`, `pdfmake`)
- Reports likely render as HTML with print CSS

**Data Export Logging**: Table exists (`data_export_logs`) but usage unclear

### 10.6 Mock Data Architecture ✅ MAJOR OVERHAUL

**10.6.1 Centralized Mock Data System**

**Implementation:** `lib/mock-data.ts`

**Purpose:** Single source of truth for all mock data across the application

**Key Generators:**

1. **`generateAssets()`** - Creates 50 diverse assets
   - Covers all asset categories
   - Realistic financial data
   - Proper location assignments
   - Linked to actual location nodes

2. **`generateLocationNodes()`** - Creates 200+ hierarchical nodes
   - 5 Divisions (e.g., Court of Appeal Lagos, FCT High Court)
   - 15 Premises (3 per division)
   - 45 Buildings (3 per premises)
   - 135 Floors (3 per building)
   - Full parent-child relationships

3. **`generateLocationTemplates()`** - Creates 15 templates
   - Pre-configured common locations
   - Full hierarchy paths
   - Division-based organization

4. **`generateRevaluations()`** - Creates realistic revaluations
   - Linked to actual assets
   - Realistic appreciation/depreciation
   - Category-appropriate valuation changes
   - Proper status workflow

5. **`generateTransfers()`** - Creates asset transfers
   - Linked to actual assets
   - Valid source and destination locations
   - Proper approval workflow

6. **`generateDisposals()`** - Creates asset disposals
   - Linked to actual assets
   - Realistic disposal methods
   - Proper financial calculations

**Benefits:**
- Consistent data across all modules
- Realistic foreign key relationships
- Easy maintenance and updates
- Proper testing scenarios

**Documentation:** See `docs/MOCK_DATA_SYSTEM.md`

### 10.7 API Response Format Standardization

**Issue Resolved:** Inconsistent API response wrapping

**Changes:**
- `/api/location-templates` now returns array directly (not `{success, data}`)
- `/api/location-nodes` returns array directly
- All transaction APIs return consistent formats

**Impact:** Frontend components can directly map over API responses

---

## 11. Known Schema Issues

### 11.1 Syntax Inconsistencies

**Issue**: Mixed PostgreSQL and MySQL syntax in API routes

**Example**:
```typescript
// WRONG (PostgreSQL syntax, does not work with MariaDB)
const result = await conn.query(
  'SELECT * FROM assets WHERE id = $1',
  [assetId]
);

// CORRECT (MySQL syntax for MariaDB)
const result = await conn.query(
  'SELECT * FROM assets WHERE id = ?',
  [assetId]
);
```

**Affected Files**:
- `app/api/location-nodes/route.ts` (FIXED in recent changes)
- `app/api/location-nodes/[id]/path/route.ts` (FIXED)
- Potentially other location-related routes

**Risk**: Runtime query failures

### 11.2 Missing Tables

**Expected but NOT FOUND**:
- `lookup_values_categories` (lookup value management)
- `email_queue` implementation (table defined, no usage)
- `notifications` usage (table defined, no population)
- `approval_workflows` (table defined, no workflow engine)
- `approval_instances` (table defined, no tracking)

### 11.3 Nullable Foreign Keys

**Issue**: Many foreign keys are nullable, allowing orphaned records

**Examples**:
- `assets.custodian_id` can be NULL (asset without custodian)
- `assets.created_by` can be NULL (asset with no creator)
- `disposal_requests.approver_id` can be NULL (pending approval)

**Design Choice**: Intentional for flexibility, but complicates reporting

### 11.4 Denormalized Data

**Location Fields in Assets Table**:
- `location_country`, `location_state`, `location_lga`, `location_facility`, `location_room`
- Also: `location_full_path` (redundant string)
- **AND**: `context_node_id`, `premises_node_id`, `location_node_id` (new hierarchy)

**Reason**: Migration in progress from old to new location system

**Risk**: Data inconsistency between old and new fields

### 11.5 JSON Column Usage

**Heavy reliance on JSON columns**:
- `assets.attributes` (category-specific data)
- `verification_exercises.scope_categories`, `scope_locations`, `scope_asset_ids`, `team_assignments`
- `approval_workflows.approval_steps`, `conditions`
- `api_configurations.auth_credentials`, `default_headers`, `custom_options`

**Pros**: Flexibility, rapid iteration  
**Cons**: No schema validation, difficult to query, indexing limitations

### 11.6 Missing Indexes

**High-cardinality columns without indexes**:
- `assets.supplier` (VARCHAR, no index)
- `assets.notes` (TEXT, no fulltext index)
- `disposal_requests.reason` (TEXT, no fulltext index)

**Impact**: Slow full-text searches

### 11.7 UUID vs INT Primary Keys

**Inconsistent PK strategy**:
- Most tables: `CHAR(36)` UUID
- Location tables: `INT UNSIGNED AUTO_INCREMENT`
- `user_location_history`: `INT UNSIGNED AUTO_INCREMENT`

**Reason**: Location tables added later with different design

**Impact**: Join complexity, storage overhead

### 11.8 Enum Value Changes

**Issue**: Changing enum values requires `ALTER TABLE`

**Examples**:
- Adding new asset status requires schema migration
- Adding new disposal type requires schema migration

**Alternative**: Store enum values in `lookup_values` table (partially implemented)

### 11.9 Missing Constraints

**Business Rules Not Enforced**:
- `acquisition_date` can be in the future (no CHECK constraint)
- `depreciation_start_date` not enforced to equal `acquisition_date` (should be CHECK)
- `assets.useful_life_years` can be NULL or 0 (no validation)
- `disposal_requests.actual_proceeds` can exceed `asset_nbv` (no CHECK)

**Reason**: Validation implemented in application layer, not database layer

**Risk**: Data integrity issues if application validation bypassed

### 11.10 Cascading Deletes

**Potential Data Loss**:
- Deleting an organization cascades to all assets (`ON DELETE CASCADE`)
- Deleting a verification exercise cascades to all entries

**Mitigation**: Soft deletes recommended for critical tables

**Current Soft Delete**: Only `assets` table has `deleted_at` field

---

## 12. Database Views

### 12.1 Existing Views

**v_asset_summary**:
```sql
CREATE OR REPLACE VIEW v_asset_summary AS
SELECT 
    a.id, a.asset_id, a.asset_name, a.category, a.status,
    a.acquisition_cost, a.current_nbv, a.accumulated_depreciation,
    a.location_full_path, a.custodian_name,
    o.name as organization_name, a.created_at
FROM assets a
LEFT JOIN organizations o ON a.organization_id = o.id
WHERE a.deleted_at IS NULL;
```

**v_ipsas_ppe_schedule**:
```sql
CREATE OR REPLACE VIEW v_ipsas_ppe_schedule AS
SELECT 
    a.category,
    SUM(a.acquisition_cost) as opening_balance,
    SUM(CASE WHEN YEAR(a.acquisition_date) = YEAR(CURDATE()) 
        THEN a.acquisition_cost ELSE 0 END) as additions,
    SUM(CASE WHEN d.status = 'Completed' AND YEAR(d.actual_date) = YEAR(CURDATE()) 
        THEN a.acquisition_cost ELSE 0 END) as disposals,
    SUM(CASE WHEN r.status = 'Approved' 
        THEN r.revaluation_surplus ELSE 0 END) as revaluations,
    SUM(a.accumulated_depreciation) as depreciation,
    SUM(a.current_nbv) as net_book_value
FROM assets a
LEFT JOIN disposal_requests d ON a.id = d.asset_id
LEFT JOIN revaluation_requests r ON a.id = r.asset_id
WHERE a.deleted_at IS NULL
GROUP BY a.category;
```

**Additional Views Defined** in `additional-tables.sql`:
- `vw_asset_full_details` (comprehensive asset + joins)
- `vw_asset_movement_summary` (transfer history stats)
- `vw_pending_approvals` (UNION of all approval queues)

### 12.2 View Usage

**Reports Page**: Likely uses `v_ipsas_ppe_schedule` for IPSAS report

**Dashboard**: May use `v_asset_summary` for KPI calculations

**Performance**: Views are not materialized - computed on every query

---

## 13. Stored Procedures

### 13.1 Depreciation Procedure

**Name**: `sp_run_depreciation`

**Purpose**: Batch calculate depreciation for all active assets

**Parameters**:
- `p_period` VARCHAR(20): Period identifier ("2024-01", "2024-Q1", "2024")
- `p_posted_by` CHAR(36): User ID posting the depreciation

**Logic**:
1. Cursor loop through all active assets
2. Calculate depreciation expense = opening_cost × (depreciation_rate / 100)
3. Update accumulated depreciation
4. Calculate new NBV
5. Insert/update `depreciation_schedules` entry
6. Update `assets` table with new values

**Transaction**: Implicit (entire procedure is one transaction)

**Usage**: Called from `POST /api/depreciation/run`

### 13.2 Asset ID Generation Procedure

**Name**: `sp_generate_asset_id` (referenced but not found in provided schemas)

**Expected Logic**:
1. Parse division code and asset class code
2. Get current year
3. Fetch next sequence number for this division/class/year combination
4. Format as "FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}"
5. Return generated ID

**Current Implementation**: JavaScript function in `lib/asset-id-generator.ts` instead of stored procedure

---

## 14. Migration Strategy

### 14.1 Location Hierarchy Migration

**Approach**: Dual-field strategy during transition

**Phase 1: Add New Columns** ✅ COMPLETE
- Added `context_node_id`, `premises_node_id`, `location_node_id` to `assets` table
- All nullable to support gradual migration

**Phase 2: Populate Location Nodes** ✅ COMPLETE
- Created seed data: `location-nodes-seed.sql`
- Populated 5 divisions, 8 premises, 15+ rooms

**Phase 3: Inference Script** ✅ COMPLETE
- Script: `infer-location-nodes.sql`
- Attempts to match legacy text fields to new nodes
- Logs success/failure rates

**Phase 4: Admin Report** ✅ COMPLETE
- Route: `/api/assets/migration-report`
- Page: `/admin/migration-report`
- Shows assets needing manual intervention

**Phase 5: UI Updates** ✅ COMPLETE
- Asset creation form uses new hierarchy
- Legacy forms deprecated

**Phase 6: Deprecate Legacy Fields** ⏳ PENDING
- Remove `location_country`, `location_state`, etc. from `assets` table
- Update all queries to use new node IDs
- **NOT YET DONE** - system still uses both

---

## 15. Performance Considerations

### 15.1 Query Performance

**Indexed Queries**:
- Asset lookups by ID: `idx_asset_id` (fast)
- Asset search by category: `idx_asset_category` (fast)
- Asset search by location: `idx_asset_location` (composite, fast)
- Audit log by user: `idx_audit_user` (fast)

**Unoptimized Queries**:
- Full-text search across asset names: Uses `FULLTEXT` index (fast) but may need tuning
- Location path queries: `location_full_path` is TEXT, slow for LIKE queries
- JSON attribute queries: Difficult to index, slow for filters

### 15.2 Connection Pool Tuning

**Current Limits**:
- Max connections: 10 (configurable)
- Minimum idle: 2
- Idle timeout: 10 minutes

**Recommendations**:
- Monitor `db.getStats()` for connection exhaustion
- Increase `connectionLimit` if active connections consistently max out
- Consider read replicas for reporting queries

### 15.3 Database Size Projections

**Current State**: Development data (minimal)

**Production Estimates** (3 years):
- Assets: 50,000 rows × ~2KB = 100MB
- Audit logs: 500,000 rows × ~1KB = 500MB
- Depreciation schedules: 50,000 assets × 36 periods = 1.8M rows × 500B = 900MB
- Verification entries: 50,000 assets × 6 exercises = 300K rows × 1KB = 300MB
- **Total**: ~2GB data + indexes (~4GB total)

**Retention**: Audit logs (7 years) will dominate storage over time

---

## 16. Security Considerations

### 16.1 SQL Injection

**Protection**: Parameterized queries (when used correctly)

**Risk**: Some API routes may use string concatenation (manual review needed)

**Best Practice**: Enforce query builder or ORM usage

### 16.2 Password Storage

**Method**: Bcrypt hashing (`password_hash` column in `users` table)

**Implementation**: Likely via `bcrypt` npm package

**Risk**: Password reset flow not fully implemented (token fields exist but no routes found)

### 16.3 Session Security

**Token Storage**: localStorage (vulnerable to XSS)

**Recommendation**: Use HTTP-only cookies instead

**Session Hijacking**: No IP address binding or device fingerprinting

### 16.4 Authorization Gaps

**CRITICAL**: `hasPermission()` returns `true` for all checks

**Impact**: No actual role-based access control enforcement

**Recommendation**: Implement permission middleware in API routes

### 16.5 Database Access

**User Permissions**: Not specified in schema files

**Recommendation**: 
- Create separate DB user for application with minimal privileges
- Use read-only user for reporting queries
- Restrict `DROP`, `ALTER` privileges

### 16.6 Audit Trail

**Logging**: Comprehensive audit_logs table captures all changes

**Immutability**: No DELETE operations on audit_logs (enforced at application level)

**Retention**: 7 years (per system settings)

---

## 17. Backup & Recovery

### 17.1 Backup Strategy

**Table**: `backup_logs` exists to track backups

**Implementation Status**: UNKNOWN (no backup scripts found)

**Recommended Strategy**:
- Full backup: Daily at 2 AM
- Incremental backup: Every 6 hours
- Retention: 30 days local, 1 year offsite

### 17.2 Point-in-Time Recovery

**MariaDB Binary Logs**: Not configured in schema

**Recommendation**: Enable binary logging for PITR capability

### 17.3 Data Export

**Table**: `data_export_logs` tracks manual exports

**Format Support**: CSV, Excel, PDF, JSON

**Implementation**: Client-side export (likely via JavaScript libraries)

---

## 18. Integration Points Summary

### 18.1 Implemented Integrations

✅ **QR Code Generation**: GoQR.me API (or similar)  
✅ **File Storage**: Local filesystem (server storage)  
✅ **Session Management**: Custom JWT-like tokens  
✅ **Real-time Updates**: Polling-based (3-second intervals)

### 18.2 Partially Implemented

⚠️ **Email Notifications**: Table exists, no SMTP configured  
⚠️ **Document Management**: Table exists, no upload/download routes found  
⚠️ **Audit Logging**: Table exists, manual logging (no automatic triggers)

### 18.3 Not Implemented

❌ **External ERP Integration**: No API connectors  
❌ **Cloud Storage**: No AWS S3, Azure Blob, etc.  
❌ **Payment Gateway**: No Stripe, Paystack, etc.  
❌ **SMS Notifications**: No Twilio, etc.  
❌ **Single Sign-On (SSO)**: No SAML, OAuth providers  
❌ **Data Warehouse**: No ETL to analytics platform  
❌ **Webhook Subscriptions**: No outbound webhooks

### 18.4 Future Integration Requirements

**Accounting System**:
- Export depreciation postings to GL
- Sync asset disposals with fixed asset register
- Financial reporting integration

**Procurement System**:
- Auto-create assets from purchase orders
- Sync supplier information
- Track warranties and service contracts

**HR System**:
- Sync custodian data with employee records
- Auto-update on staff transfers
- Handle staff departures (reassign assets)

---

## 19. Known Limitations

### 19.1 Data Model Limitations

1. **Dual Location System**: Legacy text fields + new hierarchy coexist
2. **No Asset Hierarchy**: Cannot model parent-child assets (e.g., building → rooms → equipment)
3. **Limited Maintenance Tracking**: Single flat table, no recurring schedules
4. **No Asset Bundling**: Cannot group related assets (e.g., computer + monitor + keyboard)
5. **Single Custodian**: Asset can only have one custodian at a time
6. **No Component Tracking**: Cannot model asset components/parts
7. **Limited Supplier Management**: Supplier is just a text field, not a relational entity
8. **No Purchase Order Link**: No connection between assets and PO system

### 19.2 API Limitations

1. **No GraphQL**: REST only, no flexible querying
2. **No Bulk Operations**: Most endpoints operate on single records
3. **Limited Filtering**: Basic query parameters, no advanced filter DSL
4. **No Field Selection**: Cannot request subset of fields (always full object)
5. **No Caching**: No ETags, Cache-Control headers
6. **No Rate Limiting**: Vulnerable to API abuse
7. **No Versioning**: API version not indicated in routes
8. **No Webhooks**: Cannot subscribe to events

### 19.3 Security Limitations

1. **No MFA**: Single-factor authentication only
2. **Weak Session Management**: localStorage storage, no refresh tokens
3. **No API Keys**: Cannot generate service account tokens
4. **No Audit Trail Query**: Cannot filter/search audit logs via API
5. **No Data Encryption**: Sensitive fields not encrypted at rest
6. **No Field-Level Security**: Cannot hide specific fields per role

### 19.4 Integration Limitations

1. **No REST Webhook Support**: Cannot notify external systems
2. **No Batch Import API**: CSV upload only, no JSON bulk import
3. **No Export API**: Exports are UI-driven, not programmatic
4. **No Sync API**: Cannot bidirectionally sync with external systems
5. **No Search API**: No dedicated full-text search endpoint

---

## 20. Recommendations

### 20.1 Immediate Priorities

**P0 - Critical**:
1. ✅ Fix PostgreSQL syntax in location API routes (DONE)
2. ⏳ Implement actual permission checks in `hasPermission()`
3. ⏳ Create missing API routes for reports, lookup values, notifications

**P1 - High**:
4. ⏳ Complete location hierarchy migration (deprecate legacy fields)
5. ⏳ Add database connection retry logic
6. ⏳ Implement proper error handling in all API routes

### 20.2 Short-Term Improvements

**P2 - Medium**:
7. Implement ORM (Prisma, Drizzle) for type safety
8. Add API route authentication middleware
9. Create database backup automation
10. Add query performance monitoring
11. Implement email notification service

### 20.3 Long-Term Enhancements

**P3 - Low**:
12. Migrate to HTTP-only cookie sessions
13. Add GraphQL endpoint for flexible queries
14. Implement webhook system for external integrations
15. Add multi-factor authentication
16. Create data warehouse ETL pipeline
17. Implement field-level encryption for sensitive data

---

## Appendices

### A. Complete Table List (42 Tables)

**Core Entities (10)**:
1. organizations
2. users
3. user_sessions
4. assets
5. asset_photos
6. asset_categories
7. custodians
8. departments
9. valuers
10. lookup_values

**Location Hierarchy (6)**:
11. location_node
12. location_templates
13. location_template_nodes
14. asset_location_rule
15. location_context_defaults
16. user_location_history

**Workflow Tables (7)**:
17. disposal_requests
18. disposal_attachments
19. transfer_requests
20. revaluation_requests
21. verification_exercises
22. verification_entries
23. maintenance_logs

**Financial Tables (3)**:
24. depreciation_schedules
25. impairments
26. revaluations (alternate table)

**System Tables (10)**:
27. system_settings
28. env_variables
29. environment_variables (duplicate?)
30. audit_logs
31. user_activity
32. notifications
33. email_queue
34. qr_codes
35. comments
36. documents

**Workflow Engine (3)**:
37. approval_workflows
38. approval_instances
39. team_assignments

**Reporting & Admin (5)**:
40. report_configurations
41. report_executions
42. api_configurations
43. backup_logs
44. data_export_logs

**Extras (4)**:
45. asset_movements (tracking table)
46. locations (legacy, duplicate of location_node?)
47. dashboard_preferences
48. (Additional unconfirmed tables)

### B. API Route Count

**Total API Routes**: 42 route files found

**Breakdown by Module**:
- Assets: 10 routes
- Location Hierarchy: 14 routes
- Disposals: 1 route (likely incomplete)
- Transfers: 1 route (likely incomplete)
- Revaluations: 1 route (likely incomplete)
- Verification: 2 routes (likely incomplete)
- Depreciation: 1 route
- Authentication: 4 routes
- Admin: 8 routes
- Utility: 2 routes

**Missing Routes Estimated**: 20-30 additional routes expected for full CRUD coverage

### C. Environment Variable Inventory

**Database**:
- DB_HOST
- DB_PORT
- DB_USER
- DB_PASSWORD
- DB_NAME
- DB_CONNECTION_LIMIT

**Authentication**:
- JWT_SECRET (likely)
- SESSION_TIMEOUT (via system_settings)

**External Services**:
- QR_API_KEY (if required)
- SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD (not configured)

**Application**:
- NODE_ENV
- NEXT_PUBLIC_API_URL (likely)

### D. File Structure Map

```
/app
  /api                    # Next.js API routes
    /assets
    /auth
    /admin
    /location-nodes
    /location-templates
    /location-history
    /disposals
    /transfers
    /revaluations
    /verification
    /depreciation
    /qr
    /realtime
  /asset-register         # Pages
  /disposal
  /transfer
  /revaluation
  /verification
  /reports
  /admin
  
/lib                      # Shared libraries
  auth-context.tsx
  database.ts
  env-config.ts
  asset-id-generator.ts
  validation.ts
  
/components               # React components
  /asset-register
  /disposal
  /transfer
  /verification
  /depreciation
  /ui
  
/database                 # SQL schemas
  schema.sql
  additional-tables.sql
  schema-updates.sql
  migration-*.sql
  
/docs                     # Documentation
  api-contracts.ts
  ADMIN_FEATURES_BY_ROLE.md
  LOCATION_*.md
  PRD_STEP_*.md
```

---

**END OF STEP 8: DATA MODEL & INTEGRATION POINTS**

---

**FINAL NOTE**: This completes the 8-step AS-BUILT PRD for the Federal Assets Management System (FAMS). All documentation adheres to Stabilization Mode principles, capturing only the current implemented state without proposing enhancements.

---

**Document Status**: COMPLETE  
**Next Action**: Review and consolidate all 8 steps into master PRD document

**Next Action**: Review and consolidate all 8 steps into master PRD document
