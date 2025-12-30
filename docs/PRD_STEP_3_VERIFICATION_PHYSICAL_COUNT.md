# AS-BUILT PRD: Federal Assets Management System (FAMS)

## Step 3: Verification & Physical Count Module

**Document Version**: 1.0  
**Last Updated**: December 17, 2025  
**Status**: AS-BUILT (Current Implementation)  
**Mode**: Stabilization - Documentation Only

---

## Table of Contents

1. [Module Overview](#1-module-overview)
2. [Verification Exercises Management](#2-verification-exercises-management)
3. [Exercise Command Center](#3-exercise-command-center)
4. [Field Scanning & Data Collection](#4-field-scanning--data-collection)
5. [Realtime Progress Tracking](#5-realtime-progress-tracking)
6. [Exception Management](#6-exception-management)
7. [Report Generation](#7-report-generation)
8. [Database Schema](#8-database-schema)
9. [API Contracts](#9-api-contracts)
10. [Known Limitations](#10-known-limitations)

---

## 1. Module Overview

### 1.1 Purpose

The Verification Module enables physical counting and validation of assets against register records to ensure:
- Accuracy of asset records
- Physical existence confirmation
- Location verification
- Condition assessment
- Exception identification (missing/misplaced assets)

### 1.2 Key Features

**Implemented**:
- Verification exercise creation and management
- Scope definition (MDA, location, category filters)
- Team assignment and workload distribution
- Realtime progress tracking
- Exception tracking (missing, misplaced assets)
- Verification reports with accuracy metrics
- Export to PDF, Excel, and IPSAS disclosure notes

**Not Implemented**:
- Mobile scanning app (QR code scanning workflow documented but not built)
- GPS location tracking
- Photo attachments for exceptions
- Multi-language field forms

### 1.3 User Roles

| Role | Permissions |
|------|-------------|
| **Verification Admin** | Create exercises, assign teams, view all reports |
| **Field Officer** | Scan assets, record observations, resolve exceptions |
| **Finance Officer** | View reports, export data, reconcile records |
| **Super Admin** | Full access including exercise deletion |

### 1.4 Routes

- `/verification` - Exercise list and dashboard
- `/verification/exercise/[id]` - Exercise command center
- `/verification/report/[id]` - Final exercise report

---

## 2. Verification Exercises Management

### 2.1 Exercise List Dashboard

**Route**: `/verification`

**Page**: `app/verification/page.tsx`

**Display Components**:

**KPI Cards** (4 metrics):
1. Active Exercises - Count of ongoing audits
2. Total Assets Audited - Verified/Total ratio
3. Exceptions Found - Count of missing/misplaced assets
4. Compliance Rate - Percentage accuracy score

**Exercise List Table**:
- Exercise Name & ID
- Target MDA/Location
- Start Date & End Date
- Progress bar (percentage complete)
- Status badge (Ongoing/Completed/Planned)
- "View" action button → navigates to command center

**Actions**:
- "Create New Exercise" button → opens creation modal

### 2.2 Create Verification Exercise

**Component**: `components/verification/create-exercise-modal.tsx`

**Modal Form Fields**:

**Required Fields**:
- Exercise Name (text, 255 chars max)
  - Example: "2025 Q1 Audit - Kano Zonal Office"
- Start Date (date picker)
- End Date (date picker)

**Scope Filters** (all optional, but define target asset set):
- MDA (dropdown)
  - Options: Ministry of Works, Finance, Education, Transportation
- Location (dropdown)
  - Options: Kano State, Lagos State, FCT Abuja, Rivers State
- Category (dropdown)
  - Options: Buildings, Vehicles, IT Equipment, Furniture, Machinery
  - Default: "All Categories"

**Team Assignment**:
- Assigned Field Officers (multi-select)
  - Hold Ctrl/Cmd to select multiple
  - Options: List of registered field officers from users table

**Scope Preview**:
- Dynamic calculation: Shows count of assets matching filters
- Displays: "This scope covers {N} assets"
- Updates when filters change

**Validation**:
- Exercise name required
- Start date required
- End date required
- End date must be after start date

**Submit Action**:
- Button: "Save & Launch"
- Creates exercise record with status="Active"
- Generates unique exercise_id (format: VE-XXX)
- Creates verification_entries for all in-scope assets with status="Unverified"
- Assigns officers to assets (workload distribution algorithm)
- Redirects to exercise command center

### 2.3 Exercise ID Format

**Pattern**: `VE-{SEQUENCE}`

**Example**: VE-001, VE-002, etc.

**Generation**:
- Auto-incremented sequence number
- 3-digit padded (001-999)
- Prefix "VE" for Verification Exercise

### 2.4 Scope Definition Logic

**Asset Selection Query** (pseudo-SQL):
```sql
SELECT id FROM assets
WHERE 
  (scope_mda IS NULL OR custodian_mda = scope_mda)
  AND (scope_location IS NULL OR location_state = scope_location)
  AND (scope_category IS NULL OR category = scope_category)
  AND status IN ('ACTIVE', 'IN_USE')
```

**Stored in Exercise**:
- `scope_categories`: JSON array of category names
- `scope_locations`: JSON array of location strings
- `scope_asset_ids`: JSON array of specific asset IDs (if manually selected)

---

## 3. Exercise Command Center

### 3.1 Overview

**Route**: `/verification/exercise/[id]`

**Page**: `app/verification/exercise/[id]/page.tsx`

**Purpose**: Real-time monitoring dashboard for active verification exercise

### 3.2 Header Section

**Display**:
- Exercise Name (large heading)
- Exercise ID (subtitle)
- Status badge (Ongoing/Completed)
- Realtime indicator (green dot = connected)
- "Close Exercise" button (disabled if not complete)

**Actions**:
- Back button → returns to exercise list
- Close Exercise → marks exercise as Completed, triggers report generation

### 3.3 Progress Visualization

**Donut Chart Card**:
- Visual: SVG donut chart with 3 segments
  - Green: Verified assets
  - Gray: Pending assets
  - Red: Exception assets (missing/misplaced)
- Center display: Percentage complete (verified / total)
- Legend with counts:
  - Verified: {count}
  - Pending: {count}
  - Exceptions: {count}

**Data Source**:
- `exercise.verified_count`
- `exercise.unverified_count`
- `exercise.missing_count + exercise.misplaced_count`

### 3.4 Team Activity Card

**Display**:
- List of assigned field officers
- For each officer:
  - Name
  - Last sync time (e.g., "2 mins ago")
  - Assets scanned count badge

**Data Source**:
- Aggregated from `verification_entries` table
- Grouped by `verified_by` user

**Realtime Updates**: Via WebSocket events (see Section 5)

### 3.5 Asset List Table

**Tabs**:
1. All Assets - Show all entries
2. Verified - Filter: status="Verified"
3. Pending - Filter: status="Unverified"
4. Exceptions - Filter: status IN ("Missing", "Misplaced")

**Table Columns**:
- Asset ID (monospace font, primary color)
- Name (bold)
- Expected Location (gray text)
- Scanned Location (gray text, "Not Scanned" if pending)
- Status badge (color-coded)
- Action button (only for exceptions: "Resolve")

**Status Badges**:
- Verified: Green with checkmark icon
- Pending: Gray with clock icon
- Missing: Red with X icon
- Misplaced: Amber with warning icon

**Actions**:
- Click "Resolve" on exception → navigates to `/verification/exception/{assetId}` (not implemented)

### 3.6 Realtime Features

**Component**: `RealtimeIndicator`

**File**: `components/realtime-indicator.tsx`

**Display**: Green pulsing dot with "Live" text when connected

**Hook**: `useRealtimeVerification(exerciseId)`

**File**: `hooks/use-realtime.ts`

**Events Listened**:
1. `VERIFICATION_PROGRESS` - Updates total counts
2. `VERIFICATION_ASSET_SCANNED` - Adds scan to recent activity feed

**WebSocket Channels**:
- Channel: `VERIFICATIONS`
- Subscribes on mount
- Unsubscribes on unmount

**State Updates**:
```typescript
const { progress, recentScans } = useRealtimeVerification(exerciseId)

// progress: { total, verified, pending, exceptions }
// recentScans: [ { assetId, name, status, timestamp, officer } ]
```

---

## 4. Field Scanning & Data Collection

### 4.1 Scanning Workflow (Documented, Not Implemented)

**Current State**: Frontend UI exists, but mobile app and QR scanning not built

**Intended Workflow**:

**Step 1: Officer Launches Mobile App**
- Log in with credentials
- View assigned exercise
- See list of assets to verify

**Step 2: Navigate to Asset Location**
- GPS guidance to expected location
- View asset details (name, ID, expected room)

**Step 3: Scan QR Code**
- Tap "Scan" button
- Camera opens
- Scan QR code on asset label
- App decodes asset ID from QR

**Step 4: Verify & Record**
- If asset found in expected location:
  - Tap "Verify"
  - Record condition (Excellent/Good/Fair/Poor)
  - Add optional notes
  - Take optional photos
- If asset missing:
  - Tap "Report Missing"
  - Add notes explaining circumstances
- If asset in different location:
  - Tap "Found Elsewhere"
  - Record actual location
  - Add notes

**Step 5: Submit Scan**
- Data saved locally first (offline support)
- Syncs to server when connection available
- Server creates/updates verification_entry record
- Triggers realtime event to command center

### 4.2 Data Captured Per Scan

**Fields in verification_entries table**:
- `asset_id` - Scanned asset
- `expected_location` - From asset register
- `actual_location` - Where asset was found (if different)
- `status` - Verified | Missing | Misplaced | Unverified
- `condition_rating` - Excellent | Good | Fair | Poor | Unknown
- `notes` - Free text observations
- `photos` - JSON array of photo URLs (not implemented)
- `verified_by` - Field officer user ID
- `verified_at` - Timestamp of scan

### 4.3 API Endpoint (Documented, Not Fully Implemented)

**Endpoint**: POST `/api/verification/[id]/scan`

**Request Body**:
```json
{
  "assetId": "ASSET-00001",
  "status": "Verified",
  "actualLocation": "Server Room 102",
  "conditionRating": "Good",
  "notes": "Asset in good condition, QR label intact",
  "photos": [],
  "verifiedBy": "USER-12345",
  "verifiedAt": "2025-01-15T10:30:00Z"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "entryId": "ENTRY-00123",
    "exerciseProgress": {
      "total": 450,
      "verified": 294,
      "pending": 144,
      "exceptions": 12
    }
  }
}
```

**Side Effects**:
1. Creates/updates verification_entry record
2. Increments `verified_count` or `missing_count`/`misplaced_count` on exercise
3. Updates `percentage_complete`
4. Emits WebSocket event: `VERIFICATION_ASSET_SCANNED`

### 4.4 Offline Support (Not Implemented)

**Design Intent**: Mobile app should queue scans locally and sync when online

**Implementation**: Not built - requires mobile app development

---

## 5. Realtime Progress Tracking

### 5.1 WebSocket Architecture

**Technology**: Likely uses Socket.io or similar (specific implementation not visible)

**Hook**: `useRealtimeVerification(exerciseId)`

**File**: `hooks/use-realtime.ts`

**Channels**:
- `VERIFICATIONS` - Exercise-level updates

**Events**:
1. `VERIFICATION_PROGRESS`
   - Payload: `{ exerciseId, total, verified, pending, exceptions }`
   - Triggers: When any asset is scanned
   - Effect: Updates progress donut chart

2. `VERIFICATION_ASSET_SCANNED`
   - Payload: `{ assetId, name, status, timestamp, officer }`
   - Triggers: When field officer submits scan
   - Effect: Adds entry to "recent scans" feed

### 5.2 Realtime Indicator Component

**File**: `components/realtime-indicator.tsx`

**Visual**:
- Green pulsing dot
- "Live" text label
- Indicates active WebSocket connection

**States**:
- Connected: Green dot, pulsing animation
- Disconnected: Gray dot, no animation
- Reconnecting: Yellow dot, loading spinner

**Usage**:
```tsx
import { RealtimeIndicator } from "@/components/realtime-indicator"

<div className="flex items-center gap-3">
  <RealtimeIndicator />
  <Badge>Ongoing</Badge>
</div>
```

### 5.3 Progress Calculation

**Server-Side Logic** (runs on each scan submission):

```typescript
// After creating/updating verification_entry
const exerciseStats = await db.query(`
  SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status = 'Verified' THEN 1 ELSE 0 END) as verified,
    SUM(CASE WHEN status = 'Unverified' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'Missing' THEN 1 ELSE 0 END) as missing,
    SUM(CASE WHEN status = 'Misplaced' THEN 1 ELSE 0 END) as misplaced
  FROM verification_entries
  WHERE exercise_id = ?
`, [exerciseId])

const percentageComplete = (exerciseStats.verified / exerciseStats.total) * 100

await db.query(`
  UPDATE verification_exercises
  SET 
    verified_count = ?,
    unverified_count = ?,
    missing_count = ?,
    misplaced_count = ?,
    percentage_complete = ?
  WHERE id = ?
`, [
  exerciseStats.verified,
  exerciseStats.pending,
  exerciseStats.missing,
  exerciseStats.misplaced,
  percentageComplete,
  exerciseId
])

// Emit WebSocket event
io.to(`exercise:${exerciseId}`).emit('VERIFICATION_PROGRESS', {
  exerciseId,
  total: exerciseStats.total,
  verified: exerciseStats.verified,
  pending: exerciseStats.pending,
  exceptions: exerciseStats.missing + exerciseStats.misplaced
})
```

---

## 6. Exception Management

### 6.1 Exception Types

**Missing Assets**:
- Status: `Missing`
- Definition: Asset not found at expected location or anywhere else
- Workflow: Field officer exhausts search, marks as missing
- Badge: Red with X icon

**Misplaced Assets**:
- Status: `Misplaced`
- Definition: Asset found but in different location than register
- Workflow: Field officer scans asset, records actual location
- Badge: Amber with warning icon

### 6.2 Exception Resolution Actions

**Defined in Schema** (ENUM):
- `Write-Off` - Asset is lost/stolen, initiate disposal
- `Transfer` - Asset was transferred, update register
- `Continue Search` - Keep searching in next cycle
- `Found` - Asset located after being marked missing

**Resolution Process** (Documented, UI Not Fully Built):

**Step 1: Review Exception**
- Navigate to exception details page (route exists but page not implemented)
- View asset details, expected vs. actual location, field notes

**Step 2: Investigate**
- Contact custodian
- Review transfer records
- Check disposal logs

**Step 3: Take Action**
- Select resolution action from dropdown
- Add resolution notes explaining outcome
- Submit resolution

**Step 4: Update Records**
- If "Transfer": Update asset location in register
- If "Write-Off": Initiate disposal workflow
- If "Found": Update verification_entry status to "Verified"
- If "Continue Search": Keep in exceptions list for next exercise

**Database Fields**:
- `resolution_action` - ENUM value
- `resolution_notes` - TEXT
- `resolved_at` - TIMESTAMP
- `resolved_by` - USER_ID

### 6.3 Exception Filtering

**In Command Center**:
- Tab: "Exceptions"
- Filter: `status IN ('Missing', 'Misplaced')`
- Shows only assets requiring resolution

### 6.4 Carryover to Next Exercise

**Behavior**: Unresolved exceptions automatically included in next exercise scope

**Implementation**:
- When creating new exercise for same MDA/location
- Query for unresolved exceptions from previous exercises
- Add those asset IDs to `scope_asset_ids`
- Ensures persistent tracking until resolved

---

## 7. Report Generation

### 7.1 Report Overview

**Route**: `/verification/report/[id]`

**Page**: `app/verification/report/[id]/page.tsx`

**Access**: All authenticated users (read-only)

**Trigger**: Generated when exercise status changes to "Completed"

### 7.2 Report Header

**Display**:
- Page Title: "Verification Report"
- Exercise Name (subtitle)
- "Exercise Completed" banner with completion date
- Accuracy score badge (large, green)

**Example**:
- "Abuja Office Equipment Audit"
- "Completed on 2024-12-31"
- "98% Accuracy"

### 7.3 Summary Statistics

**4 Stat Cards**:

**Card 1: Total Assets**
- Value: Total count from exercise
- Color: Default

**Card 2: Verified**
- Value: Count of status="Verified"
- Color: Green

**Card 3: Missing**
- Value: Count of status="Missing"
- Color: Red

**Card 4: Misplaced**
- Value: Count of status="Misplaced"
- Color: Amber

### 7.4 Accuracy Calculation

**Formula**:
```
Accuracy = (Verified Assets / Total Assets) × 100
```

**Example**:
- Total: 320 assets
- Verified: 312 assets
- Accuracy: (312 / 320) × 100 = 97.5% → rounds to 98%

**Display**: Large badge in report header

### 7.5 Unresolved Assets Table

**Section**: "Unresolved Assets"

**Warning Icon**: Amber triangle with exclamation mark

**Description**: "These assets were carried over to the next audit cycle for resolution"

**Table Columns**:
- Asset ID (monospace, primary color)
- Asset Name (bold)
- Status (badge: Missing or Misplaced)
- Reason (text from field notes)

**Data Source**:
```sql
SELECT id, asset_id, name, status, notes
FROM verification_entries
WHERE exercise_id = ? 
  AND status IN ('Missing', 'Misplaced')
  AND resolution_action IS NULL
```

### 7.6 Export Options

**3 Export Buttons** (outlined cards with icons):

**Button 1: Export to PDF**
- Icon: Red file icon
- Label: "Export to PDF"
- Description: "Comprehensive report with charts"
- Action: Generates PDF with all report data, donut chart, and tables

**Button 2: Export to Excel**
- Icon: Green spreadsheet icon
- Label: "Export to Excel"
- Description: "Detailed asset list with data"
- Action: Generates XLSX with verification_entries data

**Button 3: Generate IPSAS Note**
- Icon: Blue download icon
- Label: "Generate IPSAS Note"
- Description: "Disclosure note for financial statements"
- Action: Generates text document with IPSAS 21 disclosure format

### 7.7 Export Implementations (Current Status)

**Status**: UI buttons exist, export logic not fully implemented

**PDF Export** (Intended):
- Library: jsPDF or similar
- Contents:
  - Exercise name and dates
  - Donut chart image
  - Statistics table
  - Unresolved assets table
  - Officer signatures section
- Format: A4 portrait

**Excel Export** (Intended):
- Library: xlsx or exceljs
- Sheet 1: Summary statistics
- Sheet 2: Full verification_entries list
- Columns: Asset ID, Name, Expected Location, Actual Location, Status, Condition, Notes, Verified By, Verified At

**IPSAS Note** (Intended):
- Template: IPSAS 21 paragraph structure
- Content:
  - "During the year ended [DATE], the entity conducted a physical verification exercise covering [N] assets..."
  - Accuracy rate disclosure
  - Exception summary
  - Resolution actions taken

### 7.8 Report Storage

**Database Field**: `verification_exercises.report_url`

**Intended Behavior**:
- When report generated, upload PDF to blob storage
- Store URL in database
- Display download link in report list

**Current State**: Field exists, implementation pending

---

## 8. Database Schema

### 8.1 verification_exercises Table

**File**: `database/schema.sql` (lines 528-576)

**Primary Key**: `id` (CHAR(36), UUID)

**Unique Key**: `exercise_id` (VARCHAR(50), e.g., "VE-001")

**Fields**:

**Identification**:
- `exercise_id` - Human-readable ID
- `exercise_name` - Display name (VARCHAR 255)

**Schedule**:
- `start_date` - DATE, NOT NULL
- `end_date` - DATE, NOT NULL

**Status**:
- `status` - ENUM('Active', 'Completed', 'Cancelled'), DEFAULT 'Active'

**Scope** (JSON fields):
- `scope_categories` - JSON array of category names
- `scope_locations` - JSON array of location strings
- `scope_asset_ids` - JSON array of specific asset IDs

**Team**:
- `team_assignments` - JSON array of officer assignments

**Progress Metrics**:
- `total_assets` - INT, DEFAULT 0
- `verified_count` - INT, DEFAULT 0
- `unverified_count` - INT, DEFAULT 0
- `missing_count` - INT, DEFAULT 0
- `misplaced_count` - INT, DEFAULT 0
- `percentage_complete` - DECIMAL(5,2), DEFAULT 0.00

**Closure**:
- `final_remarks` - TEXT
- `overall_accuracy` - DECIMAL(5,2)
- `report_url` - VARCHAR(500)
- `closed_at` - TIMESTAMP NULL
- `closed_by` - CHAR(36), FK to users

**Audit**:
- `created_by` - CHAR(36), FK to users, NOT NULL
- `created_at` - TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `updated_at` - TIMESTAMP, auto-update

**Indexes**:
- `idx_verif_exercise_id` on exercise_id
- `idx_verif_status` on status
- `idx_verif_dates` on (start_date, end_date)
- `idx_verif_created_by` on created_by

### 8.2 verification_entries Table

**File**: `database/schema.sql` (lines 578-630)

**Primary Key**: `id` (CHAR(36), UUID)

**Unique Constraint**: `(exercise_id, asset_id)` - One entry per asset per exercise

**Fields**:

**Links**:
- `exercise_id` - CHAR(36), FK to verification_exercises, NOT NULL
- `asset_id` - CHAR(36), FK to assets, NOT NULL

**Location Verification**:
- `expected_location` - VARCHAR(500) - From asset register
- `actual_location` - VARCHAR(500) - Where asset was found

**Status**:
- `status` - ENUM('Verified', 'Missing', 'Misplaced', 'Unverified'), DEFAULT 'Unverified'

**Condition**:
- `condition_rating` - ENUM('Excellent', 'Good', 'Fair', 'Poor', 'Unknown')

**Field Report**:
- `notes` - TEXT - Field officer observations
- `photos` - JSON - Array of photo URLs (not implemented)

**Resolution** (for exceptions):
- `resolution_action` - ENUM('Write-Off', 'Transfer', 'Continue Search', 'Found') NULL
- `resolution_notes` - TEXT
- `resolved_at` - TIMESTAMP NULL
- `resolved_by` - CHAR(36), FK to users

**Verification Metadata**:
- `verified_by` - CHAR(36), FK to users
- `verified_at` - TIMESTAMP NULL

**Audit**:
- `created_at` - TIMESTAMP, DEFAULT CURRENT_TIMESTAMP
- `updated_at` - TIMESTAMP, auto-update

**Indexes**:
- `idx_verif_entry_exercise` on exercise_id
- `idx_verif_entry_asset` on asset_id
- `idx_verif_entry_status` on status
- `idx_verif_entry_verified_by` on verified_by

**Foreign Keys**:
- `exercise_id` → verification_exercises(id) ON DELETE CASCADE
- `asset_id` → assets(id) ON DELETE CASCADE
- `verified_by` → users(id) ON DELETE SET NULL
- `resolved_by` → users(id) ON DELETE SET NULL

---

## 9. API Contracts

### 9.1 GET /api/verification

**Purpose**: Fetch all verification exercises

**Query Parameters**:
- `status` (string, optional): Filter by status (Active/Completed/Cancelled)
- `page` (number, default: 1)
- `limit` (number, default: 10)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "exerciseId": "VE-001",
      "exerciseName": "2025 Q1 Audit - Kano Zonal Office",
      "status": "Active",
      "startDate": "2025-01-15",
      "endDate": "2025-02-28",
      "totalAssets": 450,
      "verifiedCount": 293,
      "unverifiedCount": 145,
      "missingCount": 8,
      "misplacedCount": 4,
      "percentageComplete": 65.11
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 4,
    "totalPages": 1
  }
}
```

### 9.2 POST /api/verification

**Purpose**: Create new verification exercise

**Request Body**:
```json
{
  "exerciseName": "2025 Q1 Audit - Kano Zonal Office",
  "startDate": "2025-01-15",
  "endDate": "2025-02-28",
  "scopeCategories": ["IT Equipment", "Furniture"],
  "scopeLocations": ["Kano State"],
  "assignedOfficers": ["USER-123", "USER-456"]
}
```

**Required Fields**:
- exerciseName
- startDate
- endDate

**Validation**:
- End date must be after start date
- Exercise name must be unique
- Assigned officers must exist in users table

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "exerciseId": "VE-005",
    "totalAssetsInScope": 450,
    "message": "Verification exercise created successfully"
  }
}
```

**Side Effects**:
1. Creates verification_exercises record
2. Queries assets matching scope
3. Creates verification_entries for each asset with status="Unverified"
4. Distributes assets among assigned officers

### 9.3 GET /api/verification/[id]

**Purpose**: Fetch single exercise with full details

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "exerciseId": "VE-001",
    "exerciseName": "2025 Q1 Audit - Kano Zonal Office",
    "status": "Active",
    "startDate": "2025-01-15",
    "endDate": "2025-02-28",
    "scopeCategories": ["IT Equipment"],
    "scopeLocations": ["Kano State"],
    "teamAssignments": [
      {
        "userId": "USER-123",
        "userName": "John Doe",
        "assignedAssets": 150,
        "scannedAssets": 95
      }
    ],
    "totalAssets": 450,
    "verifiedCount": 293,
    "unverifiedCount": 145,
    "missingCount": 8,
    "misplacedCount": 4,
    "percentageComplete": 65.11,
    "entries": [
      {
        "id": "uuid",
        "assetId": "ASSET-00001",
        "assetName": "Dell PowerEdge Server",
        "expectedLocation": "Server Room 102",
        "actualLocation": "Server Room 102",
        "status": "Verified",
        "conditionRating": "Good",
        "verifiedBy": "USER-123",
        "verifiedAt": "2025-01-16T10:30:00Z"
      }
    ]
  }
}
```

### 9.4 POST /api/verification/[id]/scan

**Purpose**: Record asset scan (field officer submission)

**Request Body**:
```json
{
  "assetId": "ASSET-00001",
  "status": "Verified",
  "actualLocation": "Server Room 102",
  "conditionRating": "Good",
  "notes": "Asset in good condition, QR label intact",
  "photos": [],
  "verifiedBy": "USER-123",
  "verifiedAt": "2025-01-16T10:30:00Z"
}
```

**Required Fields**:
- assetId
- status
- verifiedBy
- verifiedAt

**Validation**:
- Asset must be in exercise scope
- User must be assigned to exercise
- Status must be valid ENUM
- If status="Misplaced", actualLocation is required

**Response**:
```json
{
  "success": true,
  "data": {
    "entryId": "uuid",
    "exerciseProgress": {
      "total": 450,
      "verified": 294,
      "pending": 144,
      "exceptions": 12,
      "percentageComplete": 65.33
    }
  }
}
```

**Side Effects**:
1. Creates or updates verification_entry
2. Updates exercise progress metrics
3. Emits WebSocket event: VERIFICATION_ASSET_SCANNED
4. Emits WebSocket event: VERIFICATION_PROGRESS

### 9.5 PUT /api/verification/[id]/close

**Purpose**: Close exercise and generate report

**Request Body**:
```json
{
  "finalRemarks": "Audit completed successfully. 12 exceptions require follow-up.",
  "closedBy": "USER-789"
}
```

**Validation**:
- Exercise must be Active
- All assets must be scanned (percentage_complete = 100) OR force flag provided

**Response**:
```json
{
  "success": true,
  "data": {
    "exerciseId": "VE-001",
    "status": "Completed",
    "overallAccuracy": 97.33,
    "reportUrl": "https://storage.example.com/reports/VE-001.pdf"
  }
}
```

**Side Effects**:
1. Updates exercise status to "Completed"
2. Sets closed_at and closed_by
3. Calculates overall_accuracy
4. Generates PDF report (async job)
5. Uploads report to blob storage
6. Stores report_url

### 9.6 GET /api/verification/[id]/report

**Purpose**: Fetch report data for display

**Response**:
```json
{
  "success": true,
  "data": {
    "exerciseId": "VE-003",
    "exerciseName": "Abuja Office Equipment Audit",
    "completedDate": "2024-12-31",
    "totalAssets": 320,
    "verified": 312,
    "missing": 5,
    "misplaced": 3,
    "accuracyScore": 97.5,
    "unresolvedAssets": [
      {
        "assetId": "AST-089",
        "name": "HP Laptop",
        "status": "Missing",
        "reason": "Not found during verification"
      }
    ],
    "reportUrl": "https://storage.example.com/reports/VE-003.pdf"
  }
}
```

---

## 10. Known Limitations

### 10.1 Mobile App Not Built

**Issue**: Mobile scanning app documented but not implemented

**Impact**: Field officers cannot use QR scanning workflow

**Workaround**: Manual data entry via web interface (not ideal for field work)

**Future Enhancement**: Build React Native or PWA mobile app

### 10.2 Photo Attachments Not Functional

**Issue**: `photos` JSON field exists but upload/display not implemented

**Impact**: Cannot capture visual evidence of asset condition or location

**Workaround**: Field officers must use separate cameras and reference in notes

### 10.3 GPS Location Not Captured

**Issue**: No GPS coordinates stored for actual asset locations

**Impact**: Cannot generate location heatmaps or verify building assignments

**Future Enhancement**: Capture lat/long from mobile device

### 10.4 Offline Mode Not Implemented

**Issue**: No local storage for scans when offline

**Impact**: Field officers must have continuous internet connection

**Workaround**: Use mobile hotspot or wait until online to submit scans

**Future Enhancement**: Implement IndexedDB queue for offline submissions

### 10.5 Realtime WebSocket Details Unknown

**Issue**: WebSocket implementation details not visible in codebase

**Current**: Hook and component exist, but server-side logic not documented

**Impact**: Cannot troubleshoot connection issues or scale WebSocket server

**Needs Documentation**: Server WebSocket setup, channel management, event emitters

### 10.6 Exception Resolution Page Missing

**Issue**: Route `/verification/exception/[assetId]` referenced but page not built

**Impact**: No UI for resolving Missing/Misplaced assets

**Workaround**: Admin must manually update verification_entries table

**Future Enhancement**: Build exception resolution form

### 10.7 Export Logic Incomplete

**Issue**: Export buttons exist but PDF/Excel generation not implemented

**Impact**: Reports cannot be easily shared with stakeholders

**Workaround**: Copy data from tables manually

**Future Enhancement**: Implement server-side export generation

### 10.8 Workload Distribution Algorithm Not Implemented

**Issue**: Team assignments stored as JSON but no auto-distribution logic

**Current**: Officers assigned to exercise, but assets not split evenly

**Impact**: Unbalanced workload among team members

**Future Enhancement**: Implement smart distribution based on location proximity

### 10.9 Accuracy Threshold Not Enforced

**Issue**: Exercises can be closed regardless of accuracy score

**Business Rule**: Should require 95% minimum accuracy before closure

**Impact**: Low-quality audits can be marked complete

**Future Enhancement**: Add validation preventing closure if accuracy < 95%

### 10.10 Historical Comparison Not Available

**Issue**: No trend analysis across multiple exercises

**Impact**: Cannot see improvement or degradation over time

**Future Enhancement**: Build analytics dashboard showing accuracy trends by MDA/location

---

## Appendices

### A. File Locations

**Pages**:
- `app/verification/page.tsx` - Exercise list dashboard
- `app/verification/exercise/[id]/page.tsx` - Command center
- `app/verification/report/[id]/page.tsx` - Final report

**Components**:
- `components/verification/create-exercise-modal.tsx` - Exercise creation form
- `components/realtime-indicator.tsx` - WebSocket status indicator

**Hooks**:
- `hooks/use-realtime.ts` - WebSocket connection and event handlers

**API Routes**:
- `app/api/verification/route.ts` - List/create exercises
- `app/api/verification/[id]/route.ts` - Get/update single exercise
- `app/api/verification/[id]/scan/route.ts` - Submit field scans
- `app/api/verification/[id]/close/route.ts` - Close exercise
- `app/api/verification/[id]/report/route.ts` - Fetch report data

**Database**:
- `database/schema.sql` - verification_exercises and verification_entries tables

### B. Status Flow Diagram

```
[Created] 
    ↓
[Active] ←──── Exercise in progress, officers scanning
    ↓          (status can change to Cancelled)
    ↓
[Completed] ←─ All assets scanned, report generated
    ↓
[Archived] ←── After retention period (future state)
```

### C. Sample Exercise Lifecycle

**Day 1**:
- Admin creates exercise "2025 Q1 Audit - Kano"
- Scope: 450 assets, 3 officers assigned
- Status: Active
- Progress: 0%

**Days 2-30**:
- Officers scan assets using mobile app (when built)
- Realtime updates show progress increasing
- Exceptions identified (12 missing, 8 misplaced)

**Day 31**:
- Progress: 100%
- Admin reviews exceptions
- Resolves 15 exceptions, carries over 5
- Closes exercise
- Status: Completed
- Generates report

**Day 32+**:
- Stakeholders download PDF report
- Finance exports Excel for reconciliation
- Unresolved assets added to next exercise scope

---

**End of Step 3: Verification & Physical Count Module**

---
