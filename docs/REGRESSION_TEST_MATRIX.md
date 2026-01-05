# Regression Checklist & Test Matrix
## Federal Assets Management System (FAMS)

**Version**: 1.0  
**Date**: December 2024  
**Purpose**: Validate all future changes against locked FRD specifications  
**Status**: Mandatory for all code changes

---

## How to Use This Checklist

**Before ANY code change:**
1. Identify which sections of this matrix are affected by your change
2. Run ALL tests in those sections
3. Document PASS/FAIL results
4. If any test FAILS, the change violates the locked FRD and MUST NOT proceed without Product Owner approval

**Test Result Codes:**
- ✅ PASS - Behavior matches expected result
- ❌ FAIL - Behavior does not match expected result
- ⚠️ PARTIAL - Behavior partially matches (document deviation)
- 🔒 LOCKED - Test validates a Lock Point (failure is critical)

---

## Section 1: Asset Creation & Registration

### Test Suite 1.1: Basic Asset Creation

#### TC-1.1.1: Create Asset with REGISTERED Status 🔒
**Lock Point**: LP-001 (Asset ID Format)  
**FRD Reference**: Step 2, BR-ID-001

**Preconditions:**
- User is authenticated
- User has Create Asset permission
- Database contains location nodes

**Action:**
1. Open Asset Create Modal
2. Complete Step 1: Select category "IT Equipment"
3. Complete Step 2: Enter name "Dell Laptop", acquisition cost "500000", acquisition date "2024-01-15"
4. Complete Step 3: Select location (Context: Division, Premises: Building, Location: Room)
5. Complete Step 4: Enter custodian name
6. Set status to "REGISTERED"
7. Submit form

**Expected Result:**
- Asset ID generated in format: `FHC-{DIV}-{CLASS}-{YEAR}-{SEQ}`
- Example: `FHC-ABJ01-ITA-2025-000001`
- Asset saved to database with status = REGISTERED
- QR code generated and stored
- Success notification displayed
- User redirected to asset details page

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.1.2: Create Asset with DRAFT Status
**FRD Reference**: Step 2, BR-STATUS-001

**Preconditions:**
- User is authenticated
- User has Create Asset permission

**Action:**
1. Open Asset Create Modal
2. Complete Steps 1-4 (same as TC-1.1.1)
3. Set status to "DRAFT"
4. Submit form

**Expected Result:**
- Asset saved WITHOUT Asset ID (assetId field is NULL)
- No QR code generated
- Status = DRAFT
- Asset visible only to creator
- Success notification displayed

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.1.3: Validate Acquisition Cost Basis Enum 🔒
**Lock Point**: LP-007 (Acquisition Basis Values)  
**FRD Reference**: Step 2, BR-BASIS-001

**Preconditions:**
- User is on Step 2 of Asset Create Modal

**Action:**
1. Click on "Acquisition Cost Basis" dropdown
2. Observe available options

**Expected Result:**
Dropdown contains EXACTLY these 5 options:
1. ORIGINAL_COST
2. ESTIMATED_HISTORICAL_COST
3. FAIR_VALUE_AT_RECOGNITION
4. REPLACEMENT_COST
5. DEEMED_COST

No other values allowed.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.1.4: Validate Acquisition Date Basis Enum 🔒
**Lock Point**: LP-007 (Acquisition Basis Values)  
**FRD Reference**: Step 2, BR-BASIS-002

**Preconditions:**
- User is on Step 2 of Asset Create Modal

**Action:**
1. Click on "Acquisition Date Basis" dropdown
2. Observe available options

**Expected Result:**
Dropdown contains EXACTLY these 2 options:
1. ORIGINAL_ACQUISITION_DATE
2. DATE_OF_RECOGNITION

No other values allowed.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.1.5: Validate DATE_OF_RECOGNITION Rule 🔒
**Lock Point**: LP-007 (Acquisition Basis Values)  
**FRD Reference**: Step 2, BR-BASIS-003

**Preconditions:**
- User is on Step 2 of Asset Create Modal

**Action:**
1. Select "DATE_OF_RECOGNITION" from Acquisition Date Basis dropdown
2. Attempt to select any date OTHER than today
3. Submit form

**Expected Result:**
- Frontend validation error: "When date basis is DATE_OF_RECOGNITION, acquisition date must be today"
- Date field automatically set to today's date
- Cannot submit with different date

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.1.6: Validate Future Date Prevention
**FRD Reference**: Step 2, BR-DATE-001

**Preconditions:**
- User is on Step 2 of Asset Create Modal

**Action:**
1. Select "ORIGINAL_ACQUISITION_DATE" from Acquisition Date Basis dropdown
2. Enter a date in the future (e.g., tomorrow)
3. Submit form

**Expected Result:**
- Frontend validation error: "Historical acquisition date cannot be in the future"
- Form submission blocked
- Error message displayed below date field

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.1.7: Validate Depreciation Start Date Equals Acquisition Date 🔒
**Lock Point**: LP-008 (Depreciation Start Date = Acquisition Date per IPSAS 17)  
**FRD Reference**: Step 2, BR-DEPRECIATION-001

**Preconditions:**
- User is on Step 2 of Asset Create Modal

**Action:**
1. Enter acquisition date "2024-01-15"
2. Observe depreciation start date field

**Expected Result:**
- Depreciation start date field automatically set to "2024-01-15"
- Field is read-only or disabled
- Cannot be changed to different date
- Validation enforces: depreciation_start_date === acquisition_date

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 1.2: Category-Specific Attributes

#### TC-1.2.1: IT Equipment Attributes
**FRD Reference**: Step 2, Section 2.4

**Preconditions:**
- User is on Step 1 of Asset Create Modal

**Action:**
1. Select category "IT Equipment"
2. Observe attribute fields in form

**Expected Result:**
Form displays EXACTLY these attribute fields:
- Make (text input)
- Model (text input)
- Serial Number (text input)
- Processor (text input)
- RAM (text input)
- Storage (text input)
- Operating System (text input)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.2.2: Furniture Attributes
**FRD Reference**: Step 2, Section 2.4

