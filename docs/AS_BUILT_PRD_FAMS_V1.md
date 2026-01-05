# Federal Assets Management System (FAMS)
## AS-BUILT Product Requirements Document (PRD)

**Document Version:** 1.0  
**Generated:** December 2024  
**System Version:** Production Current State  
**Document Type:** AS-BUILT (Current Implementation Only)

---

## EXECUTIVE SUMMARY

The Federal Assets Management System (FAMS) is a web-based application for managing fixed assets across Federal High Court locations in Nigeria. The system implements IPSAS-compliant asset tracking, depreciation calculations, verification exercises, and asset lifecycle management workflows.

**Current Deployment Status:**
- Production-ready codebase
- Next.js 16 App Router architecture
- MariaDB database backend
- Demo authentication system (5 user roles)
- Client-side state management (no external state library)

---

## 1. AUTHENTICATION & USER MANAGEMENT

### 1.1 Authentication System

**Implementation:** Demo authentication with hardcoded credentials  
**Location:** `/app/api/auth/login/route.ts`

**Current Behavior:**
- 5 predefined demo users with email/password combinations
- Session tokens generated using JWT-style token generator
- 24-hour session expiration
- No actual database user validation
- No password reset functionality implemented
- No email verification implemented

**Demo User Credentials:**
| Email | Password | Role | MDA |
|-------|----------|------|-----|
| admin@fams.gov | Admin@123 | Super Admin | ICT Department |
| officer@fams.gov | Officer@123 | Asset Officer | Finance Ministry |
| finance@fams.gov | Finance@123 | Finance Officer | Finance Ministry |
| depthead@fams.gov | DeptHead@123 | Department Head | Works Ministry |
| verification@fams.gov | Verify@123 | Verification Officer | Audit Department |

**API Endpoints:**
- `POST /api/auth/login` - Login (working with demo users)
- `POST /api/auth/logout` - Logout (clears session)
- `GET /api/auth/me` - Get current user (returns session data)
- `POST /api/auth/refresh` - Refresh session token

**Known Limitations:**
- No database-backed user management
- Password changes not supported
- User creation requires code changes
- No audit trail of logins
- Session stored in browser only (no server-side sessions table used in production)

### 1.2 Authorization & Permissions

**Implementation:** Role-Based Access Control (RBAC)  
**Location:** `/lib/auth-context.tsx`

**User Roles:**
1. **Super Admin** - Full system access
2. **Asset Officer** - Asset CRUD, transfers, disposals
3. **Finance Officer** - Depreciation, reports, disposal approval
4. **Department Head** - Approval workflows
5. **Verification Officer** - Verification exercises only

**Permission System:**
- Permissions hardcoded in demo user objects
- `hasPermission()` function checks permission arrays
- UI elements conditionally rendered based on permissions
- No API-level permission enforcement (UI-only)

**Known Limitations:**
- API routes do NOT enforce RBAC
- Backend assumes all requests are authorized
- Permissions defined per-user, not per-role (inconsistent)

---

## 2. ASSET REGISTER MODULE

### 2.1 Asset Creation

**Implementation:** Multi-step modal form  
**Location:** `/components/asset-register/asset-create-modal.tsx`

**Current Workflow (4 Steps):**

**Step 1: Basic Information**
- Asset Name (required, text)
- Category (required, dropdown from constants)
- Acquisition Date (required, date picker) with Basis dropdown (Actual/Estimated)
- Acquisition Cost (required, number) with Basis dropdown (Actual/Estimated)
- Supplier (optional, text)
- Condition Rating (dropdown: Excellent, Good, Fair, Poor, Unknown)

**Step 2: Location Assignment**
- **Dual Mode:** Template-based OR Manual selection
- **Template Mode:**
  - Select from predefined location templates
  - One-click population of all location fields
  - Recent locations shortcuts displayed
  - Session lock toggle for bulk entry
- **Manual Mode:**
  - Progressive disclosure dropdowns
  - Context Node (Country > State > LGA)
  - Premises Node (Facility)
  - Location Node (Room/Final)
  - Auto-fill via context resolution API
- **Location Depth Rules:**
  - Enforced based on asset category
  - Land requires only premises
  - ICT Equipment requires room-level
- **Premises Type Support:**
  - Facilities classified: COURT, RESIDENCE, GUEST_HOUSE, WAREHOUSE, ANNEX, OTHER

**Step 3: Category-Specific Attributes**
- Dynamic fields based on selected category
- Different attribute sets per asset class
- Examples: Vehicle (License Plate, VIN), Building (Plot Number, Title Deed)

**Step 4: Assignment & QR Code**
- Custodian selection (dropdown of users)
- Optional notes
- QR code auto-generated on creation
- Preview before submission

**Data Submission:**
- POST to `/api/assets`
- Returns generated Asset ID in FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE} format
- QR code URL generated via GoQR.me API
- Location history recorded for user shortcuts

**Known Issues:**
- Asset ID format depends on `divisionCode` extracted from location context
- Falls back to 'ABJ01' if no division selected (creates inconsistent IDs)
- Location dropdowns fail if `location_node` seed data not loaded
- Edit mode uses same modal but `asset-edit-modal.tsx` does NOT exist as separate file

### 2.2 Asset Listing & Search

**Implementation:** Server-rendered table with client-side filters  
**Location:** `/app/asset-register/page.tsx`

**Features:**
- Fetches first 50 assets from `/api/assets?limit=50`
- Real-time search by Asset ID or Name
- Filter by Location Hierarchy (dropdown)
- Filter by Category (dropdown)
- Results counter
- Pagination NOT implemented (loads 50 max)

**Table Columns:**
- Asset ID (with link to details)
- Asset Name
- Category
- Location (full path)
- Custodian Name
- Status (badge)
- Condition Rating
- Current NBV
- Actions (View, Edit, Delete)

**Action Buttons:**
- **Print QR Codes** - Opens batch print modal (disabled if no assets)
- **Bulk Upload** - Opens CSV upload modal
- **Add New Asset** - Opens creation modal (permission check)

**Known Limitations:**
- No server-side pagination
- Location filter uses string matching (not hierarchical)
- Delete is immediate (no confirmation that actually deletes from API)
- Edit button opens create modal in edit mode (confusing UX)

### 2.3 Bulk Upload

**Implementation:** CSV import with preview  
**Location:** `/components/asset-register/bulk-upload-modal.tsx`

**Current Behavior:**
- User uploads CSV file
- System parses CSV client-side
- Preview table shows all rows
- User confirms to import
- Assets added to local state ONLY (no API call)
- No validation against database constraints

**CSV Expected Columns:**
- Asset Name, Category, Acquisition Date, Acquisition Cost, Location fields, Custodian, etc.

**Known Limitations:**
- Does NOT actually create assets in database
- No error handling for malformed CSV
- No duplicate detection
- No rollback on partial failure

### 2.4 Asset Details View

**Implementation:** Tabbed detail page  
**Location:** `/app/asset-details/page.tsx`

**URL:** `/asset-details?id={ASSET_ID}`

