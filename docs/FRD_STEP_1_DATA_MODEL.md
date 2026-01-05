# AS-BUILT Functional Requirements Document (FRD)
# Federal Assets Management System (FAMS)

## Step 1: Data Model & Field Definitions

**Document Version:** 1.0  
**Generation Date:** December 17, 2024  
**Database Engine:** MariaDB 10.6+  
**Character Set:** utf8mb4  
**Collation:** utf8mb4_unicode_ci  
**Storage Engine:** InnoDB

---

## Table of Contents

1. [Core Entity Tables](#1-core-entity-tables)
2. [Reference Data Tables](#2-reference-data-tables)
3. [Transaction Tables](#3-transaction-tables)
4. [Location Hierarchy Tables](#4-location-hierarchy-tables)
5. [Workflow & Audit Tables](#5-workflow--audit-tables)
6. [System Configuration Tables](#6-system-configuration-tables)
7. [Field-Level Specifications](#7-field-level-specifications)
8. [Constraints & Validation Rules](#8-constraints--validation-rules)
9. [Indexes & Performance Optimization](#9-indexes--performance-optimization)
10. [Relationships & Foreign Keys](#10-relationships--foreign-keys)

---

## 1. Core Entity Tables

### 1.1 `assets` Table

**Purpose:** Central repository for all fixed assets in the system.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `asset_id` - System-generated Asset ID in format `FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}`

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `asset_id` | VARCHAR(50) | NO | NULL | Unique asset identifier | Must match `^FHC-[A-Z0-9]+-[A-Z]+-[0-9]{4}-[0-9]{6}$` |
| `asset_name` | VARCHAR(255) | NO | NULL | Human-readable asset name | Length 1-255 chars |
| `category` | VARCHAR(100) | NO | NULL | Asset category | Must exist in lookup_values |
| `sub_category` | VARCHAR(100) | YES | NULL | Optional sub-classification | |
| `acquisition_date` | DATE | NO | NULL | Date asset was acquired | Cannot be future date |
| `acquisition_cost` | DECIMAL(15,2) | NO | NULL | Original acquisition cost | Must be > 0 |
| `acquisition_cost_basis` | ENUM | NO | NULL | Basis for cost valuation | See [Cost Basis Enum](#cost-basis-enum) |
| `acquisition_date_basis` | ENUM | NO | NULL | Basis for acquisition date | See [Date Basis Enum](#date-basis-enum) |
| `depreciation_start_date` | DATE | NO | NULL | Start date for depreciation | Must equal `acquisition_date` |
| `supplier` | VARCHAR(255) | YES | NULL | Supplier/vendor name | |
| `location_country` | VARCHAR(100) | YES | NULL | Country (legacy field) | |
| `location_state` | VARCHAR(100) | YES | NULL | State/Province (legacy) | |
| `location_lga` | VARCHAR(100) | YES | NULL | Local Government Area (legacy) | |
| `location_facility` | VARCHAR(255) | YES | NULL | Facility/Building (legacy) | |
| `location_room` | VARCHAR(100) | YES | NULL | Room/Office (legacy) | |
| `location_full_path` | TEXT | YES | NULL | Complete location path | |
| `context_node_id` | CHAR(36) | YES | NULL | Administrative context node | FK to location_node |
| `premises_node_id` | CHAR(36) | YES | NULL | Building/premises node | FK to location_node |
| `location_node_id` | CHAR(36) | YES | NULL | Deepest location node | FK to location_node |
| `custodian_id` | CHAR(36) | YES | NULL | Custodian user reference | FK to users |
| `custodian_name` | VARCHAR(255) | YES | NULL | Custodian full name (denormalized) | |
| `custodian_email` | VARCHAR(255) | YES | NULL | Custodian email (denormalized) | |
| `custodian_department` | VARCHAR(100) | YES | NULL | Custodian department | |
| `status` | ENUM | NO | 'Active' | Current asset status | See [Asset Status Enum](#asset-status-enum) |
| `condition_rating` | ENUM | NO | 'Good' | Physical condition | See [Condition Rating Enum](#condition-rating-enum) |
| `current_nbv` | DECIMAL(15,2) | NO | 0.00 | Net Book Value | Auto-calculated |
| `accumulated_depreciation` | DECIMAL(15,2) | NO | 0.00 | Total depreciation to date | Auto-calculated |
| `residual_value` | DECIMAL(15,2) | NO | 0.00 | Estimated residual value | |
| `depreciation_method` | ENUM | NO | 'Straight-Line' | Depreciation method | See [Depreciation Method Enum](#depreciation-method-enum) |
| `useful_life_years` | INT | YES | NULL | Estimated useful life | Must be > 0 |
| `depreciation_rate` | DECIMAL(5,2) | YES | NULL | Annual depreciation rate % | 0.00 - 100.00 |
| `depreciation_frequency` | ENUM | NO | 'monthly' | Depreciation frequency | 'monthly', 'quarterly', 'yearly' |
| `qr_code_url` | VARCHAR(255) | YES | NULL | QR code image URL | |
| `qr_code_generated_at` | TIMESTAMP | YES | NULL | QR generation timestamp | |
| `qr_status` | ENUM | NO | 'PENDING' | QR code status | See [QR Status Enum](#qr-status-enum) |
| `qr_print_count` | INT | NO | 0 | Number of times QR printed | >= 0 |
| `qr_last_printed_at` | TIMESTAMP | YES | NULL | Last QR print timestamp | |
| `division_code` | VARCHAR(10) | NO | NULL | Division code for Asset ID | Immutable after creation |
| `asset_class_code` | VARCHAR(10) | NO | NULL | Asset class code | Immutable after creation |
| `recognition_year` | INT | NO | NULL | Year asset was recognized | Immutable after creation |
| `sequence_number` | INT UNSIGNED | NO | NULL | Sequence number | Auto-generated |
| `attributes` | JSON | YES | NULL | Category-specific attributes | Valid JSON |
| `notes` | TEXT | YES | NULL | Additional notes | |
| `organization_id` | CHAR(36) | YES | NULL | Owning organization | FK to organizations |
| `created_by` | CHAR(36) | YES | NULL | User who created record | FK to users |
| `updated_by` | CHAR(36) | YES | NULL | User who last updated | FK to users |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |
| `deleted_at` | TIMESTAMP | YES | NULL | Soft delete timestamp | NULL = active |

#### Enums

<a name="cost-basis-enum"></a>
**acquisition_cost_basis ENUM:**
- `ORIGINAL_COST` - Actual purchase price
- `ESTIMATED_HISTORICAL_COST` - Best estimate of original cost
- `FAIR_VALUE_AT_RECOGNITION` - Fair value at time of recognition
- `REPLACEMENT_COST` - Current replacement cost
- `DEEMED_COST` - Deemed cost for first-time adoption

<a name="date-basis-enum"></a>
**acquisition_date_basis ENUM:**
- `ORIGINAL_ACQUISITION_DATE` - Actual date of acquisition
- `DATE_OF_RECOGNITION` - Date asset was registered in system

<a name="asset-status-enum"></a>
**status ENUM:**
- `Active` - Asset is operational and in use
- `In-Use` - Asset is assigned and being used
- `Under Maintenance` - Asset is temporarily out of service
- `Missing` - Asset cannot be located
- `Disposed` - Asset has been disposed of

<a name="condition-rating-enum"></a>
**condition_rating ENUM:**
- `Excellent` - Like new, perfect condition
- `Good` - Fully functional, minor wear
- `Fair` - Functional with visible wear
- `Poor` - Requires attention/repair
- `Unknown` - Condition not assessed

<a name="depreciation-method-enum"></a>
**depreciation_method ENUM:**
- `Straight-Line` - Equal annual depreciation
- `Reducing Balance` - Declining balance method
- `Sum-of-Years-Digits` - Accelerated depreciation

<a name="qr-status-enum"></a>
**qr_status ENUM:**
- `PENDING` - QR not yet generated
- `GENERATED` - QR generated but not printed
- `PRINTED` - QR label printed at least once
- `TAGGED` - Physical label attached to asset
- `REPRINTED` - QR label reprinted

#### Indexes

```sql
INDEX idx_asset_id (asset_id)
INDEX idx_asset_name (asset_name)
INDEX idx_asset_category (category)
INDEX idx_asset_status (status)
INDEX idx_asset_location (location_facility, location_room)
INDEX idx_asset_custodian (custodian_id)
INDEX idx_asset_org (organization_id)
INDEX idx_asset_acq_date (acquisition_date)
INDEX idx_asset_deleted (deleted_at)
INDEX idx_context_node (context_node_id)
INDEX idx_premises_node (premises_node_id)
INDEX idx_location_node (location_node_id)
INDEX idx_division_class_year_seq (division_code, asset_class_code, recognition_year, sequence_number)
INDEX idx_qr_status (qr_status)
INDEX idx_depreciation_start (depreciation_start_date)
FULLTEXT INDEX ft_asset_search (asset_name, asset_id, location_full_path)
```

#### Constraints

```sql
CONSTRAINT chk_asset_id_format 
CHECK (asset_id REGEXP '^FHC-[A-Z0-9]+-[A-Z]+-[0-9]{4}-[0-9]{6}$')

CONSTRAINT chk_depreciation_start_equals_acquisition
CHECK (depreciation_start_date = acquisition_date)
```

#### Triggers

**prevent_asset_id_update (BEFORE UPDATE)**
- **Purpose:** Prevent modification of Asset ID after creation
- **Action:** Raises error if asset_id is changed

---

### 1.2 `users` Table

**Purpose:** User accounts with role-based access control.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `email` - Unique email address

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `email` | VARCHAR(255) | NO | NULL | Unique email address | Valid email format |
| `password_hash` | VARCHAR(255) | NO | NULL | Bcrypt password hash | |
| `full_name` | VARCHAR(255) | NO | NULL | User's full name | Length 1-255 chars |
| `role` | ENUM | NO | NULL | User role | See [User Role Enum](#user-role-enum) |
| `organization_id` | CHAR(36) | YES | NULL | Organization membership | FK to organizations |
| `department` | VARCHAR(100) | YES | NULL | Department name | |
| `phone_number` | VARCHAR(20) | YES | NULL | Contact phone number | |
| `is_active` | BOOLEAN | NO | TRUE | Account active status | |
| `last_login` | TIMESTAMP | YES | NULL | Last login timestamp | |
| `password_reset_token` | VARCHAR(255) | YES | NULL | Password reset token | |
| `password_reset_expires` | TIMESTAMP | YES | NULL | Token expiration | |
| `email_verified` | BOOLEAN | NO | FALSE | Email verification status | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="user-role-enum"></a>
**role ENUM:**
- `Super Admin` - Full system access, all permissions
- `Admin` - Administrative access to most features
- `Asset Officer` - Asset registration and management
- `Finance Officer` - Financial operations and depreciation
- `Senior Approver` - Approval authority for disposals/transfers
- `Department Head` - Department-level asset oversight
- `Field Officer` - Verification and physical counts
- `Viewer` - Read-only access

#### Indexes

```sql
INDEX idx_user_email (email)
INDEX idx_user_role (role)
INDEX idx_user_org (organization_id)
INDEX idx_user_active (is_active)
```

---

### 1.3 `organizations` Table

**Purpose:** Organizational hierarchy (Federal, State, LGA, Parastatals).

**Primary Key:** `id` CHAR(36) UUID

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `name` | VARCHAR(255) | NO | NULL | Organization name | Length 1-255 chars |
| `short_name` | VARCHAR(50) | YES | NULL | Abbreviated name | |
| `organization_type` | ENUM | NO | NULL | Organization type | See [Org Type Enum](#org-type-enum) |
| `parent_id` | CHAR(36) | YES | NULL | Parent organization | FK to organizations |
| `is_active` | BOOLEAN | NO | TRUE | Active status | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="org-type-enum"></a>
**organization_type ENUM:**
- `Federal` - Federal level organization
- `State` - State level organization
- `LGA` - Local Government Area
- `Parastatal` - Government parastatal

#### Indexes

```sql
INDEX idx_org_parent (parent_id)
INDEX idx_org_type (organization_type)
INDEX idx_org_active (is_active)
```

---

## 2. Reference Data Tables

### 2.1 `lookup_values` Table

**Purpose:** Configurable dropdown values for various categories.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `unique_category_value (category, value)` - Prevent duplicates per category

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `category` | ENUM | NO | NULL | Lookup category | See [Lookup Category Enum](#lookup-category-enum) |
| `value` | VARCHAR(255) | NO | NULL | Lookup value | Length 1-255 chars |
| `sort_order` | INT | NO | 0 | Display order | |
| `is_active` | BOOLEAN | NO | TRUE | Active status | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="lookup-category-enum"></a>
**category ENUM:**
- `Asset Condition` - Physical condition ratings
- `Disposal Type` - Disposal methods
- `Department` - Organizational departments
- `Location` - Location names
- `Asset Category` - Asset classifications
- `Transfer Type` - Transfer types
- `Valuation Method` - Revaluation methods

#### Indexes

```sql
INDEX idx_lookup_category (category)
INDEX idx_lookup_active (is_active)
INDEX idx_lookup_sort (sort_order)
UNIQUE KEY unique_category_value (category, value)
```

---

### 2.2 `location_node` Table (Enhanced Hierarchy)

**Purpose:** New hierarchical location system with 5 levels.

**Table Name:** `location_node` (from additional-tables.sql as `locations`)

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `parent_id` | INT UNSIGNED | YES | NULL | Parent node | FK to location_node |
| `location_type` | ENUM | NO | NULL | Node type | See [Location Type Enum](#location-type-enum) |
| `location_code` | VARCHAR(50) | NO | NULL | Unique code | |
| `location_name` | VARCHAR(255) | NO | NULL | Display name | |
| `full_path` | VARCHAR(1000) | YES | NULL | Hierarchical path | Auto-calculated |
| `premises_type` | ENUM | YES | NULL | Building type | Only for 'building' nodes |
| `address` | TEXT | YES | NULL | Physical address | |
| `gps_coordinates` | VARCHAR(100) | YES | NULL | GPS coordinates | |
| `division_code` | VARCHAR(10) | YES | NULL | Administrative division | For context nodes |
| `is_active` | BOOLEAN | NO | TRUE | Active status | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |
| `created_by` | INT UNSIGNED | YES | NULL | Creator user ID | FK to users |

#### Enums

<a name="location-type-enum"></a>
**location_type ENUM:**
- `state` - State/Province level
- `lga` - Local Government Area
- `building` - Premises/Building
- `room` - Room/Office
- `zone` - Geographical zone
- `office` - Office/Department

**premises_type ENUM:**
- `COURT` - Courthouse
- `RESIDENCE` - Residential building
- `GUEST_HOUSE` - Guest house
- `WAREHOUSE` - Storage facility
- `ANNEX` - Annex building
- `OTHER` - Other building type

#### Indexes

```sql
INDEX idx_parent (parent_id)
INDEX idx_type (location_type)
INDEX idx_active (is_active)
INDEX idx_code (location_code)
UNIQUE KEY unique_location_code (location_code)
```

---

### 2.3 `asset_categories` Table

**Purpose:** Asset category hierarchy with depreciation defaults.

**Primary Key:** `id` INT UNSIGNED AUTO_INCREMENT

**Unique Constraints:**
- `category_code` - Unique category code

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `parent_category_id` | INT UNSIGNED | YES | NULL | Parent category | FK to asset_categories |
| `category_code` | VARCHAR(50) | NO | NULL | Unique code | |
| `category_name` | VARCHAR(255) | NO | NULL | Display name | |
| `description` | TEXT | YES | NULL | Category description | |
| `depreciation_method` | ENUM | NO | 'straight_line' | Default depreciation method | See [Depreciation Method Enum](#depreciation-method-enum-2) |
| `default_useful_life_years` | INT | YES | NULL | Default useful life | > 0 |
| `default_residual_value_rate` | DECIMAL(5,2) | NO | 0.00 | Default residual % | 0.00 - 100.00 |
| `is_depreciable` | BOOLEAN | NO | TRUE | Depreciation applicable | |
| `is_active` | BOOLEAN | NO | TRUE | Active status | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="depreciation-method-enum-2"></a>
**depreciation_method ENUM:**
- `straight_line` - Straight-line method
- `reducing_balance` - Declining balance
- `units_of_production` - Units-based
- `none` - No depreciation

#### Indexes

```sql
INDEX idx_parent (parent_category_id)
INDEX idx_active (is_active)
INDEX idx_code (category_code)
UNIQUE KEY unique_category_code (category_code)
```

---

## 3. Transaction Tables

### 3.1 `disposal_requests` Table

**Purpose:** Asset disposal workflow management.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `request_id` - System-generated request ID

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `request_id` | VARCHAR(50) | NO | NULL | Unique request ID | Auto-generated |
| `asset_id` | CHAR(36) | NO | NULL | Asset being disposed | FK to assets |
| `disposal_type` | ENUM | NO | NULL | Disposal method | See [Disposal Type Enum](#disposal-type-enum) |
| `reason` | TEXT | NO | NULL | Justification | Required |
| `proposed_date` | DATE | NO | NULL | Proposed disposal date | Cannot be past |
| `actual_date` | DATE | YES | NULL | Actual disposal date | Set when completed |
| `asset_nbv` | DECIMAL(15,2) | NO | NULL | Asset NBV at disposal | Auto-populated |
| `proposed_proceeds` | DECIMAL(15,2) | NO | 0.00 | Expected proceeds | >= 0 |
| `actual_proceeds` | DECIMAL(15,2) | YES | NULL | Actual proceeds | >= 0 |
| `gain_loss` | DECIMAL(15,2) | YES | NULL | Disposal gain/loss | Auto-calculated |
| `status` | ENUM | NO | 'Pending Approval' | Workflow status | See [Disposal Status Enum](#disposal-status-enum) |
| `initiator_id` | CHAR(36) | NO | NULL | User who initiated | FK to users |
| `initiator_name` | VARCHAR(255) | NO | NULL | Initiator full name | |
| `initiator_email` | VARCHAR(255) | YES | NULL | Initiator email | |
| `approver_id` | CHAR(36) | YES | NULL | Approving user | FK to users |
| `approver_name` | VARCHAR(255) | YES | NULL | Approver full name | |
| `approver_email` | VARCHAR(255) | YES | NULL | Approver email | |
| `approved_at` | TIMESTAMP | YES | NULL | Approval timestamp | |
| `approval_notes` | TEXT | YES | NULL | Approval comments | |
| `rejection_remarks` | TEXT | YES | NULL | Rejection reasons | Required if rejected |
| `completed_by` | CHAR(36) | YES | NULL | User who completed | FK to users |
| `completed_at` | TIMESTAMP | YES | NULL | Completion timestamp | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="disposal-type-enum"></a>
**disposal_type ENUM:**
- `Sale` - Asset sold
- `Donation` - Asset donated
- `Scrap/Write-Off` - Asset scrapped or written off
- `Loss/Theft` - Asset lost or stolen
- `Damage beyond repair` - Asset damaged beyond economic repair

<a name="disposal-status-enum"></a>
**status ENUM:**
- `Pending Approval` - Awaiting approval
- `Approved` - Approved but not executed
- `Rejected` - Rejection
- `Completed` - Disposal executed

#### Indexes

```sql
INDEX idx_disp_request_id (request_id)
INDEX idx_disp_asset (asset_id)
INDEX idx_disp_status (status)
INDEX idx_disp_type (disposal_type)
INDEX idx_disp_initiator (initiator_id)
INDEX idx_disp_approver (approver_id)
INDEX idx_disp_dates (proposed_date, actual_date)
```

---

### 3.2 `transfer_requests` Table

**Purpose:** Asset transfer workflow (location, custodian, inter-MDA).

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `request_id` - System-generated request ID

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `request_id` | VARCHAR(50) | NO | NULL | Unique request ID | Auto-generated |
| `asset_id` | CHAR(36) | NO | NULL | Asset being transferred | FK to assets |
| `transfer_type` | ENUM | NO | NULL | Transfer type | See [Transfer Type Enum](#transfer-type-enum) |
| `reason` | TEXT | NO | NULL | Justification | Required |
| `request_date` | DATE | NO | NULL | Request date | |
| `effective_date` | DATE | NO | NULL | Effective transfer date | Cannot be past |
| `from_location` | VARCHAR(500) | YES | NULL | Source location | |
| `from_custodian_id` | CHAR(36) | YES | NULL | Source custodian | FK to users |
| `from_custodian_name` | VARCHAR(255) | YES | NULL | Source custodian name | |
| `from_mda_id` | CHAR(36) | YES | NULL | Source organization | FK to organizations |
| `from_mda_name` | VARCHAR(255) | YES | NULL | Source organization name | |
| `to_location` | VARCHAR(500) | YES | NULL | Destination location | |
| `to_custodian_id` | CHAR(36) | YES | NULL | Destination custodian | FK to users |
| `to_custodian_name` | VARCHAR(255) | YES | NULL | Destination custodian name | |
| `to_mda_id` | CHAR(36) | YES | NULL | Destination organization | FK to organizations |
| `to_mda_name` | VARCHAR(255) | YES | NULL | Destination organization name | |
| `status` | ENUM | NO | 'Pending Approval' | Workflow status | See [Transfer Status Enum](#transfer-status-enum) |
| `requires_inter_mda_acceptance` | BOOLEAN | NO | FALSE | Inter-MDA acceptance required | |
| `new_location_active` | BOOLEAN | NO | TRUE | Destination location active | Validation check |
| `new_custodian_active` | BOOLEAN | NO | TRUE | Destination custodian active | Validation check |
| `initiator_id` | CHAR(36) | NO | NULL | User who initiated | FK to users |
| `initiator_name` | VARCHAR(255) | NO | NULL | Initiator full name | |
| `initiator_email` | VARCHAR(255) | YES | NULL | Initiator email | |
| `approver_id` | CHAR(36) | YES | NULL | Approving user | FK to users |
| `approver_name` | VARCHAR(255) | YES | NULL | Approver full name | |
| `approver_email` | VARCHAR(255) | YES | NULL | Approver email | |
| `approved_at` | TIMESTAMP | YES | NULL | Approval timestamp | |
| `approval_notes` | TEXT | YES | NULL | Approval comments | |
| `rejection_remarks` | TEXT | YES | NULL | Rejection reasons | Required if rejected |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="transfer-type-enum"></a>
**transfer_type ENUM:**
- `Location Transfer` - Physical location change
- `Custodian Transfer` - Custody change
- `Inter-MDA Transfer` - Transfer between organizations

<a name="transfer-status-enum"></a>
**status ENUM:**
- `Pending Approval` - Awaiting approval
- `Approved` - Approved but not executed
- `Rejected` - Rejected
- `Completed` - Transfer executed

#### Indexes

```sql
INDEX idx_trans_request_id (request_id)
INDEX idx_trans_asset (asset_id)
INDEX idx_trans_status (status)
INDEX idx_trans_type (transfer_type)
INDEX idx_trans_initiator (initiator_id)
INDEX idx_trans_approver (approver_id)
INDEX idx_trans_from_custodian (from_custodian_id)
INDEX idx_trans_to_custodian (to_custodian_id)
```

---

### 3.3 `revaluation_requests` Table

**Purpose:** Asset revaluation workflow.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `request_id` - System-generated request ID

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `request_id` | VARCHAR(50) | NO | NULL | Unique request ID | Auto-generated |
| `asset_id` | CHAR(36) | NO | NULL | Asset being revalued | FK to assets |
| `valuation_date` | DATE | NO | NULL | Valuation date | Cannot be future |
| `valuation_method` | ENUM | NO | NULL | Valuation approach | See [Valuation Method Enum](#valuation-method-enum) |
| `valuer_name` | VARCHAR(255) | NO | NULL | Professional valuer name | Required |
| `valuer_credentials` | VARCHAR(255) | YES | NULL | Valuer qualifications | |
| `current_nbv` | DECIMAL(15,2) | NO | NULL | Current NBV | Auto-populated |
| `new_fair_value` | DECIMAL(15,2) | NO | NULL | New fair value | > 0 |
| `revaluation_surplus` | DECIMAL(15,2) | NO | NULL | Surplus amount | Auto-calculated |
| `surplus_percentage` | DECIMAL(5,2) | YES | NULL | Surplus percentage | Auto-calculated |
| `certificate_filename` | VARCHAR(255) | YES | NULL | Valuation certificate filename | |
| `certificate_url` | VARCHAR(500) | YES | NULL | Certificate URL | |
| `status` | ENUM | NO | 'Pending Approval' | Workflow status | See [Revaluation Status Enum](#revaluation-status-enum) |
| `initiator_id` | CHAR(36) | NO | NULL | User who initiated | FK to users |
| `initiator_name` | VARCHAR(255) | NO | NULL | Initiator full name | |
| `initiator_email` | VARCHAR(255) | YES | NULL | Initiator email | |
| `approver_id` | CHAR(36) | YES | NULL | Approving user | FK to users |
| `approver_name` | VARCHAR(255) | YES | NULL | Approver full name | |
| `approver_email` | VARCHAR(255) | YES | NULL | Approver email | |
| `approved_at` | TIMESTAMP | YES | NULL | Approval timestamp | |
| `approval_notes` | TEXT | YES | NULL | Approval comments | |
| `rejection_remarks` | TEXT | YES | NULL | Rejection reasons | Required if rejected |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="valuation-method-enum"></a>
**valuation_method ENUM:**
- `Market Approach` - Market comparison
- `Income Approach` - Income-based valuation
- `Cost Approach` - Replacement cost

<a name="revaluation-status-enum"></a>
**status ENUM:**
- `Pending Approval` - Awaiting approval
- `Approved` - Approved
- `Rejected` - Rejected

#### Indexes

```sql
INDEX idx_reval_request_id (request_id)
INDEX idx_reval_asset (asset_id)
INDEX idx_reval_status (status)
INDEX idx_reval_date (valuation_date)
INDEX idx_reval_initiator (initiator_id)
INDEX idx_reval_approver (approver_id)
```

---

## 4. Location Hierarchy Tables

### 4.1 `location_template` Table

**Purpose:** Reusable location templates for fast asset entry.

**Primary Key:** `id` INT UNSIGNED AUTO_INCREMENT

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `tenant_id` | INT UNSIGNED | NO | NULL | Organization ID | FK to organizations |
| `name` | VARCHAR(255) | NO | NULL | Template name | Length 1-255 chars |
| `description` | TEXT | YES | NULL | Template description | |
| `is_active` | BOOLEAN | NO | TRUE | Active status | |
| `created_by` | INT UNSIGNED | NO | NULL | Creator user ID | FK to users |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Indexes

```sql
INDEX idx_tenant_active (tenant_id, is_active)
INDEX idx_name (name)
```

---

### 4.2 `location_template_nodes` Table

**Purpose:** Location nodes within templates.

**Primary Key:** `id` INT UNSIGNED AUTO_INCREMENT

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `template_id` | INT UNSIGNED | NO | NULL | Parent template | FK to location_template |
| `context_node_id` | INT UNSIGNED | NO | NULL | Administrative context | FK to locations |
| `premises_node_id` | INT UNSIGNED | YES | NULL | Building node | FK to locations |
| `building_node_id` | INT UNSIGNED | YES | NULL | Building node (duplicate?) | FK to locations |
| `floor_node_id` | INT UNSIGNED | YES | NULL | Floor node | FK to locations |
| `room_node_id` | INT UNSIGNED | YES | NULL | Room node | FK to locations |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |

#### Indexes

```sql
INDEX idx_template (template_id)
INDEX idx_context (context_node_id)
```

---

### 4.3 `asset_location_rule` Table

**Purpose:** Conditional location depth requirements by asset class.

**Primary Key:** `id` INT UNSIGNED AUTO_INCREMENT

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `tenant_id` | INT UNSIGNED | NO | NULL | Organization ID | FK to organizations |
| `asset_class` | VARCHAR(100) | NO | NULL | Asset category | |
| `require_context` | BOOLEAN | NO | TRUE | Context node required | |
| `require_premises` | BOOLEAN | NO | TRUE | Premises node required | |
| `require_premises_type` | VARCHAR(50) | YES | NULL | Required premises type | 'COURT', 'RESIDENCE', etc. |
| `require_location` | BOOLEAN | NO | FALSE | Location node required | |
| `is_active` | BOOLEAN | NO | TRUE | Active status | |
| `created_by` | INT UNSIGNED | YES | NULL | Creator user ID | FK to users |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |
| `updated_by` | INT UNSIGNED | YES | NULL | Last updater | FK to users |

#### Indexes

```sql
INDEX idx_tenant_class (tenant_id, asset_class)
INDEX idx_active (is_active)
```

---

### 4.4 `user_location_history` Table

**Purpose:** Track recent/frequent location usage for shortcuts.

**Primary Key:** `id` INT UNSIGNED AUTO_INCREMENT

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `user_id` | INT UNSIGNED | NO | NULL | User ID | FK to users |
| `context_node_id` | INT UNSIGNED | YES | NULL | Context node | FK to locations |
| `premises_node_id` | INT UNSIGNED | YES | NULL | Premises node | FK to locations |
| `location_node_id` | INT UNSIGNED | YES | NULL | Location node | FK to locations |
| `use_count` | INT | NO | 1 | Usage count | >= 1 |
| `last_used_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last use timestamp | Auto-updated |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | First use timestamp | Auto-generated |

#### Indexes

```sql
INDEX idx_user (user_id)
INDEX idx_last_used (last_used_at)
INDEX idx_use_count (use_count)
```

---

## 5. Workflow & Audit Tables

### 5.1 `verification_exercises` Table

**Purpose:** Physical verification campaigns.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `exercise_id` - System-generated exercise ID

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `exercise_id` | VARCHAR(50) | NO | NULL | Unique exercise ID | Auto-generated |
| `exercise_name` | VARCHAR(255) | NO | NULL | Exercise name | Length 1-255 chars |
| `start_date` | DATE | NO | NULL | Exercise start date | |
| `end_date` | DATE | NO | NULL | Exercise end date | Must be >= start_date |
| `status` | ENUM | NO | 'Active' | Exercise status | See [Verification Status Enum](#verification-status-enum) |
| `scope_categories` | JSON | YES | NULL | Targeted categories | Valid JSON array |
| `scope_locations` | JSON | YES | NULL | Targeted locations | Valid JSON array |
| `scope_asset_ids` | JSON | YES | NULL | Targeted asset IDs | Valid JSON array |
| `team_assignments` | JSON | YES | NULL | Team member assignments | Valid JSON array |
| `total_assets` | INT | NO | 0 | Total assets in scope | >= 0 |
| `verified_count` | INT | NO | 0 | Verified count | >= 0 |
| `unverified_count` | INT | NO | 0 | Unverified count | >= 0 |
| `missing_count` | INT | NO | 0 | Missing count | >= 0 |
| `misplaced_count` | INT | NO | 0 | Misplaced count | >= 0 |
| `percentage_complete` | DECIMAL(5,2) | NO | 0.00 | Completion percentage | 0.00 - 100.00 |
| `final_remarks` | TEXT | YES | NULL | Closure remarks | |
| `overall_accuracy` | DECIMAL(5,2) | YES | NULL | Overall accuracy % | 0.00 - 100.00 |
| `report_url` | VARCHAR(500) | YES | NULL | Final report URL | |
| `closed_at` | TIMESTAMP | YES | NULL | Closure timestamp | |
| `closed_by` | CHAR(36) | YES | NULL | User who closed | FK to users |
| `created_by` | CHAR(36) | NO | NULL | User who created | FK to users |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="verification-status-enum"></a>
**status ENUM:**
- `Active` - Exercise ongoing
- `Completed` - Exercise completed
- `Cancelled` - Exercise cancelled

#### Indexes

```sql
INDEX idx_verif_exercise_id (exercise_id)
INDEX idx_verif_status (status)
INDEX idx_verif_dates (start_date, end_date)
INDEX idx_verif_created_by (created_by)
```

---

### 5.2 `verification_entries` Table

**Purpose:** Individual asset verification records.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `unique_exercise_asset (exercise_id, asset_id)` - One entry per asset per exercise

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `exercise_id` | CHAR(36) | NO | NULL | Parent exercise | FK to verification_exercises |
| `asset_id` | CHAR(36) | NO | NULL | Asset being verified | FK to assets |
| `expected_location` | VARCHAR(500) | YES | NULL | Expected location | |
| `actual_location` | VARCHAR(500) | YES | NULL | Actual location found | |
| `status` | ENUM | NO | 'Unverified' | Verification status | See [Verification Entry Status Enum](#verification-entry-status-enum) |
| `condition_rating` | ENUM | YES | NULL | Physical condition | See [Condition Rating Enum](#condition-rating-enum) |
| `notes` | TEXT | YES | NULL | Field notes | |
| `photos` | JSON | YES | NULL | Photo URLs | Valid JSON array |
| `resolution_action` | ENUM | YES | NULL | Exception resolution | See [Resolution Action Enum](#resolution-action-enum) |
| `resolution_notes` | TEXT | YES | NULL | Resolution notes | |
| `resolved_at` | TIMESTAMP | YES | NULL | Resolution timestamp | |
| `resolved_by` | CHAR(36) | YES | NULL | User who resolved | FK to users |
| `verified_by` | CHAR(36) | YES | NULL | User who verified | FK to users |
| `verified_at` | TIMESTAMP | YES | NULL | Verification timestamp | |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="verification-entry-status-enum"></a>
**status ENUM:**
- `Verified` - Asset verified in correct location
- `Missing` - Asset cannot be located
- `Misplaced` - Asset found in wrong location
- `Unverified` - Not yet verified

<a name="resolution-action-enum"></a>
**resolution_action ENUM:**
- `Write-Off` - Asset written off
- `Transfer` - Asset transferred to correct location
- `Continue Search` - Search continues
- `Found` - Missing asset found

#### Indexes

```sql
INDEX idx_verif_entry_exercise (exercise_id)
INDEX idx_verif_entry_asset (asset_id)
INDEX idx_verif_entry_status (status)
INDEX idx_verif_entry_verified_by (verified_by)
UNIQUE KEY unique_exercise_asset (exercise_id, asset_id)
```

---

### 5.3 `audit_logs` Table

**Purpose:** Immutable audit trail of all system actions.

**Primary Key:** `id` CHAR(36) UUID

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `timestamp` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Action timestamp | Immutable |
| `user_id` | CHAR(36) | YES | NULL | User who performed action | FK to users |
| `user_name` | VARCHAR(255) | YES | NULL | User full name (denormalized) | |
| `user_email` | VARCHAR(255) | YES | NULL | User email (denormalized) | |
| `user_role` | VARCHAR(50) | YES | NULL | User role (denormalized) | |
| `action` | ENUM | NO | NULL | Action type | See [Action Enum](#action-enum) |
| `module` | ENUM | NO | NULL | System module | See [Module Enum](#module-enum) |
| `object_id` | VARCHAR(100) | YES | NULL | Affected object ID | |
| `object_type` | VARCHAR(50) | YES | NULL | Affected object type | |
| `before_values` | JSON | YES | NULL | Before state | Valid JSON |
| `after_values` | JSON | YES | NULL | After state | Valid JSON |
| `ip_address` | VARCHAR(45) | YES | NULL | Client IP address | |
| `user_agent` | TEXT | YES | NULL | Client user agent | |
| `session_id` | VARCHAR(255) | YES | NULL | Session identifier | |
| `notes` | TEXT | YES | NULL | Additional context | |

#### Enums

<a name="action-enum"></a>
**action ENUM:**
- `Created` - Record created
- `Updated` - Record updated
- `Deleted` - Record deleted
- `Approved` - Request approved
- `Rejected` - Request rejected
- `Transferred` - Asset transferred
- `Disposed` - Asset disposed
- `Revalued` - Asset revalued
- `Verified` - Asset verified
- `Login` - User logged in
- `Logout` - User logged out
- `Config Changed` - System configuration changed

<a name="module-enum"></a>
**module ENUM:**
- `Assets` - Asset management
- `Disposals` - Disposal management
- `Transfers` - Transfer management
- `Revaluations` - Revaluation management
- `Verification` - Verification management
- `Admin` - Administration
- `Depreciation` - Depreciation management
- `Auth` - Authentication
- `System` - System operations

#### Indexes

```sql
INDEX idx_audit_timestamp (timestamp)
INDEX idx_audit_user (user_id)
INDEX idx_audit_action (action)
INDEX idx_audit_module (module)
INDEX idx_audit_object (object_id, object_type)
INDEX idx_audit_session (session_id)
```

---

## 6. System Configuration Tables

### 6.1 `system_settings` Table

**Purpose:** Application-wide configuration settings.

**Primary Key:** `id` CHAR(36) UUID

**Unique Constraints:**
- `setting_key` - Unique setting key

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | CHAR(36) | NO | UUID() | Internal primary key | UUID format |
| `setting_key` | VARCHAR(100) | NO | NULL | Unique setting key | Length 1-100 chars |
| `setting_value` | TEXT | YES | NULL | Setting value | |
| `setting_type` | ENUM | NO | NULL | Setting category | See [Setting Type Enum](#setting-type-enum) |
| `description` | TEXT | YES | NULL | Setting description | |
| `is_encrypted` | BOOLEAN | NO | FALSE | Value is encrypted | |
| `updated_by` | CHAR(36) | YES | NULL | Last updater | FK to users |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Enums

<a name="setting-type-enum"></a>
**setting_type ENUM:**
- `financial` - Financial settings
- `general` - General application settings
- `security` - Security settings
- `dataGovernance` - Data governance settings

#### Indexes

```sql
INDEX idx_setting_key (setting_key)
INDEX idx_setting_type (setting_type)
UNIQUE KEY unique_setting_key (setting_key)
```

---

### 6.2 `asset_id_sequences` Table

**Purpose:** Sequence management for Asset ID generation.

**Primary Key:** `id` INT UNSIGNED AUTO_INCREMENT

**Unique Constraints:**
- `unique_division_class_year (institution_code, division_code, asset_class_code, recognition_year)` - One sequence per combination

#### Field Specifications

| Field Name | Data Type | Nullable | Default | Description | Validation Rules |
|------------|-----------|----------|---------|-------------|------------------|
| `id` | INT UNSIGNED | NO | AUTO_INCREMENT | Primary key | |
| `institution_code` | VARCHAR(10) | NO | 'FHC' | Institution code | Always 'FHC' |
| `division_code` | VARCHAR(10) | NO | NULL | Division code | |
| `asset_class_code` | VARCHAR(10) | NO | NULL | Asset class code | LND, BLD, ITA, etc. |
| `recognition_year` | INT | NO | NULL | Recognition year | 4-digit year |
| `last_sequence` | INT UNSIGNED | NO | 0 | Last sequence number | >= 0 |
| `created_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Creation timestamp | Auto-generated |
| `updated_at` | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp | Auto-updated |

#### Indexes

```sql
UNIQUE KEY unique_division_class_year (institution_code, division_code, asset_class_code, recognition_year)
INDEX idx_lookup (division_code, asset_class_code, recognition_year)
INDEX idx_sequences_year (recognition_year)
```

---

## 7. Field-Level Specifications

### 7.1 UUID Fields

**Format:** 36-character UUID (32 hex digits + 4 hyphens)  
**Example:** `550e8400-e29b-41d4-a716-446655440000`  
**Generation:** `UUID()` function or application-level UUID v4  
**Usage:** Primary keys for all major entities

### 7.2 Asset ID Format

**Pattern:** `FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}`  
**Example:** `FHC-ABJ01-ITA-2025-000134`  
**Components:**
- **Institution Code:** `FHC` (hardcoded)
- **Division Code:** 2-10 chars, alphanumeric (e.g., `ABJ01`, `LAG02`)
- **Class Code:** 3 chars, alpha (e.g., `LND`, `BLD`, `ITA`, `VHC`, `FUR`, `EQP`)
- **Year:** 4-digit year (e.g., `2025`)
- **Sequence:** 6-digit zero-padded number (e.g., `000134`)

**Immutability:** Asset ID cannot be changed after creation

### 7.3 ENUM Values

All ENUM fields use string values, not integers. ENUMs are case-sensitive.

### 7.4 JSON Fields

**Format:** Valid JSON  
**Storage:** TEXT column with JSON validation  
**Indexing:** Not directly indexed, use JSON functions for queries

**Common JSON Structures:**

**attributes (assets table):**
```json
{
  "Make": "HP",
  "Model": "EliteBook 840",
  "Serial Number": "5CD9234567",
  "Processor": "Intel i7",
  "RAM": "16GB",
  "Storage": "512GB SSD"
}
```

**scope_categories (verification_exercises):**
```json
["IT Equipment", "Vehicles", "Furniture"]
```

**team_assignments (verification_exercises):**
```json
[
  {
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "role": "Team Lead",
    "areas": ["Building A", "Building B"]
  }
]
```

### 7.5 DECIMAL Precision

**Financial Fields:** `DECIMAL(15,2)`
- 15 total digits, 2 decimal places
- Range: -9,999,999,999,999.99 to 9,999,999,999,999.99
- Used for costs, NBV, depreciation, proceeds

**Percentage Fields:** `DECIMAL(5,2)`
- 5 total digits, 2 decimal places
- Range: 0.00 to 999.99
- Used for depreciation rates, percentages, accuracy

---

## 8. Constraints & Validation Rules

### 8.1 Check Constraints

#### `assets` Table

**chk_asset_id_format:**
```sql
CHECK (asset_id REGEXP '^FHC-[A-Z0-9]+-[A-Z]+-[0-9]{4}-[0-9]{6}$')
```
- Validates Asset ID format
- Applied on INSERT and UPDATE

**chk_depreciation_start_equals_acquisition:**
```sql
CHECK (depreciation_start_date = acquisition_date)
```
- Ensures IPSAS 17 compliance
- Depreciation always starts on acquisition date

### 8.2 Foreign Key Constraints

**Cascade Rules:**

**ON DELETE CASCADE:**
- Child records deleted when parent deleted
- Used for: asset photos, verification entries, disposal attachments

**ON DELETE RESTRICT:**
- Prevents parent deletion if children exist
- Used for: users (as creators/initiators), organizations (when assets exist)

**ON DELETE SET NULL:**
- Sets foreign key to NULL when parent deleted
- Used for: custodian_id, approver_id, parent_id (organizations)

### 8.3 Business Logic Constraints

#### Asset Creation

1. **Required Fields:** asset_name, category, acquisition_date, acquisition_cost, acquisition_cost_basis, acquisition_date_basis, depreciation_start_date
2. **Cost Validation:** acquisition_cost > 0
3. **Date Validation:** acquisition_date <= CURRENT_DATE
4. **Date Basis Logic:** If basis = 'DATE_OF_RECOGNITION', date must = today
5. **Depreciation Start:** Must equal acquisition_date

#### Disposal Workflow

1. **NBV Capture:** asset_nbv auto-populated from assets.current_nbv
2. **Proceeds Validation:** proposed_proceeds >= 0, actual_proceeds >= 0
3. **Gain/Loss Calculation:** gain_loss = actual_proceeds - asset_nbv
4. **Rejection Remarks:** Required when status = 'Rejected'
5. **Completion:** actual_date required when status = 'Completed'

#### Transfer Workflow

1. **Transfer Type Logic:**
   - Location Transfer: to_location required
   - Custodian Transfer: to_custodian_id required
   - Inter-MDA Transfer: to_mda_id required, requires_inter_mda_acceptance = TRUE
2. **Validation Checks:** new_location_active = TRUE, new_custodian_active = TRUE
3. **Effective Date:** Cannot be in the past

#### Verification

1. **Exercise Dates:** end_date >= start_date
2. **Unique Entry:** One entry per asset per exercise
3. **Resolution Requirements:** resolution_action required when status IN ('Missing', 'Misplaced')
4. **Percentage Calculation:** percentage_complete = (verified_count / total_assets) * 100

---

## 9. Indexes & Performance Optimization

### 9.1 Index Strategy

**Primary Indexes (Always Created):**
- Primary keys: Clustered B-tree indexes
- Unique constraints: Unique B-tree indexes
- Foreign keys: Non-unique B-tree indexes

**Secondary Indexes (Explicitly Defined):**
- High-selectivity columns (status, category, dates)
- Frequently filtered columns
- Join columns beyond foreign keys
- Composite indexes for common multi-column filters

### 9.2 Composite Indexes

**assets Table:**
```sql
INDEX idx_division_class_year_seq (division_code, asset_class_code, recognition_year, sequence_number)
```
- Supports Asset ID generation queries
- Ensures uniqueness validation

```sql
INDEX idx_asset_location (location_facility, location_room)
```
- Supports location-based filtering
- Composite index on both location fields

**depreciation_schedules Table:**
```sql
INDEX idx_period_asset (period_year, period_month, asset_id)
```
- Supports financial period queries
- Composite index for period rollups

### 9.3 Full-Text Indexes

**assets Table:**
```sql
FULLTEXT INDEX ft_asset_search (asset_name, asset_id, location_full_path)
```
- Supports natural language search
- Use MATCH...AGAINST syntax for queries

### 9.4 Performance Considerations

**Large Tables (> 1M rows):**
- assets
- audit_logs
- verification_entries
- depreciation_schedules

**Partitioning Strategy (Recommended):**
- Partition `audit_logs` by timestamp (monthly)
- Partition `depreciation_schedules` by period_year
- Archive old verification_exercises after 3 years

**Query Optimization:**
- Use EXPLAIN to analyze query plans
- Avoid SELECT * in production queries
- Use indexes for ORDER BY columns
- Limit result sets with pagination

---

## 10. Relationships & Foreign Keys

### 10.1 Entity Relationship Diagram

```
organizations
    ├── users (organization_id)
    ├── assets (organization_id)
    └── organizations (parent_id) [self-reference]

users
    ├── assets (custodian_id, created_by, updated_by)
    ├── disposal_requests (initiator_id, approver_id, completed_by)
    ├── transfer_requests (initiator_id, approver_id, from_custodian_id, to_custodian_id)
    ├── revaluation_requests (initiator_id, approver_id)
    ├── verification_exercises (created_by, closed_by)
    ├── verification_entries (verified_by, resolved_by)
    ├── audit_logs (user_id)
    ├── system_settings (updated_by)
    └── documents (uploaded_by)

assets
    ├── asset_photos (asset_id)
    ├── maintenance_logs (asset_id)
    ├── depreciation_schedules (asset_id)
    ├── disposal_requests (asset_id)
    ├── transfer_requests (asset_id)
    ├── revaluation_requests (asset_id)
    ├── verification_entries (asset_id)
    └── qr_code_scans (asset_id)

verification_exercises
    └── verification_entries (exercise_id)

location_template
    └── location_template_nodes (template_id)

location_node
    ├── location_node (parent_id) [self-reference]
    ├── assets (context_node_id, premises_node_id, location_node_id)
    ├── location_template_nodes (context_node_id, premises_node_id, etc.)
    └── user_location_history (context_node_id, premises_node_id, location_node_id)
```

### 10.2 Cardinality

**One-to-Many Relationships:**
- 1 organization → many users
- 1 organization → many assets
- 1 user → many assets (as custodian)
- 1 asset → many asset_photos
- 1 asset → many maintenance_logs
- 1 asset → many depreciation_schedules
- 1 asset → one or zero disposal_request (active)
- 1 verification_exercise → many verification_entries

**Many-to-One Relationships:**
- many assets → 1 custodian (user)
- many assets → 1 organization
- many users → 1 organization

**Optional Relationships (nullable foreign keys):**
- assets.custodian_id (asset may not have custodian)
- assets.context_node_id (legacy assets may not have location nodes)
- disposal_requests.approver_id (not set until approved)

### 10.3 Referential Integrity

**Enforced at Database Level:**
- All foreign key constraints defined in schema
- Cascade rules specified per relationship
- No orphaned records allowed

**Application-Level Checks:**
- Logical validations (e.g., transfer to_custodian must be active)
- Cross-table business rules
- Workflow state transitions

---

## Appendix A: Stored Procedures

### A.1 `sp_generate_asset_id`

**Purpose:** Generate unique Asset ID for new asset.

**Parameters:**
- IN `p_division_code` VARCHAR(10)
- IN `p_asset_class_code` VARCHAR(10)
- IN `p_recognition_year` INT
- OUT `p_asset_id` VARCHAR(50)
- OUT `p_sequence_number` INT

**Logic:**
1. Lock sequence row for division/class/year
2. Increment sequence or create if not exists
3. Format Asset ID with zero-padded sequence
4. Return formatted Asset ID and sequence number

**Transaction Safety:** Uses explicit transaction with row-level locking

---

### A.2 `sp_run_depreciation`

**Purpose:** Calculate and post depreciation for a period.

**Parameters:**
- IN `p_period` VARCHAR(20) - Period identifier (e.g., '2025-01')
- IN `p_posted_by` CHAR(36) - User ID posting depreciation

**Logic:**
1. Iterate over all Active/In-Use assets
2. Calculate depreciation expense: cost × (rate / 100)
3. Update accumulated depreciation
4. Calculate new NBV: cost - accumulated_depreciation
5. Insert/update depreciation_schedules entry
6. Update assets table with new NBV and accumulated depreciation

**Transaction Safety:** Runs in single transaction, rolls back on error

---

## Appendix B: Views

### B.1 `v_asset_summary`

**Purpose:** Summary view of assets with organization names.

**Columns:**
- id, asset_id, asset_name, category, status
- acquisition_cost, current_nbv, accumulated_depreciation
- location_full_path, custodian_name, organization_name, created_at

**Filter:** WHERE deleted_at IS NULL (active assets only)

---

### B.2 `v_ipsas_ppe_schedule`

**Purpose:** IPSAS-compliant PPE schedule by category.

**Columns:**
- category
- opening_balance (SUM of acquisition_cost)
- additions (SUM of current year acquisitions)
- disposals (SUM of completed disposals this year)
- revaluations (SUM of approved revaluations)
- depreciation (SUM of accumulated_depreciation)
- net_book_value (SUM of current_nbv)

**Grouping:** BY category

---

## Appendix C: Seed Data

### C.1 Default Organization

**ID:** `00000000-0000-0000-0000-000000000001`  
**Name:** Federal Government of Nigeria  
**Short Name:** FGN  
**Type:** Federal

### C.2 Default Admin User

**ID:** `00000000-0000-0000-0000-000000000001`  
**Email:** admin@fams.gov.ng  
**Password:** Admin@123 (bcrypt hashed)  
**Role:** Super Admin

### C.3 Default Lookup Values

**Asset Condition:** Excellent, Good, Fair, Poor, Unknown  
**Disposal Type:** Sale, Donation, Scrap/Write-Off, Loss/Theft, Damage beyond repair  
**Asset Category:** Buildings, Vehicles, IT Equipment, Furniture, Machinery, Land  
**Transfer Type:** Location Transfer, Custodian Transfer, Inter-MDA Transfer  
**Valuation Method:** Market Approach, Income Approach, Cost Approach

### C.4 Default System Settings

- default_depreciation_method: Straight-Line
- default_depreciation_frequency: monthly
- default_useful_life_buildings: 40 years
- default_useful_life_vehicles: 5 years
- default_useful_life_it_equipment: 3 years
- default_useful_life_furniture: 10 years
- default_residual_value_rate: 10%
- asset_id_prefix: FGN-
- asset_id_length: 8
- password_min_length: 8
- session_timeout_minutes: 30
- audit_retention_years: 7
- document_retention_years: 5

---

## Document Control

**Version:** 1.0  
**Status:** AS-BUILT (Reflects Current Implementation)  
**Last Updated:** December 17, 2024  
**Next Review:** As needed for schema changes

**Change Log:**
- 2024-12-17: Initial AS-BUILT documentation generated from live schema

---

**End of FRD Step 1: Data Model & Field Definitions**