**Preconditions:**
- User is on Step 1 of Asset Create Modal

**Action:**
1. Select category "Furniture"
2. Observe attribute fields in form

**Expected Result:**
Form displays EXACTLY these attribute fields:
- Material (text input)
- Color (text input)
- Dimensions (text input)
- Manufacturer (text input)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.2.3: Motor Vehicles Attributes
**FRD Reference**: Step 2, Section 2.4

**Preconditions:**
- User is on Step 1 of Asset Create Modal

**Action:**
1. Select category "Motor Vehicles"
2. Observe attribute fields in form

**Expected Result:**
Form displays EXACTLY these attribute fields:
- Make (text input)
- Model (text input)
- Year (text input)
- Registration Number (text input)
- Engine Number (text input)
- Chassis Number (text input)
- Color (text input)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 1.3: Asset Editing

#### TC-1.3.1: Edit Asset - Cannot Change Asset ID 🔒
**Lock Point**: LP-001 (Asset ID Immutability)  
**FRD Reference**: Step 2, BR-EDIT-001

**Preconditions:**
- Asset exists with Asset ID "FHC-ABJ01-ITA-2025-000001"
- User has Edit Asset permission

**Action:**
1. Open asset details page
2. Click "Edit" button
3. Observe Asset ID field

**Expected Result:**
- Asset ID field is read-only or disabled
- Asset ID cannot be edited via UI
- Backend API rejects any attempt to change assetId field
- If attempted via API: Return 400 error "Asset ID cannot be changed"

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.3.2: Edit Asset - Cannot Change Division Code 🔒
**Lock Point**: LP-001 (Asset ID Immutability)  
**FRD Reference**: Step 2, BR-EDIT-002

**Preconditions:**
- Asset exists with Division Code "ABJ01"
- User has Edit Asset permission

**Action:**
1. Open asset for editing
2. Attempt to change division code (via location change)
3. Submit changes

**Expected Result:**
- Division code change is rejected
- Backend API validates: new location must have same division as original
- Error message: "Cannot change asset division after registration"

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-1.3.3: Edit Asset - Cannot Change Asset Class Code 🔒
**Lock Point**: LP-001 (Asset ID Immutability)  
**FRD Reference**: Step 2, BR-EDIT-003

**Preconditions:**
- Asset exists with Asset Class Code "ITA" (IT Equipment)
- User has Edit Asset permission

**Action:**
1. Open asset for editing
2. Attempt to change category from "IT Equipment" to "Furniture"
3. Submit changes

**Expected Result:**
- Category change is rejected
- Error message: "Cannot change asset category after registration"
- Backend validates asset class code remains unchanged

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 2: Location Selection & Resolution

### Test Suite 2.1: Location Hierarchy Validation

#### TC-2.1.1: Validate 5-Level Location Hierarchy 🔒
**Lock Point**: LP-002 (Location Hierarchy Structure)  
**FRD Reference**: Step 3, BR-HIERARCHY-001

**Preconditions:**
- Database contains location nodes at all 5 levels

**Action:**
1. Open Asset Create Modal, navigate to Step 3
2. Observe location selection dropdowns

**Expected Result:**
System displays EXACTLY 5 levels in this order:
1. COUNTRY (e.g., Nigeria)
2. STATE (e.g., FCT)
3. LOCALITY (e.g., Abuja)
4. PREMISES (e.g., FHC HQ Building)
5. BUILDING (e.g., Floor 2, Room 201)

Each level is child of previous level.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.1.2: Validate Location Depth for IT Equipment 🔒
**Lock Point**: LP-003 (Location Depth Requirements)  
**FRD Reference**: Step 3, BR-DEPTH-001

**Preconditions:**
- User is creating asset with category "IT Equipment"
- Database contains location rules

**Action:**
1. Select category "IT Equipment"
2. Navigate to Step 3 (Location)
3. Select Context (Level 1-3) and Premises (Level 4)
4. Do NOT select Building/Room (Level 5)
5. Attempt to submit

**Expected Result:**
- Frontend validation error: "IT Equipment requires location at ROOM level (depth 5)"
- Submit button disabled
- Error displayed in location section
- Cannot proceed to Step 4

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.1.3: Validate Location Depth for Furniture 🔒
**Lock Point**: LP-003 (Location Depth Requirements)  
**FRD Reference**: Step 3, BR-DEPTH-002

**Preconditions:**
- User is creating asset with category "Furniture"

**Action:**
1. Select category "Furniture"
2. Navigate to Step 3 (Location)
3. Select Context (Levels 1-3) and Premises (Level 4)
4. Do NOT select Building (Level 5)
5. Attempt to proceed

**Expected Result:**
- Validation PASSES
- Furniture requires minimum depth of BUILDING (Level 4)
- Can proceed to Step 4
- Location is considered valid

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.1.4: Validate Location Depth for Land 🔒
**Lock Point**: LP-003 (Location Depth Requirements)  
**FRD Reference**: Step 3, BR-DEPTH-003

**Preconditions:**
- User is creating asset with category "Land"

**Action:**
1. Select category "Land"
2. Navigate to Step 3 (Location)
3. Select only Context (Levels 1-3) and Premises (Level 4)
4. Attempt to proceed

**Expected Result:**
- Validation PASSES
- Land requires minimum depth of PREMISES (Level 4)
- Can proceed to Step 4
- Location is considered valid

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.1.5: Validate Premises Type Constraint - COURT
**FRD Reference**: Step 3, BR-PREMISES-TYPE-001

**Preconditions:**
- User is creating asset with category "IT Equipment"
- Database contains premises with type "COURT"

**Action:**
1. Select category "IT Equipment"
2. Select Context and Premises with type = "COURT"
3. Select Building/Room under that Premises
4. Submit form

**Expected Result:**
- Location validation PASSES
- IT Equipment allowed in COURT premises
- Asset created successfully
- Location context stored correctly

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.1.6: Validate Premises Type Constraint - QUARTERS
**FRD Reference**: Step 3, BR-PREMISES-TYPE-002