**Tabs:**
1. **General** - Basic asset info, photos, QR code
2. **History** - Audit trail of changes
3. **Maintenance** - Maintenance logs
4. **Depreciation** - Depreciation schedule

**QR Code Features:**
- **Preview Label:** 4cm × 4.5cm label with centered content
  - Header: "PROPERTY OF THE FEDERAL HIGH COURT OF NIGERIA"
  - QR code (100×100px, high error correction)
  - Asset ID without "ASSET ID:" prefix
  - Division code (if available)
  - Asset name (truncated)
  - "DO NOT REMOVE" warning
- **Print Button:** Opens print dialog for physical label
- QR code links to: `/asset-details?id={ASSET_ID}`

**Action Buttons (3 rows):**
- Edit Asset, Delete Asset
- Transfer, Initiate Disposal, Record Revaluation
- Print QR Code, Add Maintenance Log

**Known Issues:**
- QR code fails if asset ID is in old format (AST-001 instead of FHC-...)
- Edit button opens create modal (no dedicated edit interface)
- Photos tab exists but upload not implemented

---

## 3. DEPRECIATION MODULE

### 3.1 Depreciation Calculation

**Implementation:** Manual trigger with simulated processing  
**Location:** `/app/depreciation/page.tsx`

**Current Behavior:**
- User selects period: Monthly, Quarterly, or Yearly
- Clicks "Run Depreciation" button
- 2-second simulated processing delay
- No actual calculation performed
- No database updates

**Depreciation Controls:**
- Period selector (dropdown)
- Run button (with loading spinner)
- Last run timestamp display (hardcoded)

**Summary Metrics (Mock Data):**
- Total NBV: ₦5,200,000
- Total Accumulated Depreciation: ₦2,800,000
- Assets Processed: 2,457
- Exceptions Found: 23

**Known Limitations:**
- Depreciation NOT actually calculated
- No API endpoint for running depreciation
- Database `depreciation_schedules` table exists but unused
- No posting to accounting system
- Exception report shows hardcoded sample data

### 3.2 Depreciation Schedule View

**Implementation:** Data table component  
**Location:** `/components/depreciation/depreciation-schedule.tsx`

**Displays:**
- Asset ID, Asset Name
- Period (e.g., "2024-01")
- Opening Cost, Rate, Expense
- Accumulated Depreciation, NBV
- Status (Posted/Unposted)

**Known Limitations:**
- Shows sample/mock data only
- No real depreciation records loaded
- No drill-down to asset details

---

## 4. VERIFICATION MODULE

### 4.1 Verification Exercises

**Implementation:** Exercise management with mobile scanning  
**Location:** `/app/verification/page.tsx`

**Features:**
- Create new verification exercise
- List all exercises with KPIs
- Track progress (verified count vs. total)
- Exception reporting

**Exercise Creation Fields:**
- Exercise Name
- Target MDA (dropdown)
- Target Location (dropdown)
- Start Date / End Date
- Assigned Officer
- Asset Scope (All / Category / Location)

**Exercise Status:**
- Planned (0% progress)
- Ongoing (1-99% progress)
- Completed (100% progress)

**KPI Cards:**
- Active Exercises
- Total Assets Audited (verified / total)
- Exceptions Found
- Compliance Rate (%)

### 4.2 Mobile Verification Scan

**Implementation:** QR scanning interface  
**Location:** `/app/verification/mobile-scan/page.tsx`

**Current Behavior:**
- Select active verification exercise
- Scan asset QR code (via camera or manual ID entry)
- View asset details
- Mark as Verified / Not Found / Damaged
- Add verification notes
- Capture photo evidence

**API Integration:**
- POST to `/api/verification/[exerciseId]/scan`
- Records verification entry with timestamp

**Known Limitations:**
- Camera access requires user permission
- QR scanning uses browser WebRTC (may not work on all devices)
- Offline mode NOT supported (requires network)

### 4.3 Verification Reports

**Implementation:** Exercise summary and exception list  
**Location:** `/app/verification/report/[id]/page.tsx`

**Report Sections:**
- Exercise metadata (dates, officer, scope)
- Verification summary (verified, missing, damaged)
- Exception list (assets not found or with issues)
- Photos captured during verification
- Export options (PDF, Excel)

**Known Limitations:**
- Export functionality not implemented (buttons present but non-functional)
- No signature capture for auditors

---

## 5. DISPOSAL MODULE

### 5.1 Disposal Request Initiation

**Implementation:** Modal form for creating disposal requests  
**Location:** `/components/asset-disposal/disposal-initiation-modal.tsx`

**Disposal Types:**
- Sale
- Donation
- Scrap/Write-Off
- Loss/Theft
- Damage beyond repair

**Required Fields:**
- Asset selection (from asset register)
- Disposal type (dropdown)
- Reason (text area)
- Proposed disposal date
- Proposed proceeds (for Sale type)
- Supporting documents (file upload)

**Workflow:**
- Initiator creates request
- Status: "Pending Approval"
- Requires Finance Officer or Senior Approver to approve
- Once approved, disposal can be completed

