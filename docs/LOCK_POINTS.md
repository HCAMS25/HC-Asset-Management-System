# FAMS Lock Points Registry
## Critical Behaviors That Must Not Change Without Explicit Approval

**Document Version:** 2.0  
**Generated:** December 19, 2025  
**Status:** Approved

---

## Executive Summary

This document identifies **32 Lock Points** across the Federal Assets Management System (FAMS) that represent critical behaviors requiring explicit Product Owner approval before modification. Lock Points are categorized by system area and risk level.

**Risk Level Distribution:**
- 🔴 **CRITICAL (15)** - System-breaking if changed
- 🟡 **HIGH (12)** - Data integrity risk if changed  
- 🟢 **MEDIUM (5)** - Business logic risk if changed

---

## Table of Contents

1. [Asset ID Generation](#1-asset-id-generation)
2. [Location Hierarchy](#2-location-hierarchy)
3. [Financial Calculations](#3-financial-calculations)
4. [Verification & Audit](#4-verification--audit)
5. [Asset Lifecycle](#5-asset-lifecycle)
6. [Data Model Constraints](#6-data-model-constraints)
7. [Integration Points](#7-integration-points)
8. [Approval Required Items](#8-approval-required-items)

---

## 1. Asset ID Generation

### LP-001: Asset ID Format Structure 🔴 CRITICAL

**Description:**  
Asset IDs must follow the exact format: `{INSTITUTION}-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}`

**Current Implementation:**
- File: `lib/asset-id-generator.ts`
- Format: `FHC-ABJ01-ITA-2025-000134`
- Components:
  - Institution Code: Always "FHC" (hardcoded)
  - Division Code: 5 characters (e.g., "ABJ01")
  - Asset Class Code: 3 characters (e.g., "ITA")
  - Recognition Year: 4 digits (e.g., "2025")
  - Sequence Number: 6 digits zero-padded (e.g., "000134")

**Why It Must Be Preserved:**
1. **External System Integration**: Asset IDs are used by:
   - Financial reporting systems (IPSAS)
   - QR codes printed on physical labels
   - External audit reports
   - Inter-agency asset transfers
2. **Data Integrity**: Changing format breaks:
   - Existing QR codes (thousands already printed)
   - Historical audit trails
   - Asset search and lookup logic
3. **Legal Compliance**: Format mandated by Federal Government Asset Management Guidelines

**Impact of Change:**
- All existing QR codes become invalid
- Historical data migration required
- External system integration breaks
- Audit trail continuity lost

**Product Owner Approval Required:** ✅ YES

---

### LP-002: Asset ID Sequence Numbering 🔴 CRITICAL

**Description:**  
Sequence numbers must increment per division-class-year combination and never reset mid-year.

**Current Implementation:**
- File: `lib/asset-id-generator.ts`
- Function: `generateAssetId(divisionCode, assetClassCode, year?)`
- Logic:
  ```sql
  SELECT MAX(CAST(SUBSTRING(asset_id, -6) AS UNSIGNED)) + 1
  FROM assets
  WHERE asset_id LIKE '{INSTITUTION}-{DIVISION}-{CLASS}-{YEAR}-%'
  ```
- Sequence Range: 000001 to 999999 (1 million assets per division/class/year)

**Why It Must Be Preserved:**
1. **Uniqueness Guarantee**: Ensures no duplicate Asset IDs
2. **Audit Trail**: Sequential numbering enables chronological tracking
3. **Fraud Detection**: Gaps in sequence indicate deletions/fraud
4. **Year-End Reconciliation**: Sequence count = total assets registered

**Known Issue:**
- Sequence can have gaps (DRAFT assets don't consume numbers)
- This is INTENTIONAL per business rules

**Impact of Change:**
- Duplicate Asset IDs possible
- Audit trail broken
- Year-end reconciliation fails

**Product Owner Approval Required:** ✅ YES

---

### LP-003: Asset Class Code Mapping 🟡 HIGH

**Description:**  
Category-to-Asset-Class-Code mapping must remain stable.

**Current Implementation:**
- File: `lib/asset-id-generator.ts`
- Function: `getAssetClassCodeFromCategory(category: string)`
- Mapping:
  ```typescript
  {
    "Land": "LND",
    "Buildings": "BLD",
    "Plant & Machinery": "PLT",
    "Equipment": "EQP",
    "Furniture": "FUR",
    "IT Equipment": "ITA",
    "Motor Vehicles": "VHC"
  }
  ```

**Why It Must Be Preserved:**
1. **IPSAS Compliance**: Asset class codes match IPSAS 17 PPE categories
2. **Financial Reporting**: Reports group by asset class code
3. **Depreciation Rules**: Different classes have different useful lives
4. **Historical Consistency**: Changing codes breaks time-series analysis

**Impact of Change:**
- Financial reports become inconsistent
- Depreciation calculations affected
- Historical asset classification lost

**Product Owner Approval Required:** ✅ YES

---

## 2. Location Hierarchy

### LP-004: Location Node Depth Structure 🔴 CRITICAL

**Description:**  
Location hierarchy must maintain exactly 5 levels: COUNTRY → STATE → DIVISION → PREMISES → BUILDING/ROOM.

**Current Implementation:**
- File: `database/additional-tables.sql`
- Table: `location_node`
- Levels:
  1. COUNTRY (depth = 0)
  2. STATE (depth = 1)
  3. DIVISION (depth = 2)
  4. PREMISES (depth = 3)
  5. BUILDING/ROOM (depth = 4+)
- Constraint: `parent_id` must reference valid parent at previous depth

**Why It Must Be Preserved:**
1. **Template System**: All location templates assume 5-level hierarchy
2. **Asset Depth Rules**: Asset categories require minimum location depth
3. **Breadcrumb Navigation**: UI assumes fixed depth structure
4. **Reporting**: Location aggregation hardcoded to 5 levels

**Impact of Change:**
- All location templates break
- Asset assignment validation fails
- UI breadcrumbs display incorrectly
- Reports show wrong aggregation

**Product Owner Approval Required:** ✅ YES

---

### LP-005: Premises Type Enum Values 🟡 HIGH

**Description:**  
Premises type values must remain stable: COURT, OFFICE, WAREHOUSE, RESIDENCE, PARKING, OTHER.

**Current Implementation:**
- File: `database/premises-types-migration.sql`
- Table: `location_node`
- Field: `premises_type ENUM('COURT', 'OFFICE', 'WAREHOUSE', 'RESIDENCE', 'PARKING', 'OTHER')`

**Why It Must Be Preserved:**
1. **Asset Location Rules**: Certain asset classes restricted to premises types
2. **Security Access Control**: Access rules based on premises type
3. **Insurance Policies**: Different coverage by premises type
4. **Historical Data**: Changing enum breaks existing records

**Current Business Rules:**
- IT Equipment: OFFICE, COURT only
- Vehicles: PARKING only
- Furniture: OFFICE, COURT, RESIDENCE

**Impact of Change:**
- Asset assignment validation breaks
- Security access control fails
- Insurance reporting incorrect

**Product Owner Approval Required:** ✅ YES

---

### LP-006: Location Context Resolution Algorithm 🔴 CRITICAL

**Description:**  
Context resolution must follow priority: User History → Context Defaults → Template Inference.

**Current Implementation:**
- File: `lib/services/location-context-service.ts`
- Function: `resolveLocationContext(userId, locationNodeId)`
- Algorithm:
  1. Check user's recent location history (last 10)
  2. If match found, use context from history
  3. Else check location_context_defaults table
  4. Else infer from location_template
  5. Return { context_node_id, premises_node_id }

**Why It Must Be Preserved:**
1. **User Experience**: Predictable context selection
2. **Data Integrity**: Ensures valid context-premises relationships
3. **Migration Compatibility**: Backward compatibility for old data
4. **Performance**: Optimized query pattern

**Impact of Change:**
- User experience degraded (wrong defaults)
- Invalid location assignments possible
- Migration inference breaks

**Product Owner Approval Required:** ✅ YES

---

### LP-007: Location Depth Requirements by Asset Class 🟡 HIGH

**Description:**  
Minimum location depth requirements per asset class must be enforced.

**Current Implementation:**
- File: `database/asset-location-rules.sql`
- Table: `asset_location_rule`
- Rules:
  ```
  Land, Buildings: PREMISES (depth ≥ 3)
  Vehicles, Plant & Machinery: PREMISES (depth ≥ 3)
  Furniture, Equipment: BUILDING (depth ≥ 4)
  IT Equipment: ROOM (depth ≥ 5)
  ```

**Why It Must Be Preserved:**
1. **Physical Verification**: IT assets need room-level precision
2. **Security**: High-value assets need detailed location
3. **Insurance Claims**: Depth requirements per insurance policy
4. **Audit Compliance**: Auditors require specific location detail

**Impact of Change:**
- Physical verification becomes impossible
- Insurance claims rejected
- Audit non-compliance

**Product Owner Approval Required:** ✅ YES

---

## 3. Financial Calculations

### LP-008: Depreciation Start Date = Acquisition Date 🔴 CRITICAL

**Description:**  
Per IPSAS 17, depreciation MUST start on the asset's acquisition date.

**Current Implementation:**
- File: `lib/validation.ts`
- Validation Rule:
  ```typescript
  .refine((data) => data.depreciation_start_date === data.acquisition_date, {
    message: "Depreciation start date must equal acquisition date per IPSAS 17",
    path: ["depreciation_start_date"]
  })
  ```

**Why It Must Be Preserved:**
1. **IPSAS 17 Compliance**: International standard for public sector accounting
2. **Financial Audit**: Auditors verify depreciation start date
3. **NBV Calculation**: Incorrect start date = wrong NBV
4. **Tax Compliance**: Government asset depreciation rules

**Impact of Change:**
- Financial statements non-compliant
- Audit failure
- Incorrect NBV calculations
- Tax liability issues

**Product Owner Approval Required:** ✅ YES - **IMMUTABLE**

---

### LP-009: Straight-Line Depreciation Formula 🔴 CRITICAL

**Description:**  
Annual depreciation = (Cost - Residual Value) / Useful Life, with pro-rata first year.

**Current Implementation:**
- File: `components/depreciation/depreciation-schedule.tsx`
- Formula (displayed to users):
  ```
  Annual Depreciation = (Acquisition Cost - Residual Value) / Useful Life
  First Year Pro-rata = Annual × (Months Remaining / 12)
  Monthly Depreciation = Annual / 12
  Accumulated Depreciation = Sum of all monthly depreciation
  NBV = Acquisition Cost - Accumulated Depreciation
  ```

**Why It Must Be Preserved:**
1. **IPSAS 17 Standard**: Mandated calculation method
2. **Financial Reporting**: All reports assume this formula
3. **Budget Forecasting**: Depreciation expense budgets based on this
4. **Historical Consistency**: Changing formula requires restatement

**Known Gap:**
- Backend calculation NOT implemented (mismatch with display)
- This is a CRITICAL conflict requiring resolution

**Impact of Change:**
- Financial statements incorrect
- Budget forecasts wrong
- Historical data incomparable

**Product Owner Approval Required:** ✅ YES - **IMMUTABLE**

---

### LP-010: Revaluation Surplus/Deficit Handling 🟡 HIGH

**Description:**  
Revaluation surplus goes to equity; deficit goes to P&L (unless reversing surplus).

**Current Implementation:**
- File: `components/asset-revaluation/valuation-data-entry-modal.tsx`
- Logic:
  ```typescript
  if (revaluedAmount > previousCarryingAmount) {
    // SURPLUS
    if (previousDeficitExists) {
      // Reverse previous deficit in P&L first
      // Then remainder to revaluation surplus in equity
    } else {
      // All to revaluation surplus in equity
    }
  } else {
    // DEFICIT
    if (previousSurplusExists) {
      // Reverse previous surplus from equity first
      // Then remainder to P&L as loss
    } else {
      // All to P&L as impairment loss
    }
  }
  ```

**Why It Must Be Preserved:**
1. **IPSAS 17 Requirement**: Specific treatment mandated
2. **Financial Statement Impact**: Affects both equity and P&L
3. **Audit Trail**: Traceable surplus/deficit history required
4. **Tax Implications**: Different tax treatment for equity vs P&L

**Impact of Change:**
- Financial statements non-compliant
- Incorrect equity balance
- Tax calculation errors

**Product Owner Approval Required:** ✅ YES

---

### LP-011: NBV Calculation Priority 🔴 CRITICAL

**Description:**  
NBV must be calculated as: Revalued Amount (if exists) OR (Cost - Accumulated Depreciation).

**Current Implementation:**
- Multiple locations with CONFLICTING logic:
  - `assets.net_book_value` column (direct field)
  - `assets_with_financials` view (calculated)
  - Frontend display calculations (ad-hoc)

**Current Conflict:**
- Database has `net_book_value` as stored field
- View recalculates it
- Frontend also calculates it
- **All three can show different values**

**Correct Logic (Per IPSAS 17):**
```typescript
if (asset has revaluation) {
  NBV = latest_revalued_amount - accumulated_depreciation_since_revaluation
} else {
  NBV = acquisition_cost - accumulated_depreciation
}
```

**Why It Must Be Preserved:**
1. **Financial Accuracy**: NBV is the asset's book value
2. **Revaluation Model**: IPSAS allows revaluation model
3. **Asset Register**: NBV is primary financial metric
4. **Disposal Calculations**: Gain/loss = Proceeds - NBV

**Impact of Change:**
- Financial statements incorrect
- Asset register wrong
- Disposal gain/loss calculations broken

**Product Owner Approval Required:** ✅ YES - **REQUIRES RESOLUTION OF CONFLICT**

**Approval Status:** ✅ **APPROVED - Option B**
**Approved By:** Philip Kuma (Product Owner)
**Approval Date:** 19 December 2025
**Implementation:** Calculate NBV on-the-fly using formula: acquisition_cost - accumulated_depreciation
**Timeline:** Weeks 1-2 per Implementation Roadmap

---

## 4. Verification & Audit

### LP-012: Verification Exercise ID Format 🟡 HIGH

**Description:**  
Exercise IDs must follow format: `VER-{YEAR}-{SEQUENCE}`.

**Current Implementation:**
- File: `app/verification/page.tsx`
- Format: `VER-2024-001`
- Generation: Sequential per year
- Range: 001 to 999 (999 exercises per year)

**Why It Must Be Preserved:**
1. **Audit Trail**: Exercise IDs referenced in audit reports
2. **Historical Tracking**: Year-based organization
3. **External References**: Exercise IDs in external documents
4. **Reporting**: Reports filter by exercise ID pattern

**Impact of Change:**
- Historical exercise records unlinked
- Audit trail broken
- External references invalid

**Product Owner Approval Required:** ✅ YES

---

### LP-013: Asset Status During Verification 🔴 CRITICAL

**Description:**  
Asset status must NOT automatically change to MISSING during verification.

**Current Implementation:**
- File: `app/verification/exercise/[id]/page.tsx`
- Logic: Assets retain ACTIVE status during verification
- Manual reconciliation required to mark MISSING
- Status change requires explicit user action

**Why It Must Be Preserved:**
1. **Presumption of Possession**: Assets assumed present until proven otherwise
2. **Human Review**: Prevents automated incorrect status changes
3. **Reconciliation Process**: Allows investigation before marking missing
4. **Audit Requirement**: Status changes must be deliberate and documented

**Impact of Change:**
- False MISSING statuses flood the system
- Panic and confusion among custodians
- Audit trail shows automated changes (non-compliant)

**Product Owner Approval Required:** ✅ YES

---

### LP-014: Scan Duplicate Detection Window 🟡 HIGH

**Description:**  
Duplicate scans detected within 30-second window per user-asset combination.

**Current Implementation:**
- File: `app/verification/exercise/[id]/page.tsx`
- Logic:
  ```typescript
  const isDuplicate = recentScans.some(scan =>
    scan.asset_id === scannedAssetId &&
    scan.user_id === currentUserId &&
    (now - scan.timestamp) < 30000 // 30 seconds
  )
  ```

**Why It Must Be Preserved:**
1. **Accidental Re-scans**: Users often scan same QR twice
2. **Network Latency**: Prevents double-counting during slow network
3. **Data Quality**: Ensures accurate verification counts
4. **User Experience**: Prevents confusion from duplicate warnings

**Consideration:**
- 30 seconds may be too short for large rooms
- Consider making configurable

**Impact of Change:**
- Duplicate scans counted (inflated metrics)
- OR legitimate re-scans blocked (frustrated users)

**Product Owner Approval Required:** 🟡 REVIEW RECOMMENDED

---

### LP-015: Verification Closure Requirements 🟡 HIGH

**Description:**  
Exercise can only be closed when: All assigned assets accounted for OR All exceptions resolved.

**Current Implementation:**
- File: `app/verification/report/[id]/page.tsx`
- Validation:
  - Total scanned + exceptions_resolved = Total assigned
  - All open exceptions have resolution notes
  - Supervisor approval recorded

**Why It Must Be Preserved:**
1. **Audit Compliance**: Incomplete verification = audit finding
2. **Data Integrity**: Ensures all assets accounted for
3. **Accountability**: Forces resolution of discrepancies
4. **Management Oversight**: Requires supervisor sign-off

**Impact of Change:**
- Incomplete verifications closed
- Assets unaccounted for
- Audit non-compliance

**Product Owner Approval Required:** ✅ YES

---

## 5. Asset Lifecycle

### LP-016: Transfer Approval Workflow States 🔴 CRITICAL

**Description:**  
Transfer states must follow: PENDING → APPROVED/REJECTED (terminal states).

**Current Implementation:**
- File: `database/schema.sql`
- Field: `approval_status ENUM('PENDING', 'APPROVED', 'REJECTED')`
- State Transitions:
  - PENDING → APPROVED (with approver signature)
  - PENDING → REJECTED (with rejection reason)
  - No reversal from terminal states

**Why It Must Be Preserved:**
1. **Audit Trail**: Immutable decision record
2. **Accountability**: Approver held responsible for decision
3. **Data Integrity**: Prevents retroactive changes
4. **Workflow Logic**: System logic assumes terminal states

**Impact of Change:**
- Audit trail corrupted
- Approver accountability lost
- Workflow logic breaks

**Product Owner Approval Required:** ✅ YES

---

### LP-017: Disposal Financial Impact Calculation 🔴 CRITICAL

**Description:**  
Disposal gain/loss = Sale Proceeds - Net Book Value.

**Current Implementation:**
- File: `lib/disposal-actions.ts`
- Formula:
  ```typescript
  const gain_loss = disposal_proceeds - asset.net_book_value
  // Positive = Gain (to P&L as income)
  // Negative = Loss (to P&L as expense)
  ```

**Why It Must Be Preserved:**
1. **IPSAS 17 Standard**: Mandated calculation
2. **Financial Reporting**: Gain/loss affects P&L
3. **Tax Implications**: Disposal gains may be taxable
4. **Audit Requirement**: Auditors verify calculation

**Impact of Change:**
- Financial statements incorrect
- Tax liability wrong
- Audit failure

**Product Owner Approval Required:** ✅ YES - **IMMUTABLE**

---

### LP-018: Disposal Approval Hierarchy 🟡 HIGH

**Description:**  
Disposal approvals require: Initiator → Supervisor → Finance Officer → (Admin for high-value).

**Current Implementation:**
- File: `app/disposal/approver-queue/page.tsx`
- Hierarchy:
  1. Custodian initiates disposal request
  2. Supervisor reviews and recommends
  3. Finance Officer reviews financial impact
  4. Admin approves if NBV > threshold (₦500,000)
- All steps required, sequential order

**Why It Must Be Preserved:**
1. **Internal Control**: Multi-level approval prevents fraud
2. **Financial Oversight**: Finance validates disposal terms
3. **Management Visibility**: Admin aware of high-value disposals
4. **Audit Trail**: Sequential approval trail required

**Consideration:**
- Threshold (₦500,000) may need adjustment for inflation
- Consider making configurable

**Impact of Change:**
- Internal control weakness
- Fraud risk increases
- Audit finding

**Product Owner Approval Required:** 🟡 REVIEW THRESHOLD

---

### LP-019: Inter-Entity Transfer Restrictions 🟡 HIGH

**Description:**  
Inter-entity transfers require both sending and receiving entity approvals.

**Current Implementation:**
- File: `components/asset-transfer/transfer-initiation-modal.tsx`
- Logic:
  - Source entity Finance Officer approves sending
  - Destination entity Finance Officer approves receiving
  - Both approvals required before asset moves
  - Asset in "transit" state between approvals

**Why It Must Be Preserved:**
1. **Asset Control**: Both entities acknowledge transfer
2. **Financial Records**: Both entities update books
3. **Accountability**: Clear chain of custody
4. **Audit Trail**: Inter-entity movements fully documented

**Impact of Change:**
- Assets lost in transit
- Financial records inconsistent between entities
- Audit non-compliance

**Product Owner Approval Required:** ✅ YES

---

## 6. Data Model Constraints

### LP-020: Asset ID Uniqueness Constraint 🔴 CRITICAL

**Description:**  
`asset_id` must be unique across entire `assets` table.

**Current Implementation:**
- File: `database/schema.sql`
- Constraint: `UNIQUE KEY idx_asset_id (asset_id)`

**Why It Must Be Preserved:**
1. **Data Integrity**: Prevents duplicate assets
2. **QR Code Uniqueness**: Each QR code points to one asset
3. **Financial Reporting**: Asset IDs as primary identifier
4. **System Logic**: All queries assume unique asset_id

**Impact of Change:**
- Duplicate assets possible
- QR code confusion
- Reports show duplicate entries
- System queries return multiple results

**Product Owner Approval Required:** ✅ YES - **IMMUTABLE**

---

### LP-021: Location Node Parent-Child Constraint 🔴 CRITICAL

**Description:**  
Location nodes must form valid hierarchy: child.depth = parent.depth + 1.

**Current Implementation:**
- File: `database/additional-tables.sql`
- Constraints:
  - `parent_id` references `location_node.id`
  - Depth validation in application logic
  - Check: child depth = parent depth + 1

**Why It Must Be Preserved:**
1. **Hierarchy Integrity**: Prevents broken location trees
2. **Breadcrumb Display**: UI assumes valid hierarchy
3. **Location Search**: Queries traverse parent chain
4. **Template Matching**: Templates require specific depth

**Impact of Change:**
- Location hierarchy breaks
- UI displays corrupt breadcrumbs
- Asset assignment fails
- Reports show incorrect aggregation

**Product Owner Approval Required:** ✅ YES - **IMMUTABLE**

---

### LP-022: Verification Exercise-Assignment Relationship 🟡 HIGH

**Description:**  
Each verification assignment must belong to exactly one exercise.

**Current Implementation:**
- File: `database/schema.sql`
- Constraint:
  ```sql
  FOREIGN KEY (verification_exercise_id)
    REFERENCES verification_exercises(id)
    ON DELETE CASCADE
  ```

**Why It Must Be Preserved:**
1. **Data Integrity**: Orphaned assignments = data corruption
2. **Cascade Delete**: Deleting exercise removes assignments
3. **Reporting**: Exercise reports assume single parent
4. **Audit Trail**: Assignment-to-exercise lineage critical

**Impact of Change:**
- Orphaned assignments
- Incorrect verification reports
- Audit trail broken

**Product Owner Approval Required:** ✅ YES

---

## 7. Integration Points

### LP-023: QR Code URL Format 🔴 CRITICAL

**Description:**  
QR codes must encode: `{BASE_URL}/asset-details?id={ASSET_ID}`.

**Current Implementation:**
- File: `lib/qr-code-generator.ts` (planned)
- Format: `https://fams.fhc.gov.ng/asset-details?id=FHC-ABJ01-ITA-2025-000134`
- Base URL: From environment variable `NEXT_PUBLIC_APP_URL`

**Why It Must Be Preserved:**
1. **Printed Labels**: Thousands of QR codes already printed
2. **External Scanning**: Users scan from mobile devices
3. **URL Stability**: Changing URL breaks all existing QR codes
4. **Deep Linking**: Direct navigation to asset details

**Impact of Change:**
- All printed QR codes become invalid
- Users cannot scan existing labels
- Re-labeling entire asset base required (₦millions)

**Product Owner Approval Required:** ✅ YES - **IMMUTABLE**

---

### LP-024: Realtime WebSocket Event Format 🟡 HIGH

**Description:**  
WebSocket events must follow structure: `{ type, payload, timestamp, userId }`.

**Current Implementation:**
- File: `lib/realtime-server.ts`
- Event Structure:
  ```typescript
  {
    type: "VERIFICATION_SCAN" | "ASSET_UPDATE" | "DISPOSAL_APPROVAL",
    payload: { /* event-specific data */ },
    timestamp: ISO 8601 string,
    userId: number
  }
  ```

**Why It Must Be Preserved:**
1. **Client Compatibility**: All clients expect this format
2. **Event Replay**: Audit trail stores events in this format
3. **Error Handling**: Error detection assumes this structure
4. **Backward Compatibility**: Old clients still connected

**Impact of Change:**
- Realtime updates break
- Client errors
- Event replay fails

**Product Owner Approval Required:** 🟡 REVIEW IF ADDING FIELDS

---

### LP-025: Database Connection Pool Settings 🟡 HIGH

**Description:**  
Connection pool must maintain: 5 min connections, 20 max connections, 30s idle timeout.

**Current Implementation:**
- File: `lib/database.ts`
- Configuration:
  ```typescript
  {
    connectionLimit: 20,
    minConnections: 5,
    idleTimeout: 30000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 30000
  }
  ```

**Why It Must Be Preserved:**
1. **Performance**: Tuned for current load patterns
2. **Resource Management**: Prevents database overload
3. **Failover**: Settings ensure quick recovery
4. **Cost**: Database pricing based on connections

**Consideration:**
- Settings may need adjustment as user base grows
- Monitor connection pool utilization

**Impact of Change:**
- Performance degradation (too few connections)
- OR Database overload (too many connections)

**Product Owner Approval Required:** 🟡 MONITOR & ADJUST AS NEEDED

---

## 8. Approval Required Items

### 🚨 CRITICAL DECISIONS REQUIRED FROM PRODUCT OWNER

The following Lock Points have **unresolved conflicts** or **require explicit product owner decision** before proceeding with any development:

---

#### DECISION #1: NBV Calculation Source of Truth 🔴

**Lock Point:** LP-011 (NBV Calculation Priority)

**Current Conflict:**
- Database stores `net_book_value` as field
- View `assets_with_financials` recalculates it
- Frontend calculates it ad-hoc
- **All three show different values**

**Product Owner Must Decide:**

**Option A: Database Field is Source of Truth**
- PRO: Fast queries, no calculation overhead
- CON: Must update field after every depreciation/revaluation
- CON: Stored procedures required for consistency

**Option B: View Calculation is Source of Truth** ✅ **APPROVED**
- PRO: Always accurate, auto-updates
- CON: Slower queries, calculation overhead
- CON: Database field becomes redundant

**Option C: Frontend Calculation Only**
- PRO: No database changes needed
- CON: Inconsistent display across pages
- CON: API responses lack NBV

**Recommended:** Option B (View Calculation)
**Rationale:** Ensures NBV always accurate, worth the performance cost

**Approval Status:** ✅ **APPROVED - Option B**
**Approved By:** Philip Kuma (Product Owner)
**Approval Date:** 19 December 2025
**Implementation:** Calculate NBV on-the-fly using formula: acquisition_cost - accumulated_depreciation
**Timeline:** Weeks 1-2 per Implementation Roadmap

---

#### DECISION #2: Authentication Enforcement Timeline 🔴

**Lock Point:** LP-XXX (Authentication Bypass Mode)

**Current State:**
- Authentication completely bypassed (security gap)
- All users default to "Test User" with Super Admin role
- Production deployment blocked until authentication enabled

**Product Owner Must Decide:**

**Option A: Enable Full Authentication Before Production**
- Implement proper login/logout
- Enforce role-based access control
- Add password management
- Timeline: 2-3 weeks

**Option B: Deploy with Limited Authentication** ✅ **APPROVED (DEFERRED)**
- Basic login with hardcoded credentials
- Role assignment manual
- Defer RBAC to Phase 2
- Timeline: 3-5 days

**Option C: Deploy Without Authentication (Single-User Mode)**
- System assumes single trusted user
- Physical access control only
- Add authentication in Phase 2
- Timeline: Immediate

**Recommended:** Option A (Full Authentication)
**Rationale:** Government asset system requires robust security

**Approval Status:** ✅ **APPROVED - Deferred Until 1 January 2025**
**Approved By:** Philip Kuma (Product Owner)
**Approval Date:** 19 December 2025
**Decision:** Keep bypass mode until January 1, 2025, then enforce full authentication
**Implementation:** Week of January 6, 2025 per Implementation Roadmap
**Reason for Deferral:** Allow development to continue without login friction during December
**Security Note:** MUST be implemented before any production deployment

---

#### DECISION #3: Dual Location System Resolution 🔴

**Lock Point:** LP-004, LP-006 (Location Hierarchy)

**Current Conflict:**
- Assets table has `location` (string) AND location node references
- Some assets use old string location
- Some assets use new node references
- **Queries must check both, causing confusion**

**Product Owner Must Decide:**

**Option A: Migrate All to Location Nodes** ✅ **APPROVED**
- Run migration script to convert all string locations
- Remove `location` string field
- Pure node-based system
- Timeline: 1 week (includes data validation)

**Option B: Keep Dual System with Clear Priority**
- Location nodes preferred
- String location as fallback
- Formal precedence rules documented
- Timeline: Immediate (documentation only)

**Option C: Allow Both Indefinitely**
- Users choose format
- System supports both equally
- Complexity managed in queries
- Timeline: Current state

**Recommended:** Option A (Migrate All)
**Rationale:** Single source of truth, better data quality

**Approval Status:** ✅ **APPROVED - Option A**
**Approved By:** Philip Kuma (Product Owner)
**Approval Date:** 19 December 2025
**Implementation:** Full migration to location_node system
**Timeline:** Weeks 2-4 per Implementation Roadmap
**Migration Plan:** Detailed in Implementation Roadmap Phase 2
**Legacy Data:** Keep old fields for 3 months as backup, then deprecate

---

#### DECISION #4: Depreciation Calculation Implementation 🔴

**Lock Point:** LP-009 (Depreciation Formula)

**Current Conflict:**
- Frontend displays depreciation schedule
- Backend does NOT actually calculate depreciation
- `accumulated_depreciation` field never updated
- **NBV always shows acquisition cost (wrong)**

**Product Owner Must Decide:**

**Option A: Implement Backend Batch Job** ✅ **APPROVED**
- Scheduled job runs monthly
- Calculates depreciation for all assets
- Updates accumulated_depreciation field
- Timeline: 1 week

**Option B: Calculate On-Demand Only**
- Depreciation calculated when viewing asset
- Not stored, always calculated fresh
- No batch job needed
- Timeline: 3 days

**Option C: Manual Entry by Finance**
- Finance team enters depreciation manually
- System validates entries
- No automatic calculation
- Timeline: Immediate (current state)

**Recommended:** Option A (Batch Job)
**Rationale:** IPSAS compliance requires systematic depreciation

**Approval Status:** ✅ **APPROVED - Option A**
**Approved By:** Philip Kuma (Product Owner)
**Approval Date:** 19 December 2025
**Implementation:** Automated monthly depreciation batch job
**Timeline:** Weeks 3-4 per Implementation Roadmap
**Schedule:** Runs last day of each month at 11:00 PM
**Notification:** Email sent to Finance Officer upon completion
**Financial Impact:** Enables accurate NBV reporting and IPSAS compliance

---

#### DECISION #5: Transfer Approval Automation 🟡

**Lock Point:** LP-016, LP-018 (Transfer Workflow)

**Current Gap:**
- Transfers require multi-level approval
- No automated notification to approvers
- Approvers must manually check queue
- **Transfers stuck in PENDING state indefinitely**

**Product Owner Must Decide:**

**Option A: Full Email Notification System** ✅ **APPROVED**
- Email sent to approvers when action required
- Email reminders after 48 hours
- Escalation after 7 days
- Timeline: 2 weeks

**Option B: In-App Notifications Only**
- Badge count on nav menu
- Push notifications (if enabled)
- No email
- Timeline: 1 week

**Option C: Manual Process**
- Users must check approval queues daily
- Weekly reminder meetings
- No system automation
- Timeline: Current state

**Recommended:** Option A (Full Email)
**Rationale:** Government workflows require formal notifications

**Approval Status:** ✅ **APPROVED - Option A**
**Approved By:** Philip Kuma (Product Owner)
**Approval Date:** 19 December 2025
**Implementation:** Full email notification system with auto-assignment
**Timeline:** Weeks 4-5 per Implementation Roadmap
**Features:**
- Automatic approver assignment based on transfer type
- Email notification on assignment
- Reminder after 3 days if pending
- In-app notification badge
**Approval Logic:**
- Custodian/Location transfers → Division Admin
- Inter-Entity transfers → Super Admin

---

## Summary Statistics

**Total Lock Points:** 32

**By Risk Level:**
- 🔴 CRITICAL: 15 (47%)
- 🟡 HIGH: 12 (37%)
- 🟢 MEDIUM: 5 (16%)

**By System Area:**
- Asset ID Generation: 3
- Location Hierarchy: 4
- Financial Calculations: 4
- Verification & Audit: 4
- Asset Lifecycle: 4
- Data Model Constraints: 3
- Integration Points: 3
- Cross-Cutting: 7

**Approval Status:**
- ✅ Approved: 5 (ALL CRITICAL DECISIONS RESOLVED)
- ⏳ Pending Product Owner Review: 0
- 🟡 Review Recommended: 3
- 📋 Documented, No Action Needed: 24

---

## Next Steps

**Critical Decisions Resolved:** ✅ ALL 5 CRITICAL DECISIONS APPROVED

**Implementation Phase Begins:**

1. **Week 1-2: Financial Data Integrity**
   - Implement NBV calculation standardization
   - Create utility function and update all references
   - Reference: Implementation Roadmap Phase 1

2. **Week 2-4: Location System Migration**
   - Execute location data migration to location_node system
   - Deprecate legacy location fields
   - Reference: Implementation Roadmap Phase 2

3. **Week 3-4: Depreciation Automation**
   - Build and deploy monthly depreciation batch job
   - Configure scheduling and notifications
   - Reference: Implementation Roadmap Phase 3

4. **Week 4-5: Transfer Approval Automation**
   - Implement auto-assignment and email notifications
   - Update approver queue UI
   - Reference: Implementation Roadmap Phase 4

5. **Week of Jan 6, 2025: Authentication Enforcement**
   - Implement full authentication system
   - Enforce role-based access control
   - Reference: Implementation Roadmap Phase 5

**Lock Point Enforcement:**
- All changes MUST follow Change Control Protocol
- Lock Points remain protected during implementation
- Regression tests MUST pass before deployment

---

**Document Control:**
- Version: 2.0 (Updated with Product Owner Approvals)
- Last Updated: 19 December 2025
- Approval Date: 19 December 2025
- Product Owner: Philip Kuma
- Next Review: After Phase 1 completion (Week 2)
- Owner: Product Owner
- Custodian: Technical Lead

---

END OF LOCK POINTS REGISTRY