**Preconditions:**
- User is creating asset with category "Furniture"
- Database contains premises with type "QUARTERS"

**Action:**
1. Select category "Furniture"
2. Select Context and Premises with type = "QUARTERS"
3. Select Building under that Premises
4. Submit form

**Expected Result:**
- Location validation PASSES
- Furniture allowed in QUARTERS premises
- Asset created successfully
- Location context stored correctly

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 2.2: Location Context Resolution

#### TC-2.2.1: Auto-Populate Division Code from Context 🔒
**Lock Point**: LP-002 (Location Hierarchy Structure)  
**FRD Reference**: Step 3, BR-CONTEXT-001

**Preconditions:**
- Database contains location context defaults
- Context node "FHC Abuja Division" has division_code = "ABJ01"

**Action:**
1. Open Asset Create Modal
2. Navigate to Step 3
3. Select Context: "FHC Abuja Division"
4. Observe division code field

**Expected Result:**
- Division code automatically populated with "ABJ01"
- Field is read-only
- Value derived from context node's division_code
- User cannot manually edit division code

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.2.2: Validate Parent-Child Relationship
**FRD Reference**: Step 3, BR-HIERARCHY-002

**Preconditions:**
- Database contains proper location hierarchy
- "Floor 2" is child of "FHC HQ Building"
- "FHC HQ Building" is child of "FHC Abuja Division"

**Action:**
1. Select Context: "FHC Abuja Division"
2. Select Premises: "FHC HQ Building"
3. Attempt to select Building: "Floor 5" (which is child of DIFFERENT premises)

**Expected Result:**
- "Floor 5" does NOT appear in Building dropdown
- Only valid children of "FHC HQ Building" shown
- Backend validates: premises_node_id is parent of location_node_id
- Error if invalid relationship: "Invalid location hierarchy"

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.2.3: Save Full Location Path
**FRD Reference**: Step 3, BR-STORAGE-001

**Preconditions:**
- User completes location selection for all 5 levels

**Action:**
1. Select: Nigeria > FCT > Abuja > FHC HQ > Floor 2 > Room 201
2. Submit asset

**Expected Result:**
Database stores:
- context_node_id = (ID for "Abuja")
- premises_node_id = (ID for "FHC HQ")
- location_node_id = (ID for "Room 201")
- Full path retrievable via API: "Nigeria > FCT > Abuja > FHC HQ > Floor 2 > Room 201"

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 2.3: User Location History

#### TC-2.3.1: Record Location Usage
**FRD Reference**: Step 3, BR-HISTORY-001

**Preconditions:**
- User is authenticated as User ID 5
- User has never used location "Room 201" before

**Action:**
1. Create asset with location "Room 201"
2. Query user_location_history table

**Expected Result:**
New row inserted:
- user_id = 5
- location_node_id = (ID for "Room 201")
- last_used_at = (current timestamp)
- use_count = 1

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-2.3.2: Display Recent Locations Shortcuts
**FRD Reference**: Step 3, BR-HISTORY-002

**Preconditions:**
- User has previously used locations: Room 201, Room 305, Room 410
- Most recent: Room 410 (used 5 minutes ago)

**Action:**
1. Open Asset Create Modal
2. Navigate to Step 3
3. Observe "Recent Locations" section

**Expected Result:**
- Recent Locations shortcuts displayed
- Shows last 5 used locations
- Ordered by most recent first: Room 410, Room 305, Room 201
- Clicking shortcut auto-populates all location fields

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 3: Asset ID Generation

### Test Suite 3.1: Asset ID Format Validation

#### TC-3.1.1: Validate Asset ID Format Structure 🔒
**Lock Point**: LP-001 (Asset ID Format)  
**FRD Reference**: Step 2, BR-ID-001

**Preconditions:**
- None

**Action:**
1. Create asset with:
   - Institution: FHC
   - Division: ABJ01
   - Category: IT Equipment (class code: ITA)
   - Year: 2025
2. Observe generated Asset ID

**Expected Result:**
Asset ID format: `FHC-ABJ01-ITA-2025-NNNNNN`
Where:
- FHC = Institution Code (hardcoded)
- ABJ01 = Division Code
- ITA = Asset Class Code
- 2025 = Recognition Year
- NNNNNN = 6-digit sequence (zero-padded)

Example: `FHC-ABJ01-ITA-2025-000001`

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-3.1.2: Validate Asset Class Code Mapping 🔒
**Lock Point**: LP-001 (Asset ID Format)  
**FRD Reference**: Step 2, BR-ID-002

**Preconditions:**
- None

**Action:**
Test each category and verify class code:
1. Land → LND
2. Buildings → BLD
3. Plant & Machinery → PLT
4. Equipment → EQP
5. Furniture → FUR
6. IT Equipment → ITA
7. Motor Vehicles → VHC

**Expected Result:**
Each category maps to correct 3-letter class code.
No other mappings allowed.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-3.1.3: Validate Sequence Number Uniqueness 🔒
**Lock Point**: LP-001 (Asset ID Format)  
**FRD Reference**: Step 2, BR-ID-003

**Preconditions:**
- Asset exists with ID: FHC-ABJ01-ITA-2025-000001

**Action:**
1. Create second asset with same division (ABJ01) and category (ITA) in 2025
2. Observe generated Asset ID

**Expected Result:**
- New Asset ID: FHC-ABJ01-ITA-2025-000002
- Sequence incremented by 1
- No duplicate Asset IDs
- Database constraint prevents duplicates

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-3.1.4: Validate Year Component Uses Recognition Year 🔒
**Lock Point**: LP-001 (Asset ID Format)  
**FRD Reference**: Step 2, BR-ID-004

**Preconditions:**
- Current date: 2025-03-15
- Creating asset with acquisition date: 2022-01-10 (historical)

**Action:**
1. Create asset with:
   - Acquisition date: 2022-01-10
   - Acquisition date basis: ORIGINAL_ACQUISITION_DATE
2. Observe generated Asset ID