**API Integration:**
- POST to `/api/disposals`
- Returns disposal request ID (DSP-###)

### 5.2 Disposal Approver Queue

**Implementation:** Review interface for approvers  
**Location:** `/app/disposal/approver-queue/page.tsx`

**Features:**
- List all pending disposal requests
- Filter by status (Pending / Approved / Rejected)
- View request details
- Approve or Reject with notes

**Approval Fields:**
- Approval notes (text area)
- Rejection remarks (if rejecting)
- Final proceeds confirmation (for sales)

**Known Limitations:**
- No multi-level approval workflow
- One approver only (no delegation)
- No email notifications

### 5.3 Disposal Completion

**Implementation:** Final disposal processing  
**Location:** `/app/disposal/completion/[id]/page.tsx`

**Process:**
- Review approved disposal request
- Enter actual disposal date
- Enter actual proceeds (if sale)
- Calculate gain/loss
- Update asset status to "Disposed"
- Generate disposal certificate

**Known Limitations:**
- Disposal certificate generation not implemented
- Gain/loss not posted to accounting
- Asset remains visible in register (not soft-deleted)

---

## 6. TRANSFER MODULE

### 6.1 Transfer Request Types

**Implementation:** Three transfer types supported  
**Location:** `/components/asset-transfer/transfer-initiation-modal.tsx`

**Transfer Types:**

**1. Location Transfer**
- Change asset physical location
- From: Current location (Country > State > LGA > Facility > Room)
- To: New location (full hierarchy selection)
- Reason required

**2. Custodian Transfer**
- Reassign custodian responsibility
- From: Current custodian (auto-populated)
- To: New custodian (user dropdown)
- Reason required

**3. Inter-MDA Transfer**
- Transfer between organizations
- From: Current MDA
- To: Target MDA
- Requires acceptance by receiving MDA

**Workflow:**
- Initiator creates transfer request
- Status: "Pending Approval"
- Department Head approves
- If inter-MDA, receiving MDA must accept
- Once approved, transfer is completed automatically

**API Integration:**
- POST to `/api/transfers`
- Returns transfer request ID (TR-###)

### 6.2 Transfer Approver Queue

**Implementation:** Review interface for department heads  
**Location:** `/app/transfer/approver-queue/page.tsx`

**Features:**
- List pending transfer requests
- View full transfer details
- Approve or Reject
- Add approval notes

**Known Limitations:**
- No bulk approval
- No transfer scheduling (immediate upon approval)
- No rollback capability

---

## 7. REVALUATION MODULE

### 7.1 Revaluation Recording

**Implementation:** Valuation data entry form  
**Location:** `/components/asset-revaluation/valuation-data-entry-modal.tsx`

**Valuation Methods:**
- Market Approach
- Cost Approach
- Income Approach

**Required Fields:**
- Asset selection
- Valuation date
- Valuation method
- Valuer name and credentials
- Current NBV (auto-filled)
- New fair value (user entered)
- Revaluation certificate upload

**Calculation:**
- Revaluation surplus/deficit = New Fair Value - Current NBV
- Surplus % = (Surplus / Current NBV) × 100

**Workflow:**
- Officer records revaluation
- Status: "Pending Approval"
- Finance Officer reviews and approves
- Once approved, asset NBV updated
- Surplus posted to Revaluation Reserve

**API Integration:**
- POST to `/api/revaluations`
- Returns revaluation request ID (REV-###)

### 7.2 Prospective Depreciation

**Implementation:** Depreciation recalculation after revaluation  
**Location:** `/components/asset-revaluation/prospective-depreciation-schedule.tsx`

**Current Behavior:**
- Displays how depreciation will change post-revaluation
- Shows new depreciation expense
- Shows updated useful life (if changed)
- Visual comparison: Before vs. After

**Known Limitations:**
- Prospective schedule generation not implemented
- Calculations are simulated/mock data
- No integration with main depreciation module

---

## 8. REPORTS MODULE

### 8.1 Available Reports

**Implementation:** Report configuration and export interface  
**Location:** `/app/reports/page.tsx`

**10 Standard Reports:**

1. **IPSAS PPE Schedule** (UC-RP-01) - PRIMARY
   - Property, Plant & Equipment reconciliation
   - Opening balance + Additions - Disposals - Depreciation = Closing balance
   - Implements `/app/reports/ipsas-ppe-schedule/page.tsx`

2. **Asset Register Report** (UC-RP-02)
   - Comprehensive asset list with all details

3. **Depreciation Schedule** (UC-RP-03)
   - Period-by-period depreciation calculation

4. **Disposal Register** (UC-RP-04)
   - All disposals with gain/loss analysis

5. **Transfer Register** (UC-RP-05)
   - Asset movements and location changes

6. **Revaluation Register** (UC-RP-06)
   - Fair value adjustments and surplus

7. **Custodian Report** (UC-RP-07)
   - Assets grouped by custodian

8. **Location Report** (UC-RP-08)
   - Assets grouped by location hierarchy

9. **Verification Exception Report** (UC-RP-09)
   - Assets with verification issues
   - Implements `/app/reports/verification-exception/page.tsx`

10. **Audit Trail Report** (UC-RP-10)
    - Complete transaction history

**Report Configuration:**
- Date range selection
- MDA filter
- Location filter
- Category filter
- Status filter
- Export format (CSV, Excel, PDF)

**Known Limitations:**
- Only IPSAS PPE and Verification Exception fully implemented
- Other reports show UI but no data generation
- Export buttons present but non-functional
- No scheduled/automated reports

### 8.2 IPSAS PPE Schedule

**Implementation:** Full IPSAS-compliant PPE reconciliation  
**Location:** `/app/reports/ipsas-ppe-schedule/page.tsx`

**Structure:**
- Grouped by asset category (Buildings, Vehicles, IT Equipment, etc.)
- Columns: Opening Cost, Additions, Disposals, Revaluations, Transfers, Closing Cost
- Depreciation section: Opening Acc. Dep., Depreciation Expense, Disposals, Closing Acc. Dep.
- NBV section: Opening NBV, Closing NBV

**Data Source:**
- Aggregates from `assets` table
- Filters by fiscal year
- Currently uses mock/sample data for demonstration

**Export:**
- PDF export button (not implemented)
- Excel export button (not implemented)

---

## 9. ADMIN MODULE

### 9.1 System Configuration

**Implementation:** Admin dashboard with tabs  
**Location:** `/app/admin/page.tsx`

**Admin Tabs:**

**1. Lookup Values**
- Manage dropdown values used throughout system
- Categories:
  - Asset Categories
  - States
  - LGAs (Local Government Areas)
  - Facilities
  - Custodians
- CRUD operations: Add, Edit, Delete values
- Active/Inactive toggle

**2. Location Templates**
- Create reusable location patterns
- Template components: Context → Premises → Location nodes
- Used in asset creation for one-click location selection
- CRUD operations on templates

**3. Location Rules**
- Configure location depth requirements by asset category
- Example: Land requires premises only, ICT Equipment requires room
- Set minimum depth level (0-4)
- Premises type constraints (optional)

**4. Location Context Defaults**
- Define auto-fill rules for location hierarchy
- Example: If Facility = "Abuja High Court", auto-fill State = "FCT"
- Used for context resolution in asset forms

**5. Settings**
- System-wide configuration (UI exists, no backend)
- Categories: Financial, General, Security, Data Governance
- Environment variables display (read-only)

### 9.2 Migration Report

**Implementation:** Location migration status dashboard  
**Location:** `/app/admin/migration-report/page.tsx`

**Purpose:**
- Track migration from legacy location fields (text) to new location node system (hierarchical IDs)

**Displays:**
- Total assets in system
- Assets with new location nodes mapped
- Assets still using legacy location fields
- Success rate percentage
- List of assets requiring manual intervention

**Action:**
- "Run Inference Script" button (no actual script execution implemented)

**Known Limitations:**
- Migration script exists in `/scripts/infer-location-nodes.sql` but not integrated
- Manual intervention list is mock data
- No actual migration performed

---

## 10. QR CODE SYSTEM

### 10.1 QR Code Generation

**Implementation:** GoQR.me API integration  
**Location:** Multiple components

**QR Code Properties:**
- Size: 200×200 pixels (actual), scaled for display
- Error correction: High (H level - 30% recovery)
- Quiet zone: 2 modules
- Format: PNG image via URL
- Content: Link to `/asset-details?id={ASSET_ID}`

**Generation Points:**
- Automatic on asset creation
- Regeneration on asset ID change
- Batch generation for multiple assets

**QR Code URL Format:**
```
https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&qzone=2&data={ENCODED_URL}
```

### 10.2 QR Code Label Printing

**Implementation:** Print-optimized label layout  
**Location:** Asset details page QR preview modal

**Label Specifications:**
- Size: 4cm × 4.5cm (physical print size)
- Layout: Centered vertical arrangement
- Content:
  1. Header: "PROPERTY OF THE FEDERAL HIGH COURT OF NIGERIA" (uppercase, bold)
  2. QR code (100×100px for scanning, scaled appropriately)
  3. Asset ID (without "ASSET ID:" prefix, centered, large font)
  4. Division code (if available, centered)
  5. Asset name (truncated, centered)
  6. "DO NOT REMOVE" warning (bottom, red text)

**Print Functionality:**
- Preview modal shows exact label appearance
- "Print Label" button triggers browser print dialog
- Print stylesheet ensures correct dimensions

**Known Issues:**
- QR code must link to correct URL format
- Old asset IDs (AST-001) cause broken QR scans
- Label dimensions depend on printer DPI settings

### 10.3 Batch QR Printing

**Implementation:** Multi-asset QR code generation  
**Location:** `/components/qr/batch-print-modal.tsx`

**Features:**
- Select multiple assets from asset register
- Generate all QR codes in batch
- Preview all labels before printing
- Print all labels in one print job

**Print Layout:**
- Multiple labels per page
- Automatic page breaks
- Label spacing for cutting

**Known Limitations:**
- No label template customization
- Fixed label size (cannot adjust)
- No support for barcode instead of QR

### 10.4 QR Code Scanning

**Implementation:** Integrated into verification module  
**Location:** `/app/verification/mobile-scan/page.tsx`

**Scanning Methods:**
1. **Camera Scan:** Uses device camera via WebRTC
2. **Manual Entry:** Type or paste Asset ID

**Scan Results:**
- Displays full asset details
- Shows last verification status
- Allows marking as verified/exception

**Known Limitations:**
- Requires HTTPS for camera access
- Does not work offline
- No scan history saved locally

---

## 11. LOCATION HIERARCHY SYSTEM

### 11.1 Location Node Structure

**Implementation:** Hierarchical location model  
**Database:** `location_node` table (exists but minimally populated)

**Hierarchy Levels:**
0. Country (Nigeria)
1. State (36 states + FCT)
2. LGA (Local Government Area)
3. Premises (Court buildings, offices)
4. Room (Specific rooms, offices)

**Location Node Fields:**
- `id`: UUID primary key
- `node_name`: Display name
- `node_type`: ENUM (COUNTRY, STATE, LGA, PREMISES, ROOM)
- `parent_id`: Links to parent node (null for root)
- `division_code`: Used in Asset ID generation (e.g., "ABJ01", "LND-01")
- `premises_type`: ENUM for facilities (COURT, RESIDENCE, WAREHOUSE, etc.)

**Relationships:**
- Parent-child tree structure
- Assets link via `location_node_id`, `context_node_id`, `premises_node_id`

**Current State:**
- Database schema created
- Minimal seed data exists (5 divisions, 8 premises, 15+ rooms)
- Legacy location fields still in use alongside new system

### 11.2 Location Templates

**Implementation:** Reusable location patterns  
**Database:** `location_templates`, `location_template_nodes` tables

**Template Structure:**
- Template name (e.g., "Abuja High Court Main Building")
- Template nodes: List of location IDs in order
- Tenant isolation (tenant_id)

**Usage:**
- Displayed in asset creation modal
- One-click selection populates all location fields
- Recent templates shown first

**CRUD Operations:**
- Create: POST `/api/location-templates`
- Read: GET `/api/location-templates`
- Update: PUT `/api/location-templates/[id]`
- Delete: DELETE `/api/location-templates/[id]`

**Known Limitations:**
- Templates not widely adopted (users default to manual)
- No template categories or grouping
- No sharing between tenants

### 11.3 Location Depth Rules

**Implementation:** Category-specific location requirements  
**Database:** `asset_location_rule` table

**Configuration:**
- Per asset category: Land, Building, Vehicle, IT Equipment, etc.
- Minimum depth level (0-4)
- Premises type constraint (optional)

**Enforcement:**
- Validation in asset creation form
- Visual indicators showing required depth
- Error messages if insufficient depth

**Default Rules:**
- Land: Requires premises only (depth 3)
- Building: Requires premises (depth 3)
- Vehicle: Requires premises (depth 3)
- IT Equipment: Requires room (depth 4)
- Furniture: Requires room (depth 4)

**Admin Management:**
- Configure via Admin > Location Rules tab
- Edit depth requirements
- Set premises type constraints

### 11.4 Context Resolution & Auto-fill

**Implementation:** Automatic location field population  
**Service:** `/lib/services/location-context-service.ts`

**How It Works:**
- User selects a location node (e.g., a room)
- System climbs parent hierarchy via `parent_id`
- Auto-fills upstream fields (state, LGA, premises)
- Displays resolved path in UI

**API Endpoint:**
- GET `/api/location-nodes/[id]/context`
- Returns full ancestor chain with division codes

**Context Defaults:**
- Database: `location_context_defaults` table
- Define rules like: "If node X selected, set field Y to value Z"
- Used for division code resolution

**Known Issues:**
- Context resolution fails if parent chain broken
- No validation that resolved path is active

### 11.5 Recent/Frequent Location Shortcuts

**Implementation:** User-specific location history  
**Database:** `user_location_history` table

**Features:**
- Tracks last 10 locations per user
- Counts usage frequency
- Displays shortcuts above location form
- One-click location selection

**Recording:**
- POST `/api/location-history/record` on asset creation
- Includes user_id, location_node_id, context, timestamp

**Retrieval:**
- GET `/api/location-history/recent` - Last 10 locations
- GET `/api/location-history/frequent` - Most used locations

**Known Limitations:**
- History not shared across sessions/devices
- No way to clear history manually
- Frequency calculation is simple count (no decay)

### 11.6 Session Lock Mode

**Implementation:** Lock location for bulk entry  
**Storage:** Browser session storage + API

**Purpose:**
- When creating multiple assets in same location
- Lock location fields to avoid repetitive selection
- Unlock when changing location

**UI:**
- Toggle switch in asset creation form
- Lock icon indicator
- Banner showing locked location

**API Integration:**
- POST `/api/location-history/session-lock` - Set lock
- GET `/api/location-history/session-lock` - Get current lock
- DELETE `/api/location-history/session-lock` - Remove lock

**Lock Properties:**
- User-specific
- 24-hour auto-expiry
- Stored: location_node_id, context_node_id, premises_node_id

**Known Limitations:**
- Lock not enforced (user can manually change fields)
- No warning when lock expires
- Single lock per user (cannot have multiple)

---

## 12. DATA MODEL

### 12.1 Core Tables

**assets** (Main entity)
- Primary fields: id, asset_id, asset_name, category
- Acquisition: acquisition_date, acquisition_cost, supplier
- Location (legacy): location_country, location_state, location_lga, location_facility, location_room, location_full_path
- Location (new): location_node_id, context_node_id, premises_node_id
- Custodian: custodian_id, custodian_name, custodian_email, custodian_department
- Financial: current_nbv, accumulated_depreciation, residual_value
- Depreciation: depreciation_method, useful_life_years, depreciation_rate
- Status: status (Active/In-Use/Under Maintenance/Missing/Disposed), condition_rating
- Metadata: qr_code_url, attributes (JSON), notes

**users**
- Fields: id, email, password_hash, full_name, role
- Organization: organization_id, department
- Status: is_active, last_login
- NOT USED IN PRODUCTION (demo auth only)

**organizations**
- Fields: id, name, short_name, organization_type
- Hierarchy: parent_id (self-referencing)
- NOT USED IN PRODUCTION

**depreciation_schedules**
- Fields: id, asset_id, period, period_start_date, period_end_date
- Calculation: opening_cost, depreciation_rate, depreciation_expense, accumulated_depreciation, net_book_value
- Status: is_posted, posted_at, posted_by
- NOT USED IN PRODUCTION (no depreciation actually run)

**disposal_requests**
- Fields: id, request_id, asset_id, disposal_type, reason
- Dates: proposed_date, actual_date
- Financial: asset_nbv, proposed_proceeds, actual_proceeds, gain_loss
- Workflow: status, initiator_id, approver_id, approved_at
- PARTIALLY USED (front-end only)

**transfer_requests**
- Fields: id, request_id, asset_id, transfer_type, reason
- From/To: from_location, to_location, from_custodian_id, to_custodian_id
- MDA: from_mda_id, to_mda_id
- Workflow: status, initiator_id, approver_id, approved_at
- PARTIALLY USED (front-end only)

**revaluation_requests**
- Fields: id, request_id, asset_id, valuation_method, valuation_date
- Valuer: valuer_name, valuer_credentials
- Financial: current_nbv, new_fair_value, revaluation_surplus, surplus_percentage
- Certificate: certificate_filename, certificate_url
- Workflow: status, initiator_id, approver_id, approved_at
- PARTIALLY USED (front-end only)

**verification_exercises**
- Fields: id, exercise_id, exercise_name, target_mda, target_location
- Scope: asset_category_filter, status_filter
- Dates: start_date, end_date
- Progress: total_assets, verified_count, exception_count
- Status: status (Planned/Ongoing/Completed)
- USED IN PRODUCTION

**verification_entries**
- Fields: id, exercise_id, asset_id, verification_status
- Outcome: found (boolean), condition_observed
- Evidence: photo_url, notes, verified_by
- Timestamp: verified_at
- USED IN PRODUCTION

### 12.2 Location Tables

**location_node**
- Fields: id, node_name, node_type, parent_id
- Division: division_code (for Asset ID generation)
- Premises: premises_type (COURT, RESIDENCE, etc.)
- Status: is_active
- MINIMALLY POPULATED

**location_templates**
- Fields: id, template_name, tenant_id, created_by
- CREATED BUT EMPTY

**location_template_nodes**
- Fields: id, template_id, location_node_id, node_order
- CREATED BUT EMPTY

**asset_location_rule**
- Fields: id, asset_category, min_depth_level, require_premises_type
- CREATED BUT EMPTY (no default rules)

**location_context_defaults**
- Fields: id, location_node_id, context_type, default_field, default_value
- CREATED BUT EMPTY

**user_location_history**
- Fields: id, user_id, location_node_id, context_node_id, premises_node_id
- Metadata: context, usage_count, last_used_at
- CREATED BUT NOT RECORDING

### 12.3 Lookup & Configuration Tables

**lookup_values**
- Fields: id, category, value, sort_order, is_active
- Categories: Asset Condition, Disposal Type, Department, Location, Asset Category, Transfer Type, Valuation Method
- USED FOR DROPDOWNS

**system_settings**
- Fields: id, setting_key, setting_value, setting_type
- Categories: financial, general, security, dataGovernance
- IS_ENCRYPTED flag
- NOT USED IN PRODUCTION

**env_variables**
- Fields: id, var_key, var_value, var_category, security_level
- Categories: API & Services, Database, Authentication, Integrations, Feature Flags
- NOT USED IN PRODUCTION

### 12.4 Audit & Logging Tables

**audit_logs**
- Fields: id, table_name, record_id, action, old_values, new_values
- User: performed_by, ip_address, user_agent
- Timestamp: created_at
- NOT USED IN PRODUCTION (no audit logging implemented)

**maintenance_logs**
- Fields: id, asset_id, maintenance_type, description, maintenance_date
- Cost: cost, currency
- Technician: technician_name, vendor_name
- Status: status (Scheduled/In Progress/Completed)
- NOT USED IN PRODUCTION

---

## 13. API ENDPOINTS

### 13.1 Authentication APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| POST | /api/auth/login | ✅ Working | Demo users only |
| POST | /api/auth/logout | ✅ Working | Clears session |
| GET | /api/auth/me | ✅ Working | Returns current user |
| POST | /api/auth/refresh | ⚠️ Partial | Token refresh logic incomplete |

### 13.2 Asset APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| GET | /api/assets | ✅ Working | Returns mock data (50 assets) |
| POST | /api/assets | ✅ Working | Creates asset with Asset ID generation |
| GET | /api/assets/[id] | ✅ Working | Returns single asset |
| PUT | /api/assets/[id] | ⚠️ Partial | Update endpoint exists but not fully tested |
| DELETE | /api/assets/[id] | ❌ Not Working | Endpoint exists but no database deletion |
| POST | /api/assets/[id]/approve | ⚠️ Exists | Approval workflow not implemented |
| GET | /api/assets/[id]/qr-code | ✅ Working | Returns QR code URL |
| POST | /api/assets/[id]/qr-code/print | ❌ Not Working | Print history not recorded |
| GET | /api/assets/[id]/scan-history | ❌ Not Working | Returns empty array |
| POST | /api/assets/[id]/verify | ⚠️ Exists | Verification logic incomplete |
| GET | /api/assets/migration-report | ✅ Working | Returns migration status |

### 13.3 Location APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| GET | /api/location-nodes | ⚠️ Partial | Returns nodes but limited seed data |
| GET | /api/location-nodes/[id]/path | ⚠️ Partial | Ancestor path resolution |
| GET | /api/location-nodes/[id]/context | ⚠️ Partial | Context resolution service |
| GET | /api/location-templates | ✅ Working | CRUD for templates |
| POST | /api/location-templates | ✅ Working | Create template |
| GET | /api/location-rules | ✅ Working | CRUD for depth rules |
| POST | /api/location-rules | ✅ Working | Create rule |
| GET | /api/locations | ⚠️ Exists | Legacy locations table |
| POST | /api/locations | ⚠️ Exists | Create location with premises type |

### 13.4 Workflow APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| POST | /api/disposals | ⚠️ Frontend Only | No backend persistence |
| POST | /api/transfers | ⚠️ Frontend Only | No backend persistence |
| POST | /api/revaluations | ⚠️ Frontend Only | No backend persistence |

### 13.5 Verification APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| POST | /api/verification/[exerciseId]/scan | ⚠️ Partial | Records scan but limited validation |
| POST | /api/verification/submit | ⚠️ Exists | Exercise submission logic incomplete |

### 13.6 Depreciation APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| POST | /api/depreciation/run | ❌ Not Working | No actual calculation performed |

### 13.7 Location History APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| GET | /api/location-history/recent | ✅ Working | Returns recent locations |
| GET | /api/location-history/frequent | ✅ Working | Returns most used locations |
| POST | /api/location-history/record | ✅ Working | Records location usage |
| GET | /api/location-history/session-lock | ✅ Working | Get session lock |
| POST | /api/location-history/session-lock | ✅ Working | Set session lock |
| DELETE | /api/location-history/session-lock | ✅ Working | Remove session lock |

### 13.8 Admin APIs

| Method | Endpoint | Status | Notes |
|--------|----------|--------|-------|
| GET | /api/admin/location-context-defaults | ✅ Working | CRUD for context defaults |
| POST | /api/admin/location-context-defaults | ✅ Working | Create context default |
| GET | /api/admin/feature-flags | ❌ Not Working | Feature flags not implemented |
| GET | /api/admin/env-vars | ❌ Not Working | Env vars display only |

---

## 14. TECHNICAL ARCHITECTURE

### 14.1 Frontend Stack

**Framework:** Next.js 16 (App Router)  
**Language:** TypeScript  
**Styling:** Tailwind CSS v4  
**UI Library:** shadcn/ui (Radix UI primitives)  
**State Management:** React Context + Local State (no Redux/Zustand)  
**Forms:** Uncontrolled forms with useState  
**Data Fetching:** Native fetch API (no React Query/SWR)

**Key Libraries:**
- `lucide-react` - Icons
- `date-fns` - Date formatting
- `recharts` - Charts
- `sonner` - Toast notifications

### 14.2 Backend Stack

**Runtime:** Next.js API Routes (Node.js)  
**Database:** MariaDB 10.6+  
**Database Client:** `mysql2` (via `/lib/database.ts`)  
**Authentication:** JWT-style tokens (demo implementation)  
**File Storage:** Not implemented (QR codes via external API)

**No ORM:** Raw SQL queries only  
**No Migrations:** Manual SQL scripts in `/database/` folder  
**No Seeding:** Sample data in SQL files

### 14.3 Deployment Architecture

**Platform:** Vercel (assumed, Next.js optimized)  
**Environment:** Production-ready but with demo data  
**Database Host:** External MariaDB instance (connection via env vars)  

**Environment Variables Required:**
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Token signing key
- Other integration keys (if using external services)

### 14.4 Database Layer

**Connection Manager:** `/lib/database.ts`  
**Query Pattern:** Direct SQL execution via `db.execute(sql, params)`  
**Transaction Support:** NOT IMPLEMENTED  
**Connection Pooling:** Managed by mysql2

**Repository Pattern:**
- `/lib/repositories/asset-repository.ts`
- `/lib/repositories/depreciation-repository.ts`
- NOT FULLY IMPLEMENTED (most queries inline in API routes)

---

## 15. KNOWN LIMITATIONS & ISSUES

### 15.1 Authentication & Security

❌ **Demo authentication only** - No real user management  
❌ **No API-level RBAC** - Permission checks UI-only  
❌ **Sessions in browser only** - No server-side session validation  
❌ **No password requirements** - No complexity enforcement  
❌ **No MFA support** - Single-factor auth only  
❌ **No audit trail** - User actions not logged  
❌ **No password reset** - Must change in code  

### 15.2 Asset Management

⚠️ **Asset ID generation depends on location** - Falls back to 'ABJ01' if no division  
⚠️ **Edit modal missing** - Uses create modal in edit mode  
⚠️ **Bulk upload not persisted** - Stays in local state only  
⚠️ **Delete not confirmed** - Immediate deletion with no undo  
⚠️ **No asset photos** - Upload UI exists but non-functional  
⚠️ **No asset attachments** - Document storage not implemented  
⚠️ **QR codes fail with old IDs** - Must use new FHC- format  

### 15.3 Depreciation

❌ **No actual depreciation calculation** - Simulated only  
❌ **No posting to GL** - Depreciation not recorded  
❌ **Exception report hardcoded** - Not real data  
❌ **No depreciation reversal** - Cannot undo posted depreciation  
❌ **No depreciation schedules generated** - Table exists but empty  

### 15.4 Workflows (Disposal, Transfer, Revaluation)

⚠️ **No database persistence** - Requests stored in state only  
⚠️ **No approval notifications** - Email/alerts not sent  
⚠️ **No workflow tracking** - Approval history not saved  
⚠️ **No delegation** - Cannot reassign approvals  
⚠️ **No rejection reasons stored** - Rejection not recorded  

### 15.5 Verification

⚠️ **Camera requires HTTPS** - Won't work on HTTP  
❌ **No offline mode** - Requires network for all scans  
❌ **No photo compression** - Large photos may cause issues  
❌ **No verification report export** - PDF/Excel buttons non-functional  

### 15.6 Location System

⚠️ **Minimal seed data** - Only 5 divisions, 8 premises, 15 rooms  
⚠️ **Migration incomplete** - Old and new location fields coexist  
⚠️ **Context resolution fragile** - Breaks if parent chain incomplete  
⚠️ **Location templates unused** - Users prefer manual entry  
⚠️ **Depth rules not enforced on edit** - Only checked on create  

### 15.7 Reports

⚠️ **Only 2 reports fully implemented** - IPSAS PPE and Verification Exception  
❌ **No export functionality** - PDF/Excel buttons non-functional  
❌ **No report scheduling** - Cannot automate report generation  
❌ **No drill-down** - Cannot click into details from reports  

### 15.8 Technical Debt

❌ **No automated tests** - No Jest, no Cypress, no E2E tests  
❌ **No error boundaries** - Client errors crash entire app  
❌ **No logging** - No structured logging for debugging  
❌ **No monitoring** - No Sentry, no application insights  
❌ **No rate limiting** - API routes unprotected  
❌ **No input validation** - Limited server-side validation  
❌ **No transaction management** - Multi-step operations not atomic  
❌ **No database migrations** - Manual SQL scripts only  

---

## 16. USER ROLES & PERMISSIONS MATRIX

| Feature | Super Admin | Asset Officer | Finance Officer | Department Head | Verification Officer |
|---------|:-----------:|:-------------:|:---------------:|:---------------:|:--------------------:|
| **Assets** | | | | | |
| Create Asset | ✅ | ✅ | ❌ | ❌ | ❌ |
| Edit Asset | ✅ | ✅ | ❌ | ❌ | ❌ |
| Delete Asset | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Asset | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bulk Upload | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Depreciation** | | | | | |
| Run Depreciation | ✅ | ❌ | ✅ | ❌ | ❌ |
| View Schedule | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Disposal** | | | | | |
| Initiate Disposal | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Disposal | ✅ | ❌ | ✅ | ❌ | ❌ |
| Complete Disposal | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Transfer** | | | | | |
| Initiate Transfer | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Transfer | ✅ | ❌ | ❌ | ✅ | ❌ |
| **Revaluation** | | | | | |
| Record Revaluation | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Revaluation | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Verification** | | | | | |
| Create Exercise | ✅ | ❌ | ❌ | ❌ | ✅ |
| Execute Verification | ✅ | ❌ | ❌ | ❌ | ✅ |
| View Reports | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Reports** | | | | | |
| Generate Reports | ✅ | ✅ | ✅ | ❌ | ✅ |
| Export Reports | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Admin** | | | | | |
| Manage Lookup Values | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage Templates | ✅ | ❌ | ❌ | ❌ | ❌ |
| System Settings | ✅ | ❌ | ❌ | ❌ | ❌ |

**Note:** Permission enforcement is UI-level only. API routes do NOT check permissions.

---

## 17. WORKFLOWS & USER JOURNEYS

### 17.1 Asset Creation Flow

**Actor:** Asset Officer

**Steps:**
1. Navigate to Asset Register
2. Click "Add New Asset" button
3. **Step 1/4: Basic Information**
   - Enter asset name
   - Select category from dropdown
   - Enter acquisition date with basis (Actual/Estimated)
   - Enter acquisition cost with basis (Actual/Estimated)
   - (Optional) Enter supplier name
   - Select condition rating
   - Click "Next"
4. **Step 2/4: Location**
   - Choose mode: Template OR Manual
   - **If Template Mode:**
     - Select from recent/frequent locations OR templates
     - Location fields auto-fill
   - **If Manual Mode:**
     - Select Context Node (State → LGA)
     - Select Premises (Facility)
     - Select Location Node (Room) if required
     - System auto-fills upstream fields
   - Verify resolved location path
   - (Optional) Toggle "Lock Location for Session"
   - Click "Next"
5. **Step 3/4: Category Attributes**
   - Fill category-specific fields (dynamic based on category)
   - Examples: VIN for vehicles, Plot Number for land
   - Click "Next"
6. **Step 4/4: Assignment**
   - Select custodian from dropdown
   - (Optional) Add notes
   - Review preview of all entered data
   - Click "Create Asset"
7. System generates:
   - Asset ID (FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE})
   - QR code URL
   - Location history record
8. Success message with Asset ID displayed
9. Asset appears in Asset Register table

**Expected Duration:** 2-5 minutes per asset (depending on location familiarity)

**Known Issues:**
- Asset ID may be incorrect if division code not resolved
- Location dropdowns empty if seed data not loaded
- Session lock not enforced (user can still change fields manually)

### 17.2 Verification Exercise Flow

**Actor:** Verification Officer

**Part 1: Exercise Creation**
1. Navigate to Verification Management
2. Click "Create New Exercise"
3. Enter:
   - Exercise name
   - Target MDA
   - Target Location
   - Start & end dates
   - Assigned officer
   - Asset scope (All / Category filter / Location filter)
4. Submit
5. Exercise created with status "Planned"

**Part 2: Field Verification**
1. Navigate to Mobile Scan interface
2. Select active exercise
3. For each asset:
   - Scan QR code with camera OR enter Asset ID manually
   - System loads asset details
   - Mark as:
     - ✅ Verified (asset found and in good condition)
     - ❌ Not Found (asset missing)
     - ⚠️ Damaged (asset found but damaged)
   - Add notes
   - (Optional) Capture photo evidence
   - Submit
4. Repeat for all assets in scope
5. Monitor progress on exercise dashboard

**Part 3: Report Generation**
1. Once 100% complete, exercise status changes to "Completed"
2. Navigate to Verification Report
3. View:
   - Summary statistics
   - Exception list (missing/damaged assets)
   - Photo evidence
4. (Attempt to) Export PDF/Excel (not functional)

**Expected Duration:** 
- Setup: 10-15 minutes
- Field work: 2-3 days for 300-500 assets
- Reporting: 30 minutes

### 17.3 Disposal Request Flow

**Actor:** Asset Officer (Initiator) → Finance Officer (Approver)

**Phase 1: Initiation**
1. Navigate to Disposal Management
2. Click "Initiate Disposal"
3. Select asset from register
4. Choose disposal type (Sale / Donation / Scrap / Loss/Theft / Damage)
5. Enter:
   - Reason for disposal (required text)
   - Proposed disposal date
   - Proposed proceeds (if Sale)
   - Upload supporting documents
6. Review asset NBV and proposed gain/loss
7. Submit request
8. Request created with status "Pending Approval"

**Phase 2: Approval**
1. Finance Officer navigates to Disposal Approver Queue
2. Reviews pending request
3. Checks:
   - Disposal justification
   - Asset condition
   - Proposed proceeds (if sale)
   - Supporting documents
4. Decision:
   - **Approve:** Add approval notes, confirm proceeds
   - **Reject:** Enter rejection remarks
5. Submit decision
6. Request status updated

**Phase 3: Completion**
1. Asset Officer navigates to Disposal Completion
2. Enters:
   - Actual disposal date
   - Actual proceeds (if sale)
3. System calculates actual gain/loss
4. Asset status updated to "Disposed"
5. (Intended) Disposal certificate generated (not implemented)

**Known Issues:**
- Request data not saved to database (state only)
- No email notifications at any stage
- Asset not removed from active register after disposal
- Gain/loss not posted to accounting

### 17.4 Transfer Request Flow

**Actor:** Asset Officer (Initiator) → Department Head (Approver)

**Phase 1: Initiation**
1. Navigate to Transfer Management
2. Click "New Transfer"
3. Select asset from register
4. Choose transfer type:
   - Location Transfer
   - Custodian Transfer
   - Inter-MDA Transfer
5. Enter:
   - From details (auto-populated)
   - To details (user selects)
   - Reason for transfer
   - Effective date
6. Submit request
7. Request created with status "Pending Approval"

**Phase 2: Approval**
1. Department Head navigates to Transfer Approver Queue
2. Reviews pending request
3. Validates:
   - Transfer justification
   - New location/custodian active status
   - Organizational policy compliance
4. Decision:
   - **Approve:** Add approval notes
   - **Reject:** Enter rejection remarks
5. Submit decision

**Phase 3: Execution**
1. If approved:
   - Asset location/custodian updated immediately
   - Effective date recorded
   - Transfer record created
2. If inter-MDA:
   - (Intended) Receiving MDA must accept (not implemented)

**Known Issues:**
- Transfer data not persisted to database
- No receiving MDA acceptance workflow
- No transfer history audit trail
- No rollback capability

---

## 18. AREAS REQUIRING PRODUCT OWNER CONFIRMATION

The following areas have ambiguous current behavior or incomplete implementations that require product owner clarification:

### 18.1 Authentication Strategy

**Question:** Is the demo authentication system intended for production, or is a real user management system planned?

**Current State:** Hardcoded 5 demo users with no database backing

**Options:**
A. Keep demo auth (suitable for internal testing only)
B. Implement database-backed user management
C. Integrate with external auth provider (SSO, Azure AD, etc.)

**Impact:** Affects user onboarding, security, and scalability

---

### 18.2 Workflow Persistence

**Question:** Should workflow requests (disposal, transfer, revaluation) be saved to the database or remain frontend-only?

**Current State:** Workflows displayed in UI but not persisted. Data lost on page refresh.

**Options:**
A. Persist all workflow data to database tables (requires backend work)
B. Keep as UI-only demonstration (current state)

**Impact:** Affects data integrity, reporting, and audit compliance

---

### 18.3 Location System Migration

**Question:** What is the timeline and approach for migrating from legacy location fields to the new location node system?

**Current State:** Both systems coexist. Most assets use legacy fields. New system infrastructure built but minimally adopted.

**Options:**
A. Run automated migration script to convert all assets
B. Gradual migration (new assets use new system, old assets remain)
C. Indefinitely support both systems in parallel

**Impact:** Affects data consistency, reporting accuracy, and system complexity

---

### 18.4 Depreciation Calculation

**Question:** Is actual depreciation calculation required, or is the current simulation acceptable?

**Current State:** Depreciation UI exists but no calculation performed. Database table for schedules exists but empty.

**Options:**
A. Implement full depreciation engine (straight-line, reducing balance, sum-of-years-digits)
B. Keep as simulation/demo (current state)
C. Integrate with external accounting system

**Impact:** Affects financial reporting, IPSAS compliance, and accounting integration

---

### 18.5 Report Export Functionality

**Question:** Which export formats are required (PDF, Excel, CSV) and for which reports?

**Current State:** Export buttons present throughout UI but non-functional.

**Options:**
A. Implement PDF export for all reports (requires PDF generation library)
B. Implement Excel export for data tables (requires Excel library)
C. Implement CSV export only (simplest, already partially supported)
D. No export (print screen sufficient)

**Impact:** Affects user workflow, audit compliance, and external sharing

---

### 18.6 QR Code Label Standards

**Question:** Are the current label dimensions (4cm × 4.5cm) and content format final?

**Current State:** Label layout implemented but dimensions may not match physical label printers.

**Options:**
A. Keep current dimensions (4cm × 4.5cm)
B. Adjust to match specific label printer model
C. Make dimensions configurable per printer

**Impact:** Affects label printing accuracy and field usability

---

### 18.7 Permission Enforcement

**Question:** Should permissions be enforced at the API level, or is UI-level enforcement sufficient?

**Current State:** Permissions checked in UI only. API routes accept all requests.

**Options:**
A. Implement full API-level RBAC (requires middleware for all routes)
B. Keep UI-only enforcement (current state)
C. Hybrid: Enforce for critical operations only (e.g., disposal approval)

**Impact:** Affects security, audit compliance, and development effort

---

### 18.8 Asset ID Format

**Question:** Is the current FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE} format final?

**Current State:** Format implemented but depends on division code extraction from location context. Falls back to 'ABJ01' if no division found.

**Options:**
A. Keep current format and ensure all locations have division codes
B. Simplify to FHC-{CLASS}-{YEAR}-{SEQUENCE} (remove division)
C. Make format configurable per organization

**Impact:** Affects asset identification, QR code compatibility, and reporting

---

## 19. RECENT CHANGES LOG

The following features were added or modified recently (flagged per AS-BUILT directive):

### 19.1 Location Hierarchy Enhancements (November-December 2024)

**Added:**
- Location node hierarchical model (5 levels)
- Location templates for one-click selection
- Location depth rules per asset category
- Context resolution and auto-fill
- Recent/frequent location shortcuts
- Session lock mode for bulk entry
- Premises type classification

**Affected Areas:**
- Asset creation modal (Step 2 completely redesigned)
- Admin module (3 new tabs: Templates, Rules, Context Defaults)
- Database (7 new tables added)
- API layer (12 new endpoints)

**Migration Status:** 
- New infrastructure in place
- Legacy location fields still in use
- Coexistence of both systems
- Migration script created but not executed

**Known Issues:**
- Minimal seed data (only test locations)
- Users default to manual entry (templates underutilized)
- Location dropdowns fail if seed data missing

### 19.2 Acquisition Basis Fields (November 2024)

**Added:**
- Acquisition Date Basis dropdown (Actual / Estimated)
- Acquisition Cost Basis dropdown (Actual / Estimated)
- Compliance with government asset recording standards

**Affected Areas:**
- Asset creation modal (Step 1)
- Asset details view (General tab)
- Database (2 new columns in assets table: `acquisition_date_basis`, `acquisition_cost_basis`)

**Migration Status:** 
- Fields added to UI and database
- Existing assets have NULL basis values
- No validation enforcing basis selection

### 19.3 QR Code Label Redesign (December 2024)

**Changed:**
- Label size from 4" × 2" to 4cm × 4.5cm
- Content layout from horizontal to vertical
- Removed field labels (now shows values only)
- Centered all content
- Increased text sizes to fill space

**Affected Areas:**
- Asset details page (QR preview modal)
- Print stylesheet
- QR code generation parameters

**Known Issues:**
- Label dimensions may not match all physical printers
- Print preview assumes 96 DPI (may vary by browser/OS)

### 19.4 Asset ID Generation Fix (December 2024)

**Changed:**
- Asset ID now includes division code from location context
- Format: FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}
- Falls back to 'ABJ01' if no division selected

