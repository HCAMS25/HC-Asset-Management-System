# AS-BUILT FUNCTIONAL REQUIREMENTS DOCUMENT (FRD)
# FEDERAL ASSETS MANAGEMENT SYSTEM (FAMS)
# STEP 5: FINANCIAL MANAGEMENT BUSINESS RULES

**Document Version:** 1.0  
**Date:** December 17, 2024  
**Status:** AS-BUILT (Documents Current Implementation)  
**Classification:** Internal Use

---

## Table of Contents

1. [Overview](#1-overview)
2. [Depreciation Calculation Rules](#2-depreciation-calculation-rules)
3. [Depreciation Posting Rules](#3-depreciation-posting-rules)
4. [Revaluation Business Rules](#4-revaluation-business-rules)
5. [Impairment Detection Rules](#5-impairment-detection-rules)
6. [Net Book Value (NBV) Calculation](#6-net-book-value-nbv-calculation)
7. [Financial Period Rules](#7-financial-period-rules)
8. [Residual Value Rules](#8-residual-value-rules)
9. [Useful Life Management](#9-useful-life-management)
10. [Financial Reporting Integration](#10-financial-reporting-integration)

---

## 1. Overview

### 1.1 Purpose

This document specifies the technical business rules for financial management of assets in FAMS, covering:
- Depreciation calculation algorithms (Straight-Line, Declining Balance)
- Revaluation surplus/deficit handling
- Impairment loss recognition
- Net Book Value computation
- Financial posting mechanisms

### 1.2 IPSAS Compliance

All financial rules comply with:
- **IPSAS 17**: Property, Plant, and Equipment
- **IPSAS 21**: Impairment of Non-Cash-Generating Assets
- **IPSAS 26**: Impairment of Cash-Generating Assets

### 1.3 Implementation Status

| Module | Status | Completeness |
|--------|--------|--------------|
| Depreciation Calculation | **PARTIALLY IMPLEMENTED** | UI exists, calculation logic incomplete |
| Depreciation Posting | **NOT IMPLEMENTED** | Planned, no code exists |
| Revaluation Management | **FULLY IMPLEMENTED** | Complete workflow with approval |
| Impairment Detection | **NOT IMPLEMENTED** | Placeholder references only |
| NBV Calculation | **PARTIALLY IMPLEMENTED** | Formula exists, not automated |
| Financial Posting | **NOT IMPLEMENTED** | No GL integration |

---

## 2. Depreciation Calculation Rules

### 2.1 Depreciation Methods

**Business Rule BR-DEP-001:**
```
SUPPORTED DEPRECIATION METHODS:
  1. Straight-Line (default)
  2. Declining Balance (Reducing Balance)
  3. Sum-of-Years-Digits (planned, not implemented)

SELECTION RULE:
  - IF asset.category IN ('Land', 'Art', 'Antiques')
    THEN depreciation_method = NULL (non-depreciable)
  - ELSE depreciation_method = 'Straight-Line' (default)

OVERRIDE ALLOWED: Yes, during asset creation or edit
```

### 2.2 Straight-Line Depreciation

**Business Rule BR-DEP-002:**
```
FORMULA:
  Annual Depreciation = (Cost - Residual Value) / Useful Life Years

CALCULATION STEPS:
  1. Depreciable Amount = Acquisition Cost - Residual Value
  2. Annual Depreciation = Depreciable Amount ÷ Useful Life Years
  3. Monthly Depreciation = Annual Depreciation ÷ 12
  4. Accumulated Depreciation += Period Depreciation
  5. Net Book Value = Acquisition Cost - Accumulated Depreciation

EXAMPLE:
  Cost: ₦1,200,000
  Residual Value: ₦200,000
  Useful Life: 10 years
  
  Depreciable Amount = 1,200,000 - 200,000 = ₦1,000,000
  Annual Depreciation = 1,000,000 ÷ 10 = ₦100,000/year
  Monthly Depreciation = 100,000 ÷ 12 = ₦8,333.33/month
```

**Business Rule BR-DEP-003:**
```
PRORATED FIRST YEAR:
  IF acquisition_date is mid-year
  THEN first_year_depreciation = (Annual Depreciation × months_owned) ÷ 12

EXAMPLE:
  Asset acquired: July 1, 2024
  Financial year: January 1 - December 31
  Months owned in 2024: 6 months
  
  First Year Depreciation = (₦100,000 × 6) ÷ 12 = ₦50,000
```

### 2.3 Declining Balance Depreciation

**Business Rule BR-DEP-004:**
```
FORMULA:
  Depreciation = Net Book Value × Depreciation Rate

CALCULATION STEPS:
  1. IF first period:
     Opening NBV = Acquisition Cost
  2. ELSE:
     Opening NBV = Previous NBV
  3. Period Depreciation = Opening NBV × Rate
  4. Closing NBV = Opening NBV - Period Depreciation
  5. STOP when NBV <= Residual Value

RATE DETERMINATION:
  Rate = (1 - (Residual Value / Cost) ^ (1 / Useful Life)) × 100

EXAMPLE:
  Cost: ₦1,000,000
  Residual Value: ₦100,000
  Useful Life: 5 years
  
  Rate = (1 - (100,000 / 1,000,000) ^ (1/5)) × 100
       = (1 - 0.3981) × 100
       = 60.19%
  
  Year 1: 1,000,000 × 60.19% = ₦601,900
  Year 2: 398,100 × 60.19% = ₦239,636
  Year 3: 158,464 × 60.19% = ₦95,390
  ...continues until NBV = ₦100,000
```

### 2.4 Non-Depreciable Assets

**Business Rule BR-DEP-005:**
```
NON-DEPRECIABLE ASSET CATEGORIES:
  - Land
  - Art and Artifacts
  - Antiques
  - Assets under construction (until completion)
  - Assets held for disposal (depreciation stops)

VALIDATION:
  IF asset.category IN non_depreciable_list
  THEN:
    - depreciation_method = NULL
    - useful_life_years = NULL
    - depreciation_rate = 0
    - annual_depreciation = 0
    - accumulated_depreciation = 0
    - net_book_value = acquisition_cost (never changes)

EXCEPTION:
  IF land has depreciable improvements (buildings):
    - Land: Non-depreciable
    - Building on land: Depreciable separately
```

### 2.5 Depreciation Start Date

**Business Rule BR-DEP-006:**
```
DEPRECIATION START RULE:
  depreciation_start_date = acquisition_date

RATIONALE (IPSAS 17.55):
  "Depreciation begins when the asset is available for use"

VALIDATION:
  IF depreciation_start_date != acquisition_date
  THEN REJECT with error:
    "Depreciation start date must equal acquisition date per IPSAS 17"

EXCEPTION (Planned, Not Implemented):
  IF acquisition_date_basis = "DATE_OF_RECOGNITION"
  AND asset was acquired years ago but just recognized:
    - Allow backdated depreciation calculation
    - Create catch-up depreciation entries
    - Adjust opening balances
```

### 2.6 Depreciation Frequency

**Business Rule BR-DEP-007:**
```
SUPPORTED FREQUENCIES:
  - monthly (default)
  - quarterly
  - yearly

CALCULATION ADJUSTMENT:
  IF frequency = "monthly":
    period_depreciation = annual_depreciation ÷ 12
  ELSE IF frequency = "quarterly":
    period_depreciation = annual_depreciation ÷ 4
  ELSE IF frequency = "yearly":
    period_depreciation = annual_depreciation

POSTING SCHEDULE:
  - Monthly: Last day of each month
  - Quarterly: Last day of Q1, Q2, Q3, Q4
  - Yearly: Last day of financial year (December 31)

CURRENT IMPLEMENTATION:
  - Frequency field exists in assets table
  - No automated depreciation run implemented
  - Manual calculation only
```

### 2.7 Fully Depreciated Assets

**Business Rule BR-DEP-008:**
```
DEFINITION:
  An asset is fully depreciated when:
    net_book_value <= residual_value

BEHAVIOR:
  WHEN net_book_value <= residual_value
  THEN:
    - STOP calculating further depreciation
    - accumulated_depreciation = acquisition_cost - residual_value
    - net_book_value = residual_value (frozen)
    - status remains "ACTIVE" (asset still in use)
    - DO NOT automatically dispose

REPORTING:
  - Fully depreciated assets appear in register
  - NBV shows residual value
  - Age shows actual years since acquisition
  - Useful life shows as "Fully Depreciated"
```

---

## 3. Depreciation Posting Rules

### 3.1 Posting Entry Structure

**Business Rule BR-POST-001:**
```
DEPRECIATION JOURNAL ENTRY (Monthly/Quarterly/Yearly):

  DEBIT:  Depreciation Expense          ₦XXX,XXX
  CREDIT: Accumulated Depreciation      ₦XXX,XXX

ACCOUNT CODES (Example):
  - Depreciation Expense: 6200-xxxx (by category)
  - Accumulated Depreciation: 1800-xxxx (contra-asset)

POSTING DATE:
  - Last day of the period
  - Must be within open financial period

NARRATION:
  "Depreciation for [PERIOD] - [CATEGORY] - [ASSET_COUNT] assets"
```

**Current Implementation Status:** NOT IMPLEMENTED

### 3.2 Batch Posting Process

**Business Rule BR-POST-002:**
```
DEPRECIATION RUN WORKFLOW:

STEP 1: SELECT ELIGIBLE ASSETS
  SELECT * FROM assets
  WHERE status = 'ACTIVE'
  AND depreciation_method IS NOT NULL
  AND net_book_value > residual_value
  AND deleted_at IS NULL

STEP 2: CALCULATE DEPRECIATION
  FOR EACH asset:
    - Calculate period depreciation
    - Update accumulated_depreciation
    - Update net_book_value
    - Create depreciation_schedule entry

STEP 3: VALIDATE CALCULATIONS
  FOR EACH asset:
    - ASSERT net_book_value >= residual_value
    - ASSERT accumulated_depreciation <= (cost - residual)
    - Log exceptions for review

STEP 4: CREATE POSTING BATCH
  - Group by category
  - Aggregate amounts per category
  - Generate posting batch ID
  - Create journal entries

STEP 5: POST TO GENERAL LEDGER (Planned)
  - Call GL API
  - Record posting reference
  - Mark schedules as posted

STEP 6: NOTIFICATION
  - Email Finance Officer
  - Show posting summary
  - Highlight exceptions

ROLLBACK RULE:
  IF any step fails:
    - Rollback all database changes
    - Log error details
    - Notify administrator
    - Do NOT partially post
```

**Current Implementation Status:** UI exists, backend logic NOT IMPLEMENTED

### 3.3 Period Control

**Business Rule BR-POST-003:**
```
PERIOD LOCKING:
  - Only one depreciation run per period
  - Cannot post to closed periods
  - Cannot skip periods (sequential posting)

VALIDATION:
  IF attempting to post for period "2024-02":
    REQUIRE depreciation_schedule entry for "2024-01" exists and is_posted = TRUE
    REQUIRE financial_period "2024-02" status = 'OPEN'
    REQUIRE no existing posted entry for "2024-02"

OVERRIDE:
  - Super Admin can reopen periods
  - Audit trail records reopening
  - Adjustment postings allowed

CURRENT IMPLEMENTATION: NOT IMPLEMENTED
```

### 3.4 Reversal and Adjustments

**Business Rule BR-POST-004:**
```
DEPRECIATION REVERSAL:
  WHEN depreciation posting needs correction:
    1. Create reversal entry (debits/credits reversed)
    2. Narration: "Reversal of [ORIGINAL_REFERENCE]"
    3. Post corrected entry
    4. Link reversal to original via reference_id
    5. Update asset accumulated_depreciation

ADJUSTMENT POSTING:
  WHEN asset cost changes mid-life (e.g., revaluation):
    1. Calculate new annual depreciation
    2. Adjust remaining useful life
    3. Post catch-up or refund entry
    4. Update depreciation schedule going forward

AUDIT REQUIREMENT:
  - All reversals logged in audit_logs
  - Approval required from Finance Officer
  - Reason code mandatory

CURRENT IMPLEMENTATION: NOT IMPLEMENTED
```

---

## 4. Revaluation Business Rules

### 4.1 Revaluation Initiation

**Business Rule BR-REVAL-001:**
```
WHO CAN INITIATE:
  - Asset Managers
  - Finance Officers
  - Administrators

WHEN TO REVALUE:
  - Significant market value change (>15% from NBV)
  - Major improvements/enhancements made
  - Periodic revaluation (every 3-5 years for Land/Buildings)
  - Required by IPSAS 17 for fair value model

MANDATORY FIELDS:
  - asset_id
  - valuation_date (cannot be future)
  - valuation_method (Market/Income/Cost Approach)
  - new_fair_value (must be positive)
  - valuer_name (licensed valuer)
  - valuation_certificate (PDF upload)

VALIDATION:
  IF valuation_date > today
  THEN REJECT "Valuation date cannot be in the future"
  
  IF new_fair_value <= 0
  THEN REJECT "Fair value must be positive"
  
  IF certificate_file is NULL
  THEN REJECT "Signed valuation certificate is mandatory"
```

**File:** `components/asset-revaluation/valuation-data-entry-modal.tsx`

### 4.2 Revaluation Surplus/Deficit Calculation

**Business Rule BR-REVAL-002:**
```
CALCULATION:
  revaluation_gain_loss = new_fair_value - current_nbv

CLASSIFICATION:
  IF revaluation_gain_loss > 0:
    TYPE = "Revaluation Surplus"
    ACCOUNT = "Revaluation Reserve" (Equity account)
    
  IF revaluation_gain_loss < 0:
    TYPE = "Revaluation Deficit"
    ACCOUNT = "Revaluation Loss" (Expense account)

EXAMPLE 1: SURPLUS
  Current NBV: ₦50,000,000
  New Fair Value: ₦52,500,000
  Revaluation Surplus: ₦2,500,000
  
  JOURNAL ENTRY (on approval):
    DEBIT:  Asset (PPE)              ₦2,500,000
    CREDIT: Revaluation Reserve      ₦2,500,000

EXAMPLE 2: DEFICIT
  Current NBV: ₦1,000,000
  New Fair Value: ₦950,000
  Revaluation Deficit: -₦50,000
  
  JOURNAL ENTRY (on approval):
    DEBIT:  Revaluation Loss         ₦50,000
    CREDIT: Asset (PPE)              ₦50,000
```

**File:** `app/revaluation/page.tsx` (Lines 25-61, gain/loss calculation)

### 4.3 Revaluation Approval Workflow

**Business Rule BR-REVAL-003:**
```
WORKFLOW STATES:
  1. Pending Approval (initial submission)
  2. Approved (Finance Officer approved)
  3. Rejected (Finance Officer rejected)

STATE TRANSITIONS:
  Pending Approval → Approved
    - Triggered by: Finance Officer clicks "Approve"
    - Effect: Revaluation applied to asset
    - Posting: Journal entry created (if implemented)
    - Notification: Email to initiator
    
  Pending Approval → Rejected
    - Triggered by: Finance Officer clicks "Reject"
    - Effect: No changes to asset
    - Required: rejection_remarks (mandatory)
    - Notification: Email to initiator with remarks

APPROVAL VALIDATION:
  REQUIRE user.role IN ('Finance Officer', 'Super Admin')
  REQUIRE status = 'Pending Approval'
  REQUIRE approval_notes IS NOT NULL (recommended)

POST-APPROVAL ACTIONS:
  1. Update asset.acquisition_cost = new_fair_value
  2. Reset accumulated_depreciation = 0
  3. Recalculate depreciation schedule
  4. Update residual_value proportionally
  5. Update remaining_useful_life (if changed)
  6. Create revaluation_history entry
  7. Post journal entry (if GL integrated)
```

**File:** `app/revaluation/approver-queue/review/[id]/page.tsx`

### 4.4 Depreciation After Revaluation

**Business Rule BR-REVAL-004:**
```
RECALCULATION RULES:

NEW DEPRECIATION BASE:
  acquisition_cost = new_fair_value
  accumulated_depreciation = 0 (reset)
  
NEW RESIDUAL VALUE:
  IF residual_rate was defined:
    new_residual_value = new_fair_value × (default_residual_rate / 100)
  ELSE:
    new_residual_value = 0

NEW DEPRECIABLE AMOUNT:
  depreciable_amount = new_fair_value - new_residual_value

REMAINING USEFUL LIFE:
  OPTION 1: Keep original remaining life
    remaining_years = original_useful_life - years_elapsed
  
  OPTION 2: Reset to full useful life (common for major revaluation)
    remaining_years = original_useful_life
  
  OPTION 3: Valuer determines new remaining life
    remaining_years = valuer_estimate

CURRENT IMPLEMENTATION:
  Remaining useful life captured during revaluation
  Stored in revaluation_requests.remaining_useful_life

NEW ANNUAL DEPRECIATION:
  annual_depreciation = depreciable_amount ÷ remaining_useful_life
```

**File:** `lib/repositories/revaluation-repository.ts` (Lines 167-168)

### 4.5 Revaluation Frequency Limits

**Business Rule BR-REVAL-005:**
```
MINIMUM INTERVAL:
  Land/Buildings: 3 years between revaluations
  Other PPE: 5 years between revaluations
  
EXCEPTION:
  - Significant impairment indicators
  - Major capital improvements
  - Regulatory requirement
  - Management decision

VALIDATION:
  SELECT last_revaluation_date FROM revaluation_requests
  WHERE asset_id = ? AND status = 'Approved'
  ORDER BY valuation_date DESC LIMIT 1
  
  IF last_revaluation_date IS NOT NULL:
    years_since_last = DATEDIFF(YEAR, last_revaluation_date, today)
    
    IF asset.category IN ('Land', 'Buildings'):
      REQUIRE years_since_last >= 3
    ELSE:
      REQUIRE years_since_last >= 5
    
    ON VIOLATION:
      SHOW WARNING but ALLOW with management approval

CURRENT IMPLEMENTATION: NOT VALIDATED (no frequency check)
```

### 4.6 Revaluation Model vs Cost Model

**Business Rule BR-REVAL-006:**
```
IPSAS 17 ACCOUNTING MODELS:

COST MODEL (Default):
  - Asset carried at cost less accumulated depreciation
  - No revaluation allowed
  - Impairment losses recognized

REVALUATION MODEL:
  - Asset carried at fair value at revaluation date
  - Less subsequent accumulated depreciation
  - Revaluation gains to equity (Revaluation Reserve)
  - Revaluation losses to P&L (Expense)

CURRENT IMPLEMENTATION:
  - System supports revaluation model
  - No explicit model selection flag
  - Assumes Cost Model by default
  - Revaluation is optional, ad-hoc process

REQUIREMENT (Planned):
  - Add accounting_model field to asset categories
  - Enforce model consistency
  - Prevent mixing models within asset class
```

---

## 5. Impairment Detection Rules

### 5.1 Impairment Indicators

**Business Rule BR-IMP-001:**
```
IMPAIRMENT INDICATORS (IPSAS 21):

EXTERNAL SOURCES:
  - Market value declined significantly
  - Adverse changes in technological, market, economic, legal environment
  - Increase in market interest rates affecting discount rate
  - Net assets of entity > market capitalization

INTERNAL SOURCES:
  - Physical damage
  - Asset idle or plans to dispose
  - Worse economic performance than expected
  - Evidence of obsolescence

DETECTION FREQUENCY:
  - Annual impairment review (year-end)
  - Ad-hoc when indicator present

CURRENT IMPLEMENTATION: NOT IMPLEMENTED
  - No automatic impairment detection
  - Manual review by Finance Officer
  - Placeholder references in IPSAS PPE Schedule
```

### 5.2 Impairment Loss Calculation

**Business Rule BR-IMP-002:**
```
RECOVERABLE AMOUNT:
  recoverable_amount = MAX(fair_value_less_costs, value_in_use)

IMPAIRMENT LOSS:
  IF recoverable_amount < carrying_amount (NBV):
    impairment_loss = carrying_amount - recoverable_amount
  ELSE:
    impairment_loss = 0

JOURNAL ENTRY (when impairment recognized):
  DEBIT:  Impairment Loss (Expense)    ₦XXX
  CREDIT: Asset (PPE)                   ₦XXX

POST-IMPAIRMENT NBV:
  new_nbv = carrying_amount - impairment_loss
  
DEPRECIATION AFTER IMPAIRMENT:
  - Reset depreciable base to new NBV
  - Depreciate over remaining useful life
  - Use adjusted residual value

CURRENT IMPLEMENTATION: NOT IMPLEMENTED
  - No impairment loss table
  - No posting mechanism
  - Mentioned in reports but not calculated
```

**References:** `app/reports/ipsas-ppe-schedule/page.tsx` (Lines 37, 52, 67, 82, 97)

### 5.3 Impairment Reversal

**Business Rule BR-IMP-003:**
```
REVERSAL CONDITIONS (IPSAS 21.59):
  - Change in estimates used to determine recoverable amount
  - Indicator that impairment no longer exists

REVERSAL LIMIT:
  reversed_amount <= original_impairment_loss
  new_nbv <= (original_nbv - accumulated_depreciation_if_no_impairment)

JOURNAL ENTRY (reversal):
  DEBIT:  Asset (PPE)                   ₦XXX
  CREDIT: Reversal of Impairment Loss   ₦XXX

PROHIBITION:
  - Cannot reverse impairment on goodwill
  - Cannot reverse beyond pre-impairment NBV

CURRENT IMPLEMENTATION: NOT IMPLEMENTED
```

---

## 6. Net Book Value (NBV) Calculation

### 6.1 NBV Formula

**Business Rule BR-NBV-001:**
```
BASIC FORMULA:
  NBV = Acquisition Cost - Accumulated Depreciation

ALTERNATIVE FORMULA (after revaluation):
  NBV = Revalued Amount - Accumulated Depreciation Since Revaluation

FORMULA (after impairment):
  NBV = (Acquisition Cost - Accumulated Depreciation) - Impairment Loss

COMPLETE FORMULA:
  NBV = Acquisition Cost 
        + Revaluations (net)
        - Accumulated Depreciation
        - Impairment Losses (net of reversals)
        + Capital Improvements (if capitalized)

CONSTRAINTS:
  - NBV >= Residual Value (always)
  - NBV >= 0 (cannot be negative)
  - NBV <= Acquisition Cost (unless revalued upward)
```

**File:** `components/asset-details/asset-general-tab.tsx` (Line 173)

### 6.2 NBV Update Triggers

**Business Rule BR-NBV-002:**
```
NBV MUST BE RECALCULATED WHEN:
  1. Depreciation posted (monthly/quarterly/yearly)
  2. Revaluation approved
  3. Impairment recognized or reversed
  4. Capital improvement capitalized
  5. Disposal recorded
  6. Asset transferred (no NBV change, but audit)

UPDATE MECHANISM (Planned):
  - Triggered automatically by events above
  - Stored procedure: sp_update_asset_nbv(asset_id)
  - Updates assets.current_nbv field
  - Creates nbv_history entry for audit trail

CURRENT IMPLEMENTATION:
  - NBV calculation exists in views
  - No automatic updates
  - Manual recalculation required
  - current_nbv field may be stale
```

### 6.3 NBV Reporting

**Business Rule BR-NBV-003:**
```
DISPLAY FORMAT:
  - Currency: Nigerian Naira (₦)
  - Precision: 2 decimal places
  - Thousands separator: comma
  - Example: ₦5,200,000.00

AGGREGATE NBV:
  total_nbv = SUM(assets.current_nbv WHERE deleted_at IS NULL AND status != 'DISPOSED')

NBV BY CATEGORY:
  GROUP BY category
  SUM(current_nbv) as category_nbv

NBV VARIANCE ANALYSIS:
  nbv_change = current_period_nbv - prior_period_nbv
  variance_percentage = (nbv_change / prior_period_nbv) × 100
```

---

## 7. Financial Period Rules

### 7.1 Financial Year Definition

**Business Rule BR-PERIOD-001:**
```
FINANCIAL YEAR:
  - Start Date: January 1
  - End Date: December 31
  - Aligns with Nigerian Government fiscal year

PERIOD STRUCTURE:
  - 12 monthly periods (Jan to Dec)
  - 4 quarterly periods (Q1-Q4)
  - 1 annual period

PERIOD NAMING:
  - Monthly: "2024-01", "2024-02", ..., "2024-12"
  - Quarterly: "2024-Q1", "2024-Q2", "2024-Q3", "2024-Q4"
  - Yearly: "2024"

CURRENT IMPLEMENTATION:
  - Hardcoded financial year
  - No period table
  - No period open/close workflow
```

### 7.2 Period Closing

**Business Rule BR-PERIOD-002:**
```
PERIOD CLOSING CHECKLIST:
  1. All assets depreciation posted
  2. All approvals completed (disposals, transfers, revaluations)
  3. Reconciliation completed
  4. Period reports generated
  5. Finance Officer approval

CLOSING PROCEDURE:
  UPDATE financial_periods
  SET status = 'CLOSED', closed_by = ?, closed_at = NOW()
  WHERE period_code = ?

EFFECT OF CLOSING:
  - No new postings allowed
  - No asset edits allowed (unless correction approved)
  - Read-only for reporting

REOPENING:
  - Requires Super Admin approval
  - Audit trail recorded
  - Limited time window (48 hours)

CURRENT IMPLEMENTATION: NOT IMPLEMENTED
```

---

## 8. Residual Value Rules

### 8.1 Residual Value Definition

**Business Rule BR-RESID-001:**
```
RESIDUAL VALUE:
  "The estimated amount that an entity would currently obtain 
   from disposal of the asset, after deducting estimated costs 
   of disposal, if the asset were already of the age and 
   condition expected at the end of its useful life." (IPSAS 17)

DEFAULT VALUES BY CATEGORY:
  - Land: 100% (non-depreciable)
  - Buildings: 10% of cost
  - Vehicles: 20% of cost
  - IT Equipment: 5% of cost
  - Furniture: 10% of cost
  - Machinery: 5% of cost

OVERRIDE:
  - User can specify custom residual value
  - Must be < acquisition cost
  - Typically 0% - 20% of cost

VALIDATION:
  IF residual_value >= acquisition_cost
  THEN REJECT "Residual value must be less than acquisition cost"
  
  IF residual_value < 0
  THEN REJECT "Residual value cannot be negative"
```

**File:** `app/api/assets/[id]/route.ts` (Line 25)

### 8.2 Residual Value Updates

**Business Rule BR-RESID-002:**
```
WHEN TO UPDATE:
  - Annual review of useful life and residual value (IPSAS 17.51)
  - Material change in asset condition
  - Market value shift
  - Regulatory change

UPDATE EFFECT:
  - Recalculate depreciable amount
  - Adjust future depreciation (prospective change)
  - Do NOT restate prior depreciation

EXAMPLE:
  Original Cost: ₦1,000,000
  Original Residual: ₦100,000
  Useful Life: 10 years
  Annual Depreciation: ₦90,000
  
  After 5 years:
    Accumulated Depreciation: ₦450,000
    NBV: ₦550,000
  
  New Residual Value: ₦150,000
  Remaining Depreciable: ₦550,000 - ₦150,000 = ₦400,000
  Remaining Life: 5 years
  New Annual Depreciation: ₦400,000 ÷ 5 = ₦80,000/year
```

---

## 9. Useful Life Management

### 9.1 Default Useful Life by Category

**Business Rule BR-LIFE-001:**
```
DEFAULT USEFUL LIFE (Years):
  - Land: Infinite (non-depreciable)
  - Buildings: 50 years
  - Building Improvements: 25 years
  - Plant & Machinery: 15 years
  - Vehicles: 8 years
  - IT Equipment: 3-5 years
  - Furniture & Fixtures: 10 years
  - Office Equipment: 5 years

SOURCE:
  - Nigerian Public Sector Accounting Standards
  - IPSAS 17 guidelines
  - Management policy

OVERRIDE ALLOWED:
  Yes, during asset creation
  Requires justification for variance > 20%
```

### 9.2 Remaining Useful Life

**Business Rule BR-LIFE-002:**
```
CALCULATION:
  remaining_useful_life = useful_life_years - years_elapsed
  
  WHERE:
    years_elapsed = DATEDIFF(YEAR, acquisition_date, today)

ADJUSTMENT TRIGGERS:
  - Physical inspection reveals deterioration
  - Technology obsolescence
  - Regulatory change
  - Major capital improvement (may extend life)

IMPACT:
  - Recalculate depreciation going forward
  - Adjust annual depreciation rate
  - Update depreciation schedule
```

### 9.3 Fully Depreciated Asset Life Extension

**Business Rule BR-LIFE-003:**
```
SCENARIO:
  Asset reaches end of useful life but still in use

OPTIONS:
  1. Continue using with ₦0 NBV (common)
  2. Revalue asset (if fair value > 0)
  3. Dispose and record scrap value

ACCOUNTING TREATMENT:
  - Do NOT extend useful life arbitrarily
  - Asset remains on register at residual value
  - No further depreciation
  - Status: "ACTIVE" but "Fully Depreciated"
```

---

## 10. Financial Reporting Integration

### 10.1 General Ledger Integration

**Business Rule BR-GL-001:**
```
INTEGRATION POINTS:

1. ASSET ACQUISITION:
   DEBIT:  Asset (PPE) - Category Account
   CREDIT: Cash / Accounts Payable

2. DEPRECIATION POSTING:
   DEBIT:  Depreciation Expense
   CREDIT: Accumulated Depreciation

3. REVALUATION (Surplus):
   DEBIT:  Asset (PPE)
   CREDIT: Revaluation Reserve (Equity)

4. REVALUATION (Deficit):
   DEBIT:  Revaluation Loss (Expense)
   CREDIT: Asset (PPE)

5. DISPOSAL (Gain):
   DEBIT:  Cash / Accounts Receivable
   DEBIT:  Accumulated Depreciation
   CREDIT: Asset (PPE)
   CREDIT: Gain on Disposal

6. DISPOSAL (Loss):
   DEBIT:  Cash / Accounts Receivable
   DEBIT:  Accumulated Depreciation
   DEBIT:  Loss on Disposal
   CREDIT: Asset (PPE)

CURRENT IMPLEMENTATION:
  - NO GL integration
  - Manual journal entries required
  - Export to Excel for GL posting
```

### 10.2 IPSAS PPE Schedule Generation

**Business Rule BR-GL-002:**
```
SCHEDULE STRUCTURE (IPSAS 17.73):

For each asset class, show:
  - Gross Carrying Amount (beginning)
  - Additions
  - Disposals
  - Revaluations
  - Depreciation Charge
  - Impairment Losses
  - Gross Carrying Amount (ending)
  - Accumulated Depreciation (beginning)
  - Depreciation Charge
  - Impairment Losses
  - Accumulated Depreciation (ending)
  - Net Book Value (ending)

FORMULA:
  Ending NBV = (Beginning Cost + Additions - Disposals + Revaluations)
               - (Beginning Accum. Dep. + Depreciation + Impairment)

CURRENT IMPLEMENTATION:
  - Fully implemented in UI
  - Mock data displayed
  - Real data integration pending
```

**File:** `app/reports/ipsas-ppe-schedule/page.tsx`

### 10.3 Financial Statement Disclosure

**Business Rule BR-GL-003:**
```
IPSAS 17 REQUIRED DISCLOSURES:

1. Measurement bases (cost vs revaluation model)
2. Depreciation methods used
3. Useful lives or depreciation rates
4. Gross carrying amount and accumulated depreciation
5. Reconciliation of carrying amount (opening to closing)
6. Restrictions on title
7. Contractual commitments for acquisition
8. Impairment losses recognized/reversed
9. Revaluation details (if revaluation model)

REPORT GENERATION:
  - Annual basis
  - Auditor review required
  - Published in financial statements

CURRENT IMPLEMENTATION:
  - IPSAS PPE Schedule implemented
  - Other disclosures: Manual
```

---

## Appendices

### A. Depreciation Calculation Examples

**Example 1: Straight-Line (Prorated First Year)**
```
Asset: Toyota Hilux Van
Category: Motor Vehicles
Acquisition Date: July 15, 2024
Acquisition Cost: ₦8,500,000
Residual Value: ₦1,700,000 (20%)
Useful Life: 8 years
Method: Straight-Line

CALCULATION:
  Depreciable Amount = 8,500,000 - 1,700,000 = ₦6,800,000
  Annual Depreciation = 6,800,000 ÷ 8 = ₦850,000/year
  Monthly Depreciation = 850,000 ÷ 12 = ₦70,833.33/month
  
  2024 Depreciation (Jul-Dec, 5.5 months):
    = 70,833.33 × 5.5 = ₦389,583
  
  2025-2031 Depreciation (full years):
    = ₦850,000/year
  
  2032 Depreciation (Jan-Jun, 6.5 months):
    = 70,833.33 × 6.5 = ₦460,417
    
  Total Depreciation: ₦6,800,000
  Final NBV: ₦1,700,000 (residual)
```

**Example 2: Declining Balance**
```
Asset: Server Room Climate Control
Category: Plant & Equipment
Acquisition Cost: ₦1,250,000
Residual Value: ₦125,000 (10%)
Useful Life: 10 years
Method: Declining Balance

RATE CALCULATION:
  Rate = (1 - (125,000 / 1,250,000) ^ (1/10)) × 100
       = (1 - 0.7943) × 100
       = 20.57%

DEPRECIATION SCHEDULE:
  Year 1: 1,250,000 × 20.57% = ₦257,125 → NBV: ₦992,875
  Year 2: 992,875 × 20.57% = ₦204,238 → NBV: ₦788,637
  Year 3: 788,637 × 20.57% = ₦162,235 → NBV: ₦626,402
  Year 4: 626,402 × 20.57% = ₦128,871 → NBV: ₦497,531
  Year 5: 497,531 × 20.57% = ₦102,351 → NBV: ₦395,180
  Year 6: 395,180 × 20.57% = ₦81,314 → NBV: ₦313,866
  Year 7: 313,866 × 20.57% = ₦64,582 → NBV: ₦249,284
  Year 8: 249,284 × 20.57% = ₦51,294 → NBV: ₦197,990
  Year 9: 197,990 × 20.57% = ₦40,735 → NBV: ₦157,255
  Year 10: 157,255 × 20.57% = ₦32,347 → NBV: ₦124,908 ≈ ₦125,000
```

### B. Revaluation Surplus Accounting

**Example: Building Revaluation**
```
Asset: Office Building Complex
Original Cost (2020): ₦50,000,000
Accumulated Depreciation (4 years): ₦4,000,000
Current NBV: ₦46,000,000

Revaluation (2024):
  New Fair Value: ₦52,500,000
  Revaluation Surplus: ₦6,500,000

JOURNAL ENTRY (on approval):
  DEBIT:  Buildings (Asset)          ₦6,500,000
  CREDIT: Revaluation Reserve (Equity) ₦6,500,000

POST-REVALUATION:
  New Cost: ₦52,500,000
  Accumulated Depreciation: ₦0 (reset)
  Current NBV: ₦52,500,000
  Remaining Useful Life: 46 years
  New Annual Depreciation: 52,500,000 ÷ 46 = ₦1,141,304/year
```

### C. File Locations

**Financial Management Files:**
- `app/depreciation/page.tsx` - Depreciation management UI
- `app/revaluation/page.tsx` - Revaluation management UI
- `components/depreciation/depreciation-controls.tsx` - Depreciation run controls
- `components/depreciation/depreciation-schedule.tsx` - Schedule display
- `components/asset-revaluation/valuation-data-entry-modal.tsx` - Revaluation form
- `app/reports/ipsas-ppe-schedule/page.tsx` - IPSAS PPE Schedule report
- `lib/repositories/revaluation-repository.ts` - Revaluation data access
- `database/schema.sql` - Financial tables (depreciation_schedules, revaluation_requests)

### D. Gaps and Limitations

**Critical Gaps:**
1. No automated depreciation calculation engine
2. No depreciation posting to GL
3. No impairment detection or recording
4. No financial period management
5. No NBV auto-update triggers
6. No residual value adjustment workflow

**Workarounds:**
1. Manual depreciation calculation in Excel
2. Manual journal entry preparation
3. Manual impairment review
4. Hardcoded financial year
5. Manual NBV recalculation
6. Ad-hoc residual value updates

**Planned Enhancements:**
1. Automated depreciation batch job
2. GL integration API
3. Impairment detection rules engine
4. Financial period workflow
5. Real-time NBV computation
6. Residual value review reminders

---

**End of FRD Step 5: Financial Management Business Rules**

---