**Expected Result:**
- Asset ID uses CURRENT year (2025), not acquisition year (2022)
- Format: FHC-ABJ01-ITA-2025-000001
- Recognition year = year asset was registered in system

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-3.1.5: Validate Sequence Scope per Division-Class-Year 🔒
**Lock Point**: LP-001 (Asset ID Format)  
**FRD Reference**: Step 2, BR-ID-005

**Preconditions:**
- Asset exists: FHC-ABJ01-ITA-2025-000001

**Action:**
Create three more assets:
1. Same division, same class, same year → ABJ01-ITA-2025
2. Different division, same class, same year → LAG01-ITA-2025
3. Same division, different class, same year → ABJ01-FUR-2025

**Expected Result:**
Generated IDs:
1. FHC-ABJ01-ITA-2025-000002 (sequence +1)
2. FHC-LAG01-ITA-2025-000001 (new sequence starts at 1)
3. FHC-ABJ01-FUR-2025-000001 (new sequence starts at 1)

Sequences are independent per division-class-year combination.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 3.2: Asset ID Parse & Validate

#### TC-3.2.1: Parse Valid Asset ID
**FRD Reference**: Step 2, BR-ID-006

**Preconditions:**
- None

**Action:**
Call parseAssetId("FHC-ABJ01-ITA-2025-000134")

**Expected Result:**
Returns object:
```javascript
{
  institutionCode: "FHC",
  divisionCode: "ABJ01",
  assetClassCode: "ITA",
  recognitionYear: 2025,
  sequenceNumber: 134
}
```

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-3.2.2: Reject Invalid Asset ID Format
**FRD Reference**: Step 2, BR-ID-007

**Preconditions:**
- None

**Action:**
Test validateAssetIdFormat() with invalid formats:
1. "FHC-ABJ01-ITA-2025" (missing sequence)
2. "ABJ01-ITA-2025-000001" (missing institution)
3. "FHC-ABJ01-2025-000001" (missing class code)
4. "FHC_ABJ01_ITA_2025_000001" (wrong delimiter)

**Expected Result:**
All return FALSE (invalid format).
Only format matching FHC-{DIV}-{CLASS}-{YEAR}-{SEQ} is valid.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 4: Bulk Upload Validation

### Test Suite 4.1: CSV Template & Parsing

#### TC-4.1.1: Generate CSV Template with Correct Columns
**FRD Reference**: Step 2, BR-BULK-001

**Preconditions:**
- User is on Asset Register page

**Action:**
1. Click "Bulk Upload" button
2. Click "Download Template" button
3. Open downloaded CSV file

**Expected Result:**
CSV contains EXACTLY these columns (in order):
1. name
2. category
3. acquisition_cost
4. acquisition_cost_basis
5. acquisition_date
6. acquisition_date_basis
7. context_node_id
8. premises_node_id
9. location_node_id
10. custodian

Plus optional category-specific attribute columns.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-4.1.2: Validate Required Fields Per Row
**FRD Reference**: Step 2, BR-BULK-002

**Preconditions:**
- User uploads CSV with 3 rows
- Row 2 is missing "acquisition_cost"

**Action:**
1. Upload CSV
2. Observe validation results

**Expected Result:**
- Row 1: Valid
- Row 2: Error - "Missing required field: acquisition_cost"
- Row 3: Valid
- Preview shows 2 valid, 1 error
- Import button disabled (cannot import with errors)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-4.1.3: Validate Enum Values in Bulk Upload
**FRD Reference**: Step 2, BR-BULK-003

**Preconditions:**
- User uploads CSV with row containing:
  - acquisition_cost_basis = "PURCHASE_PRICE" (invalid)

**Action:**
1. Upload CSV
2. Observe validation results

**Expected Result:**
- Row validation error: "Invalid acquisition_cost_basis. Must be one of: ORIGINAL_COST, ESTIMATED_HISTORICAL_COST, FAIR_VALUE_AT_RECOGNITION, REPLACEMENT_COST, DEEMED_COST"
- Row marked as invalid
- Import blocked

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-4.1.4: Validate Location Depth in Bulk Upload
**FRD Reference**: Step 2, BR-BULK-004

**Preconditions:**
- User uploads CSV with IT Equipment asset
- location_node_id points to BUILDING level (not ROOM)

**Action:**
1. Upload CSV
2. Observe validation results

**Expected Result:**
- Row validation error: "IT Equipment requires location at ROOM level (depth 5)"
- Row marked as invalid
- Import blocked

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-4.1.5: Validate Maximum 1000 Rows
**FRD Reference**: Step 2, BR-BULK-005

**Preconditions:**
- User has CSV file with 1500 rows

**Action:**
1. Attempt to upload CSV
2. Observe result

**Expected Result:**
- Upload rejected
- Error message: "Maximum 1000 rows allowed per upload"
- No parsing occurs

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 5: Asset Status & Lifecycle

### Test Suite 5.1: Status Transitions

#### TC-5.1.1: Validate DRAFT to REGISTERED Transition 🔒
**Lock Point**: LP-009 (Asset Status Transitions)  
**FRD Reference**: Step 2, BR-STATUS-002

**Preconditions:**
- Asset exists with status = DRAFT
- Asset has NO Asset ID

**Action:**
1. Edit asset
2. Change status from DRAFT to REGISTERED
3. Submit

**Expected Result:**
- Status updated to REGISTERED
- Asset ID generated (was previously NULL)
- QR code generated
- Transition is irreversible (cannot go back to DRAFT)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-5.1.2: Validate ACTIVE to DISPOSED Transition 🔒
**Lock Point**: LP-009 (Asset Status Transitions)  
**FRD Reference**: Step 5, BR-DISPOSAL-001

**Preconditions:**
- Asset exists with status = ACTIVE
- Disposal request approved

**Action:**
1. Complete disposal approval workflow
2. Finalize disposal
3. Observe asset status

**Expected Result:**
- Status changed to DISPOSED
- Asset removed from active register
- Depreciation stops
- Transition is irreversible (cannot return to ACTIVE)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-5.1.3: Prevent Invalid Status Transitions
**FRD Reference**: Step 2, BR-STATUS-003

