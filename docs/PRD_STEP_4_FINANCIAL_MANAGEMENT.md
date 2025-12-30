# FAMS AS-BUILT PRD - STEP 4
# Financial Management Modules
**Document Version:** 1.0  
**Date:** December 17, 2024  
**Status:** Production - Stabilization Mode  
**System:** Federal Assets Management System (FAMS)

---

## Table of Contents

1. [Depreciation Management](#1-depreciation-management)
2. [Revaluation Management](#2-revaluation-management)
3. [Impairment Tracking](#3-impairment-tracking)
4. [Financial Posting Mechanisms](#4-financial-posting-mechanisms)
5. [Database Schema](#5-database-schema)
6. [API Contracts](#6-api-contracts)
7. [Known Limitations](#7-known-limitations)

---

## 1. Depreciation Management

### 1.1 Overview

The Depreciation Management module handles IPSAS 17-compliant asset depreciation calculations, scheduling, and financial posting.

**Route:** `/depreciation`

**Access:** Finance Officers, Super Admin

### 1.2 Page Structure

**File:** `app/depreciation/page.tsx`

**Layout Components:**
- Sidebar (collapsible)
- Dashboard Header
- Main content area with tabs

### 1.3 Summary Dashboard

**Four KPI Cards:**

1. **Total NBV**
   - Icon: BanknoteIcon
   - Display: Total Net Book Value across all assets
   - Format: Currency (millions)
   - Sample: ₦5.2M

2. **Accumulated Depreciation**
   - Icon: BarChart3
   - Display: Total accumulated depreciation to date
   - Format: Currency (millions)
   - Sample: ₦2.8M

3. **Assets Processed**
   - Icon: CheckCircle2
   - Display: Count of assets in last depreciation run
   - Format: Number with thousand separators
   - Sample: 2,457 assets

4. **Exceptions Found**
   - Icon: AlertCircle
   - Display: Count of assets with depreciation errors
   - Format: Number
   - Sample: 23 exceptions
   - Color: Red (indicates issues)

**Last Run Information:**
- Timestamp of last completed depreciation run
- Format: "YYYY-MM-DD HH:MM:SS"
- Sample: "2024-01-25 14:30:00"

### 1.4 Depreciation Controls

**Component:** `components/depreciation/depreciation-controls.tsx`

**Purpose:** Configure and trigger depreciation calculations

**Features:**

**Period Selection:**
- Monthly: Depreciation = Annual Rate ÷ 12
- Quarterly: Depreciation = Annual Rate ÷ 4
- Yearly: Full annual depreciation

**Implementation:**
- Radio button style selection
- Visual feedback (highlighted when selected)
- Information box explaining calculation logic

**Run Depreciation Button:**
- Icon: Play
- States:
  - Idle: "Run Depreciation"
  - Running: "Running Depreciation..." (disabled)
  - Loading indicator: Three animated dots
- Action: Triggers depreciation batch job

**Current Implementation:**
- Frontend triggers mock 2-second simulation
- Production should call backend API endpoint

### 1.5 Depreciation Schedule

**Component:** `components/depreciation/depreciation-schedule.tsx`

**Purpose:** Display detailed depreciation calculations per asset

**Table Columns:**

1. **Asset ID**
   - Format: Font-mono, primary color
   - Links to asset details page
   - Sample: "AST-001"

2. **Name**
   - Asset full name
   - Truncated with ellipsis if too long
   - Max width: ~300px

3. **Rate**
   - Annual depreciation rate
   - Format: Percentage string
   - Sample: "10%", "20%", "33%"
   - Land assets show: "0%"

4. **Annual Depreciation**
   - Yearly depreciation expense
   - Format: Currency with thousand separators
   - Right-aligned
   - Sample: "₦125,000"

5. **Accumulated**
   - Total accumulated depreciation to date
   - Format: Currency, bold, right-aligned
   - Sample: "₦511,888"

6. **NBV (Net Book Value)**
   - Current value after depreciation
   - Format: Currency, bold, primary color, right-aligned
   - Formula: Acquisition Cost - Accumulated Depreciation
   - Sample: "₦738,112"

7. **Status**
   - Badge showing processing status
   - Values:
     - "Processed" (green badge)
     - "Exception" (red destructive badge)

**Sample Data Structure:**
```typescript
{
  assetId: "AST-001",
  name: "Server Room Climate Control",
  category: "Building System",
  acquisitionCost: 1250000,
  rate: "10%",
  annualDepreciation: 125000,
  accumulatedDepreciation: 511888,
  netBookValue: 738112,
  status: "Processed"
}
```

### 1.6 Tabs System

**Tab 1: Overview**
- Depreciation summary cards
- Period coverage display
- Total assets depreciated count
- Issues identified count

**Tab 2: Depreciation Schedule**
- Full depreciation table (described in 1.5)
- All assets with calculation details

**Tab 3: Exceptions**
- Assets with depreciation issues
- Each exception shows:
  - Asset ID
  - Issue description
  - Severity badge (Critical, High, Medium)
- Sample exceptions:
  - "Missing acquisition date" (High)
  - "Negative net book value" (Critical)
  - "Undefined depreciation method" (Medium)

**Tab 4: Reports**
- Export options for various reports
- Available formats: CSV, Excel, PDF
- Report types:
  1. Depreciation Register
  2. Asset Valuation Report
  3. Fixed Asset Ledger
  4. Exception Report

### 1.7 Depreciation Calculation Logic

**IPSAS 17 Compliance:**

**Depreciation Formula:**
```
Annual Depreciation = (Acquisition Cost - Residual Value) ÷ Useful Life
```

**Pro-rata Calculation:**
- First Year: Depreciation starts from `depreciation_start_date`
- Partial Month: Days in month ÷ Days used
- Formula: `(Annual Dep ÷ 12) × (Days Used ÷ Days in Month)`

**Asset Categories and Default Rates:**

| Category | Useful Life | Annual Rate | Residual Value |
|----------|-------------|-------------|----------------|
| Land | Infinite | 0% | 100% |
| Buildings | 40 years | 2.5% | 0% |
| Vehicles | 5 years | 20% | 0% |
| IT Equipment | 3 years | 33.33% | 0% |
| Furniture | 10 years | 10% | 0% |
| Office Equipment | 5 years | 20% | 0% |
| Medical Equipment | 8 years | 12.5% | 0% |

**Depreciation Methods:**
- Straight-Line (default and only method currently)
- Future: Reducing Balance, Units of Production

**Non-Depreciable Assets:**
- Land
- Assets in construction/development
- Fully depreciated assets (NBV = 0 or Residual Value)
- Disposed assets

### 1.8 Current Implementation Status

**Implemented:**
- UI for depreciation management
- Schedule display
- Exception reporting
- Period configuration
- Export report placeholders

**Not Implemented:**
- Actual depreciation calculation backend
- Database posting of depreciation entries
- Scheduled batch jobs
- Real-time calculation
- API integration for run depreciation

**Data Source:**
- Currently uses mock/sample data
- Production should query `depreciation_schedules` table

---

## 2. Revaluation Management

### 2.1 Overview

The Revaluation Management module handles asset revaluations per IPSAS 17, including valuation data entry, approval workflow, and surplus/deficit tracking.

**Route:** `/revaluation`

**Access:** Finance Officers, Super Admin

### 2.2 Page Structure

**File:** `app/revaluation/page.tsx`

**Components:**
- Sidebar and header
- Stats cards
- Filters
- Valuation requests table
- Valuation data entry modal

### 2.3 Statistics Dashboard

**Four KPI Cards:**

1. **Total Valuations**
   - Count of all revaluation requests
   - Icon: TrendingUp
   - Sample: 4

2. **Pending Review**
   - Count of requests awaiting approval
   - Icon: Clock
   - Color: Yellow/warning
   - Sample: 2

3. **Approved**
   - Count of approved revaluations
   - Icon: CheckCircle
   - Color: Green
   - Sample: 2

4. **Total Gain (Approved)**
   - Sum of revaluation surplus for approved requests only
   - Icon: TrendingUp
   - Color: Green
   - Format: Currency
   - Sample: ₦2,750,000

### 2.4 Filters

**Filter Options:**
- All
- Pending Approval
- Approved

**Implementation:**
- Button group
- Active filter highlighted (default variant)
- Inactive filters use outline variant
- Updates table content dynamically

### 2.5 Valuation Requests Table

**Columns:**

1. **Request ID**
   - Format: Font-mono, small text, primary color
   - Pattern: "REV-XXX"
   - Sample: "REV-001"

2. **Asset**
   - Two lines:
     - Asset name (bold, foreground color)
     - Asset ID (small, muted)
   - Sample:
     ```
     Server Room Climate Control
     AST-001
     ```

3. **Current NBV**
   - Net Book Value before revaluation
   - Format: Currency with muted color
   - Sample: ₦1,000,000

4. **Proposed Value**
   - New fair value from valuation
   - Format: Currency with muted color
   - Sample: ₦950,000

5. **Gain/Loss**
   - Difference: Proposed Value - Current NBV
   - Color-coded:
     - Positive: Green with "+" prefix
     - Negative: Red with "-" prefix
     - Zero: Default foreground color
   - Format: Bold, currency
   - Sample: +₦250,000 or -₦50,000

6. **Valuer**
   - Name of licensed valuer
   - Muted text
   - Sample: "Mr. Henry Okonkwo"

7. **Status**
   - Badge with icon
   - **Pending Approval:**
     - Yellow background
     - Clock icon
     - Text: "Pending Approval"
   - **Approved:**
     - Green background
     - CheckCircle icon
     - Text: "Approved"

8. **Action**
   - Eye icon button (ghost variant)
   - Links to `/asset-details?id={assetId}`
   - Purpose: View full asset details

**Row Interaction:**
- Hover: Background changes to muted
- Smooth transition

### 2.6 Valuation Data Entry Modal

**Component:** `components/asset-revaluation/valuation-data-entry-modal.tsx`

**Trigger:** "Record Revaluation" button (top right of page)

**Props:**
- `isOpen`: boolean
- `onClose`: function
- `onSubmit`: function
- `assetId`: string
- `assetName`: string

**Modal Structure:**

**Header:**
- Title: "Record New Valuation"
- Subtitle: Asset name and ID
- Close button (X icon)

**Form Fields:**

1. **Current NBV Display** (Read-only)
   - Blue info box
   - Shows current Net Book Value
   - Format: Large, bold currency
   - Sample: ₦1,250,000

2. **Valuation Date** (Required)
   - Type: Date input
   - Validation: Must be past or present date
   - Help text: "Past or present date only"

3. **Valuation Method** (Required)
   - Type: Dropdown
   - Options:
     - Market Approach
     - Income Approach
     - Cost Approach
   - IPSAS 17 compliant methods

4. **New Fair Value** (Required)
   - Type: Number input
   - Currency: Nigerian Naira (₦)
   - Placeholder: "e.g., 12500000"
   - Validation: Must be positive number

5. **Valuer Name** (Required)
   - Type: Dropdown with predefined options
   - Options:
     - Mr. Henry Okonkwo
     - Ms. Folake Adebayo
     - Mr. Charles Ifeanyi
     - Ms. Zainab Adeyemi
     - Mr. Adebayo Okafor
   - Extensible for custom entry

6. **Upload Signed Valuation Certificate** (Required)
   - Type: File upload with drag-and-drop
   - Accepted formats: .pdf, .doc, .docx
   - Features:
     - Drag-and-drop zone
     - Click to browse
     - File preview with size display
     - Remove file button (trash icon)
   - Visual feedback on drag (border highlights)

**Revaluation Summary Preview:**
- Appears after New Fair Value is entered
- Color-coded box:
  - Green: Gain (proposed > current)
  - Red: Loss (proposed < current)
  - Default: No change
- Shows:
  - Current NBV
  - Proposed Value
  - Gain/Loss (large, bold)

**Information Box:**
- Blue background
- Message: "This revaluation will be submitted for approval by the Finance Officer. The valuation certificate must be signed by a licensed valuer."

**Footer Actions:**
- Cancel button (outline variant)
- Submit button:
  - Text: "Submit for Approval"
  - Icon: ChevronRight
  - Disabled until all required fields filled
  - Color: Primary

**Validation:**
- Client-side validation before submission
- Alert messages for missing fields:
  - "Please select a valuation date"
  - "Please select a valuation method"
  - "Please enter the new fair value"
  - "Please enter or select a valuer name"
  - "Please upload the signed valuation certificate"

**Submission:**
- Calls `onSubmit` with valuation data object:
  ```typescript
  {
    assetId: "AST-NEW",
    assetName: "New Asset",
    valuationDate: "2024-01-20",
    valuationMethod: "market",
    newFairValue: "950000",
    valuerName: "Mr. Henry Okonkwo",
    certificateFile: File,
    currentNBV: 1250000,
    revaluationGain: -300000,
    status: "Pending Approval"
  }
  ```
- Resets form after successful submission
- Shows success alert
- Closes modal

### 2.7 Revaluation Workflow

**Step 1: Initiation**
- Finance Officer opens valuation modal
- Enters valuation details
- Uploads signed certificate
- Submits for approval

**Step 2: Pending Approval**
- Request created with status "Pending Approval"
- Awaits review by approver
- Displayed in Pending Review section

**Step 3: Approval/Rejection**
- Approver reviews valuation data and certificate
- Can approve or reject with remarks
- **Currently Not Implemented:** Approval interface

**Step 4: Financial Impact**
- If approved: Revaluation surplus/deficit recorded
- Updates asset's fair value
- Creates accounting entries:
  - DR: Asset (if gain)
  - CR: Revaluation Surplus Reserve
  - Or reverse if loss

### 2.8 IPSAS 17 Compliance

**Revaluation Model:**
- Assets carried at revalued amount
- Fair value at date of revaluation
- Less subsequent accumulated depreciation

**Revaluation Surplus:**
- Increases go to revaluation surplus (equity)
- Decreases reduce revaluation surplus
- Excess decreases recognized in surplus/deficit

**Frequency:**
- Regular intervals to ensure carrying amount not materially different from fair value
- No fixed schedule enforced by system

**Valuation Methods:**
1. **Market Approach:** Comparable assets in active market
2. **Income Approach:** Present value of future cash flows
3. **Cost Approach:** Replacement cost less depreciation

### 2.9 Download Report

**Feature:** Export all revaluation records

**Card:**
- Blue background (info style)
- Text: "Download Revaluation Report"
- Description: "Export all revaluation records for audit and compliance"
- Button: "Export CSV" with Download icon

**Current Status:** Placeholder - not functional

---

## 3. Impairment Tracking

### 3.1 Overview

Impairment tracking per IPSAS 21 for assets where carrying amount exceeds recoverable amount.

### 3.2 Current Implementation Status

**No Dedicated Page:**
- No `/impairment` route exists
- Impairment not implemented as standalone module

**Impairment in Reports:**
- IPSAS PPE Schedule includes impairment column
- Hardcoded sample values
- File: `app/reports/ipsas-ppe-schedule/page.tsx`

**Sample Data:**
```typescript
{
  category: "Buildings",
  impairments: 50000000  // ₦50M
}
```

**Database Schema:**
- `revaluation_requests` table has:
  - `revaluation_surplus` column
  - Can accommodate negative values (impairment losses)
- No dedicated `impairments` table

### 3.3 IPSAS 21 Requirements

**Impairment Indicators:**
- External: Market value decline, economic/legal changes
- Internal: Obsolescence, physical damage, asset idle

**Recoverable Amount:**
- Higher of:
  1. Fair value less costs to sell
  2. Value in use (present value of future cash flows)

**Impairment Loss:**
- Carrying Amount - Recoverable Amount
- Recognized in surplus/deficit
- Unless asset previously revalued (reduce revaluation surplus first)

**Reversal:**
- Permitted if circumstances change
- Not to exceed original carrying amount

### 3.4 Implementation Gap

**Missing Features:**
- Impairment assessment workflow
- Recoverable amount calculation
- Impairment loss recognition
- Database recording of impairments
- Reporting of impairment losses

**Workaround:**
- Record as negative revaluation
- Use revaluation module with loss

---

## 4. Financial Posting Mechanisms

### 4.1 Overview

Financial posting creates accounting entries for asset-related transactions in the general ledger.

### 4.2 Current Status

**Not Implemented:**
- No financial posting backend
- No GL integration
- No accounting entries generation

**Placeholders Exist:**
- `is_posted` flags in database tables
- `posted_at`, `posted_by` columns
- UI mentions posting status

### 4.3 Anticipated Posting Events

**1. Asset Acquisition**
```
DR: Property, Plant & Equipment (Asset Cost)
CR: Cash/Payables (Payment)
```

**2. Depreciation**
```
DR: Depreciation Expense (Income Statement)
CR: Accumulated Depreciation (Balance Sheet)
```

**3. Revaluation (Gain)**
```
DR: Property, Plant & Equipment (Fair Value Increase)
CR: Revaluation Surplus (Equity)
```

**4. Revaluation (Loss)**
```
DR: Surplus/Deficit (if no previous surplus)
CR: Property, Plant & Equipment (Fair Value Decrease)
```

**5. Impairment**
```
DR: Impairment Loss (Income Statement)
CR: Accumulated Impairment (Contra Asset)
```

**6. Disposal**
```
DR: Cash/Receivables (Proceeds)
DR: Accumulated Depreciation
DR/CR: Gain/Loss on Disposal
CR: Property, Plant & Equipment (Original Cost)
```

### 4.4 Depreciation Posting Workflow (Planned)

**Step 1: Calculate Depreciation**
- Run depreciation batch job
- Generate entries in `depreciation_schedules` table
- Status: `is_posted = FALSE`

**Step 2: Review**
- Finance Officer reviews depreciation schedule
- Checks for exceptions
- Validates calculations

**Step 3: Post**
- Click "Post Depreciation" button
- System creates GL entries
- Updates `is_posted = TRUE`
- Records `posted_at` timestamp
- Records `posted_by` user ID

**Step 4: Integration**
- Export to external accounting system
- Or use internal GL module (if built)

### 4.5 Database Posting Flags

**Table: `depreciation_schedules`**
- `is_posted BOOLEAN DEFAULT FALSE`
- `posted_at TIMESTAMP NULL`
- `posted_by CHAR(36)`

**Table: `revaluation_requests`**
- No posting flags currently
- Should add: `is_posted`, `posted_at`, `posted_by`

**Table: `disposal_requests`**
- Has `status` field
- Completed status could trigger posting
- No explicit posting flags

### 4.6 Implementation Requirements

**Backend Services:**
- Posting service to create GL entries
- Transaction atomicity (all or nothing)
- Audit trail of posted transactions

**GL Integration:**
- Chart of accounts mapping
- API to external accounting system
- Or internal GL module development

**Reversal Capability:**
- Unpost and correct errors
- Create reversing entries
- Audit trail of reversals

---

## 5. Database Schema

### 5.1 Depreciation Schedules Table

**Table Name:** `depreciation_schedules`

**File:** `database/schema.sql` (lines 296-330)

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | CHAR(36) | PRIMARY KEY, UUID | Unique schedule entry ID |
| asset_id | CHAR(36) | NOT NULL, FK → assets(id) | Asset being depreciated |
| period | VARCHAR(20) | NOT NULL | Period identifier (e.g., "2024-01") |
| period_start_date | DATE | NOT NULL | Period start |
| period_end_date | DATE | NOT NULL | Period end |
| opening_cost | DECIMAL(15,2) | NOT NULL | Asset cost at period start |
| depreciation_rate | DECIMAL(5,2) | NOT NULL | Annual rate as percentage |
| depreciation_expense | DECIMAL(15,2) | NOT NULL | Depreciation for this period |
| accumulated_depreciation | DECIMAL(15,2) | NOT NULL | Total depreciation to date |
| net_book_value | DECIMAL(15,2) | NOT NULL | Remaining value |
| is_posted | BOOLEAN | DEFAULT FALSE | GL posting status |
| posted_at | TIMESTAMP | NULL | When posted to GL |
| posted_by | CHAR(36) | FK → users(id) | User who posted |
| notes | TEXT | NULL | Additional comments |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last update |

**Indexes:**
- `idx_dep_asset` on (asset_id)
- `idx_dep_period` on (period)
- `idx_dep_dates` on (period_start_date, period_end_date)
- `idx_dep_posted` on (is_posted)

**Unique Constraint:**
- `unique_asset_period` on (asset_id, period)

**Foreign Keys:**
- asset_id → assets(id) ON DELETE CASCADE
- posted_by → users(id) ON DELETE SET NULL

### 5.2 Revaluation Requests Table

**Table Name:** `revaluation_requests`

**File:** `database/schema.sql` (lines 472-510)

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | CHAR(36) | PRIMARY KEY, UUID | Unique request ID |
| request_id | VARCHAR(50) | NOT NULL, UNIQUE | Human-readable ID (REV-XXX) |
| asset_id | CHAR(36) | NOT NULL, FK → assets(id) | Asset being revalued |
| valuation_date | DATE | NOT NULL | Date of valuation |
| valuation_method | ENUM | NOT NULL | Market, Income, or Cost Approach |
| valuer_name | VARCHAR(255) | NOT NULL | Licensed valuer |
| valuer_credentials | VARCHAR(255) | NULL | Valuer certifications |
| current_nbv | DECIMAL(15,2) | NOT NULL | NBV before revaluation |
| new_fair_value | DECIMAL(15,2) | NOT NULL | Revalued amount |
| revaluation_surplus | DECIMAL(15,2) | NOT NULL | Difference (can be negative) |
| surplus_percentage | DECIMAL(5,2) | NULL | Percentage change |
| certificate_filename | VARCHAR(255) | NULL | Uploaded certificate name |
| certificate_url | VARCHAR(500) | NULL | Storage URL for certificate |
| status | ENUM | DEFAULT 'Pending Approval' | Pending/Approved/Rejected |
| initiator_id | CHAR(36) | NOT NULL, FK → users(id) | User who initiated |
| initiator_name | VARCHAR(255) | NOT NULL | Initiator full name |
| initiator_email | VARCHAR(255) | NULL | Initiator email |
| approver_id | CHAR(36) | FK → users(id) | User who approved/rejected |
| approver_name | VARCHAR(255) | NULL | Approver full name |
| approver_email | VARCHAR(255) | NULL | Approver email |
| approved_at | TIMESTAMP | NULL | Approval/rejection timestamp |
| approval_notes | TEXT | NULL | Approver comments |
| rejection_remarks | TEXT | NULL | Reason for rejection |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Request creation |

**ENUM Values:**

**valuation_method:**
- 'Market Approach'
- 'Income Approach'
- 'Cost Approach'

**status:**
- 'Pending Approval'
- 'Approved'
- 'Rejected'

**Foreign Keys:**
- asset_id → assets(id)
- initiator_id → users(id)
- approver_id → users(id)

### 5.3 Assets Table (Financial Columns)

**Relevant Columns for Financial Management:**

| Column | Type | Description |
|--------|------|-------------|
| acquisition_cost | DECIMAL(15,2) | Original purchase price |
| current_nbv | DECIMAL(15,2) | Net Book Value (calculated) |
| accumulated_depreciation | DECIMAL(15,2) | Total depreciation to date |
| residual_value | DECIMAL(15,2) | Expected value at end of life |
| useful_life | INT | Years of expected use |
| depreciation_method | VARCHAR(50) | Straight-line, reducing balance, etc. |
| depreciation_rate | DECIMAL(5,2) | Annual percentage |
| depreciation_start_date | DATE | When depreciation begins |
| last_revaluation_date | DATE | Most recent revaluation |
| revaluation_basis | VARCHAR(100) | Method of last revaluation |

---

## 6. API Contracts

### 6.1 Depreciation APIs (Planned)

**Note:** These APIs are not currently implemented. This documents the expected contracts.

#### 6.1.1 POST /api/depreciation/run

**Purpose:** Trigger depreciation calculation

**Request Body:**
```json
{
  "period": "monthly",
  "periodStartDate": "2024-01-01",
  "periodEndDate": "2024-01-31",
  "assetIds": ["array of specific assets"] // optional, all if omitted
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "jobId": "DEP-JOB-20240117-001",
    "status": "Processing",
    "assetsProcessed": 0,
    "assetsTotal": 2457,
    "estimatedCompletion": "2024-01-17T10:35:00Z"
  }
}
```

#### 6.1.2 GET /api/depreciation/schedule

**Purpose:** Fetch depreciation schedule

**Query Parameters:**
- `period`: string (e.g., "2024-01", "2024-Q1")
- `assetId`: string (optional)
- `status`: "all" | "posted" | "unposted"

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "assetId": "AST-001",
      "assetName": "Server Room Climate Control",
      "period": "2024-01",
      "openingCost": 1250000,
      "depreciationRate": 10,
      "depreciationExpense": 10417,
      "accumulatedDepreciation": 511888,
      "netBookValue": 738112,
      "isPosted": false
    }
  ],
  "meta": {
    "total": 2457,
    "page": 1,
    "limit": 50
  }
}
```

#### 6.1.3 POST /api/depreciation/post

**Purpose:** Post depreciation to general ledger

**Request Body:**
```json
{
  "period": "2024-01",
  "scheduleIds": ["uuid1", "uuid2"]  // specific entries or all if omitted
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "posted": 2457,
    "failed": 0,
    "glEntries": 2457
  },
  "message": "Depreciation posted successfully"
}
```

### 6.2 Revaluation APIs (Planned)

#### 6.2.1 POST /api/revaluation

**Purpose:** Create new revaluation request

**Request Body:**
```json
{
  "assetId": "AST-001",
  "valuationDate": "2024-01-20",
  "valuationMethod": "Market Approach",
  "valuerName": "Mr. Henry Okonkwo",
  "valuerCredentials": "NIESV, FRC/2024/0123",
  "newFairValue": 950000,
  "certificateFile": "base64 or file upload"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "requestId": "REV-005",
    "assetId": "AST-001",
    "currentNBV": 1000000,
    "newFairValue": 950000,
    "revaluationGain": -50000,
    "status": "Pending Approval",
    "certificateUrl": "https://storage.../certificate.pdf"
  },
  "message": "Revaluation request submitted successfully"
}
```

#### 6.2.2 GET /api/revaluation

**Purpose:** Fetch revaluation requests

**Query Parameters:**
- `status`: "all" | "Pending Approval" | "Approved" | "Rejected"
- `assetId`: string (optional)
- `page`: number
- `limit`: number

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "requestId": "REV-001",
      "assetId": "AST-001",
      "assetName": "Server Room Climate Control",
      "valuationDate": "2024-01-20",
      "valuationMethod": "Market Approach",
      "valuerName": "Mr. Henry Okonkwo",
      "currentNBV": 1000000,
      "newFairValue": 950000,
      "revaluationGain": -50000,
      "status": "Pending Approval",
      "initiator": "John Doe",
      "createdAt": "2024-01-17T08:00:00Z"
    }
  ],
  "meta": {
    "total": 4,
    "page": 1,
    "limit": 10
  }
}
```

#### 6.2.3 PUT /api/revaluation/[id]/approve

**Purpose:** Approve revaluation request

**Request Body:**
```json
{
  "approverId": "uuid",
  "approverName": "Jane Smith",
  "approvalNotes": "Valuation reviewed and approved"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "requestId": "REV-001",
    "status": "Approved",
    "approvedAt": "2024-01-17T10:00:00Z",
    "approverName": "Jane Smith"
  },
  "message": "Revaluation approved successfully"
}
```

#### 6.2.4 PUT /api/revaluation/[id]/reject

**Purpose:** Reject revaluation request

**Request Body:**
```json
{
  "approverId": "uuid",
  "approverName": "Jane Smith",
  "rejectionRemarks": "Insufficient documentation provided"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "requestId": "REV-001",
    "status": "Rejected",
    "approvedAt": "2024-01-17T10:00:00Z",
    "rejectionRemarks": "Insufficient documentation provided"
  },
  "message": "Revaluation rejected"
}
```

---

## 7. Known Limitations

### 7.1 Depreciation Module

**1. No Backend Calculation**
- Depreciation calculation not implemented server-side
- UI uses mock data
- "Run Depreciation" button triggers 2-second simulation

**2. No Scheduled Jobs**
- No automated monthly/quarterly depreciation runs
- Manual trigger only (when implemented)

**3. Single Depreciation Method**
- Only straight-line method supported
- Reducing balance, units of production not available

**4. No Partial Period Calculation**
- Pro-rata depreciation for partial periods not implemented
- First/last month adjustments missing

**5. No Posting to GL**
- Depreciation entries not posted to general ledger
- `is_posted` flag exists but not used

**6. Exception Handling**
- Exception detection not automated
- Sample exceptions hardcoded
- No resolution workflow

### 7.2 Revaluation Module

**1. No Approval Workflow Backend**
- Approval/rejection interface not built
- Status changes manual (database edit)
- No email notifications

**2. No File Storage Integration**
- Certificate upload not connected to storage
- Files not persisted
- `certificate_url` not populated

**3. No GL Posting**
- Approved revaluations don't create GL entries
- Manual journal entries required

**4. No Revaluation Class Tracking**
- All revaluations treated individually
- No class-based revaluation (all buildings, all vehicles)

**5. No Reversal Capability**
- Cannot reverse approved revaluations
- No audit trail of changes

### 7.3 Impairment Module

**1. Module Not Implemented**
- No impairment assessment workflow
- No recoverable amount calculation
- No impairment loss recognition

**2. No IPSAS 21 Compliance**
- Impairment indicators not tracked
- Annual review not enforced
- Cash-generating units not defined

**3. Reporting Only**
- Impairment shown in PPE Schedule report
- Values hardcoded
- No transaction history

### 7.4 Financial Posting

**1. No GL Integration**
- No connection to general ledger system
- No accounting entries generated

**2. No Double-Entry**
- Single-sided transactions
- No debits/credits

**3. No Chart of Accounts**
- GL account mapping not defined
- No account codes

**4. No Reversal/Correction**
- Cannot unpost transactions
- No audit trail of corrections

### 7.5 Reporting

**1. Export Not Functional**
- "Download" and "Export" buttons are placeholders
- No actual file generation

**2. Limited Report Types**
- Only basic depreciation schedule
- No financial statements
- No variance analysis

**3. No Period Comparison**
- Cannot compare periods
- No trend analysis

---

## Appendices

### A. File Locations

**Pages:**
- `app/depreciation/page.tsx`
- `app/revaluation/page.tsx`
- No impairment page

**Components:**
- `components/depreciation/depreciation-schedule.tsx`
- `components/depreciation/depreciation-controls.tsx`
- `components/asset-revaluation/valuation-data-entry-modal.tsx`

**Database:**
- `database/schema.sql` (depreciation_schedules, revaluation_requests)

**Libraries:**
- `lib/depreciation-calculator.ts` (not implemented)

### B. Related Documentation

- Step 2: Core Asset Management (acquisition costs, NBV calculation)
- IPSAS 17: Property, Plant and Equipment
- IPSAS 21: Impairment of Non-Cash-Generating Assets

### C. Future Enhancements (Not in Scope)

- Automated depreciation batch jobs
- GL integration and posting
- Approval workflow for revaluations
- Impairment module implementation
- Financial statement generation
- Budgeting and forecasting

---

**End of Step 4: Financial Management Modules**

---
