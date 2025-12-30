# Federal Assets Management System (FAMS)
## AS-BUILT Product Requirements Document
## Step 7: Administration & Configuration

**Document Type:** AS-BUILT (Current State Documentation)  
**System Status:** Production System - Stabilization Mode  
**Created:** December 2024  
**Version:** 1.0  

---

## Table of Contents

1. [Admin Module Overview](#1-admin-module-overview)
2. [Lookup Values Management](#2-lookup-values-management)
3. [Location Templates](#3-location-templates)
4. [Location Depth Rules](#4-location-depth-rules)
5. [User Management](#5-user-management)
6. [Audit Trail & Activity Logging](#6-audit-trail--activity-logging)
7. [System Configuration](#7-system-configuration)
8. [Environment Variables Management](#8-environment-variables-management)
9. [API Configuration & Integration](#9-api-configuration--integration)
10. [Feature Flags & A/B Testing](#10-feature-flags--ab-testing)
11. [Security & Access Control](#11-security--access-control)
12. [Database Schema](#12-database-schema)
13. [API Contracts](#13-api-contracts)
14. [Known Limitations & Gaps](#14-known-limitations--gaps)

---

## 1. Admin Module Overview

### 1.1 Access

**Route:** `/admin`  
**Required Role:** Super Admin only  
**Authentication:** Session-based authentication required

### 1.2 Layout Structure

**Components:**
- Sidebar navigation (collapsible)
- Dashboard header with breadcrumb
- Tabbed interface for different admin functions

**Tab Structure:**
1. Dashboard - System overview and quick stats
2. Lookup Values - Master data configuration
3. Templates - Location template management
4. Location Rules - Asset location depth requirements
5. Audit Trail - System activity logging
6. Security - Access control and permissions
7. System Config - Global system settings
8. Integrations - API and external service configuration

### 1.3 Current Implementation Status

**Implemented Features:**
- Lookup Values management (full CRUD)
- Location Templates (full CRUD with API integration)
- Location Rules (full CRUD with validation)
- Audit Trail (display only, filters partially functional)
- Basic system configuration cards

**Partially Implemented:**
- Environment variables display (no API backend)
- Feature flags (hooks exist, no admin UI)
- API configuration (UI only, no backend)

**Not Implemented:**
- User management (UI placeholder only)
- Role/permission editor
- Security configuration (password policies, MFA)
- System settings persistence
- Data export controls
- Notification configuration

---

## 2. Lookup Values Management

### 2.1 Purpose

Centralized management of enumerated values and dropdown options used throughout the system. Provides a single source of truth for:
- Asset condition states
- Asset status types
- Disposal types
- Transfer types
- Verification statuses
- Valuation methods
- Department names
- Location types

### 2.2 Database Schema

**Table:** `lookup_values`

```sql
CREATE TABLE lookup_values (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    category ENUM(
        'Asset Condition', 
        'Disposal Type', 
        'Department', 
        'Location', 
        'Asset Category', 
        'Transfer Type', 
        'Valuation Method'
    ) NOT NULL,
    value VARCHAR(255) NOT NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_category_value (category, value)
);
```

### 2.3 User Interface

**Location:** Admin → Lookup Values tab

**Components:**
- Category selector (dropdown)
- Category count badges
- Add Category button
- Add Value button
- Lookup values table with edit/delete actions

**Category Selector:**
- Lists all available lookup categories
- Shows count of values in each category
- Click to view/edit values in that category

**Values Table Columns:**
1. Name - Display name
2. Code - System internal code (uppercase, underscore-separated)
3. Order - Sort sequence number
4. Status - Active/Inactive badge
5. Actions - Edit, Delete buttons

### 2.4 Operations

**Add New Category:**
1. Click "Add Category" button
2. Modal opens with fields:
   - Category Name (required)
   - Category Code (required, auto-generated from name)
   - Description (optional)
3. Click "Add Category" to save
4. New category appears in selector with 0 count

**Add Lookup Value:**
1. Select target category
2. Click "Add Value" button
3. Modal opens with fields:
   - Name (required)
   - Code (optional, auto-generated from name)
   - Order (number, default: next in sequence)
   - Active (checkbox, default: checked)
4. Click "Add" to save
5. Value appears in table immediately

**Edit Lookup Value:**
1. Click Edit icon on value row
2. Modal opens pre-populated with current values
3. Modify fields as needed
4. Click "Update" to save changes
5. Table updates immediately

**Delete Lookup Value:**
1. Click Delete icon on value row
2. Confirmation dialog appears
3. Confirm deletion
4. Value removed from table
5. Category count decrements

### 2.5 Validation Rules

- Category names must be unique
- Value names must be unique within category
- Codes must be uppercase alphanumeric with underscores
- Order numbers must be positive integers
- Cannot delete values referenced by assets (frontend validation only)

### 2.6 API Integration

**Endpoint:** Not implemented  
**Current State:** Frontend state management only (React useState)

**Expected API Endpoints (Not Implemented):**
- GET `/api/lookup-values` - Fetch all categories and values
- GET `/api/lookup-values/:category` - Fetch values for category
- POST `/api/lookup-values` - Create new value
- PUT `/api/lookup-values/:id` - Update existing value
- DELETE `/api/lookup-values/:id` - Delete value

### 2.7 Impact on System

Lookup values affect:
- Asset creation form dropdowns
- Asset condition field options
- Disposal type selection
- Transfer type selection
- Verification status options
- Report filtering options

**Current Issue:** Changes to lookup values in admin UI are NOT persisted to database. All data is hardcoded in component state and resets on page refresh.

---

## 3. Location Templates

### 3.1 Purpose

Pre-configured location bundles that speed up asset creation by allowing users to select complete location hierarchies with one click instead of manually selecting each level (country, state, LGA, premises, room).

### 3.2 Database Schema

**Tables:** `location_template`, `location_template_binding`

**location_template:**
```sql
CREATE TABLE location_template (
    template_id INT AUTO_INCREMENT PRIMARY KEY,
    template_name VARCHAR(255) NOT NULL,
    description TEXT,
    tenant_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**location_template_binding:**
```sql
CREATE TABLE location_template_nodes (
    binding_id INT AUTO_INCREMENT PRIMARY KEY,
    template_id INT NOT NULL,
    context_node_id INT,
    premises_node_id INT,
    location_node_id INT,
    notes TEXT,
    FOREIGN KEY (template_id) REFERENCES location_template(template_id) ON DELETE CASCADE
);
```

### 3.3 User Interface

**Location:** Admin → Templates tab

**Components:**
- Templates table with template details
- Add Template button
- Edit/Delete actions per template

**Templates Table Columns:**
1. Template Name
2. Description
3. Context Node (Division)
4. Premises Node
5. Location Node (Room)
6. Status (Active/Inactive badge)
7. Actions (Edit, Delete)

### 3.4 Operations

**Add Location Template:**
1. Click "Add Template" button
2. Modal opens with form fields:
   - Template Name (required)
   - Description (optional)
   - Context Node ID (Division, required)
   - Premises Node ID (Facility, optional)
   - Building Node ID (optional)
   - Floor Node ID (optional)
   - Room Node ID (optional)
   - Notes (optional)
   - Active checkbox (default: checked)
3. Click "Create Template" to save
4. API POST to `/api/location-templates`
5. Template appears in table on success

**Edit Location Template:**
1. Click Edit icon on template row
2. Modal opens pre-populated with current values
3. Modify fields as needed
4. Click "Update Template" to save
5. API PUT to `/api/location-templates/:id`
6. Table refreshes on success

**Delete Location Template:**
1. Click Delete icon on template row
2. Confirmation dialog appears
3. Confirm deletion
4. API DELETE to `/api/location-templates/:id`
5. Template removed from table on success

### 3.5 API Integration

**Status:** Fully implemented with real API calls

**Endpoints:**
- GET `/api/location-templates?activeOnly=false` - Fetch all templates
- POST `/api/location-templates` - Create new template
- PUT `/api/location-templates/:id` - Update template
- DELETE `/api/location-templates/:id` - Delete template

**Request/Response Examples:**

**POST /api/location-templates**
```json
{
  "name": "Main Office Standard",
  "description": "Default setup for main office",
  "isActive": true,
  "binding": {
    "contextNodeId": "5",
    "premisesNodeId": "10",
    "buildingNodeId": "",
    "floorNodeId": "",
    "roomNodeId": "",
    "notes": "Standard configuration"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "template_id": 15,
    "template_name": "Main Office Standard",
    "description": "Default setup for main office",
    "context_node_id": 5,
    "premises_node_id": 10,
    "is_active": true
  }
}
```

### 3.6 Validation

- Template name must be unique
- Context Node ID is required
- All node IDs must exist in location_node table
- Hierarchical validation: premises must be under context, building under premises, etc.
- Cannot delete templates currently in use by draft assets

### 3.7 Usage in Asset Creation

When creating an asset:
1. User selects "Use Template" option in Step 2 (Location)
2. Template dropdown displays all active templates
3. User selects template
4. Location fields auto-populate with template's node IDs
5. User can override any field manually
6. Continue to Step 3

---

## 4. Location Depth Rules

### 4.1 Purpose

Configurable validation rules that enforce minimum location detail requirements based on asset category. Ensures each asset type is tracked at the appropriate level of granularity.

**Example Rules:**
- IT Equipment requires ROOM level (most granular)
- Furniture requires BUILDING level
- Land requires PREMISES level only
- Vehicles require PREMISES level (motor pool)

### 4.2 Database Schema

**Table:** `asset_location_rule`

```sql
CREATE TABLE asset_location_rule (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_class VARCHAR(100) NOT NULL,
    min_depth ENUM('CONTEXT_ONLY', 'PREMISES', 'BUILDING', 'FLOOR', 'ROOM') NOT NULL,
    require_premises_type VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_asset_class (asset_class)
);
```

### 4.3 Location Hierarchy Levels

1. **CONTEXT_ONLY** - Division/Department only
2. **PREMISES** - Requires Site/Premises selection
3. **BUILDING** - Requires Building selection
4. **FLOOR** - Requires Floor/Level selection
5. **ROOM** - Requires Room/Space selection (most granular)

### 4.4 User Interface

**Location:** Admin → Location Rules tab

**Components:**
- Location Rules table
- Add Rule button
- Edit/Delete actions per rule
- Depth level badges with color coding

**Table Columns:**
1. Asset Class
2. Minimum Depth (color-coded badge)
3. Required Premises Type (optional constraint)
4. Status (Active/Inactive)
5. Actions (Edit, Delete)

**Depth Level Colors:**
- CONTEXT_ONLY: Gray
- PREMISES: Blue
- BUILDING: Green
- FLOOR: Yellow
- ROOM: Orange

### 4.5 Operations

**Add Location Rule:**
1. Click "Add Location Rule" button
2. Modal opens with form:
   - Asset Class (text input, required)
   - Minimum Depth (dropdown, required)
   - Required Premises Type (dropdown, optional)
   - Active (checkbox, default: checked)
3. Click "Add Rule" to save
4. Rule appears in table immediately
5. Toast notification confirms success

**Edit Location Rule:**
1. Click Edit icon on rule row
2. Modal opens pre-populated with current values
3. Modify fields as needed
4. Click "Update Rule" to save
5. Table updates immediately
6. Toast notification confirms success

**Delete Location Rule:**
1. Click Delete icon on rule row
2. Confirmation dialog appears
3. Confirm deletion
4. Rule removed from table
5. Toast notification confirms success

### 4.6 Premises Type Constraints

Optional field that restricts which premises types are acceptable for an asset class.

**Premises Types:**
- COURT
- RESIDENCE
- GUEST_HOUSE
- WAREHOUSE
- ANNEX
- OTHER

**Example:** Vehicles asset class may require premises_type = "MOTOR POOL"

### 4.7 Validation Enforcement

**During Asset Creation:**
1. User selects asset category
2. System fetches applicable location rule
3. UI displays depth requirement indicator
4. Progressive disclosure shows only required fields
5. Submit button disabled until requirement met
6. Backend validates on POST
7. Clear error message if validation fails

**Error Message Example:**
"IT Equipment requires Room-level location. Please select a Room/Space."

### 4.8 API Integration

**Status:** Frontend state management only (no real API calls)

**Expected API Endpoints (Not Fully Implemented):**
- GET `/api/location-rules` - Fetch all rules
- GET `/api/location-rules?assetClass=IT Equipment` - Fetch specific rule
- POST `/api/location-rules` - Create new rule
- PUT `/api/location-rules/:id` - Update rule
- DELETE `/api/location-rules/:id` - Delete rule

**Current State:** Rules are hardcoded in component state and not persisted to database.

### 4.9 Integration Points

- Asset creation form (Step 2: Location)
- Asset edit form
- Bulk upload validation
- Location migration validation

---

## 5. User Management

### 5.1 Database Schema

**Table:** `users`

```sql
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM(
        'Super Admin', 
        'Admin', 
        'Asset Officer', 
        'Finance Officer', 
        'Senior Approver', 
        'Department Head', 
        'Field Officer', 
        'Viewer'
    ) NOT NULL,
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
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE SET NULL
);
```

**Table:** `user_sessions`

```sql
CREATE TABLE user_sessions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    session_token VARCHAR(255) NOT NULL UNIQUE,
    refresh_token VARCHAR(255),
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 5.2 User Roles

**Defined Roles:**
1. Super Admin - Full system access
2. Admin - Limited administrative functions
3. Asset Officer - Asset creation and management
4. Finance Officer - Depreciation and financial operations
5. Senior Approver - High-level approval authority
6. Department Head - Transfer approvals
7. Field Officer - Verification and scanning
8. Viewer - Read-only access

**Role Details:** See `docs/ADMIN_FEATURES_BY_ROLE.md` for comprehensive role permissions matrix.

### 5.3 User Management UI

**Location:** Admin page → "Role & Permission Manager" card (placeholder)

**Current Status:** UI placeholder only, no functionality implemented

**Expected Features (Not Implemented):**
- List all users with roles
- Create new user accounts
- Edit user profiles (name, email, department)
- Assign/change user roles
- Activate/deactivate user accounts
- Reset user passwords
- View user login history
- Manage user sessions (force logout)

### 5.4 Authentication System

**Implementation:** Session-based authentication

**Login Flow:**
1. User enters email and password
2. POST to `/api/auth/login`
3. Server validates credentials (bcrypt password hash comparison)
4. Creates session token
5. Stores session in `user_sessions` table
6. Returns session token in HTTP-only cookie
7. Subsequent requests include session cookie

**Session Management:**
- Session tokens stored as HTTP-only cookies
- Tokens expire after configured timeout (default: 24 hours)
- Refresh tokens not currently implemented
- No "remember me" functionality

**Password Requirements:**
- Minimum 8 characters (hardcoded)
- No complexity requirements enforced
- No password expiry policy
- No password history tracking

### 5.5 Authorization

**Implementation:** Role-based access control (RBAC)

**Check Mechanism:**
- Middleware checks user role on protected routes
- Component-level permission checks using `useAuth()` hook
- API endpoints validate user role before operations

**Example Permission Check:**
```typescript
if (user.role !== 'Super Admin') {
  return res.status(403).json({ error: 'Insufficient permissions' })
}
```

### 5.6 User Management Gaps

**Missing Features:**
- No admin UI for user CRUD operations
- Cannot create users from admin panel (must use registration endpoint directly)
- Cannot assign roles from UI (must edit database directly)
- No user activity dashboard
- No bulk user import
- No user deactivation workflow
- No password policy configuration
- No MFA support
- No password reset workflow from admin panel

---

## 6. Audit Trail & Activity Logging

### 6.1 Purpose

Comprehensive logging of all system actions for security, compliance, and troubleshooting purposes.

### 6.2 Database Schema

**Table:** `audit_logs` (expected, not confirmed in schema)

**Expected Structure:**
```sql
CREATE TABLE audit_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36),
    action VARCHAR(100) NOT NULL,
    module VARCHAR(100),
    object_type VARCHAR(100),
    object_id VARCHAR(100),
    object_name VARCHAR(255),
    ip_address VARCHAR(45),
    user_agent TEXT,
    changes JSON,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 6.3 User Interface

**Location:** Admin → Audit Trail tab

**Components:**
- Filter controls (date range, user, action, module)
- Audit entries table
- Inspection modal for detailed view

**Filter Controls:**
- Date From (date picker)
- Date To (date picker)
- User (dropdown)
- Action Types (multi-select)
- Module (dropdown)
- Object ID (text input)

**Table Columns:**
1. Timestamp
2. User (name and ID)
3. Action (color-coded badge)
4. Module
5. Object ID
6. Object Name
7. IP Address
8. Actions (View Details button)

### 6.4 Logged Actions

**Action Types:**
- User Login
- User Logout
- Asset Created
- Asset Updated
- Asset Deleted
- Asset Approved
- Transfer Initiated
- Transfer Approved
- Disposal Initiated
- Disposal Approved
- Verification Created
- Verification Completed
- Depreciation Run
- Revaluation Processed
- Configuration Changed
- User Created
- User Updated
- Role Changed
- Permission Changed

**Action Color Coding:**
- Create actions: Green
- Update actions: Blue
- Delete actions: Red
- Security actions: Purple
- Configuration actions: Orange

### 6.5 Audit Entry Details

**Inspection Modal:**
Click "View Details" on any audit entry to see:
- Full timestamp
- User details (ID, name, email, role)
- Action performed
- Module/Object affected
- IP address and user agent
- Before/After values (for updates)
- Related transaction IDs

**Change Tracking Example:**
```json
{
  "changes": [
    {
      "field": "condition",
      "oldValue": "Good",
      "newValue": "Damaged"
    },
    {
      "field": "notes",
      "oldValue": "",
      "newValue": "Screen cracked during inspection"
    }
  ]
}
```

### 6.6 Implementation Status

**Current State:** UI fully implemented, but data source is mock/hardcoded

**Mock Data:**
- 10 sample audit entries hardcoded in component
- Filters are functional but filter mock data only
- Inspection modal displays mock details
- No real database connection

**Missing:**
- Backend API for audit log retrieval
- Real-time audit log generation on actions
- Audit log export functionality
- Audit log retention policies
- Audit log archival

### 6.7 Expected API Endpoints (Not Implemented)

- GET `/api/audit-logs` - Fetch audit entries with filters
- GET `/api/audit-logs/:id` - Fetch single audit entry details
- POST `/api/audit-logs` - Create audit log entry (system use only)
- GET `/api/audit-logs/export` - Export audit logs to Excel/CSV

---

## 7. System Configuration

### 7.1 Overview

Global system settings that control application behavior, defaults, and business rules.

### 7.2 Database Schema

**Table:** `system_settings` (schema exists, not actively used)

```sql
CREATE TABLE system_settings (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    data_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    category VARCHAR(100),
    description TEXT,
    is_sensitive BOOLEAN DEFAULT FALSE,
    updated_by CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 7.3 Configuration Categories

**Implemented as Card Placeholders:**

1. **Depreciation Defaults**
   - Default depreciation method (Straight-Line)
   - Default useful life by category
   - Default residual value percentage
   - Depreciation posting frequency

2. **Asset ID Configuration**
   - Institution code prefix (FHC)
   - Asset ID format pattern
   - Sequence number padding length
   - Division code validation rules

3. **Capitalization Threshold**
   - Minimum asset value for capitalization
   - Currency settings
   - Threshold by asset category

4. **Workflow Settings**
   - Approval workflow routing rules
   - Escalation timeframes
   - Auto-approval thresholds
   - Notification triggers

5. **Report Configuration**
   - Default report formats
   - Report generation schedules
   - Report retention periods
   - Custom report definitions

6. **Data Retention Policies**
   - Audit log retention period
   - Disposed asset record retention
   - Verification exercise retention
   - Backup retention schedule

### 7.4 User Interface

**Location:** Admin → System Config tab

**Current State:** Cards with titles and descriptions only, no forms or save functionality

**Expected Form Fields (Not Implemented):**
- Setting Key (read-only)
- Setting Value (input field, type varies)
- Category (read-only)
- Description (read-only)
- Save button
- Reset to Default button

### 7.5 Implementation Gaps

**Missing Functionality:**
- No forms to edit settings
- No API endpoints to save settings
- Settings not loaded from database on app start
- All business rules hardcoded in application code
- No setting validation
- No setting change audit trail
- No setting export/import

**Workaround:**
All system configuration currently managed through:
1. Environment variables (DB connection, API keys)
2. Code constants in `/lib/constants.ts`
3. Direct database updates (for advanced users)

---

## 8. Environment Variables Management

### 8.1 Purpose

Manage application environment variables for API keys, database connections, feature flags, and external service configuration.

### 8.2 User Interface

**Location:** Admin → System Config tab → "Environment Variables" card

**Components:**
- Environment variables table
- Add Variable button
- Edit/Delete actions per variable
- Show/Hide toggle for sensitive values
- Test Connection button for API endpoints

**Table Columns:**
1. Key
2. Value (masked for sensitive vars)
3. Type (Server/Client)
4. Category (API/Database/Feature/Integration)
5. Description
6. Required checkbox
7. Actions (Show/Hide, Edit, Delete, Test)

### 8.3 Variable Categories

**API Keys:**
- QR code generator API key
- Email service API key (SendGrid, etc.)
- SMS gateway API key
- Geolocation service API key

**Database:**
- DB_HOST
- DB_PORT
- DB_NAME
- DB_USER
- DB_PASSWORD

**Feature Flags:**
- ENABLE_BULK_UPLOAD
- ENABLE_QR_SCANNING
- ENABLE_MOBILE_APP
- ENABLE_REALTIME_SYNC

**Integration:**
- EXTERNAL_ACCOUNTING_SYSTEM_URL
- EXTERNAL_ACCOUNTING_SYSTEM_API_KEY
- HR_SYSTEM_INTEGRATION_ENDPOINT

### 8.4 Operations

**Add Environment Variable:**
1. Click "Add Variable" button
2. Modal opens with form:
   - Key (text input)
   - Value (text input or textarea)
   - Type (Server/Client dropdown)
   - Category (dropdown)
   - Description (textarea)
   - Required (checkbox)
3. Click "Add" to save
4. Variable appears in table

**Edit Environment Variable:**
1. Click Edit icon
2. Modal opens with current values
3. Modify fields
4. Click "Save" to update

**Toggle Visibility:**
1. Click eye icon to show sensitive value
2. Click again to mask

**Test Connection:**
1. Click "Test" button on API endpoint variable
2. System makes test request to endpoint
3. Success/Error indicator displayed
4. Latency shown in milliseconds

### 8.5 Implementation Status

**Current State:** 
- UI fully implemented
- No backend API
- No actual environment variable storage
- Changes not persisted
- Test connection simulated with setTimeout

**Missing:**
- API endpoints for env var CRUD
- Actual .env file modification
- Environment variable validation
- Restart notification when vars change
- Encrypted storage for sensitive values

### 8.6 Expected API Endpoints (Not Implemented)

- GET `/api/admin/env-vars` - Fetch all environment variables
- POST `/api/admin/env-vars` - Add new variable
- PATCH `/api/admin/env-vars/:key` - Update variable
- DELETE `/api/admin/env-vars/:key` - Delete variable
- POST `/api/admin/env-vars/:key/test` - Test API connection

---

## 9. API Configuration & Integration

### 9.1 Purpose

Configure external API integrations and manage API keys for third-party services.

### 9.2 User Interface

**Location:** Admin → Integrations tab (card placeholder in System Config)

**Components:**
- Integration cards for each service
- API key input fields
- Test connection buttons
- Connection status indicators

**Supported Integrations:**
1. Email Service (SendGrid/SMTP)
2. SMS Gateway
3. QR Code Generator API
4. Geolocation Services
5. Cloud Storage (for documents)
6. External Accounting System
7. HR System Integration

### 9.3 Integration Configuration

**Per Integration Card:**
- Service name and logo
- API endpoint URL input
- API key input (masked)
- Additional settings (API version, timeout, etc.)
- Test Connection button
- Connection status indicator (idle/testing/success/error)
- Save Configuration button

### 9.4 Implementation Status

**Current State:**
- Integration cards displayed
- API key input fields present
- Show/Hide toggle for API keys
- Test connection button (simulated with setTimeout)
- No actual API calls
- No configuration persistence

**Missing:**
- Real API connection testing
- Configuration save/load from database
- Integration health monitoring
- Webhook configuration
- Rate limiting settings
- Error retry policies

---

## 10. Feature Flags & A/B Testing

### 10.1 Purpose

Enable/disable features dynamically without code deployment and run controlled experiments.

### 10.2 Implementation

**Hooks:**
- `useFeatureFlagAdmin()` - Admin hook to update flags
- `useABTestAdmin()` - Admin hook to configure A/B tests
- `useFeatureFlags()` - Consumer hook to check flag status

**File:** `hooks/use-feature-flags.ts`, `hooks/use-ab-test.ts`

### 10.3 Feature Flags

**Defined Flags:**
- `enableBulkUpload` - Enable/disable bulk upload feature
- `enableQRScanning` - Enable/disable QR code scanning
- `enableMobileApp` - Enable/disable mobile app access
- `enableRealtimeSync` - Enable/disable realtime updates
- `enableAdvancedReports` - Enable/disable advanced reporting features

**Usage in Components:**
```typescript
const { enableBulkUpload } = useFeatureFlags()

if (enableBulkUpload) {
  return <BulkUploadButton />
}
```

### 10.4 A/B Tests

**Defined Tests:**
- `assetFormLayout` - Test different asset form layouts
- `dashboardLayout` - Test dashboard designs
- `reportingInterface` - Test reporting UI variations

**Usage in Components:**
```typescript
const { variant } = useABTest('assetFormLayout')

if (variant === 'A') {
  return <AssetFormLayoutA />
} else {
  return <AssetFormLayoutB />
}
```

### 10.5 Admin UI (Not Implemented)

**Expected Features:**
- List of all feature flags with toggle switches
- A/B test configuration forms
- Traffic allocation sliders
- Test results dashboard
- Flag change audit log

**Current State:**
- Hooks exist and are functional
- No admin UI to control flags
- Flags hardcoded in hook defaults
- No persistence layer

### 10.6 Missing Implementation

- Admin UI for feature flag management
- Database table for flag storage
- API endpoints for flag updates
- Feature flag analytics
- Scheduled flag rollouts
- User segment targeting
- Flag dependency management

---

## 11. Security & Access Control

### 11.1 Password Policies

**Current Implementation:**
- Minimum length: 8 characters (hardcoded)
- No complexity requirements
- No password expiry
- No password history
- No lockout policy after failed attempts

**Expected Configuration (Not Implemented):**
- Configurable minimum length
- Require uppercase, lowercase, numbers, special characters
- Password expiry period (e.g., 90 days)
- Password history (prevent reuse of last N passwords)
- Account lockout after N failed attempts
- Lockout duration configuration

### 11.2 Session Management

**Current Implementation:**
- Session token stored in HTTP-only cookie
- Token stored in `user_sessions` table
- Expiry time: 24 hours (hardcoded)
- No refresh token mechanism
- No "remember me" option

**Expected Configuration (Not Implemented):**
- Configurable session timeout
- Idle timeout vs. absolute timeout
- Concurrent session limits per user
- Session invalidation on password change
- Force logout all sessions for user
- Geographic restriction (IP-based)

### 11.3 Multi-Factor Authentication (MFA)

**Current Status:** Not implemented

**Expected Features:**
- MFA enrollment for users
- TOTP-based authenticator app support
- SMS-based OTP
- Email-based OTP
- Backup codes
- MFA enforcement per role
- Remember device for 30 days

### 11.4 IP Whitelisting

**Current Status:** Not implemented

**Expected Features:**
- Configurable IP whitelist
- IP range support (CIDR notation)
- Per-user IP restrictions
- Per-role IP restrictions
- IP blacklist for blocking
- Geographic IP blocking

### 11.5 API Security

**Current Status:** No API authentication beyond session cookies

**Expected Features:**
- API key generation
- API key rotation
- Rate limiting per API key
- API key scopes/permissions
- API usage analytics
- Webhook signature verification

### 11.6 Role-Based Access Control (RBAC)

**Current Implementation:**
- User roles defined in `users` table
- Role checked in middleware and components
- Basic permission checks (`user.role === 'Super Admin'`)

**Expected Enhancement (Not Implemented):**
- Granular permission system
- Permission matrix editor
- Custom role creation
- Permission inheritance
- Temporary permission grants
- Permission audit trail

---

## 12. Database Schema

### 12.1 Administration Tables

**users**
- Stores user accounts
- Includes role, organization, department
- Tracks login activity

**user_sessions**
- Stores active session tokens
- Tracks IP address and user agent
- Auto-expires old sessions

**system_settings**
- Stores global configuration
- Key-value pairs with data types
- Category grouping

**lookup_values**
- Master data for dropdowns
- Category-based organization
- Sort order and active status

**location_template**
- Pre-configured location bundles
- Tenant-isolated

**location_template_binding**
- Actual location node assignments
- Links to location_node table

**asset_location_rule**
- Depth requirements by asset class
- Optional premises type constraints
- Active/inactive status

**audit_logs** (expected, not confirmed)
- Comprehensive action logging
- Change tracking
- User attribution

### 12.2 Schema Documentation

Full schemas provided in previous sections. See:
- Section 2.2 - lookup_values
- Section 3.2 - location_template tables
- Section 4.2 - asset_location_rule
- Section 5.1 - users and user_sessions
- Section 7.2 - system_settings

---

## 13. API Contracts

### 13.1 Implemented APIs

**Location Templates:**
- GET `/api/location-templates?activeOnly={boolean}` - Fetch templates
- POST `/api/location-templates` - Create template
- PUT `/api/location-templates/:id` - Update template
- DELETE `/api/location-templates/:id` - Delete template

**Authentication:**
- POST `/api/auth/login` - User login
- POST `/api/auth/logout` - User logout
- POST `/api/auth/register` - User registration (if enabled)
- POST `/api/auth/forgot-password` - Password reset request
- POST `/api/auth/reset-password` - Password reset confirmation

### 13.2 Expected but Not Implemented

**Lookup Values:**
- GET `/api/lookup-values` - Fetch all categories and values
- GET `/api/lookup-values/:category` - Fetch values for category
- POST `/api/lookup-values` - Create new value
- PUT `/api/lookup-values/:id` - Update value
- DELETE `/api/lookup-values/:id` - Delete value

**Location Rules:**
- GET `/api/location-rules` - Fetch all rules
- GET `/api/location-rules?assetClass={class}` - Fetch specific rule
- POST `/api/location-rules` - Create rule
- PUT `/api/location-rules/:id` - Update rule
- DELETE `/api/location-rules/:id` - Delete rule

**Audit Logs:**
- GET `/api/audit-logs` - Fetch audit entries with filters
- GET `/api/audit-logs/:id` - Fetch single entry details
- GET `/api/audit-logs/export` - Export audit logs

**System Configuration:**
- GET `/api/admin/settings` - Fetch all settings
- GET `/api/admin/settings/:key` - Fetch single setting
- PUT `/api/admin/settings/:key` - Update setting
- POST `/api/admin/settings/reset/:key` - Reset to default

**Environment Variables:**
- GET `/api/admin/env-vars` - Fetch all variables
- POST `/api/admin/env-vars` - Add variable
- PATCH `/api/admin/env-vars/:key` - Update variable
- DELETE `/api/admin/env-vars/:key` - Delete variable
- POST `/api/admin/env-vars/:key/test` - Test connection

**User Management:**
- GET `/api/admin/users` - Fetch all users
- GET `/api/admin/users/:id` - Fetch single user
- POST `/api/admin/users` - Create user
- PUT `/api/admin/users/:id` - Update user
- DELETE `/api/admin/users/:id` - Deactivate user
- POST `/api/admin/users/:id/reset-password` - Force password reset
- GET `/api/admin/users/:id/sessions` - View active sessions
- DELETE `/api/admin/users/:id/sessions` - Logout all sessions

**Feature Flags:**
- GET `/api/admin/feature-flags` - Fetch all flags
- PUT `/api/admin/feature-flags/:key` - Update flag
- GET `/api/admin/ab-tests` - Fetch all tests
- PUT `/api/admin/ab-tests/:key` - Update test config

---

## 14. Known Limitations & Gaps

### 14.1 Critical Gaps

1. **Lookup Values Not Persisted**
   - Changes made in admin UI are lost on page refresh
   - All lookup data is hardcoded in component state
   - No API backend for lookup CRUD operations
   - Impact: Cannot customize dropdown options

2. **Location Rules Not Persisted**
   - Rules are hardcoded in component state
   - No API backend for rule management
   - Validation logic exists but rules cannot be modified
   - Impact: Cannot adjust location depth requirements

3. **No User Management**
   - Cannot create users from admin panel
   - Cannot modify user roles from UI
   - Cannot deactivate users
   - Users must be created via API or database directly
   - Impact: Requires technical knowledge to manage users

4. **Audit Trail is Mock Data**
   - All audit entries are hardcoded examples
   - No real audit log generation on system actions
   - Filters work but only on mock data
   - Cannot export audit logs
   - Impact: No compliance trail, cannot track changes

5. **System Configuration Not Functional**
   - Configuration cards are placeholders only
   - No forms to edit settings
   - Settings not loaded from database
   - All business rules hardcoded
   - Impact: Cannot customize system behavior without code changes

6. **No Environment Variable Management**
   - UI exists but not connected to backend
   - Cannot modify .env file from admin panel
   - No encrypted storage for sensitive values
   - Impact: Requires server access to change configuration

7. **No Security Configuration**
   - Cannot set password policies
   - Cannot configure session timeouts
   - No MFA support
   - No IP whitelisting
   - Impact: Security settings hardcoded, inflexible

### 14.2 Partial Implementations

1. **Location Templates**
   - CRUD operations work
   - API fully implemented
   - Integration with asset form exists
   - Gap: No validation that template nodes are still valid

2. **Feature Flags**
   - Hooks exist and work
   - Flags can be checked in components
   - Gap: No admin UI to toggle flags, all hardcoded

3. **Authentication**
   - Login/logout works
   - Session management functional
   - Gap: No password reset workflow, no MFA, no user registration UI

### 14.3 UI/UX Issues

1. **Admin Page Performance**
   - Very large file (3306 lines)
   - All tabs loaded at once
   - Should be split into separate components
   - Impact: Slow page load, difficult to maintain

2. **No Loading States**
   - Some operations lack loading indicators
   - User doesn't know if action was successful
   - Toast notifications inconsistent

3. **Inconsistent Error Handling**
   - Some operations show toast errors
   - Others fail silently
   - No user guidance on how to fix errors

4. **No Confirmation Dialogs**
   - Delete operations sometimes lack confirmation
   - Risk of accidental data loss

### 14.4 Documentation Gaps

1. **No Admin User Guide**
   - No documentation for admin users
   - Features not explained
   - No troubleshooting guide

2. **No API Documentation**
   - No OpenAPI/Swagger docs
   - Expected vs. implemented APIs unclear
   - Request/response examples missing

3. **No Configuration Guide**
   - Which settings can be configured?
   - What are the default values?
   - What are acceptable ranges?

### 14.5 Security Concerns

1. **No Rate Limiting**
   - API endpoints can be hammered
   - No protection against brute force

2. **No Input Sanitization**
   - User inputs not validated server-side
   - Risk of SQL injection (if using raw SQL)
   - Risk of XSS attacks

3. **Sensitive Data Exposure**
   - API keys shown in plaintext (with show/hide toggle only)
   - No encryption at rest for sensitive config

4. **No CSRF Protection**
   - Session-based auth without CSRF tokens
   - Risk of cross-site request forgery

### 14.6 Scalability Issues

1. **No Pagination on Admin Tables**
   - Audit logs table loads all entries
   - Lookup values load all at once
   - Will not scale to thousands of records

2. **No Caching**
   - Configuration fetched on every request
   - Lookup values fetched repeatedly
   - No Redis or in-memory cache

3. **No Background Jobs**
   - All operations synchronous
   - Bulk operations block UI
   - No job queue for long-running tasks

### 14.7 Recommendations for Stabilization

**High Priority:**
1. Implement lookup values API and persistence
2. Implement location rules API and persistence
3. Implement real audit logging
4. Add user management CRUD operations
5. Implement system configuration persistence

**Medium Priority:**
6. Add MFA support
7. Implement password policies
8. Add API rate limiting
9. Implement CSRF protection
10. Add input validation and sanitization

**Low Priority:**
11. Split admin page into smaller components
12. Add pagination to admin tables
13. Implement caching layer
14. Create admin user guide
15. Generate API documentation

---

## Appendices

### A. File Locations

**Pages:**
- `app/admin/page.tsx` - Main admin dashboard (3306 lines)
- `app/admin/migration-report/page.tsx` - Location migration report

**Components:**
- Location template components: Inline in admin page
- Location rules components: Inline in admin page
- Lookup values components: Inline in admin page

**Hooks:**
- `hooks/use-feature-flags.ts` - Feature flag consumer
- `hooks/use-ab-test.ts` - A/B test consumer
- `hooks/use-feature-flags-admin.ts` - Feature flag admin
- `hooks/use-ab-test-admin.ts` - A/B test admin

**API Routes:**
- `app/api/auth/login/route.ts` - Authentication
- `app/api/location-templates/route.ts` - Location templates CRUD
- `app/api/location-templates/[id]/route.ts` - Single template operations

**Documentation:**
- `docs/ADMIN_FEATURES_BY_ROLE.md` - Comprehensive role permissions
- `docs/LOOKUP_VALUES_GUIDE.md` - Lookup values documentation
- `docs/LOCATION_TEMPLATES.md` - Location templates guide
- `docs/LOCATION_DEPTH_RULES.md` - Location rules guide
- `docs/LOGIN_CREDENTIALS.md` - Test user accounts

### B. Test User Accounts

See `docs/LOGIN_CREDENTIALS.md` for full list.

**Super Admin:**
- Email: admin@fhc.gov.ng
- Password: Admin@123
- Role: Super Admin

**Asset Officer:**
- Email: officer@fhc.gov.ng
- Password: Officer@123
- Role: Asset Officer

**Finance Officer:**
- Email: finance@fhc.gov.ng
- Password: Finance@123
- Role: Finance Officer

### C. Configuration Constants

**File:** `lib/constants.ts` (expected location)

**Hardcoded Values:**
- Institution code: FHC
- Default depreciation method: Straight-Line
- Session timeout: 24 hours
- Password minimum length: 8 characters
- QR code size: 100x100 pixels
- QR code error correction: High (30%)

### D. Environment Variables

**Required:**
- DB_HOST
- DB_PORT
- DB_NAME
- DB_USER
- DB_PASSWORD

**Optional:**
- NODE_ENV (development/production)
- API_URL (base API URL)
- QR_API_KEY (QR code generator API key)
- EMAIL_API_KEY (Email service API key)

---

**End of Step 7: Administration & Configuration**

---
