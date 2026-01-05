# AS-BUILT PRD - Step 2: Core Asset Management Module

**Federal Assets Management System (FAMS)**  
**Document Version:** 1.0  
**Last Updated:** December 17, 2024  
**Status:** AS-BUILT (Current Implementation)

---

## Table of Contents

1. [Module Overview](#1-module-overview)
2. [Asset Creation Workflow](#2-asset-creation-workflow)
3. [Enhanced Location Hierarchy](#3-enhanced-location-hierarchy)
4. [Asset ID Generation System](#4-asset-id-generation-system)
5. [Category-Specific Attributes](#5-category-specific-attributes)
6. [Bulk Upload Functionality](#6-bulk-upload-functionality)
7. [Asset Details View](#7-asset-details-view)
8. [API Contracts](#8-api-contracts)
9. [Data Validation](#9-data-validation)
10. [Known Limitations](#10-known-limitations)

---

## 1. Module Overview

### 1.1 Purpose

The Core Asset Management Module provides the foundation for registering, tracking, and managing fixed assets throughout their lifecycle in compliance with IPSAS 17.

### 1.2 Key Features

**Implemented:**
- 4-step wizard-based asset creation workflow
- Enhanced location hierarchy with 5 levels
- Automatic Asset ID generation in FHC format
- Category-specific attribute capture
- Bulk upload via CSV/Excel
- QR code generation for physical tagging
- Asset details comprehensive view
- Location templates for quick selection
- Session lock for bulk data entry
- Recent location shortcuts
- Location depth rules by asset category

**Not Implemented:**
- Asset edit modal (uses create modal in edit mode)
- Asset deletion workflow (soft delete only via API)
- Asset archival and restoration
- Advanced search and filtering
- Asset relationship tracking (parent/child assets)

### 1.3 User Access

**Can Create Assets:**
- Asset Officers
- Division Admins
- Super Admins

**Can View Assets:**
- All authenticated users

**Can Edit/Delete Assets:**
- Asset Officers (edit only)
- Super Admins (edit and delete)

---

## 2. Asset Creation Workflow

### 2.1 Entry Point

**Page:** `/asset-register` → Redirects to `/asset-create`  
**Component:** Previously `AssetCreateModal`, now dedicated page  
**Trigger:** "Register New Asset" button (top-right of page)

### 2.2 4-Step Wizard

#### **Step 1: Basic Information**

**Purpose:** Capture fundamental asset details and acquisition information.

**Required Fields:**
- Asset Name (text, max 200 chars)
- Category (dropdown)
  - Building
  - Vehicle
  - Land
  - IT Equipment
  - Furniture
  - Building System
- Acquisition Cost Amount (₦, decimal, min 0.01)
- Acquisition Cost Basis (enum)
  - Original Cost
  - Estimated Historical Cost
  - Fair Value at Recognition
  - Replacement Cost
  - Deemed Cost
- Acquisition Date (date, cannot be future)
- Acquisition Date Basis (enum)
  - Original Acquisition Date
  - Date of Recognition

**Business Rules:**
- If Date Basis = "Date of Recognition", acquisition date is auto-set to today and locked
- Depreciation start date automatically equals acquisition date per IPSAS 17
- Real-time contextual help text displays below each basis selection

**Validation:**
- All fields required
- Cost must be positive
- Date cannot be future
- If "Date of Recognition" selected, date must equal today

**UI Features:**
- Info icons with tooltips explaining each basis option
- Color-coded alerts (blue for info, amber for warnings)
- Basis help text dynamically updates based on selection
- Date field automatically disabled when "Date of Recognition" selected

#### **Step 2: Location**

**Purpose:** Assign asset to a specific location within the organizational hierarchy.

**Location Selection Modes:**

**A. Template Mode (Recommended)** ✅ ENHANCED
- Quick selection from pre-configured location templates
- **NEW:** 15 pre-configured templates with realistic data
- **NEW:** Dropdowns populated from `/api/location-templates`
- **FIXED:** No longer jumps to manual mode after selection
- Templates show full path (e.g., "Nigeria > FCT > Abuja > FHC HQ > Block A > Floor 2 > Room 201")
- One-click selection applies entire location hierarchy
- Ideal for frequently-used locations

**B. Manual Mode** ✅ ENHANCED
- Progressive disclosure: fields appear only when parent is selected
- **NEW:** Cascading dropdowns auto-populate based on parent selection
- **NEW:** useEffect hooks trigger data fetching on parent change
- **FIXED:** Premises dropdown now shows data when context node selected
- **FIXED:** Building dropdown now shows data when premises selected
- 5-level hierarchy:
  1. Context Node (Division/Department) *Required
  2. Premises (Site/Facility) *Required - **NOW FUNCTIONAL**
  3. Building (Optional unless required by asset class) - **NOW FUNCTIONAL**
  4. Floor (Optional unless required by asset class)
  5. Room/Space (Optional unless required by asset class)

#### **Step 3: Category-Specific Attributes**

**Purpose:** Capture metadata unique to each asset category.

**Attribute Definitions by Category:**

| Category | Attributes |
|----------|-----------|
| **Vehicle** | Chassis Number, Registration Number, Engine Type, Fuel Type |
| **Building** | Land Size (sqm), Building Type, Number of Floors, Construction Year |
| **IT Equipment** | Serial Number, Brand, Model, Processor |
| **Land** | Total Area (sqm), Land Use Type, Survey Plan Ref, Boundary Status |
| **Furniture** | Material, Quantity, Upholstery Condition |
| **Building System** | System Type, Manufacturer, Installation Date, Warranty Expiry |

**Storage:** All attributes stored in JSON column `attributes` in `assets` table

**UI:** 2-column grid layout, all fields optional

**Extensibility:** New attributes can be added by updating `categoryAttributes` object in component without backend changes

#### **Step 4: Assignment & QR Code**

**Purpose:** Assign custodian and preview QR code.

**Fields:**
- Custodian *Required (dropdown)
  - Mr. Olawale Johnson
  - Ms. Chioma Okafor
  - Mr. Emeka Nwosu
  - Ms. Zainab Ahmed
  - Mr. Ibrahim Adeyemi

**QR Code:**
- Placeholder displayed during creation
- Actual QR code generated upon submission
- QR links to: `/asset-details?id={ASSET_ID}`
- Generated using GoQR.me API with HIGH error correction
- Size: 100×100 pixels with 2-module quiet zone
- Encoded in base64 for storage

**Note:** Custodian list is currently hardcoded. Production should fetch from database or Admin → Lookup Values.

### 2.3 Preview & Submission

**Preview Modal:**
- Triggered by "Create Asset" button on Step 4
- Shows complete summary:
  - Basic Info (name, category, cost, date with bases)
  - Location (full resolved path)
  - Attributes (all non-empty values)
  - Assignment (custodian)
- "Edit" button returns to wizard
- **"Confirm & Create Asset" button** ✅ ACTIVATED
  - **NEW:** Loading state with spinner during submission
  - **NEW:** Button disabled during processing
  - **NEW:** Error messages displayed to user
  - **NEW:** Success toast and redirect to asset register

**Submission Process:**
1. Extract `divisionCode` from selected Context Node
2. Determine asset class code from category
3. POST to `/api/assets` with full payload
4. Backend generates Asset ID via stored procedure
5. Backend generates QR code
6. Asset saved with status = "REGISTERED"
7. Success toast displayed
8. Asset list refreshes
9. **NEW:** Redirects to `/asset-register`

---

## 3. Enhanced Location Hierarchy

### 3.1 Hierarchy Structure

**5 Levels:**

```
Level 1: CONTEXT NODE (Division/Department)
    ├─ Contains: Division code, Division name
    ├─ Example: "FHC Abuja Division" (ABJ01)
    └─ Required: YES (always)

Level 2: PREMISES (Site/Facility)
    ├─ Contains: Premises name, Premises type
    ├─ Types: COURT, RESIDENCE, GUEST_HOUSE, WAREHOUSE, ANNEX, OTHER
    ├─ Example: "Main Court Building" (COURT)
    └─ Required: YES (always)

Level 3: BUILDING (Optional)
    ├─ Contains: Building name
    ├─ Example: "Block A"
    └─ Required: Depends on asset category rules

Level 4: FLOOR (Optional)
    ├─ Contains: Floor name/number
    ├─ Example: "Floor 2", "Ground Floor"
    └─ Required: Depends on asset category rules

Level 5: ROOM/SPACE (Optional)
    ├─ Contains: Room number/name
    ├─ Example: "Room 201", "Registry Office"
    └─ Required: Depends on asset category rules
```

### 3.2 Location Templates

**Purpose:** Quick-apply frequently-used locations

**Structure:**
- Template Name (e.g., "Abuja Registry Office")
- Full hierarchy captured (Context → Premises → Building → Floor → Room)
- One-click application of entire location

**Management:**
- Admin → Location Templates tab
- Create, Edit, Delete operations
- Shows full path in list view

**Database Tables:**
- `location_template`: Template metadata
- `location_template_nodes`: Node references

**Usage in Asset Creation:**
- "Template" mode button
- Dropdown shows all available templates
- Selection auto-populates all location fields
- Can switch to "Manual" mode to customize

### 3.3 Location Depth Rules

**Purpose:** Enforce minimum location specificity per asset category

**Configuration:** Admin → Location Rules tab

**Depth Options:**
- CONTEXT_ONLY: Division/Department sufficient
- PREMISES: Must include Site/Facility
- BUILDING: Must include Building level
- FLOOR: Must include Floor level
- ROOM: Must include Room/Space level

**Example Rules:**
- Land assets: PREMISES (don't need room-level detail)
- IT Equipment: ROOM (need specific location for tracking)
- Vehicles: PREMISES (stored at facility level)
- Furniture: ROOM or FLOOR (depends on mobility)

**Enforcement:**
- Validated on Step 2 before allowing progression
- Red error message displays if requirement not met
- Blue info box shows requirement for selected category

**Database Table:** `asset_location_rule`

**Columns:**
- category_id (FK to asset_categories)
- min_depth (enum)
- max_depth (enum, currently unused)
- require_premises_type (boolean)
- allowed_premises_types (JSON array)

### 3.4 Recent Locations Shortcuts

**Purpose:** Speed up data entry with frequently-used locations

**Display:** Top of Step 2, before mode selection

**Data Shown:**
- Location full path
- Usage frequency (e.g., "Used 5 times")
- Last used timestamp

**Behavior:**
- Click shortcut → auto-fills all location fields
- Tracked per user in `user_location_history` table
- Shows last 5 locations, sorted by frequency then recency
- Entries older than 24 hours auto-expire

**Tracking:**
- INSERT on asset creation with location
- UPDATE usage_count on repeated use
- DELETE entries older than 24 hours (cleanup job)

### 3.5 Session Lock Mode

**Purpose:** Lock location for bulk entry of assets in same location

**UI Elements:**
- "Lock Location" button (appears after location selected)
- Blue banner showing locked location
- "Unlock Location" button to release

**Behavior When Locked:**
- Location fields become read-only
- All new assets automatically use locked location
- Lock persists across multiple asset creations
- Lock stored in browser localStorage (per tab, not shared across tabs/devices)

**Storage Key:** `fams_session_locked_location`

**Storage Value:**
```json
{
  "locationNodeId": 25,
  "fullPath": "Nigeria > FCT > Abuja > FHC HQ > Block A > Floor 2 > Room 201"
}
```

**Lifecycle:**
- Activated: User clicks "Lock Location"
- Persists: Across page reloads within same tab
- Cleared: User clicks "Unlock Location" OR closes tab

### 3.6 Premises Types

**Purpose:** Differentiate facility types for reporting and filtering

**Types:**
- COURT: Courtroom buildings
- RESIDENCE: Staff housing
- GUEST_HOUSE: Visitor accommodation
- WAREHOUSE: Storage facilities
- ANNEX: Secondary buildings
- OTHER: Miscellaneous facilities

**Display:**
- Badge next to premises name in dropdowns
- Color-coded in location lists
- Filterable in reports

**Database:**
- Column: `premises_type` ENUM in `location_node` table
- Constraint: Only applies to PREMISES level nodes
- Validation: Trigger ensures type only set for premises

### 3.7 Context Defaults

**Purpose:** Auto-fill downstream location fields based on parent context

**Example:**
- Selecting "FHC Abuja Division" might auto-suggest "Main Court Building" as premises
- Configured per context node in Admin

**Database Table:** `location_context_defaults`

**Columns:**
- context_node_id (FK)
- default_premises_node_id (FK)
- default_building_node_id (FK, nullable)
- default_floor_node_id (FK, nullable)
- default_room_node_id (FK, nullable)

**Behavior:**
- On context selection, check for defaults
- Auto-populate suggested values (user can override)
- Optional feature, not required

**Current Status:** Backend API exists, frontend integration incomplete

---

## 4. Asset ID Generation System

### 4.1 ID Format

**Structure:** `FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}`

**Example:** `FHC-ABJ01-ITA-2025-000134`

**Components:**
- **FHC**: Institution code (Federal High Court) - Fixed
- **DIVISION**: Division code (e.g., ABJ01, LAG02) - From Context Node
- **CLASS**: Asset class code (3 letters) - Derived from category
- **YEAR**: Recognition year (YYYY) - From acquisition date
- **SEQUENCE**: Sequential number (6 digits, zero-padded) - Auto-incremented

### 4.2 Asset Class Codes

| Category | Code |
|----------|------|
| Land | LND |
| Buildings | BLD |
| Plant & Machinery | PLT |
| Equipment | EQP |
| Furniture | FUR |
| IT Assets | ITA |
| Motor Vehicles | VHC |

**Mapping Function:** `getAssetClassCodeFromCategory(category: string): string`

**Logic:**
- Matches category name to predefined class codes
- Case-insensitive keyword matching
- Defaults to "EQP" if no match found

### 4.3 Division Codes

**Source:** `division_code` field in Context Node (location_node table)

**Examples:**
- ABJ01: Abuja Division 1
- LAG01: Lagos Division 1
- LAG02: Lagos Division 2
- KAN01: Kano Division 1
- PHC01: Port Harcourt Division 1

**Requirements:**
- Must be alphanumeric
- Typically 5 characters (3 letters + 2 digits)
- Unique per division
- Case-sensitive

### 4.4 Sequence Generation

**Method:** Database stored procedure `sp_generate_asset_id()`

**Process:**
1. Accept division code, class code, and year as parameters
2. Query `asset_id_sequences` table for existing sequence
3. If exists, increment `current_sequence` by 1
4. If not exists, create new row with `current_sequence = 1`
5. Format sequence with zero-padding to 6 digits
6. Construct full Asset ID
7. Return Asset ID and sequence number via OUT parameters

**Concurrency:** Transaction-based with row-level locking to prevent duplicate sequences

**Table:** `asset_id_sequences`

**Schema:**
```sql
CREATE TABLE asset_id_sequences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  division_code VARCHAR(10) NOT NULL,
  asset_class_code VARCHAR(3) NOT NULL,
  recognition_year YEAR NOT NULL,
  current_sequence INT NOT NULL DEFAULT 0,
  UNIQUE KEY (division_code, asset_class_code, recognition_year)
);
```

### 4.5 ID Validation

**Function:** `validateAssetIdFormat(assetId: string): boolean`

**Pattern:** `/^FHC-[A-Z0-9]+-[A-Z]+-\d{4}-\d{6}$/`

**Validates:**
- Starts with "FHC-"
- Division code is alphanumeric
- Class code is 3 uppercase letters
- Year is 4 digits
- Sequence is 6 digits

### 4.6 ID Parsing

**Function:** `parseAssetId(assetId: string): AssetIdComponents | null`

**Returns:**
```typescript
{
  institutionCode: "FHC",
  divisionCode: "ABJ01",
  assetClassCode: "ITA",
  recognitionYear: 2025,
  sequenceNumber: 134
}
```

**Usage:** Reports, analytics, filtering by division/class/year

### 4.7 API Integration

**File:** `lib/asset-id-generator.ts`

**Functions:**
- `generateAssetId(divisionCode, assetClassCode, year?)`: Promise<GeneratedAssetId>
- `validateAssetIdFormat(assetId)`: boolean
- `parseAssetId(assetId)`: AssetIdComponents | null
- `getAssetClassCodeFromCategory(category)`: string

**Usage in API Routes:**
```typescript
// In POST /api/assets
const assetClassCode = getAssetClassCodeFromCategory(body.category)
const generatedId = await generateAssetId(body.divisionCode, assetClassCode)
const assetId = generatedId.assetId // "FHC-ABJ01-ITA-2025-000134"
```

---

## 5. Category-Specific Attributes

### 5.1 Purpose

Capture metadata specific to each asset category for enhanced tracking and reporting.

### 5.2 Storage Mechanism

- JSON column `attributes` in assets table
- Flexible schema allows per-category customization
- No hard validation on attribute values

### 5.3 Attribute Definitions

**Vehicle:**
- Chassis Number
- Registration Number
- Engine Type
- Fuel Type

**Building:**
- Land Size (sqm)
- Building Type
- Number of Floors
- Construction Year

**IT Equipment:**
- Serial Number
- Brand
- Model
- Processor

**Land:**
- Total Area (sqm)
- Land Use Type
- Survey Plan Ref
- Boundary Status

**Furniture:**
- Material
- Quantity
- Upholstery Condition

**Building System:**
- System Type
- Manufacturer
- Installation Date
- Warranty Expiry

### 5.4 Extensibility

**Adding New Attributes:**
1. Update `categoryAttributes` object in `asset-create-modal.tsx`
2. Add attribute key to category array
3. No backend changes required
4. Immediately available in forms

**Example:**
```typescript
const categoryAttributes = {
  "IT Equipment": [
    "Serial Number", "Brand", "Model", 
    "Processor", "RAM", "Storage", 
    "Operating System",
    "Purchase Order Number" // <-- New attribute
  ]
}
```

### 5.5 Reporting

**Query Pattern:**
```sql
SELECT 
  asset_id,
  name,
  JSON_EXTRACT(attributes, '$.Brand') as brand,
  JSON_EXTRACT(attributes, '$.Model') as model
FROM assets
WHERE category = 'IT Equipment';
```

---

## 6. Bulk Upload Functionality

### 6.1 Overview

Bulk upload allows users to import multiple assets from CSV or Excel files.

### 6.2 Component

**File:** `components/asset-register/bulk-upload-modal.tsx`

**Trigger:** "Bulk Upload" button on Asset Register page

### 6.3 Workflow

**Step 1: Template Download**
- Blue info box with "Download Template" button
- Generates CSV with all required columns and sample data
- Template includes column headers with data type hints

**Step 2: File Upload**
- Drag-and-drop zone
- Or click to browse
- Accepts: .csv, .xlsx, .xls
- Max size: 10MB
- Max rows: 1000

**Step 3: Parsing & Validation**
- Client-side CSV parsing
- Row-by-row validation
- Returns: `{ success, data, errors, warnings }`

**Step 4: Preview**
- Component: `BulkUploadPreview`
- Shows summary:
  - Total rows
  - Valid rows (green)
  - Errors (red)
  - Warnings (yellow)
- Expandable error details with row numbers
- Option to "Upload different file"

**Step 5: Import**
- Button: "Import X Assets"
- Disabled if any errors
- Submits validated data to parent component
- Parent handles batch POST to `/api/assets`

### 6.4 CSV Template Format

**Required Columns:**
1. name
2. category
3. acquisition_cost
4. acquisition_cost_basis
5. acquisition_date
6. acquisition_date_basis
7. context_node_id
8. premises_node_id
9. location_node_id (optional)
10. custodian

**Optional Columns:**
- All category-specific attributes as additional columns

**Example Row:**
```csv
name,category,acquisition_cost,acquisition_cost_basis,acquisition_date,acquisition_date_basis,context_node_id,premises_node_id,custodian
HP EliteBook 840,IT Equipment,450000,ORIGINAL_COST,2024-05-15,ORIGINAL_ACQUISITION_DATE,5,10,Mr. Olawale Johnson
```

### 6.5 Validation Rules

**Per Row:**
- All required fields present
- Valid category from predefined list
- acquisition_cost is positive number
- acquisition_cost_basis is valid enum value
- acquisition_date is valid date, not future
- acquisition_date_basis is valid enum value
- context_node_id exists in location_node table
- premises_node_id exists and is child of context
- location_node_id exists and meets depth requirements

**Batch Level:**
- No duplicate names in same batch
- Total rows ≤ 1000

### 6.6 Error Handling

**Error Types:**
- Missing required field
- Invalid data type
- Invalid enum value
- Future date
- Non-existent location node
- Location depth requirement not met

**Error Display:**
- Row number and field name
- Clear error message
- Expandable error list in preview

**Partial Import:** Not supported - all rows must be valid

### 6.7 Success Flow

After preview confirmation:
1. Modal calls `onSubmit(validatedAssets)`
2. Parent component (`asset-register/page.tsx`) receives array
3. For each asset:
   - POST to `/api/assets`
   - Generate Asset ID
   - Generate QR code
4. Display success toast with count
5. Refresh asset list
6. Close modal

### 6.8 CSV Parser

**File:** `lib/csv-parser.ts`

**Key Functions:**
- `parseCSV(content)`: Parses CSV string, returns ParseResult
- `generateCSVTemplate()`: Creates template CSV string
- `validateRow(row, index)`: Validates single row

**Features:**
- Handles quoted fields
- Handles commas in values
- Trims whitespace
- Case-insensitive headers
- UTF-8 encoding support

---

## 7. Asset Details View

### 7.1 Overview

Comprehensive view of single asset with all details and related transactions.

**Route:** `/asset-details?id={ASSET_ID}`

**Access:** All authenticated users (read-only for most)

### 7.2 Header Section

**Asset Information:**
- Asset Name (large heading)
- Status badge (color-coded)
- Asset ID
- Category
- Custodian
- Condition

**Action Buttons:**

**Row 1: Quick Actions**
- Edit (if has permission)
- Print QR Code
- Reprint Label

**Row 2: Asset Operations**
- Revalue
- Transfer

**Row 3: Critical Actions**
- Dispose (red button)
- Delete (red button, Super Admin only)

### 7.3 Tabs

**General Tab**
- Acquisition details (cost, date, basis)
- Location (full path)
- Financial summary (NBV, depreciation)
- Category-specific attributes
- QR code image

**Depreciation Tab**
- Depreciation method
- Useful life
- Residual value
- Annual depreciation
- Accumulated depreciation
- Net book value
- Depreciation schedule table

**History Tab**
- Timeline of all transactions:
  - Creation
  - Transfers
  - **NEW:** Revaluations (fetched from API)
  - Disposals
  - Verifications
  - Edits
- Each entry shows: date, action, user, details
- **ENHANCED:** Now fetches real data from transaction APIs

**Revaluation Tab** ✅ NEW
- **NEW FEATURE:** Dedicated tab for asset revaluation history
- Displays all revaluations for the specific asset
- Fetched from `/api/revaluations?assetId={id}`
- **Fields Displayed:**
  - Current Value vs Previous Value
  - Valuation Change (absolute and percentage)
  - Revaluation Date
  - Valuer Name
  - Status (Pending, Approved, Rejected)
  - Revaluation Method
  - Notes/Justification
- **Visual Elements:**
  - Value change indicators (up/down arrows)
  - Status badges (color-coded)
  - Empty state when no revaluations exist
- **Actions:**
  - View full revaluation details
  - Link to revaluation review page

**Maintenance Tab**
- Service history
- Scheduled maintenance
- Maintenance costs
- Service providers
- Warranty information

### 7.4 QR Code Preview Modal

**Trigger:** "Print QR Code" button

**Display:**
- Modal title: "QR Code Label Preview"
- Subtitle: "This is exactly how the label will appear when printed (4cm × 4.5cm)"
- Label preview (scaled 4x for visibility):
  - Header: "PROPERTY OF THE FEDERAL HIGH COURT OF NIGERIA"
  - QR code (centered, large, scannable)
  - Asset ID (human-readable)
  - Division code
  - Truncated asset name
  - "DO NOT REMOVE" warning
- Print instructions (collapsible)
- Actions: "Close" and "Print Label"

**Print Specifications:**
- Label size: 4cm × 4.5cm
- QR size: 100×100 pixels with 2-module quiet zone
- QR error correction: High (30%)
- QR links to: `/asset-details?id={ASSET_ID}`
- Print media: Durable adhesive label paper

### 7.5 Data Loading

**API Call:** GET `/api/assets?id={ASSET_ID}`

**States:**
- Loading: Skeleton placeholders
- Error: "Asset Not Found" message with "Return to Dashboard" button
- Success: Renders full asset details

**Error Handling:**
- 404: Asset not found
- 403: Insufficient permissions
- 500: Server error

---

## 8. API Contracts

### 8.1 GET /api/assets

**Purpose:** Fetch paginated list of assets or single asset by ID

**Query Parameters:**
- `id` (string, optional): Fetch single asset
- `page` (number, default: 1): Page number
- `limit` (number, default: 10): Items per page
- `search` (string, optional): Search by name or ID
- `category` (string, optional): Filter by category
- `location` (string, optional): Filter by location
- `status` (string, optional): Filter by status

**Response (List):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ASSET-00001",
      "assetId": "FHC-ABJ01-ITA-2025-000134",
      "name": "HP EliteBook 840",
      "category": "IT Equipment",
      "acquisitionCost": 450000,
      "acquisitionCostBasis": "ORIGINAL_COST",
      "acquisitionDate": "2024-05-15",
      "acquisitionDateBasis": "ORIGINAL_ACQUISITION_DATE",
      "depreciationStartDate": "2024-05-15",
      "accumulatedDepreciation": 75000,
      "netBookValue": 375000,
      "location": "FHC Abuja - Floor 2",
      "location_context": {
        "context_node_id": 5,
        "context_node_name": "FHC Abuja Division",
        "premises_node_id": 10,
        "premises_node_name": "Main Court Building",
        "premises_type": "COURT",
        "location_node_id": 25,
        "location_node_name": "Room 201",
        "full_path": "Nigeria > FCT > Abuja > FHC HQ > Block A > Floor 2 > Room 201"
      },
      "custodian": "Mr. Olawale Johnson",
      "status": "ACTIVE",
      "condition": "Good",
      "qrCode": "https://api.qrserver.com/...",
      "createdAt": "2024-05-15T10:30:00Z",
      "updatedAt": "2024-12-17T08:15:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

**Response (Single):**
```json
{
  "success": true,
  "data": {
    // Same structure as array item above
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "FETCH_ERROR",
    "message": "Failed to fetch assets"
  }
}
```

### 8.2 POST /api/assets

**Purpose:** Create new asset

**Request Body:**
```json
{
  "name": "HP EliteBook 840",
  "category": "IT Equipment",
  "acquisitionCost": 450000,
  "acquisitionCostBasis": "ORIGINAL_COST",
  "acquisitionDate": "2024-05-15",
  "acquisitionDateBasis": "ORIGINAL_ACQUISITION_DATE",
  "depreciationStartDate": "2024-05-15",
  "divisionCode": "ABJ01",
  "context_node_id": 5,
  "premises_node_id": 10,
  "location_node_id": 25,
  "custodian": "Mr. Olawale Johnson",
  "status": "REGISTERED",
  "condition": "Good",
  "attributes": {
    "Brand": "HP",
    "Model": "EliteBook 840",
    "Serial Number": "5CD9234567"
  }
}
```

**Required Fields:**
- name, category, acquisitionCost, acquisitionCostBasis
- acquisitionDate, acquisitionDateBasis, divisionCode
- context_node_id, premises_node_id
- custodian

**Validation:**
- acquisitionCostBasis must be valid enum
- acquisitionDateBasis must be valid enum
- If DATE_OF_RECOGNITION, acquisitionDate must equal today
- Location depth requirements validated per asset class
- depreciationStartDate must equal acquisitionDate

**Response:**
```json
{
  "success": true,
  "data": {
    "asset": {
      // Full asset object with generated assetId
      "id": "ASSET-00001",
      "assetId": "FHC-ABJ01-ITA-2025-000134",
      // ... all other fields
    },
    "qrCode": "data:image/png;base64,..."
  },
  "message": "Asset registered successfully"
}
```

**Error Responses:**
- 400: Validation error (missing field, invalid enum, date mismatch, location depth not met)
- 500: Server error

### 8.3 PUT /api/assets/[id]

**Purpose:** Update existing asset

**Request Body:** Same as POST (partial updates allowed)

**Response:** Same as POST

**Restrictions:**
- Cannot change assetId
- Cannot change divisionCode
- Cannot change assetClassCode
- Cannot change recognitionYear

### 8.4 DELETE /api/assets/[id]

**Purpose:** Soft delete asset (sets status=DELETED)

**Response:**
```json
{
  "success": true,
  "message": "Asset deleted successfully"
}
```

**Restrictions:** Super Admin only

---

## 9. Data Validation

### 9.1 Validation Library

**File:** `lib/validation.ts`

**Library:** Zod

**Schemas:**
- AssetSchema: Complete asset validation
- AssetUpdateSchema: Partial asset validation

### 9.2 Asset Schema Validation

**Zod Schema:**
```typescript
const AssetSchema = z.object({
  asset_name: z.string().min(1).max(200),
  asset_id: z.string().min(1).max(50).optional(),
  category_id: z.number().int().positive(),
  acquisition_cost: z.number().positive("Cost must be greater than 0"),
  acquisition_cost_basis: z.enum([
    "ORIGINAL_COST",
    "ESTIMATED_HISTORICAL_COST",
    "FAIR_VALUE_AT_RECOGNITION",
    "REPLACEMENT_COST",
    "DEEMED_COST"
  ]),
  acquisition_date: z.date().or(z.string()),
  acquisition_date_basis: z.enum([
    "ORIGINAL_ACQUISITION_DATE",
    "DATE_OF_RECOGNITION"
  ]),
  // ... other fields
})
.refine((data) => data.depreciation_start_date === data.acquisition_date, {
  message: "Depreciation start date must equal acquisition date per IPSAS 17",
  path: ["depreciation_start_date"]
})
.refine((data) => {
  if (data.acquisition_date_basis === "DATE_OF_RECOGNITION") {
    const acqDate = new Date(data.acquisition_date)
    const today = new Date()
    return acqDate.getTime() === today.getTime()
  }
  return true
}, {
  message: "When date basis is DATE_OF_RECOGNITION, acquisition date must be today",
  path: ["acquisition_date"]
})
```

### 9.3 Location Depth Validation

**Function:** `validateLocationDepth(assetClass, locationNodeId, premisesNodeId, contextNodeId)`

**Process:**
1. Fetch location rule for asset class
2. Check if provided location meets minimum depth
3. Return `{ valid: boolean, error?: string }`

**Implementation:**
- Frontend: Called before form submission
- Backend: Called in POST/PUT handlers

### 9.4 Frontend Validation

**Timing:**
- Real-time: On field blur
- Submit: Before preview modal
- Final: Before API call

**Display:**
- Inline error messages (red text below field)
- Disabled submit button
- Toast notifications for critical errors

### 9.5 Backend Validation

**Timing:** On every POST/PUT request

**Process:**
1. Validate required fields present
2. Validate enum values
3. Validate data types
4. Validate business rules (date basis, location depth)
5. Return 400 with detailed error if invalid

**Error Format:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Missing required field: acquisitionCostBasis"
  }
}
```

---

## 10. Known Limitations

### 10.1 Mock Data Dependencies

**Current State:**
- Custodian list is hardcoded in modal
- Location nodes may be incomplete in database
- Asset API uses mock data for GET requests (production should use real DB)

**Impact:** Limited testing with production-scale data

**Mitigation:** Admin → Lookup Values to add custodians; run location seed script

### 10.2 Location Node Seeding

**Issue:** `location_node` table may be empty or incomplete

**Resolution:** Run `database/location-nodes-seed.sql` to populate:
- 5 divisions
- 8 premises
- 15+ rooms

**Impact:** Location dropdowns won't populate without seed data

### 10.3 Asset ID Sequence Gaps

**Issue:** DRAFT assets don't consume sequence numbers, but rejected assets might

**Design Choice:** Sequences may have gaps to ensure uniqueness

**Impact:** Non-sequential Asset IDs (acceptable per requirements)

### 10.4 Bulk Upload Validation

**Limitation:** Cannot validate location node existence client-side

**Workaround:** Backend validation on import catches errors

**Impact:** Users see errors after attempting import

### 10.5 QR Code Generation Latency

**Issue:** QR code generation adds ~500ms to asset creation

**Impact:** Slight delay on form submission

**Mitigation:** Generate QR codes asynchronously (future enhancement)

### 10.6 Edit vs. Create Mode

**Issue:** Asset Edit Modal not implemented as separate component

**Current:** Asset Create Modal used with `mode="edit"` prop

**Impact:** Some edit-specific UI elements missing

**Workaround:** Create modal adequately handles edits

### 10.7 Category Attributes Extensibility

**Issue:** Adding new categories requires code changes

**Current:** Categories hardcoded in modal component

**Future:** Move to database configuration

### 10.8 Location Session Lock Persistence

**Issue:** Session lock stored in browser localStorage

**Impact:** Lock not shared across tabs/devices

**Design:** Intentional per UX requirements

### 10.9 No Partial Bulk Import

**Issue:** All rows must be valid to import

**Impact:** One error blocks entire import

**Workaround:** Fix errors and re-upload

### 10.10 Depreciation Auto-Calculation

**Issue:** Depreciation not auto-calculated on asset creation

**Current:** Calculated by scheduled batch job

**Impact:** NBV shows as 0 immediately after creation

**Timing:** First depreciation run occurs month-end

---

## Appendices

### A. File Locations

**Components:**
- `components/asset-register/asset-create-modal.tsx`
- `components/asset-register/bulk-upload-modal.tsx`
- `components/asset-register/bulk-upload-preview.tsx`
- `components/asset-register/asset-table.tsx`
- `components/asset-details/asset-general-tab.tsx`
- `components/asset-details/asset-depreciation-tab.tsx`
- `components/asset-details/asset-history-tab.tsx`
- `components/asset-details/asset-maintenance-tab.tsx`
- `components/location/recent-locations-shortcuts.tsx`

**API Routes:**
- `app/api/assets/route.ts`
- `app/api/assets/[id]/route.ts`
- `app/api/assets/[id]/qr-code/route.ts`
- `app/api/location-nodes/route.ts`
- `app/api/location-nodes/[id]/path/route.ts`
- `app/api/location-nodes/[id]/context/route.ts`
- `app/api/location-templates/route.ts`
- `app/api/location-rules/route.ts`
- `app/api/location-history/recent/route.ts`

**Libraries:**
- `lib/asset-id-generator.ts`
- `lib/validation.ts`
- `lib/csv-parser.ts`
- `lib/qr-code-generator.ts`

**Documentation:**
- `docs/LOCATION_TEMPLATES.md`
- `docs/LOCATION_DEPTH_RULES.md`
- `docs/LOCATION_SESSION_LOCK.md`

### B. Database Tables

**Core:**
- `assets`
- `asset_categories`
- `custodians`

**Location:**
- `location_node`
- `location_template`
- `location_template_nodes`
- `asset_location_rule`
- `location_context_defaults`
- `user_location_history`

### C. Environment Variables

None required for core asset management (uses app-level DB connection)

---

**End of Step 2: Core Asset Management Module**

---