**Preconditions:**
- Asset exists with status = DISPOSED

**Action:**
1. Attempt to change status from DISPOSED to ACTIVE via API
2. Send PUT request to /api/assets/[id]

**Expected Result:**
- Request rejected with 400 error
- Error message: "Invalid status transition: DISPOSED cannot transition to ACTIVE"
- Asset status unchanged

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 6: Verification & Physical Count

### Test Suite 6.1: Verification Exercise Creation

#### TC-6.1.1: Create Verification Exercise
**FRD Reference**: Step 4, BR-EXERCISE-001

**Preconditions:**
- User has permission to create verification exercises
- Assets exist in database

**Action:**
1. Navigate to Verification page
2. Click "Create Exercise"
3. Enter:
   - Name: "Q1 2025 Verification"
   - Scope: Division = Abuja
   - Team members: Select 2 users
   - Start date: 2025-04-01
   - End date: 2025-04-15
4. Submit

**Expected Result:**
- Exercise created with unique ID
- Status = IN_PROGRESS
- Assets in scope identified and counted
- Team members assigned
- Exercise visible in exercise list

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-6.1.2: Validate Exercise ID Format
**FRD Reference**: Step 4, BR-EXERCISE-002

**Preconditions:**
- Creating first verification exercise of 2025

**Action:**
1. Create verification exercise
2. Observe generated Exercise ID

**Expected Result:**
- Exercise ID format: VER-2025-NNNN
- Example: VER-2025-0001
- Sequence increments per year

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 6.2: Asset Scanning & Reconciliation

#### TC-6.2.1: Scan Asset QR Code - Match Found 🔒
**Lock Point**: LP-011 (Verification Reconciliation Logic)  
**FRD Reference**: Step 4, BR-SCAN-001

**Preconditions:**
- Verification exercise VER-2025-0001 is IN_PROGRESS
- Asset FHC-ABJ01-ITA-2025-000001 is in scope
- Asset has NOT been scanned yet

**Action:**
1. Open verification exercise page
2. Scan QR code for asset FHC-ABJ01-ITA-2025-000001
3. Observe result

**Expected Result:**
- Scan recorded in verification_scans table
- Asset status updated to "VERIFIED"
- Green success message: "Asset verified successfully"
- Asset count: Scanned count increments by 1
- Realtime update visible to all team members

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-6.2.2: Scan Asset QR Code - Not in Scope
**FRD Reference**: Step 4, BR-SCAN-002

**Preconditions:**
- Verification exercise VER-2025-0001 scope = Division "Abuja"
- Asset FHC-LAG01-ITA-2025-000001 belongs to Division "Lagos"

**Action:**
1. Open verification exercise VER-2025-0001
2. Scan QR code for asset FHC-LAG01-ITA-2025-000001
3. Observe result

**Expected Result:**
- Scan rejected
- Error message: "Asset not in exercise scope"
- No scan recorded
- Asset count unchanged

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-6.2.3: Detect Duplicate Scan
**FRD Reference**: Step 4, BR-SCAN-003

**Preconditions:**
- Asset FHC-ABJ01-ITA-2025-000001 already scanned in exercise

**Action:**
1. Scan same asset QR code again
2. Observe result

**Expected Result:**
- Duplicate detected
- Warning message: "Asset already verified in this exercise"
- New scan recorded with duplicate flag
- Asset count unchanged (not counted twice)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-6.2.4: Identify Missing Assets 🔒
**Lock Point**: LP-011 (Verification Reconciliation Logic)  
**FRD Reference**: Step 4, BR-RECONCILE-001

**Preconditions:**
- Exercise scope contains 100 assets
- Only 95 assets scanned
- Exercise end date reached

**Action:**
1. Close/finalize verification exercise
2. View reconciliation report

**Expected Result:**
- System identifies 5 missing assets
- Missing assets listed with Asset IDs
- Exception status: "NOT_FOUND"
- Missing assets flagged for investigation
- Assets marked with status MISSING (optional based on policy)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-6.2.5: Identify Surplus Assets 🔒
**Lock Point**: LP-011 (Verification Reconciliation Logic)  
**FRD Reference**: Step 4, BR-RECONCILE-002

**Preconditions:**
- Exercise scope contains 100 assets
- User scans 102 assets (2 not in database or not in scope)

**Action:**
1. During exercise, scan asset with Asset ID not in database
2. View reconciliation report

**Expected Result:**
- System identifies 2 surplus scans
- Surplus assets listed with scan details
- Exception status: "SURPLUS"
- Surplus assets flagged for investigation
- May indicate: wrong location, unregistered asset, or data error

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 6.3: Realtime Updates

#### TC-6.3.1: Realtime Scan Count Update 🔒
**Lock Point**: LP-012 (Realtime Verification Updates)  
**FRD Reference**: Step 4, BR-REALTIME-001

**Preconditions:**
- Two users (A and B) viewing same exercise page
- WebSocket connections established

**Action:**
1. User A scans an asset
2. Observe User B's screen (no manual refresh)

**Expected Result:**
- User B's screen updates automatically within 2 seconds
- Scan count increments
- Progress bar updates
- Scanned asset appears in "Recently Verified" list
- No page refresh required

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 7: Reporting & Data Export

### Test Suite 7.1: IPSAS PPE Schedule Report

#### TC-7.1.1: Generate IPSAS PPE Schedule 🔒
**Lock Point**: LP-014 (IPSAS PPE Schedule Accuracy)  
**FRD Reference**: Step 6, BR-REPORT-001

**Preconditions:**
- Assets exist with various categories
- Depreciation has been calculated
- Revaluations and disposals recorded

**Action:**
1. Navigate to Reports > IPSAS PPE Schedule
2. Select period: 2024
3. Click "Generate Report"

**Expected Result:**
Report displays table with columns:
- Category
- Opening Balance (Cost)
- Additions
- Disposals
- Revaluations
- Closing Balance (Cost)
- Accumulated Depreciation
- Net Book Value

Values must match general ledger (when GL integrated).

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-7.1.2: Drill Down to Asset Details from Report
**FRD Reference**: Step 6, BR-REPORT-002

