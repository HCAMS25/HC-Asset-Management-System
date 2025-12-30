# AS-BUILT PRD - Step 6: Reporting & Analytics
**Federal Assets Management System (FAMS)**  
**Document Version:** 1.0  
**Last Updated:** December 17, 2024  
**Mode:** Stabilization - Documentation Only

---

## Table of Contents
1. [Dashboard Analytics](#1-dashboard-analytics)
2. [Financial Reporting Center](#2-financial-reporting-center)
3. [IPSAS PPE Schedule](#3-ipsas-ppe-schedule)
4. [Verification Exception Report](#4-verification-exception-report)
5. [Migration Report](#5-migration-report)
6. [Planned Reports (Not Implemented)](#6-planned-reports-not-implemented)
7. [Export Capabilities](#7-export-capabilities)
8. [Data Visualization](#8-data-visualization)
9. [Known Limitations](#9-known-limitations)
10. [File Locations](#10-file-locations)

---

## 1. Dashboard Analytics

### 1.1 Overview

**Route:** `/` (homepage after login)

**Purpose:** Executive summary of key asset management metrics with real-time updates

**Access:** All authenticated users

### 1.2 Key Performance Indicators (KPIs)

**Metrics Displayed:**

1. **Total Assets**
   - Current value: 2,547
   - Visual: Primary color card with TrendingUp icon
   - Updates: Real-time via useRealtimeDashboard hook

2. **Net Book Value (NBV)**
   - Current value: ₦5.2M
   - Visual: Accent color card with Banknote icon
   - Calculation: Sum of all active assets' NBV

3. **Total Accumulated Depreciation**
   - Current value: ₦2.8M
   - Visual: Secondary color card with Calendar icon
   - Calculation: Sum of accumulated depreciation across all assets

4. **Assets Under Maintenance**
   - Current value: 143
   - Visual: Destructive color card with AlertCircle icon
   - Filter: status = 'UNDER_MAINTENANCE'

5. **Pending Disposals**
   - Current value: 28
   - Visual: Primary color card with TrendingUp icon
   - Filter: disposals with status = 'PENDING'

### 1.3 Component Structure

**File:** `app/page.tsx`

```typescript
export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const realtimeMetrics = useRealtimeDashboard()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            <MetricsCards />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VerificationChart />
              <AssetDistributionChart />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
```

### 1.4 Real-time Updates

**Hook:** `useRealtimeDashboard()`

**File:** `hooks/use-realtime.ts`

**Polling Interval:** 30 seconds (configurable)

**Data Sources:**
- Assets count from `assets` table
- NBV from `SUM(net_book_value)` where status = 'ACTIVE'
- Accumulated depreciation from `SUM(accumulated_depreciation)`
- Maintenance count from status filter
- Pending disposals from `disposals` table

### 1.5 Charts

**Verification Chart:**
- Component: `VerificationChart`
- Type: Bar chart or line chart
- Data: Verification exercise completion over time
- Updates: Real-time

**Asset Distribution Chart:**
- Component: `AssetDistributionChart`
- Type: Pie chart or donut chart
- Data: Assets grouped by category
- Shows: Count and percentage per category

---

## 2. Financial Reporting Center

### 2.1 Overview

**Route:** `/reports`

**Purpose:** Centralized hub for generating all IPSAS-compliant reports and operational analytics

**Access:** All authenticated users (Finance Officers, Admins)

**Component:** `app/reports/page.tsx`

### 2.2 Available Reports

The system defines 10 report types with unique codes:

| Code | Report Name | Description | Status |
|------|-------------|-------------|---------|
| UC-RP-01 | IPSAS PPE Schedule | Property, Plant, and Equipment reconciliation | **Implemented** |
| UC-RP-02 | Asset Register Report | Comprehensive list of all assets | Placeholder UI only |
| UC-RP-03 | Depreciation Schedule | Detailed depreciation calculations | Placeholder UI only |
| UC-RP-04 | Disposal Register | Asset disposals with gain/loss analysis | Placeholder UI only |
| UC-RP-05 | Transfer Register | Asset transfers and movements | Placeholder UI only |
| UC-RP-06 | Revaluation Register | Asset revaluations and adjustments | Placeholder UI only |
| UC-RP-07 | Custodian Report | Assets by custodian | Placeholder UI only |
| UC-RP-08 | Location Report | Assets by location hierarchy | Placeholder UI only |
| UC-RP-09 | Verification Exception Report | Assets with verification issues | **Implemented** |
| UC-RP-10 | Audit Trail Report | Complete audit history | Placeholder UI only |

### 2.3 User Interface

**Layout:** Two-panel design

**Left Panel: Report List**
- Scrollable list of all 10 reports
- Each report card shows:
  - Icon (contextual to report type)
  - Report code (e.g., "UC-RP-01")
  - Report title
  - Brief description
  - "Primary" badge for IPSAS PPE Schedule
- Active selection highlighted with primary border and background

**Right Panel: Parameter Configuration**
- Dynamic form based on selected report
- Validation indicators
- "Generate Report" button (disabled until valid)

### 2.4 Parameter Configuration

Each report type has specific parameters:

**IPSAS PPE Schedule (UC-RP-01):**
- Financial Period* (dropdown: 2025, 2024, 2023, 2022)
- Scope Selection* (radio: Whole Government / Selected MDA)
- Ministry/Agency (dropdown, required if "Selected MDA")
- IPSAS Class Grouping (dropdown: Group by Category / Group by MDA)

**Asset Register Report (UC-RP-02):**
- Category Filter (optional dropdown)
- Status Filter (optional dropdown)
- Location Filter (optional dropdown)
- Export Format (dropdown: PDF / Excel / CSV)

**Depreciation Schedule (UC-RP-03):**
- Financial Year* (dropdown)
- Category Filter (optional)
- Depreciation Method Filter (optional)

**Disposal Register (UC-RP-04):**
- Start Date* (date picker)
- End Date* (date picker)
- Disposal Type Filter (optional)
- Disposal Status Filter (optional)

**Transfer Register (UC-RP-05):**
- Start Date* (date picker)
- End Date* (date picker)
- Transfer Type Filter (optional)
- From Location Filter (optional)

**Revaluation Register (UC-RP-06):**
- Financial Year* (dropdown)
- Revaluation Method Filter (optional)
- Show Surplus/Deficit (checkbox, default: true)

**Custodian Report (UC-RP-07):**
- Department Filter (optional)
- Custodian Name (optional search)
- Include History (checkbox)

**Location Report (UC-RP-08):**
- State Filter (optional)
- LGA Filter (optional, cascades from State)
- Facility Filter (optional, cascades from LGA)

**Verification Exception Report (UC-RP-09):**
- No parameters required
- Automatically shows all current exceptions

**Audit Trail Report (UC-RP-10):**
- Start Date* (date picker)
- End Date* (date picker)
- Action Type Filter (optional)
- User Filter (optional)

### 2.5 Report Generation Workflow

**Step 1: Select Report**
- User clicks report card in left panel
- Right panel loads corresponding parameter form

**Step 2: Configure Parameters**
- User fills required fields (marked with *)
- Optional filters available for refinement
- Real-time validation feedback

**Step 3: Generate Report**
- "Generate Report" button enabled when valid
- Click routes to report page with query parameters
- Example: `/reports/ipsas-ppe-schedule?year=2025&scope=whole&grouping=category`

**Step 4: View/Export**
- Report page displays formatted report
- Export buttons available (PDF, Excel, CSV)
- Print functionality included

### 2.6 Validation Rules

**Required Field Validation:**
- Financial periods must be selected
- Date ranges must have both start and end dates
- End date must be after start date
- Selected MDA scope requires MDA selection

**Button State Logic:**
```typescript
const canGenerate = () => {
  switch (selectedReport) {
    case "ipsas-ppe":
      return financialYear && (scopeType === "whole" || 
             (scopeType === "selected" && selectedMDA))
    case "asset-register":
      return true // Optional filters only
    case "depreciation-schedule":
      return depreciationYear
    case "disposal-register":
      return disposalStartDate && disposalEndDate
    // ... other cases
    default:
      return false
  }
}
```

### 2.7 Mock Data Note

**Current State:** Most reports use mock/hardcoded parameter lists

**Examples:**
- MDA list: 5 hardcoded ministries
- Status list: 5 hardcoded status values
- Location list: 5 hardcoded locations

**Production Requirement:** These should be replaced with database queries

---

## 3. IPSAS PPE Schedule

### 3.1 Overview

**Route:** `/reports/ipsas-ppe-schedule`

**Query Parameters:**
- `year` - Financial year (e.g., "2025")
- `scope` - "whole" or "selected"
- `mda` - MDA name if scope="selected"
- `grouping` - "category" or "mda"

**Purpose:** Generate IPSAS 17-compliant Property, Plant, and Equipment reconciliation schedule

**Standard Compliance:** IPSAS 17 - Property, Plant, and Equipment

### 3.2 Report Structure

**Header Section:**
- Report title: "IPSAS PPE Schedule"
- Subtitle: Scope and financial year
- Action buttons: Print, Export to PDF, Export to Excel
- Back to Reports link

**Metadata Card:**
- Report Period: FY YYYY
- Scope: Whole Government / MDA Name
- Grouping: By Category / By MDA
- Generated: Current date

**PPE Reconciliation Table:**
- Full-width responsive table
- Horizontal scrolling for smaller screens
- 12 columns tracking movements

### 3.3 Table Columns

| Column | Description | Format |
|--------|-------------|--------|
| Asset Class | Category name (e.g., "Land", "Buildings") | Text |
| Opening Cost | Cost at start of period | ₦X.XM |
| Opening Dep. | Accumulated depreciation at start | (₦X.XM) red |
| Additions | New acquisitions during period | ₦X.XM |
| Disposals | Assets disposed during period | (₦X.XM) red |
| Transfers | Inter-entity transfers | ₦X.XM |
| Revaluations | Fair value adjustments | ₦X.XM green |
| Impairments | Impairment losses | (₦X.XM) red |
| Depreciation | Depreciation expense for period | (₦X.XM) red |
| Closing Cost | Cost at end of period | ₦X.XM bold |
| Closing Dep. | Accumulated depreciation at end | (₦X.XM) red bold |
| Net Book Value | NBV at end of period | ₦X.XM primary bold |

### 3.4 Sample Data

**Current Implementation:** Uses hardcoded sample data for 5 asset categories

```typescript
const ppeCategories = [
  {
    category: "Land",
    openingCost: 2500000000,
    openingDepreciation: 0,
    additions: 500000000,
    disposals: 0,
    // ... other fields
    nbv: 3200000000,
  },
  {
    category: "Buildings",
    openingCost: 8000000000,
    openingDepreciation: 1200000000,
    additions: 1200000000,
    // ... other fields
    nbv: 7600000000,
  },
  // ... Motor Vehicles, IT Equipment, Furniture & Fixtures
]
```

**Production Requirement:** Replace with database queries aggregating from:
- `assets` table for opening/closing values
- Transaction tables for additions, disposals, transfers, revaluations
- `depreciation_postings` for depreciation expense

### 3.5 Totals Row

**Display:** Bottom row with bold formatting and muted background

**Calculation:** Column-wise sum of all categories

**Example:**
- Total Opening Cost: ₦13.0B
- Total Additions: ₦2.18B
- Total NBV: ₦12.058B

### 3.6 Drill-down Functionality

**Feature:** Click any numeric value to see detailed asset list

**Implementation:**
- Click handler on table cells with primary color and underline on hover
- Opens modal dialog with asset-level details
- Shows 3 sample assets contributing to the clicked total

**Modal Content:**
- Title: "{Field Name} - {Category}"
- Subtitle: "Detailed breakdown of assets contributing to ₦X.XM"
- Table columns:
  - Asset ID (font-mono)
  - Asset Name
  - Acquisition Date
  - Cost
- Actions: Close, Export List

**Current State:** Generates mock data for drill-down

**Production Requirement:** Query actual assets from database filtered by:
- Category
- Transaction type (addition, disposal, etc.)
- Financial period

### 3.7 Number Formatting

**Function:** `formatAmount(amount: number)`

**Logic:**
```typescript
const formatAmount = (amount: number) => {
  return `${CURRENCY.SYMBOL}${(amount / 1000000).toFixed(1)}M`
}
```

**Examples:**
- 2500000000 → "₦2500.0M" or "₦2.5B" (adjust for billions)
- 150000000 → "₦150.0M"

**Color Coding:**
- Positive values: Default text color
- Negative values (depreciation, disposals): Red text
- Revaluations: Green text
- NBV: Primary color bold
- Totals: Bold formatting

### 3.8 Export Options

**PDF Export:**
- Button: "Export to PDF"
- Icon: FileDown
- Functionality: Not implemented (placeholder)
- Expected: Generate PDF maintaining table layout

**Excel Export:**
- Button: "Export to Excel"
- Icon: FileDown
- Functionality: Not implemented (placeholder)
- Expected: XLSX file with formulas preserved

**Print:**
- Button: "Print"
- Icon: Printer
- Functionality: Browser print dialog
- Expected: Print-optimized CSS

### 3.9 Notes Section

**Display:** Below table in muted card

**Content:**
- "Click on any figure to view the detailed asset list that contributed to that total"
- "All amounts are in Nigerian Naira (₦)"

### 3.10 IPSAS 17 Compliance Notes

**Standard Requirements:**
- Opening balance reconciliation ✓
- Additions during period ✓
- Disposals during period ✓
- Depreciation for period ✓
- Revaluation adjustments ✓
- Closing balance = Opening + Movements ✓
- Separate disclosure of accumulated depreciation ✓

**Missing (for full compliance):**
- Componentization of complex assets
- Useful life disclosure by class
- Depreciation method disclosure by class
- Reconciliation of carrying amount
- Restrictions on title
- Contractual commitments

---

## 4. Verification Exception Report

### 4.1 Overview

**Route:** `/reports/verification-exception`

**Purpose:** Display all assets with verification issues requiring immediate attention

**Access:** All authenticated users

**Refresh:** Manual (no real-time updates)

### 4.2 Report Header

**Title:** "Verification Exception Report"

**Subtitle:** "Non-compliant assets requiring attention"

**Actions:**
- Back to Reports link
- Export to CSV button

### 4.3 Summary Statistics

**Three KPI Cards:**

1. **Total Exceptions**
   - Count of all exception records
   - Large font, primary color
   - Sample: 6

2. **Missing Assets**
   - Count where status = "Missing"
   - Destructive color (red)
   - Sample: 2

3. **Damaged Assets**
   - Count where status = "Condition Damaged"
   - Amber color
   - Sample: 2

### 4.4 Exception Table

**Columns:**

1. **Asset ID**
   - Font: Monospace
   - Example: "AST-1045"

2. **Asset Name**
   - Font: Medium weight
   - Example: "Dell Laptop - Inspiron 15"

3. **Status**
   - Badge component with color coding:
     - "Missing" → Destructive (red)
     - "Misplaced" → Default (gray)
     - "Condition Damaged" → Secondary (amber)

4. **Expected Location**
   - Full hierarchy path
   - Text truncated with tooltip
   - Example: "Ministry of Finance > Accounts Dept > Room 203"

5. **Last Verified**
   - Date format: YYYY-MM-DD
   - Example: "2024-08-15"

6. **Field Officer**
   - Name of verification officer
   - Example: "John Adebayo"

7. **Notes**
   - Free-text description of issue
   - Muted text, truncated
   - Example: "Asset not found during routine verification"

### 4.5 Sample Exception Data

**Current Implementation:** 6 hardcoded exception records

**Exception Types:**

1. **Missing Asset**
   - AST-1045: Dell Laptop
   - Status: Missing
   - Note: "Asset not found during routine verification"

2. **Misplaced Asset**
   - AST-2103: Toyota Hilux
   - Status: Misplaced
   - Note: "Found at different location (Ministry of Health)"

3. **Damaged Asset**
   - AST-3298: HP Printer
   - Status: Condition Damaged
   - Note: "Severe water damage, non-functional"

4. **Missing Asset (Transfer Issue)**
   - AST-4521: Office Desk
   - Status: Missing
   - Note: "No record of transfer, custodian unavailable"

5. **Damaged Asset (Mechanical)**
   - AST-5678: Generator
   - Status: Condition Damaged
   - Note: "Engine failure, requires major repairs"

6. **Misplaced Asset (Unauthorized Move)**
   - AST-6789: Air Conditioner
   - Status: Misplaced
   - Note: "Moved to storage without proper authorization"

### 4.6 Data Source

**Current:** Hardcoded array in component

**Production Source:** Should query from:
```sql
SELECT 
  ve.asset_id,
  a.asset_name,
  ve.exception_type as status,
  ve.expected_location,
  ve.verification_date as last_verified,
  u.full_name as field_officer,
  ve.notes
FROM verification_exceptions ve
JOIN assets a ON ve.asset_id = a.id
JOIN users u ON ve.verified_by = u.id
WHERE ve.resolved = false
ORDER BY ve.verification_date DESC
```

**Table:** `verification_exceptions` (may need to be created)

### 4.7 Export Functionality

**CSV Export:**
- Button: "Export to CSV"
- Handler: `handleExportCSV()`
- Current: Console log only (not implemented)
- Expected: Generate CSV file with all columns
- Filename: `verification-exceptions-YYYY-MM-DD.csv`

**CSV Format:**
```csv
Asset ID,Asset Name,Status,Expected Location,Last Verified,Field Officer,Notes
AST-1045,Dell Laptop - Inspiron 15,Missing,"Ministry of Finance > Accounts Dept > Room 203",2024-08-15,John Adebayo,Asset not found during routine verification
...
```

### 4.8 Follow-up Actions

**Current:** View-only report

**Expected Workflow:**
1. Review exception details
2. Click asset ID to open asset details page
3. Initiate corrective action:
   - Update location if misplaced
   - Mark as disposed if confirmed missing
   - Schedule repair if damaged
4. Resolve exception record
5. Exception removed from report

**Resolution Tracking:** Not currently implemented

---

## 5. Migration Report

### 5.1 Overview

**Route:** `/admin/migration-report`

**Purpose:** Track status of location hierarchy migration from legacy text fields to location nodes

**Access:** Admin users only

**Context:** Part of V0 Prompt 7 implementation

### 5.2 Report Header

**Title:** "Location Migration Report"

**Subtitle:** "Status of location hierarchy migration from legacy fields to location nodes"

**Info Alert:**
- Icon: Info
- Title: "Migration Information"
- Description: "This report shows the status of migrating existing assets from the legacy location fields (state, LGA, facility, room) to the new location node structure. Assets with incomplete mappings require manual intervention."

### 5.3 Migration Status Summary

**Four Status Cards:**

1. **SUCCESS**
   - Count of fully migrated assets
   - Icon: CheckCircle2 (green)
   - Shows: Count + percentage of total

2. **PARTIAL**
   - Count of partially migrated assets
   - Icon: AlertTriangle (yellow)
   - Shows: Count + percentage of total

3. **FAILED**
   - Count of failed migrations
   - Icon: XCircle (red)
   - Shows: Count + percentage of total

4. **PENDING**
   - Count of not yet attempted
   - Icon: Info (gray)
   - Shows: Count + percentage of total

### 5.4 Field Inference Statistics

**Card Title:** "Field Inference Statistics"

**Description:** "Success rate for inferring each location node type"

**Three Progress Bars:**

1. **Context Node (Administrative Unit)**
   - Label: "Context Node (Administrative Unit)"
   - Value: X / Total
   - Progress bar: Blue
   - Percentage: (context_inferred_count / total) * 100

2. **Premises Node (Building)**
   - Label: "Premises Node (Building)"
   - Value: X / Total
   - Progress bar: Green
   - Percentage: (premises_inferred_count / total) * 100

3. **Location Node (Room/Floor)**
   - Label: "Location Node (Room/Floor)"
   - Value: X / Total
   - Progress bar: Purple
   - Percentage: (location_inferred_count / total) * 100

### 5.5 Incomplete Assets Table

**Card Title:** "Assets with Incomplete Location Mapping"

**Description:** "These assets require manual review and location node assignment (showing first 100)"

**Columns:**

1. **Asset ID** - Font mono, small
2. **Asset Name** - Regular text
3. **Category** - Regular text
4. **Legacy Location** - Full path from legacy fields, truncated
5. **Context** - CheckCircle (green) or XCircle (red)
6. **Premises** - CheckCircle (green) or XCircle (red)
7. **Location** - CheckCircle (green) or XCircle (red)
8. **Status** - Badge (SUCCESS/PARTIAL/FAILED)

**Empty State:**
- Icon: CheckCircle2 (large, green)
- Title: "All assets successfully migrated!"
- Description: "No incomplete mappings found."

### 5.6 Data Source

**API Endpoint:** `GET /api/assets/migration-report`

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "summary": [
      {
        "migration_status": "SUCCESS",
        "count": 1200,
        "percentage": 75
      },
      {
        "migration_status": "PARTIAL",
        "count": 300,
        "percentage": 18.75
      },
      {
        "migration_status": "FAILED",
        "count": 100,
        "percentage": 6.25
      }
    ],
    "fieldStats": {
      "total": 1600,
      "context_inferred_count": 1400,
      "premises_inferred_count": 1300,
      "location_inferred_count": 900
    },
    "incompleteAssets": [
      {
        "id": "ASSET-001",
        "asset_id": "FHC-ABJ01-BLD-2024-001",
        "asset_name": "Office Building",
        "category": "Buildings",
        "location_full_path": "Nigeria > FCT > Abuja > Old HQ",
        "context_node_id": "5",
        "premises_node_id": null,
        "location_node_id": null,
        "migration_status": "PARTIAL",
        "error_message": "Cannot infer premises from 'Old HQ'"
      }
    ]
  }
}
```

### 5.7 Migration Status Logic

**SUCCESS:**
- `context_node_id IS NOT NULL`
- `premises_node_id IS NOT NULL`
- `location_node_id IS NOT NULL` (if required by asset class)

**PARTIAL:**
- `context_node_id IS NOT NULL`
- `premises_node_id IS NULL` OR `location_node_id IS NULL`

**FAILED:**
- `context_node_id IS NULL`

**PENDING:**
- No migration attempted (legacy fields still primary)

### 5.8 Manual Intervention Workflow

**Expected Process:**

1. Admin reviews incomplete assets table
2. For each PARTIAL/FAILED asset:
   - Click asset ID to open asset edit form
   - Manually select correct location nodes
   - Save changes
3. Re-run migration report to track progress
4. Repeat until all assets are SUCCESS status

**Current Limitation:** No direct "Fix" action in report

---

## 6. Planned Reports (Not Implemented)

### 6.1 Asset Register Report (UC-RP-02)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Comprehensive list of all assets
- Filterable by category, status, location
- Exportable to PDF, Excel, CSV
- Columns: ID, Name, Category, Acquisition Date, Cost, NBV, Location, Custodian, Status

**Use Case:** Compliance reporting, audits, inventory checks

### 6.2 Depreciation Schedule (UC-RP-03)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Depreciation calculations by period
- Grouped by asset category or method
- Shows: Opening NBV, Depreciation Expense, Closing NBV
- Monthly or annual breakdown

**Use Case:** Financial reporting, budget planning

### 6.3 Disposal Register (UC-RP-04)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- List of all disposals in date range
- Disposal type, method, proceeds
- Gain/loss on disposal calculation
- Approval status and workflow history

**Use Case:** Compliance, financial reporting, audit trail

### 6.4 Transfer Register (UC-RP-05)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Asset transfers between locations/custodians/entities
- Transfer date, type, reason
- From/To locations
- Transfer authorization details

**Use Case:** Asset tracking, accountability

### 6.5 Revaluation Register (UC-RP-06)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Revaluation events by period
- Original cost, revalued amount, surplus/deficit
- Valuer information
- Compliance with IPSAS 17

**Use Case:** Financial reporting, fair value accounting

### 6.6 Custodian Report (UC-RP-07)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Assets grouped by custodian
- Total value under each custodian
- Asset conditions
- Signature/acknowledgment section

**Use Case:** Accountability, physical verification prep

### 6.7 Location Report (UC-RP-08)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Assets grouped by location hierarchy
- Rollup totals at each level (State > LGA > Facility > Room)
- Asset counts and values
- Filterable by location level

**Use Case:** Space planning, asset distribution analysis

### 6.8 Audit Trail Report (UC-RP-10)

**Status:** Parameter UI exists, generation not implemented

**Expected Output:**
- Complete transaction history
- Filterable by date range, user, action type
- Shows: Timestamp, User, Action, Before/After values
- Tamper-proof audit log

**Use Case:** Compliance, security, forensic analysis

---

## 7. Export Capabilities

### 7.1 Current Implementation Status

**Implemented Exports:**
- None fully functional

**Placeholder Buttons:**
- Export to PDF
- Export to Excel
- Export to CSV
- Print

### 7.2 Expected Export Behavior

**PDF Export:**
- Library: jsPDF or similar
- Layout: Preserve table formatting
- Headers/footers: Report metadata
- Page breaks: Intelligent splitting
- File naming: `report-name-YYYY-MM-DD.pdf`

**Excel Export:**
- Library: xlsx or exceljs
- Features:
  - Preserve formulas (for PPE schedule)
  - Apply formatting (bold totals, color coding)
  - Multiple sheets if complex report
  - Auto-fit column widths
- File naming: `report-name-YYYY-MM-DD.xlsx`

**CSV Export:**
- Simple comma-separated values
- Header row included
- Quoted fields with commas/newlines
- UTF-8 encoding
- File naming: `report-name-YYYY-MM-DD.csv`

**Print:**
- CSS: Print-optimized stylesheet
- Features:
  - Remove navigation/sidebars
  - Preserve tables
  - Page breaks at logical points
  - Headers/footers with report info

### 7.3 Export Implementation Pattern

**Recommended Approach:**

```typescript
const handleExportPDF = () => {
  const doc = new jsPDF()
  
  // Add report title
  doc.setFontSize(18)
  doc.text("IPSAS PPE Schedule", 14, 22)
  
  // Add metadata
  doc.setFontSize(10)
  doc.text(`Financial Year: ${year}`, 14, 32)
  
  // Add table
  doc.autoTable({
    head: [columnHeaders],
    body: tableData,
    startY: 40,
  })
  
  // Save
  doc.save(`ipsas-ppe-schedule-${year}.pdf`)
}
```

### 7.4 Missing Export Libraries

**Current:** Export libraries not included in package.json

**Required Packages:**
```json
{
  "dependencies": {
    "jspdf": "^2.5.1",
    "jspdf-autotable": "^3.5.31",
    "xlsx": "^0.18.5"
  }
}
```

---

## 8. Data Visualization

### 8.1 Verification Chart

**Component:** `VerificationChart`

**Type:** Bar chart or line chart

**Data:**
- X-axis: Verification exercise dates or periods
- Y-axis: Completion percentage or asset count
- Series: Planned vs Actual

**Purpose:** Track verification progress over time

**Current Implementation:** Likely uses mock data

**Expected Data Source:**
```sql
SELECT 
  ve.exercise_name,
  ve.target_asset_count,
  COUNT(vs.id) as scanned_count,
  (COUNT(vs.id) * 100.0 / ve.target_asset_count) as completion_pct
FROM verification_exercises ve
LEFT JOIN verification_scans vs ON ve.id = vs.exercise_id
GROUP BY ve.id
ORDER BY ve.start_date
```

### 8.2 Asset Distribution Chart

**Component:** `AssetDistributionChart`

**Type:** Pie chart or donut chart

**Data:**
- Labels: Asset categories
- Values: Asset counts per category
- Colors: Distinct per category

**Purpose:** Visual breakdown of asset portfolio composition

**Current Implementation:** Likely uses mock data

**Expected Data Source:**
```sql
SELECT 
  category,
  COUNT(*) as count,
  (COUNT(*) * 100.0 / (SELECT COUNT(*) FROM assets WHERE status = 'ACTIVE')) as percentage
FROM assets
WHERE status = 'ACTIVE'
GROUP BY category
ORDER BY count DESC
```

### 8.3 Chart Library

**Likely Library:** Recharts (common in Next.js projects)

**Alternative:** Chart.js, D3.js

**Features:**
- Responsive sizing
- Interactive tooltips
- Legend display
- Animation on load

**Customization:**
- Theme colors from globals.css
- Accessibility: ARIA labels
- Print-friendly: Simplified for print media

---

## 9. Known Limitations

### 9.1 Data Source Issues

**Problem:** Most reports use hardcoded/mock data

**Impact:**
- Reports don't reflect actual system state
- Cannot test with production-scale data
- Parameter filters don't actually filter data

**Affected Reports:**
- IPSAS PPE Schedule (sample data)
- Verification Exception Report (6 hardcoded records)
- Dashboard metrics (static values)
- All unimplemented reports

**Resolution Required:** Connect all reports to database queries

### 9.2 Export Functionality

**Problem:** Export buttons are non-functional placeholders

**Impact:**
- Users cannot download reports
- Cannot integrate with external systems
- Manual data entry required for further analysis

**Affected Features:**
- PDF export (all reports)
- Excel export (all reports)
- CSV export (exception report)
- Print (partially works via browser)

**Resolution Required:** Implement export libraries and handlers

### 9.3 Report Generation Performance

**Problem:** No caching or background processing

**Impact:**
- Large reports may timeout
- UI freezes during generation
- Poor user experience for complex queries

**Expected Solution:**
- Implement server-side generation
- Add loading states
- Consider background jobs for large reports

### 9.4 IPSAS PPE Drill-down

**Problem:** Drill-down shows mock data, not real assets

**Impact:**
- Cannot validate report accuracy
- Missing audit trail
- No link to source transactions

**Resolution Required:**
- Query actual assets from database
- Link to asset details page
- Show transaction history

### 9.5 Migration Report API

**Problem:** API endpoint `/api/assets/migration-report` may not exist

**Impact:**
- Migration report page shows loading indefinitely or errors
- Cannot track migration progress
- Manual intervention workflow broken

**Resolution Required:** Implement API route with SQL queries

### 9.6 Verification Exception Source

**Problem:** No `verification_exceptions` table exists

**Impact:**
- Exception report shows static data
- Cannot track resolution
- No integration with verification workflow

**Resolution Required:**
- Create table schema
- Populate from verification scans
- Add resolution workflow

### 9.7 Dashboard Real-time Updates

**Problem:** `useRealtimeDashboard()` hook may not fetch real data

**Impact:**
- Dashboard metrics are static
- Does not reflect current system state
- Misleading to users

**Resolution Required:** Implement actual API polling or WebSocket updates

### 9.8 Report Parameter Lists

**Problem:** Dropdowns use hardcoded lists (MDAs, locations, etc.)

**Impact:**
- Cannot filter by actual system entities
- Outdated options
- Scalability issues

**Resolution Required:** Fetch dynamic lists from database:
```typescript
const [mdaList, setMdaList] = useState([])

useEffect(() => {
  fetch('/api/mdas')
    .then(res => res.json())
    .then(data => setMdaList(data.mdas))
}, [])
```

### 9.9 No Report Scheduling

**Problem:** All reports are on-demand only

**Impact:**
- Cannot automate monthly reports
- Manual effort for recurring reports
- No email delivery

**Expected Feature:** Report scheduler for automated generation

### 9.10 No Report History

**Problem:** No archiving of previously generated reports

**Impact:**
- Cannot compare period-over-period
- No audit trail of report generation
- Re-generate same report repeatedly

**Expected Feature:** Report archive with download/view history

---

## 10. File Locations

### 10.1 Page Components

**Reports Hub:**
- `app/reports/page.tsx` - Main reports center (959 lines)

**Implemented Reports:**
- `app/reports/ipsas-ppe-schedule/page.tsx` - IPSAS PPE Schedule (380 lines)
- `app/reports/verification-exception/page.tsx` - Verification exceptions (185 lines)
- `app/admin/migration-report/page.tsx` - Location migration status (230 lines)

**Dashboard:**
- `app/page.tsx` - Main dashboard with KPIs and charts

### 10.2 Chart Components

**Dashboard Charts:**
- `components/metrics-cards.tsx` - 5 KPI cards with icons
- `components/verification-chart.tsx` - Verification progress chart
- `components/asset-distribution-chart.tsx` - Asset category pie chart

### 10.3 API Routes (Expected)

**Migration Report:**
- `app/api/assets/migration-report/route.ts` - Migration status query

**Report Data Endpoints (Not Implemented):**
- `app/api/reports/ppe-schedule/route.ts`
- `app/api/reports/depreciation-schedule/route.ts`
- `app/api/reports/disposal-register/route.ts`
- `app/api/reports/transfer-register/route.ts`

### 10.4 Real-time Hooks

**Dashboard Updates:**
- `hooks/use-realtime.ts` - Contains `useRealtimeDashboard()` hook

---

**End of Step 6: Reporting & Analytics**

---