**Affected Areas:**
- Asset creation API endpoint
- Asset ID generator utility (`/lib/asset-id-generator.ts`)
- QR code URL generation

**Known Issues:**
- Inconsistent IDs if user doesn't select location properly
- Old assets still have legacy IDs (AST-001 format)

---

## 20. CONCLUSION

This AS-BUILT PRD documents the Federal Assets Management System (FAMS) as currently implemented, without embellishment or inferred features.

**Key Takeaways:**

1. **Authentication:** Demo system only, not production-ready
2. **Asset Management:** Core CRUD functional, but workflows (disposal/transfer/revaluation) not persisted
3. **Depreciation:** UI exists but no actual calculation performed
4. **Verification:** Fully functional with mobile scanning
5. **Location System:** New hierarchical model built but underutilized, coexists with legacy fields
6. **Reports:** Only 2 of 10 reports fully implemented
7. **QR Codes:** Working with GoQR.me API, labels designed for 4cm × 4.5cm printing
8. **Database:** Comprehensive schema created, but many tables unused in production
9. **API:** Many endpoints exist but incomplete (return mock data or do not persist changes)
10. **RBAC:** Permissions enforced UI-only, API routes unprotected

**Production Readiness Assessment:**

✅ **Ready for Production:**
- Asset register (view, create, basic edit)
- Verification exercises
- QR code generation and scanning
- Basic reporting (IPSAS PPE, Verification Exception)

⚠️ **Requires Work:**
- Real authentication system
- Workflow persistence (disposal, transfer, revaluation)
- Depreciation calculation
- Report export functionality
- Location system migration
- API permission enforcement

❌ **Not Production-Ready:**
- User management
- Audit logging
- Email notifications
- File uploads (photos, documents)
- Advanced features (scheduled reports, bulk operations)

---

**Document Control:**
- Generated: December 2024
- Authors: v0 AI (AS-BUILT analysis)
- Review Status: Awaiting Product Owner Confirmation on Section 18 questions
- Next Review: After Product Owner clarifications received

---

**END OF AS-BUILT PRD**