**Preconditions:**
- IPSAS PPE Schedule displayed
- Row shows "IT Equipment: Additions = ₦5,000,000"

**Action:**
1. Click on "Additions" value for IT Equipment
2. Observe result

**Expected Result:**
- Modal/page displays list of all IT Equipment assets added in period
- Shows: Asset ID, Name, Acquisition Date, Cost
- Total matches report value: ₦5,000,000
- Can click individual asset to view full details

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 7.2: Export Functionality

#### TC-7.2.1: Export Asset Register to Excel
**FRD Reference**: Step 6, BR-EXPORT-001

**Preconditions:**
- Asset Register page displaying 50 assets

**Action:**
1. Click "Export" button
2. Select "Excel"
3. Download file

**Expected Result:**
- Excel file downloaded: "Asset_Register_YYYY-MM-DD.xlsx"
- Contains all visible columns
- Data matches screen display
- Proper formatting (currency, dates)
- All 50 assets included

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-7.2.2: Export with Filters Applied
**FRD Reference**: Step 6, BR-EXPORT-002

**Preconditions:**
- Asset Register filtered to show only "IT Equipment" in "Abuja"
- Filter results: 15 assets

**Action:**
1. Apply filters: Category = IT Equipment, Location = Abuja
2. Click "Export" button
3. Download Excel

**Expected Result:**
- Excel contains ONLY 15 filtered assets
- Export respects active filters
- File name includes filter info (optional)
- Unfiltered assets NOT included

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 8: Financial Calculations

### Test Suite 8.1: Depreciation Calculation

#### TC-8.1.1: Calculate Straight-Line Depreciation 🔒
**Lock Point**: LP-013 (Depreciation Calculation Methods)  
**FRD Reference**: Step 5, BR-DEPRECIATION-002

**Preconditions:**
- Asset created:
  - Cost: ₦1,000,000
  - Residual value: ₦100,000
  - Useful life: 5 years
  - Method: Straight-Line
  - Acquisition date: 2024-01-01
  - Current date: 2024-12-31 (end of Year 1)

**Action:**
1. Run depreciation calculation
2. View asset depreciation schedule

**Expected Result:**
Annual depreciation = (1,000,000 - 100,000) / 5 = ₦180,000

After Year 1:
- Depreciation expense: ₦180,000
- Accumulated depreciation: ₦180,000
- Net Book Value: ₦820,000

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-8.1.2: Calculate Prorated First-Year Depreciation 🔒
**Lock Point**: LP-013 (Depreciation Calculation Methods)  
**FRD Reference**: Step 5, BR-DEPRECIATION-003

**Preconditions:**
- Asset created:
  - Cost: ₦1,200,000
  - Residual value: ₦0
  - Useful life: 4 years
  - Method: Straight-Line
  - Acquisition date: 2024-07-01 (mid-year)
  - Current date: 2024-12-31

**Action:**
1. Run depreciation calculation for 2024
2. View depreciation expense

**Expected Result:**
Annual depreciation = 1,200,000 / 4 = ₦300,000
First year (6 months): ₦300,000 × (6/12) = ₦150,000

After Year 1:
- Depreciation expense: ₦150,000
- Accumulated depreciation: ₦150,000
- Net Book Value: ₦1,050,000

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-8.1.3: Validate Depreciation Never Exceeds Depreciable Amount
**FRD Reference**: Step 5, BR-DEPRECIATION-004

**Preconditions:**
- Asset with:
  - Cost: ₦500,000
  - Residual value: ₦50,000
  - Useful life: 3 years
  - Currently at end of Year 3

**Action:**
1. Run depreciation for Year 4
2. Observe accumulated depreciation

**Expected Result:**
- Depreciable amount: ₦450,000
- Accumulated depreciation caps at ₦450,000
- No further depreciation in Year 4
- NBV = Cost - Accumulated = ₦50,000 (equals residual value)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 8.2: Net Book Value Calculation

#### TC-8.2.1: Calculate NBV 🔒
**Lock Point**: LP-010 (NBV Calculation Formula)  
**FRD Reference**: Step 5, BR-NBV-001

**Preconditions:**
- Asset with:
  - Acquisition cost: ₦2,000,000
  - Accumulated depreciation: ₦600,000

**Action:**
1. View asset details
2. Observe Net Book Value

**Expected Result:**
NBV = Acquisition Cost - Accumulated Depreciation
NBV = ₦2,000,000 - ₦600,000 = ₦1,400,000

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-8.2.2: Update NBV After Revaluation 🔒
**Lock Point**: LP-010 (NBV Calculation Formula)  
**FRD Reference**: Step 5, BR-NBV-002

**Preconditions:**
- Asset with NBV = ₦1,400,000
- Revaluation performed: New fair value = ₦1,800,000

**Action:**
1. Complete revaluation
2. View asset NBV

**Expected Result:**
After revaluation:
- Cost basis updated to ₦1,800,000
- Accumulated depreciation reset to ₦0
- NBV = ₦1,800,000
- Revaluation surplus = ₦400,000 (recorded in equity)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 9: Transfer & Disposal

### Test Suite 9.1: Asset Transfer

#### TC-9.1.1: Custodian Transfer 🔒
**Lock Point**: LP-009 (Asset Status Transitions)  
**FRD Reference**: Step 5, BR-TRANSFER-001

**Preconditions:**
- Asset with custodian = "John Doe"

**Action:**
1. Initiate transfer
2. Select type: Custodian Transfer
3. New custodian: "Jane Smith"
4. Submit transfer

**Expected Result:**
- Transfer recorded in database
- Custodian updated from "John Doe" to "Jane Smith"
- Location unchanged
- Division unchanged
- Transfer logged in asset history
- Audit trail created

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-9.1.2: Location Transfer - Same Division
**FRD Reference**: Step 5, BR-TRANSFER-002

**Preconditions:**
- Asset in location: "Abuja HQ > Floor 2 > Room 201"
- New location also in Abuja division

