# FRD STEP 4: VERIFICATION BUSINESS RULES

**Federal Assets Management System (FAMS)**  
**AS-BUILT Functional Requirements Document**  
**Document Version:** 1.0  
**Date:** December 2024  
**Status:** Stabilization Mode - Documentation Only

---

## Table of Contents

1. [Overview](#1-overview)
2. [Verification Exercise Creation Rules](#2-verification-exercise-creation-rules)
3. [Scope Definition Rules](#3-scope-definition-rules)
4. [Team Assignment Rules](#4-team-assignment-rules)
5. [Scan Validation Rules](#5-scan-validation-rules)
6. [Asset Status Determination Logic](#6-asset-status-determination-logic)
7. [Reconciliation Business Rules](#7-reconciliation-business-rules)
8. [Exception Management Rules](#8-exception-management-rules)
9. [Realtime Updates Business Logic](#9-realtime-updates-business-logic)
10. [Reporting and Closure Rules](#10-reporting-and-closure-rules)
11. [Appendices](#appendices)

---

## 1. Overview

### 1.1 Module Purpose

The Verification Module enables physical asset verification through systematic exercises with:
- Exercise planning and scope definition
- Team assignment and mobile scanning
- Real-time progress tracking
- Exception management
- Reconciliation and reporting

### 1.2 Business Process Flow

```
[Exercise Creation] → [Scope Definition] → [Team Assignment] 
     ↓
[Field Scanning] → [Real-time Updates] → [Status Determination]
     ↓
[Exception Detection] → [Resolution] → [Reconciliation]
     ↓
[Report Generation] → [Exercise Closure]
```

### 1.3 Key Actors

- **Audit Manager**: Creates exercises, assigns teams
- **Field Officer**: Performs physical verification scans
- **Asset Manager**: Resolves exceptions
- **Finance Officer**: Reviews final reports

---

## 2. Verification Exercise Creation Rules

### 2.1 Exercise ID Generation

**Business Rule BR-VER-001:**
```
WHEN creating verification exercise
THEN generate Exercise ID with format:
  VE-{SEQUENCE}
  
WHERE:
  - VE = "Verification Exercise" prefix
  - SEQUENCE = Zero-padded 3-digit number (001-999)

EXAMPLES:
  - First exercise: VE-001
  - 25th exercise: VE-025
  - 999th exercise: VE-999
  
SEQUENCE MANAGEMENT:
  - Increment from last used number
  - No reset per year (continuous sequence)
  - Maximum 999 exercises (system limitation)
```

**Implementation:**
```typescript
// In verification exercise creation
const lastExercise = await db.query(`
  SELECT exercise_id 
  FROM verification_exercises 
  ORDER BY created_at DESC 
  LIMIT 1
`)

const lastNumber = lastExercise 
  ? parseInt(lastExercise.exercise_id.split('-')[1]) 
  : 0

const newSequence = (lastNumber + 1).toString().padStart(3, '0')
const exerciseId = `VE-${newSequence}`
```

### 2.2 Exercise Name Rules

**Business Rule BR-VER-002:**
```
REQUIRED FIELD: exercise_name
CONSTRAINTS:
  - Length: 1-255 characters
  - Must not be empty string
  - No special validation on content
  
RECOMMENDATIONS (not enforced):
  - Include year/quarter for tracking
  - Include location for context
  - Format: "{Period} {Type} - {Location}"
  
EXAMPLES:
  ✓ "2025 Q1 Audit - Kano Zonal Office"
  ✓ "Lagos HQ Annual Verification"
  ✓ "Vehicle Fleet Verification - South Zone"
  ✗ "" (empty - rejected)
  ✗ NULL (rejected)
```

### 2.3 Timeline Validation Rules

**Business Rule BR-VER-003:**
```
REQUIRED FIELDS: start_date, end_date

VALIDATION RULES:
  1. Both dates must be provided
  2. start_date must be <= end_date
  3. No date can be NULL
  4. Date format: YYYY-MM-DD
  
SOFT RULES (warnings, not blocking):
  - start_date in past: Warning "Exercise already started"
  - end_date < today: Warning "Exercise deadline passed"
  - Duration > 90 days: Warning "Long exercise duration"
  - Duration < 7 days: Warning "Short verification window"
  
ERROR MESSAGES:
  - "Start date cannot be after end date"
  - "Start date and end date are required"
```

**Validation Logic:**
```typescript
if (!startDate || !endDate) {
  return { valid: false, error: "Start date and end date are required" }
}

const start = new Date(startDate)
const end = new Date(endDate)

if (start > end) {
  return { valid: false, error: "Start date cannot be after end date" }
}

const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)

if (duration > 90) {
  return { valid: true, warning: "Exercise duration exceeds 90 days" }
}

return { valid: true }
```

### 2.4 Status Initialization

**Business Rule BR-VER-004:**
```
WHEN exercise is created
THEN status = 'Active'
AND total_assets = 0
AND verified_count = 0
AND unverified_count = 0
AND missing_count = 0
AND misplaced_count = 0
AND percentage_complete = 0.00

NOTE: Counters populated after scope resolution
```

---

## 3. Scope Definition Rules

### 3.1 Scope Filter Types

**Business Rule BR-VER-005:**
```
AVAILABLE SCOPE FILTERS:
  1. Category Filter (scope_categories JSON array)
  2. Location Filter (scope_locations JSON array)
  3. Specific Assets (scope_asset_ids JSON array)
  
FILTER LOGIC:
  - Filters are ANDed together
  - Empty filter = no restriction on that dimension
  - All filters empty = all assets in scope
```

### 3.2 Category Scope Rules

**Business Rule BR-VER-006:**
```
WHEN scope_categories is specified
THEN include only assets WHERE category IN (scope_categories)

EXAMPLES:
  scope_categories = ["IT Equipment", "Furniture"]
  → Only IT Equipment and Furniture assets included
  
  scope_categories = []
  → All categories included
  
  scope_categories = NULL
  → All categories included
```

### 3.3 Location Scope Rules

**Business Rule BR-VER-007:**
```
WHEN scope_locations is specified
THEN include only assets WHERE location matches ANY specified location

LOCATION MATCHING RULES:
  - Match by division/state/LGA/facility/room
  - Hierarchical matching: specifying "Lagos" includes all Lagos locations
  - Use location_full_path for matching
  
EXAMPLES:
  scope_locations = ["Lagos State"]
  → All assets in any Lagos location
  
  scope_locations = ["FHC Abuja > Floor 2"]
  → Only assets on Floor 2 of FHC Abuja
  
  scope_locations = []
  → All locations included
```

**Implementation:**
```sql
-- Generate asset list for exercise
SELECT a.id, a.asset_id, a.name, a.location_full_path
FROM assets a
WHERE 
  (JSON_LENGTH(@scope_categories) = 0 
   OR a.category IN (SELECT JSON_EXTRACT(@scope_categories, CONCAT('$[', idx, ']'))))
AND
  (JSON_LENGTH(@scope_locations) = 0
   OR a.location_full_path LIKE CONCAT('%', JSON_EXTRACT(@scope_locations, '$[0]'), '%'))
AND
  a.status = 'ACTIVE'
ORDER BY a.asset_id
```

### 3.4 Specific Asset Scope

**Business Rule BR-VER-008:**
```
WHEN scope_asset_ids is specified
THEN include ONLY those specific assets
AND ignore category/location filters

USE CASE: Targeted re-verification of problematic assets

EXAMPLE:
  scope_asset_ids = ["FHC-ABJ01-ITA-2025-000134", "FHC-ABJ01-FUR-2024-000089"]
  → Only these 2 assets in scope
```

### 3.5 Scope Preview Calculation

**Business Rule BR-VER-009:**
```
WHEN user changes scope filters in UI
THEN immediately calculate and display asset count

CALCULATION:
  COUNT(assets matching ALL applied filters AND status = ACTIVE)
  
DISPLAY:
  "This scope covers {count} assets"
  
PURPOSE: Help users confirm scope before creating exercise
```

**Frontend Implementation:**
```typescript
const calculateScope = async () => {
  const params = new URLSearchParams()
  if (formData.category) params.append('category', formData.category)
  if (formData.location) params.append('location', formData.location)
  
  const response = await fetch(`/api/assets/count?${params}`)
  const { count } = await response.json()
  
  setScopePreview(count)
}
```

### 3.6 Auto-Population of total_assets

**Business Rule BR-VER-010:**
```
WHEN exercise is created
THEN automatically populate total_assets field

LOGIC:
  total_assets = COUNT(assets in scope)
  
UPDATE:
  After scope filters applied, run count query
  Store result in verification_exercises.total_assets
  
CONSEQUENCE:
  - total_assets frozen at creation time
  - Does not update if new assets added later
  - Represents "snapshot" of assets at exercise start
```

---

## 4. Team Assignment Rules

### 4.1 Assignment Structure

**Business Rule BR-VER-011:**
```
STORAGE: team_assignments JSON field

STRUCTURE:
[
  {
    "officer_id": "USER-00001",
    "officer_name": "John Doe",
    "assigned_at": "2025-01-15T10:00:00Z"
  },
  {
    "officer_id": "USER-00002",
    "officer_name": "Jane Smith",
    "assigned_at": "2025-01-15T10:00:00Z"
  }
]

CONSTRAINTS:
  - Minimum: 1 officer required
  - Maximum: Unlimited
  - Each officer can be in multiple exercises simultaneously
```

### 4.2 Assignment Validation

**Business Rule BR-VER-012:**
```
WHEN assigning officers to exercise
THEN validate:
  1. Officer user_id exists in users table
  2. Officer has role 'Field Officer' or 'Audit Manager'
  3. Officer account is active (status != 'SUSPENDED')
  4. No duplicate officer_ids in same exercise

ERROR MESSAGES:
  - "Officer {name} not found"
  - "User {name} does not have verification permissions"
  - "Officer {name} account is suspended"
  - "Officer {name} already assigned to this exercise"
```

### 4.3 Assignment Changes

**Business Rule BR-VER-013:**
```
RULES FOR MODIFYING ASSIGNMENTS:
  - Can add officers at any time during exercise
  - Can remove officers ONLY IF they have no scans yet
  - Cannot remove officer with scan history (integrity constraint)
  
VALIDATION BEFORE REMOVAL:
  SELECT COUNT(*) FROM verification_entries
  WHERE exercise_id = @exercise_id
  AND verified_by = @officer_id
  
  IF count > 0 THEN reject removal
```

### 4.4 Unassigned Asset Handling

**Business Rule BR-VER-014:**
```
ASSETS IN EXERCISE with NO specific officer assignment:
  - Any assigned officer can scan any asset
  - First officer to scan "claims" that asset
  - No pre-allocation of assets to specific officers
  
ALTERNATIVE (not currently implemented):
  - Admin can pre-assign asset subsets to officers
  - Officers can only scan their assigned assets
```

---

## 5. Scan Validation Rules

### 5.1 QR Code Scan Processing

**Business Rule BR-VER-015:**
```
WHEN field officer scans QR code
THEN extract Asset ID from QR content

QR CONTENT FORMAT:
  https://{domain}/asset-details?id={ASSET_ID}
  
EXTRACTION:
  Parse URL, extract "id" query parameter
  Result: Asset ID (e.g., "FHC-ABJ01-ITA-2025-000134")
  
VALIDATION:
  1. QR code decodes successfully
  2. URL matches expected domain
  3. "id" parameter exists
  4. Asset ID format matches regex: ^FHC-[A-Z0-9]+-[A-Z]+-\d{4}-\d{6}$
```

**Implementation:**
```typescript
const handleQRScan = (qrData: string) => {
  try {
    const url = new URL(qrData)
    
    if (!url.hostname.includes('v0-hc-asset-management')) {
      throw new Error('Invalid QR code domain')
    }
    
    const assetId = url.searchParams.get('id')
    
    if (!assetId) {
      throw new Error('Asset ID not found in QR code')
    }
    
    const assetIdRegex = /^FHC-[A-Z0-9]+-[A-Z]+-\d{4}-\d{6}$/
    if (!assetIdRegex.test(assetId)) {
      throw new Error('Invalid Asset ID format')
    }
    
    processAssetScan(assetId)
    
  } catch (error) {
    showError('Invalid QR code scanned')
  }
}
```

### 5.2 Asset Lookup Validation

**Business Rule BR-VER-016:**
```
WHEN Asset ID extracted from scan
THEN lookup asset in database

QUERY:
  SELECT * FROM assets WHERE asset_id = @scanned_asset_id
  
VALIDATIONS:
  1. Asset exists (not NULL)
  2. Asset is in exercise scope
  3. Asset status = ACTIVE (not DISPOSED, DELETED)
  
ERROR HANDLING:
  - Asset not found: "Asset {id} not found in system"
  - Not in scope: "Asset {id} not part of this verification exercise"
  - Invalid status: "Asset {id} is {status} and cannot be verified"
```

### 5.3 Duplicate Scan Detection

**Business Rule BR-VER-017:**
```
WHEN asset scanned
THEN check if already verified in this exercise

QUERY:
  SELECT id, verified_by, verified_at, status
  FROM verification_entries
  WHERE exercise_id = @exercise_id
  AND asset_id = @asset_id
  
OUTCOMES:
  1. Entry not found: Proceed with new verification
  2. Entry exists with status='Verified': Show warning "Asset already verified by {officer} on {date}"
  3. Entry exists with status='Unverified': Update existing entry
  
ACTION ON DUPLICATE:
  - Allow re-scan (update previous entry)
  - Overwrite previous verification data
  - Update verified_by to current officer
  - Update verified_at to current timestamp
```

### 5.4 Location Verification

**Business Rule BR-VER-018:**
```
WHEN asset scanned
THEN compare:
  - expected_location (from asset.location_full_path)
  - actual_location (field officer input)
  
COMPARISON LOGIC:
  IF actual_location == expected_location THEN
    status = 'Verified'
  ELSE
    status = 'Misplaced'
  END IF
  
SPECIAL CASE:
  IF field officer indicates "Asset not found" THEN
    status = 'Missing'
    actual_location = 'Unknown'
  END IF
```

### 5.5 Condition Rating Capture

**Business Rule BR-VER-019:**
```
FIELD: condition_rating
ALLOWED VALUES: 'Excellent', 'Good', 'Fair', 'Poor', 'Unknown'

REQUIRED: Yes (must select one)

DEFAULT: 'Unknown' if not specified

USAGE:
  - Informs maintenance needs
  - Flags assets for impairment testing
  - No automatic actions triggered by rating
```

### 5.6 Field Notes and Photos

**Business Rule BR-VER-020:**
```
FIELD: notes (TEXT, optional)
PURPOSE: Field officer observations

FIELD: photos (JSON array, optional)
STRUCTURE:
  [
    {
      "url": "https://blob.vercel-storage.com/...",
      "filename": "asset_photo_1.jpg",
      "uploaded_at": "2025-01-20T14:30:00Z"
    }
  ]
  
CONSTRAINTS:
  - notes: Max 5000 characters
  - photos: Max 5 photos per asset
  - Photo size: Max 5MB each
  - Photo formats: jpg, png, heic
  
REQUIREMENT:
  - Notes mandatory IF status = 'Missing' or 'Misplaced'
  - Photos optional but recommended for exceptions
```

---

## 6. Asset Status Determination Logic

### 6.1 Status Values

**Business Rule BR-VER-021:**
```
ALLOWED VERIFICATION STATUSES:
  - Unverified: Asset not yet scanned
  - Verified: Asset found at expected location
  - Missing: Asset not found during verification
  - Misplaced: Asset found at different location
```

### 6.2 Status Assignment Algorithm

**Business Rule BR-VER-022:**
```
WHEN asset scanned THEN determine status:

ALGORITHM:
  IF field_officer_indicates = "Asset Not Found" THEN
    status = 'Missing'
    actual_location = 'Unknown'
    
  ELSE IF actual_location != expected_location THEN
    status = 'Misplaced'
    
  ELSE
    status = 'Verified'
  END IF
  
PERSISTENCE:
  INSERT INTO verification_entries (
    exercise_id, asset_id, expected_location, actual_location,
    status, condition_rating, notes, photos, verified_by, verified_at
  ) VALUES (...)
  ON DUPLICATE KEY UPDATE (overwrite if rescanned)
```

### 6.3 Status Impact on Counters

**Business Rule BR-VER-023:**
```
WHEN status assigned
THEN update exercise counters

UPDATE verification_exercises
SET 
  verified_count = (
    SELECT COUNT(*) FROM verification_entries
    WHERE exercise_id = @exercise_id AND status = 'Verified'
  ),
  missing_count = (
    SELECT COUNT(*) FROM verification_entries
    WHERE exercise_id = @exercise_id AND status = 'Missing'
  ),
  misplaced_count = (
    SELECT COUNT(*) FROM verification_entries
    WHERE exercise_id = @exercise_id AND status = 'Misplaced'
  ),
  unverified_count = (
    SELECT COUNT(*) FROM verification_entries
    WHERE exercise_id = @exercise_id AND status = 'Unverified'
  ),
  percentage_complete = (
    (verified_count + missing_count + misplaced_count) / total_assets * 100
  )
WHERE id = @exercise_id
```

### 6.4 Exception Flagging

**Business Rule BR-VER-024:**
```
DEFINITION OF "EXCEPTION":
  Asset with status = 'Missing' OR status = 'Misplaced'
  
COUNTER:
  exceptions = missing_count + misplaced_count
  
DISPLAY:
  - Exception badge on exercise list
  - Exception tab in command center
  - Exception report generation
  
WORKFLOW:
  Exceptions require resolution before exercise closure
```

---

## 7. Reconciliation Business Rules

### 7.1 Reconciliation Triggers

**Business Rule BR-VER-025:**
```
WHEN to perform reconciliation:
  1. Real-time: After each scan (update counters)
  2. On-demand: "Refresh" button in command center
  3. At closure: Final reconciliation before closing exercise
  
RECONCILIATION PROCESS:
  - Recalculate all counters from verification_entries
  - Update verification_exercises metrics
  - Identify unverified assets (in scope but not scanned)
  - Flag exceptions (missing/misplaced)
```

### 7.2 Unverified Asset Handling

**Business Rule BR-VER-026:**
```
DEFINITION:
  Asset in exercise scope with no entry in verification_entries
  OR entry exists with status = 'Unverified'
  
IMPLICATIONS:
  - Included in total_assets count
  - NOT included in verified_count
  - Contributes to unverified_count
  - Prevents 100% completion
  
AUTO-CREATION OF ENTRIES:
  WHEN exercise created
  THEN create verification_entry for each asset in scope
  WITH status = 'Unverified'
  
  PURPOSE: Track all assets, not just scanned ones
```

### 7.3 Accuracy Score Calculation

**Business Rule BR-VER-027:**
```
FORMULA:
  overall_accuracy = (verified_count / total_assets) * 100
  
ROUNDING: 2 decimal places

INTERPRETATION:
  - 100%: All assets verified at expected locations
  - 95%+: High accuracy, few exceptions
  - 90-95%: Acceptable, minor issues
  - <90%: Significant discrepancies, investigate
  
EXCLUSIONS:
  - Does not penalize for "Unverified" (not yet scanned)
  - Only counts "Verified" in numerator
  - Missing and Misplaced lower the score
```

### 7.4 Completion Percentage

**Business Rule BR-VER-028:**
```
FORMULA:
  percentage_complete = ((verified_count + missing_count + misplaced_count) / total_assets) * 100
  
MEANING:
  - Percentage of assets that have been scanned (regardless of outcome)
  - 100% means all assets accounted for (some may be exceptions)
  - Does not equal accuracy (separate metric)
  
DISPLAY:
  - Progress bar in exercise list
  - Donut chart in command center
  - "X% Complete" badge
```

---

## 8. Exception Management Rules

### 8.1 Exception Types

**Business Rule BR-VER-029:**
```
TWO TYPES OF EXCEPTIONS:
  1. Missing: Asset not found (status = 'Missing')
  2. Misplaced: Asset found at wrong location (status = 'Misplaced')
  
EXCEPTION COUNT:
  SELECT COUNT(*) FROM verification_entries
  WHERE exercise_id = @exercise_id
  AND (status = 'Missing' OR status = 'Misplaced')
```

### 8.2 Resolution Actions

**Business Rule BR-VER-030:**
```
AVAILABLE RESOLUTION ACTIONS:
  - Write-Off: Asset permanently lost, initiate disposal
  - Transfer: Update asset location to actual location
  - Continue Search: Extend search, mark unresolved
  - Found: Asset located, update to 'Verified'
  
STORAGE:
  resolution_action ENUM in verification_entries
  resolution_notes TEXT
  resolved_at TIMESTAMP
  resolved_by CHAR(36) (user_id)
```

### 8.3 Resolution Workflow

**Business Rule BR-VER-031:**
```
WHEN resolution action selected
THEN:
  1. Update verification_entry:
     - resolution_action = selected action
     - resolution_notes = user input
     - resolved_at = NOW()
     - resolved_by = current_user_id
     
  2. Update asset (based on action):
     - Write-Off: Initiate disposal_request
     - Transfer: Update asset.location_* fields
     - Continue Search: No asset update
     - Found: Update status to 'Verified'
     
  3. Recalculate exception count
  
  4. Send notification to Asset Manager
```

### 8.4 Closure Blocker Rules

**Business Rule BR-VER-032:**
```
CANNOT close exercise IF:
  - Any unresolved exceptions (resolution_action = NULL AND status IN ('Missing', 'Misplaced'))
  - Unverified assets remaining (status = 'Unverified')
  
WARNING:
  "Cannot close exercise: {count} unresolved exceptions and {count} unverified assets remaining"
  
EXCEPTION:
  Super Admin can force-close with justification
```

---

## 9. Realtime Updates Business Logic

### 9.1 WebSocket Connection

**Business Rule BR-VER-033:**
```
WHEN user opens command center page
THEN establish WebSocket connection

CONNECTION DETAILS:
  - URL: process.env.NEXT_PUBLIC_WS_URL
  - Auth: JWT token from localStorage
  - Channel: 'VERIFICATIONS'
  - Events: 'VERIFICATION_PROGRESS', 'VERIFICATION_ASSET_SCANNED'
  
RECONNECTION:
  - Auto-reconnect on disconnect
  - Max 5 reconnection attempts
  - Exponential backoff (1s, 2s, 4s, 8s, 16s)
```

**Implementation:**
```typescript
const socket = io(process.env.NEXT_PUBLIC_WS_URL, {
  auth: { token: localStorage.getItem('fams_token') },
  reconnection: true,
  reconnectionAttempts: 5,
  transports: ['websocket', 'polling']
})

socket.emit('subscribe', 'VERIFICATIONS')

socket.on('VERIFICATION_PROGRESS', (data) => {
  if (data.exerciseId === currentExerciseId) {
    setProgress(data.progress)
  }
})
```

### 9.2 Progress Update Events

**Business Rule BR-VER-034:**
```
WHEN asset scanned by any field officer
THEN server emits 'VERIFICATION_PROGRESS' event

PAYLOAD:
{
  "exerciseId": "VE-001",
  "progress": {
    "verified": 294,
    "pending": 144,
    "exceptions": 12,
    "total": 450
  },
  "timestamp": "2025-01-20T15:45:30Z"
}

RECIPIENTS:
  All users subscribed to 'VERIFICATIONS' channel
  
UPDATE BEHAVIOR:
  - Command center counters update instantly
  - Progress bar animates to new percentage
  - Donut chart re-renders
  - No page refresh required
```

### 9.3 Recent Scans Feed

**Business Rule BR-VER-035:**
```
WHEN asset scanned
THEN server emits 'VERIFICATION_ASSET_SCANNED' event

PAYLOAD:
{
  "exerciseId": "VE-001",
  "assetId": "FHC-ABJ01-ITA-2025-000134",
  "assetName": "HP EliteBook 840",
  "status": "Verified",
  "scannedBy": "John Doe",
  "timestamp": "2025-01-20T15:45:30Z"
}

DISPLAY:
  - Appears in "Recent Scans" feed
  - Shows last 10 scans
  - Auto-scrolls to show newest
  - Includes officer name and timestamp
```

### 9.4 Realtime Indicator

**Business Rule BR-VER-036:**
```
DISPLAY CONNECTION STATUS:
  - Green pulse: Connected and receiving updates
  - Yellow: Connecting/Reconnecting
  - Red: Disconnected
  
STATUS TEXT:
  - "Live" (connected)
  - "Reconnecting..." (attempting reconnect)
  - "Offline" (disconnected)
  
BEHAVIOR:
  - Always visible in command center header
  - Auto-refreshes data when reconnected
  - Shows warning banner if disconnected > 30s
```

---

## 10. Reporting and Closure Rules

### 10.1 Report Generation Triggers

**Business Rule BR-VER-037:**
```
WHEN TO GENERATE REPORT:
  1. On-demand during exercise (interim report)
  2. At exercise closure (final report)
  
REPORT TYPES:
  - Summary Report: High-level metrics and KPIs
  - Detailed Report: Full asset list with statuses
  - Exception Report: Only missing/misplaced assets
  - IPSAS Disclosure Note: For financial statement inclusion
```

### 10.2 Exercise Closure Validation

**Business Rule BR-VER-038:**
```
WHEN "Close Exercise" clicked
THEN validate:
  1. All assets verified or resolved
  2. No unresolved exceptions
  3. Completion = 100%
  4. User has permission (Audit Manager or above)
  5. Final remarks provided
  
IF validation passes THEN:
  - Update status = 'Completed'
  - Set closed_at = NOW()
  - Set closed_by = current_user_id
  - Calculate final overall_accuracy
  - Generate final report PDF
  - Store report_url
  
IF validation fails THEN:
  Show error modal with specific issues
```

### 10.3 Closure Side Effects

**Business Rule BR-VER-039:**
```
WHEN exercise closed
THEN:
  1. Lock all verification_entries (prevent further edits)
  2. Archive team_assignments
  3. Generate audit log entry
  4. Send notification to all assigned officers
  5. Update asset verification dates:
     UPDATE assets
     SET last_verification_date = @closure_date
     WHERE id IN (SELECT asset_id FROM verification_entries WHERE exercise_id = @exercise_id)
  6. Trigger report generation
  7. Cannot reopen (permanent state change)
```

### 10.4 Report Export Formats

**Business Rule BR-VER-040:**
```
SUPPORTED EXPORT FORMATS:
  1. PDF: Comprehensive report with charts
  2. Excel: Detailed asset list with all fields
  3. IPSAS Note: Formatted disclosure text
  
PDF CONTENTS:
  - Exercise summary (dates, scope, team)
  - Accuracy metrics (charts)
  - Asset status breakdown (donut chart)
  - Unresolved exceptions table
  - Officer activity summary
  - Signature lines for approvers
  
EXCEL CONTENTS:
  - One row per asset
  - Columns: Asset ID, Name, Expected Location, Actual Location, Status, Condition, Officer, Date
  - Filterable and sortable
  - Conditional formatting for exceptions
```

### 10.5 Final Remarks Requirements

**Business Rule BR-VER-041:**
```
FIELD: final_remarks (TEXT, required for closure)

PROMPTS:
  - "Summarize overall findings"
  - "Note any systemic issues discovered"
  - "Recommendations for future exercises"
  
VALIDATION:
  - Minimum 50 characters
  - Maximum 5000 characters
  - Cannot be empty or whitespace only
  
ERROR:
  "Final remarks must be at least 50 characters"
```

---

## Appendices

### A. Database Field Reference

**verification_exercises Table:**
| Field | Type | Constraints | Purpose |
|-------|------|-------------|---------|
| id | CHAR(36) | PRIMARY KEY, UUID | Unique identifier |
| exercise_id | VARCHAR(50) | UNIQUE, NOT NULL | Human-readable ID (VE-001) |
| exercise_name | VARCHAR(255) | NOT NULL | Exercise name/title |
| start_date | DATE | NOT NULL | Exercise start date |
| end_date | DATE | NOT NULL | Exercise end date |
| status | ENUM | 'Active', 'Completed', 'Cancelled' | Exercise status |
| scope_categories | JSON | NULL | Category filter array |
| scope_locations | JSON | NULL | Location filter array |
| scope_asset_ids | JSON | NULL | Specific asset IDs array |
| team_assignments | JSON | NULL | Assigned officers array |
| total_assets | INT | DEFAULT 0 | Total assets in scope |
| verified_count | INT | DEFAULT 0 | Assets verified |
| unverified_count | INT | DEFAULT 0 | Assets not yet scanned |
| missing_count | INT | DEFAULT 0 | Assets marked missing |
| misplaced_count | INT | DEFAULT 0 | Assets found at wrong location |
| percentage_complete | DECIMAL(5,2) | DEFAULT 0.00 | Progress percentage |
| final_remarks | TEXT | NULL | Closure remarks |
| overall_accuracy | DECIMAL(5,2) | NULL | Final accuracy score |
| report_url | VARCHAR(500) | NULL | Report file URL |
| closed_at | TIMESTAMP | NULL | Closure timestamp |
| closed_by | CHAR(36) | FK → users.id | User who closed |
| created_by | CHAR(36) | NOT NULL, FK → users.id | Creator user |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | ON UPDATE NOW() | Last update timestamp |

**verification_entries Table:**
| Field | Type | Constraints | Purpose |
|-------|------|-------------|---------|
| id | CHAR(36) | PRIMARY KEY, UUID | Unique identifier |
| exercise_id | CHAR(36) | NOT NULL, FK → verification_exercises.id | Parent exercise |
| asset_id | CHAR(36) | NOT NULL, FK → assets.id | Asset being verified |
| expected_location | VARCHAR(500) | NULL | Location from asset record |
| actual_location | VARCHAR(500) | NULL | Location reported by officer |
| status | ENUM | 'Verified', 'Missing', 'Misplaced', 'Unverified' | Verification outcome |
| condition_rating | ENUM | 'Excellent', 'Good', 'Fair', 'Poor', 'Unknown' | Physical condition |
| notes | TEXT | NULL | Field officer observations |
| photos | JSON | NULL | Photo URLs array |
| resolution_action | ENUM | 'Write-Off', 'Transfer', 'Continue Search', 'Found' | Resolution for exceptions |
| resolution_notes | TEXT | NULL | Resolution explanation |
| resolved_at | TIMESTAMP | NULL | Resolution timestamp |
| resolved_by | CHAR(36) | FK → users.id | User who resolved |
| verified_by | CHAR(36) | FK → users.id | Field officer |
| verified_at | TIMESTAMP | NULL | Scan timestamp |
| created_at | TIMESTAMP | DEFAULT NOW() | Entry creation |
| updated_at | TIMESTAMP | ON UPDATE NOW() | Last update |

### B. Status Transition Matrix

| From Status | To Status | Trigger | Allowed? |
|-------------|-----------|---------|----------|
| Unverified | Verified | Asset scanned at expected location | Yes |
| Unverified | Missing | Officer reports "Not Found" | Yes |
| Unverified | Misplaced | Asset scanned at different location | Yes |
| Verified | Missing | Re-scan indicates missing | Yes (warning) |
| Verified | Misplaced | Re-scan at different location | Yes (warning) |
| Missing | Verified | Resolution action "Found" | Yes |
| Missing | Missing | No change | Yes |
| Misplaced | Verified | Resolution action "Found" | Yes |
| Misplaced | Misplaced | No change | Yes |

### C. Error Codes

| Code | Description | HTTP Status | Action |
|------|-------------|-------------|--------|
| `VER_INVALID_DATES` | Start date > end date | 400 | Fix dates |
| `VER_MISSING_NAME` | Exercise name empty | 400 | Provide name |
| `VER_INVALID_SCOPE` | No assets match scope | 400 | Adjust filters |
| `VER_NO_OFFICERS` | No officers assigned | 400 | Assign team |
| `VER_ASSET_NOT_FOUND` | Scanned asset not in system | 404 | Check QR code |
| `VER_ASSET_NOT_IN_SCOPE` | Asset not part of exercise | 403 | Skip asset |
| `VER_ALREADY_SCANNED` | Asset already verified | 409 | Show warning, allow override |
| `VER_CLOSURE_BLOCKED` | Unresolved exceptions exist | 400 | Resolve exceptions |
| `VER_MISSING_REMARKS` | Final remarks < 50 chars | 400 | Provide remarks |

### D. Realtime Event Reference

| Event | Channel | Payload | Frequency |
|-------|---------|---------|-----------|
| `VERIFICATION_PROGRESS` | VERIFICATIONS | Exercise progress metrics | After each scan |
| `VERIFICATION_ASSET_SCANNED` | VERIFICATIONS | Asset scan details | After each scan |
| `VERIFICATION_EXERCISE_CREATED` | VERIFICATIONS | New exercise details | On creation |
| `VERIFICATION_EXERCISE_CLOSED` | VERIFICATIONS | Closure details | On closure |
| `VERIFICATION_EXCEPTION_RESOLVED` | VERIFICATIONS | Resolution details | On resolution |

### E. File Locations

**Pages:**
- `app/verification/page.tsx` - Exercise list
- `app/verification/exercise/[id]/page.tsx` - Command center
- `app/verification/report/[id]/page.tsx` - Final report
- `app/verification/exception/[id]/page.tsx` - Exception resolution
- `app/verification/mobile-scan/page.tsx` - Mobile scanning interface

**Components:**
- `components/verification/create-exercise-modal.tsx` - Exercise creation
- `components/realtime-indicator.tsx` - Connection status
- `hooks/use-realtime.ts` - WebSocket hooks

**API Routes:**
- `app/api/verification/route.ts` - Exercise CRUD
- `app/api/verification/[id]/scan/route.ts` - Scan processing
- `app/api/verification/[id]/close/route.ts` - Exercise closure

**Database:**
- `database/schema.sql` - Table definitions

---

**End of FRD Step 4: Verification Business Rules**

---