**Action:**
1. Initiate transfer
2. Select type: Location Transfer
3. New location: "Abuja HQ > Floor 3 > Room 305"
4. Submit transfer

**Expected Result:**
- Location updated
- Division code unchanged (still ABJ01)
- Asset ID unchanged
- Location history recorded
- Transfer logged

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-9.1.3: Inter-Entity Transfer - Reject Division Change 🔒
**Lock Point**: LP-001 (Asset ID Immutability)  
**FRD Reference**: Step 5, BR-TRANSFER-003

**Preconditions:**
- Asset ID: FHC-ABJ01-ITA-2025-000001 (Abuja division)

**Action:**
1. Initiate transfer
2. Select type: Inter-Entity Transfer
3. New location in Lagos division
4. Submit transfer

**Expected Result:**
- Transfer REJECTED
- Error: "Cannot change asset division. Asset ID is immutable."
- Asset remains in Abuja
- No transfer recorded

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

### Test Suite 9.2: Asset Disposal

#### TC-9.2.1: Disposal by Sale - Calculate Gain/Loss
**FRD Reference**: Step 5, BR-DISPOSAL-002

**Preconditions:**
- Asset with:
  - NBV: ₦500,000
  - Disposal method: Sale
  - Sale proceeds: ₦600,000

**Action:**
1. Initiate disposal
2. Complete approval workflow
3. Finalize disposal
4. View disposal record

**Expected Result:**
Financial impact:
- Disposal proceeds: ₦600,000
- Net Book Value: ₦500,000
- Gain on disposal: ₦100,000
- Asset status = DISPOSED
- Depreciation stops
- GL entries created (when integrated)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-9.2.2: Disposal Requires Approval
**FRD Reference**: Step 5, BR-DISPOSAL-003

**Preconditions:**
- User initiates disposal request

**Action:**
1. Create disposal request
2. Submit for approval
3. Observe asset status

**Expected Result:**
- Disposal request status = PENDING
- Asset status remains ACTIVE
- Request appears in approver queue
- Asset cannot be disposed until approved
- Email notification sent to approvers

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 10: User Permissions & Access Control

### Test Suite 10.1: Role-Based Access

#### TC-10.1.1: Asset Officer Permissions
**FRD Reference**: Step 7, BR-PERMISSION-001

**Preconditions:**
- User logged in with role = Asset Officer

**Action:**
1. Navigate through application
2. Attempt various operations

**Expected Result:**
User CAN:
- Create assets
- Edit assets
- View asset register
- Initiate transfers
- Generate reports

User CANNOT:
- Approve transfers
- Approve disposals
- Delete assets
- Manage users
- Access admin pages

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-10.1.2: Finance Officer Permissions
**FRD Reference**: Step 7, BR-PERMISSION-002

**Preconditions:**
- User logged in with role = Finance Officer

**Action:**
1. Navigate through application
2. Attempt various operations

**Expected Result:**
User CAN:
- View all assets
- Create revaluations
- Run depreciation
- Generate financial reports
- Approve revaluations

User CANNOT:
- Delete assets
- Approve disposals (requires Disposal Committee)
- Manage users

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-10.1.3: Super Admin Full Access
**FRD Reference**: Step 7, BR-PERMISSION-003

**Preconditions:**
- User logged in with role = Super Admin

**Action:**
1. Navigate to all pages
2. Attempt all operations

**Expected Result:**
User CAN:
- All Asset Officer permissions
- All Finance Officer permissions
- Delete assets
- Manage users
- Configure system settings
- Access admin pages
- View audit logs

No restrictions.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 11: Audit Trail & History

### Test Suite 11.1: Activity Logging

#### TC-11.1.1: Log Asset Creation
**FRD Reference**: Step 7, BR-AUDIT-001

**Preconditions:**
- User creates new asset

**Action:**
1. Create asset with Asset ID FHC-ABJ01-ITA-2025-000001
2. Query audit_log table

**Expected Result:**
New audit log entry:
- user_id: (current user)
- action: "CREATE_ASSET"
- entity_type: "asset"
- entity_id: (asset ID)
- changes: JSON with all field values
- timestamp: (current time)
- ip_address: (user IP)

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-11.1.2: Log Asset Edits with Change Tracking
**FRD Reference**: Step 7, BR-AUDIT-002

**Preconditions:**
- Asset exists with custodian = "John Doe"

**Action:**
1. Edit asset
2. Change custodian to "Jane Smith"
3. Change acquisition cost from ₦500,000 to ₦550,000
4. Save changes
5. Query audit_log table

**Expected Result:**
Audit log entry contains:
- action: "UPDATE_ASSET"
- changes: JSON showing before/after values
```json
{
  "custodian": {"old": "John Doe", "new": "Jane Smith"},
  "acquisition_cost": {"old": 500000, "new": 550000}
}
```
- Only changed fields logged
- Timestamp recorded

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-11.1.3: Log Deletion with Soft Delete
**FRD Reference**: Step 7, BR-AUDIT-003

**Preconditions:**
- Asset exists with status = ACTIVE
- User is Super Admin

**Action:**
1. Delete asset
2. Query assets table
3. Query audit_log table

**Expected Result:**
Assets table:
- Asset still exists (not physically deleted)
- status changed to DELETED
- deleted_at timestamp set

Audit log:
- action: "DELETE_ASSET"
- entity_id: (asset ID)
- User and timestamp recorded

Asset hidden from UI but recoverable from database.

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Section 12: Integration & API Validation

### Test Suite 12.1: API Request Validation

#### TC-12.1.1: Validate Required Fields in POST /api/assets
**FRD Reference**: Step 8, BR-API-001

**Preconditions:**
- API endpoint /api/assets available

**Action:**
Send POST request with missing "acquisition_cost":
```json
{
  "name": "Laptop",
  "category": "IT Equipment",
  "acquisition_date": "2024-01-15",
  "custodian": "John Doe"
}
```

**Expected Result:**
- HTTP 400 Bad Request
- Error response:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Missing required field: acquisition_cost"
  }
}
```

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-12.1.2: Validate Enum Values in API
**FRD Reference**: Step 8, BR-API-002

**Preconditions:**
- API endpoint /api/assets available

**Action:**
Send POST request with invalid cost basis:
```json
{
  "name": "Laptop",
  "category": "IT Equipment",
  "acquisition_cost": 500000,
  "acquisition_cost_basis": "PURCHASE_PRICE",
  "acquisition_date": "2024-01-15",
  "custodian": "John Doe"
}
```

**Expected Result:**
- HTTP 400 Bad Request
- Error: "Invalid acquisition_cost_basis. Must be one of: ORIGINAL_COST, ESTIMATED_HISTORICAL_COST, FAIR_VALUE_AT_RECOGNITION, REPLACEMENT_COST, DEEMED_COST"

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

#### TC-12.1.3: API Returns Consistent Error Format
**FRD Reference**: Step 8, BR-API-003

**Preconditions:**
- Any API error occurs

**Action:**
Trigger various API errors:
1. Validation error
2. Not found error
3. Server error

**Expected Result:**
All errors return consistent format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

HTTP status codes match error types:
- 400: Validation/Bad Request
- 404: Not Found
- 500: Server Error

**Result**: [ ] ✅ PASS [ ] ❌ FAIL [ ] ⚠️ PARTIAL

---

## Test Execution Summary Template

**Date**: _______________  
**Tester**: _______________  
**Change Request**: _______________  
**Affected Modules**: _______________

| Section | Total Tests | Passed | Failed | Partial | Notes |
|---------|-------------|--------|--------|---------|-------|
| 1. Asset Creation | 13 | | | | |
| 2. Location Selection | 12 | | | | |
| 3. Asset ID Generation | 8 | | | | |
| 4. Bulk Upload | 5 | | | | |
| 5. Status & Lifecycle | 3 | | | | |
| 6. Verification | 11 | | | | |
| 7. Reporting | 4 | | | | |
| 8. Financial Calculations | 6 | | | | |
| 9. Transfer & Disposal | 6 | | | | |
| 10. Permissions | 3 | | | | |
| 11. Audit Trail | 3 | | | | |
| 12. API Validation | 3 | | | | |
| **TOTAL** | **77** | | | | |

**Pass Criteria**: All tests marked with 🔒 MUST pass. At least 95% of other tests must pass.

**Result**: [ ] ✅ ALL TESTS PASSED - Change approved  
**Result**: [ ] ❌ TESTS FAILED - Change rejected  
**Result**: [ ] ⚠️ PARTIAL - Requires Product Owner review

---

## Appendix A: Quick Reference - Lock Point Tests

Tests that validate Lock Points (MUST pass for any change):

1. **TC-1.1.1**: Asset ID Format (LP-001)
2. **TC-1.1.3**: Acquisition Cost Basis Enum (LP-007)
3. **TC-1.1.4**: Acquisition Date Basis Enum (LP-007)
4. **TC-1.1.5**: DATE_OF_RECOGNITION Rule (LP-007)
5. **TC-1.1.7**: Depreciation Start Date = Acquisition Date (LP-008)
6. **TC-1.3.1**: Cannot Change Asset ID (LP-001)
7. **TC-1.3.2**: Cannot Change Division Code (LP-001)
8. **TC-1.3.3**: Cannot Change Asset Class Code (LP-001)
9. **TC-2.1.1**: 5-Level Location Hierarchy (LP-002)
10. **TC-2.1.2**: Location Depth for IT Equipment (LP-003)
11. **TC-2.1.3**: Location Depth for Furniture (LP-003)
12. **TC-2.1.4**: Location Depth for Land (LP-003)
13. **TC-3.1.1**: Asset ID Format Structure (LP-001)
14. **TC-3.1.2**: Asset Class Code Mapping (LP-001)
15. **TC-3.1.3**: Sequence Number Uniqueness (LP-001)
16. **TC-3.1.4**: Year Component Uses Recognition Year (LP-001)
17. **TC-3.1.5**: Sequence Scope per Division-Class-Year (LP-001)
18. **TC-5.1.1**: DRAFT to REGISTERED Transition (LP-009)
19. **TC-5.1.2**: ACTIVE to DISPOSED Transition (LP-009)
20. **TC-6.2.1**: Scan Match Found (LP-011)
21. **TC-6.2.4**: Identify Missing Assets (LP-011)
22. **TC-6.2.5**: Identify Surplus Assets (LP-011)
23. **TC-6.3.1**: Realtime Scan Count Update (LP-012)
24. **TC-7.1.1**: IPSAS PPE Schedule (LP-014)
25. **TC-8.1.1**: Straight-Line Depreciation (LP-013)
26. **TC-8.1.2**: Prorated First-Year Depreciation (LP-013)
27. **TC-8.2.1**: Calculate NBV (LP-010)
28. **TC-8.2.2**: Update NBV After Revaluation (LP-010)
29. **TC-9.1.1**: Custodian Transfer (LP-009)
30. **TC-9.1.3**: Reject Division Change (LP-001)

**CRITICAL**: If ANY of these 30 tests fail, the change violates a Lock Point and CANNOT proceed without explicit Product Owner approval and Lock Point modification.

---

## Appendix B: Test Data Setup Script

Before running tests, ensure database contains:

**Location Nodes:**
- Country: Nigeria
- State: FCT
- Locality: Abuja, Lagos
- Premises: FHC HQ Building (Abuja), FHC Lagos Court
- Buildings: Floor 2, Floor 3 (under FHC HQ), Floor 1 (under Lagos Court)

**Users:**
- Super Admin: admin@fhc.gov.ng
- Asset Officer: officer@fhc.gov.ng
- Finance Officer: finance@fhc.gov.ng
- Verifier: verifier@fhc.gov.ng

**Sample Assets:**
- FHC-ABJ01-ITA-2025-000001 (IT Equipment, Active)
- FHC-ABJ01-FUR-2025-000001 (Furniture, Active)
- FHC-LAG01-VHC-2025-000001 (Vehicle, Active)

---

**End of Regression Test Matrix**

This checklist must be executed before deploying ANY code change to production.
