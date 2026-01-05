# Acquisition Basis Implementation - IPSAS 17 Compliance

## ✅ Requirements Checklist

### 1. Mandatory Fields (Asset Core)
- ✅ `acquisition_cost` (DECIMAL, > 0) - Implemented with validation
- ✅ `acquisition_cost_basis` (ENUM) - Implemented with 5 fixed values
- ✅ `acquisition_date` (DATE) - Implemented with validation
- ✅ `acquisition_date_basis` (ENUM) - Implemented with 2 fixed values
- ✅ `depreciation_start_date` (DATE) - Auto-set to equal acquisition_date

### 2. ENUM Definitions
- ✅ **acquisition_cost_basis**:
  - ORIGINAL_COST
  - ESTIMATED_HISTORICAL_COST
  - FAIR_VALUE_AT_RECOGNITION
  - REPLACEMENT_COST
  - DEEMED_COST

- ✅ **acquisition_date_basis**:
  - ORIGINAL_ACQUISITION_DATE
  - DATE_OF_RECOGNITION

### 3. Cost Handling Rules
- ✅ `acquisition_cost` used as cost base for depreciation
- ✅ No meaning inferred from amount alone
- ✅ Basis enum explains context, not calculation
- ✅ No recalculation or normalization performed

### 4. Date Handling Rules
- ✅ **ORIGINAL_ACQUISITION_DATE**:
  - User-supplied date
  - Cannot be in future
  - Used directly for depreciation start

- ✅ **DATE_OF_RECOGNITION**:
  - Equals registration/approval date
  - Auto-populated by system
  - User cannot override

### 5. Depreciation Logic
- ✅ `depreciation_start_date = acquisition_date` (enforced by constraint)
- ✅ Supports retroactive depreciation (original dates)
- ✅ Supports prospective depreciation (recognition dates)

### 6. Net Book Value Logic
- ✅ NBV = acquisition_cost - accumulated_depreciation
- ✅ Basis fields do NOT change formula

### 7. Validation Rules (Backend-Enforced)
- ✅ `acquisition_cost` must be > 0
- ✅ `acquisition_cost_basis` required
- ✅ `acquisition_date` required
- ✅ `acquisition_date_basis` required
- ✅ DATE_OF_RECOGNITION validation (must equal today)
- ✅ ORIGINAL_ACQUISITION_DATE validation (cannot be future)
- ✅ Cannot transition to REGISTERED without all four fields

### 8. UI Behavior
- ✅ Separate sections for cost and date with basis dropdowns
- ✅ Contextual help text based on basis selection
- ✅ Auto-fill for DATE_OF_RECOGNITION
- ✅ Date field disabled when DATE_OF_RECOGNITION selected
- ✅ Validation prevents Next step without all fields

### 9. Audit & Transparency
- ✅ Basis fields visible in asset detail view
- ✅ Color-coded badges for different basis types
- ✅ Dedicated "Acquisition Basis" transparency card
- ✅ Explanatory text for each basis option
- ✅ No silent conversions or hidden assumptions
- ✅ Ready for export in reports

### 10. Database Implementation
- ✅ Schema columns added to `assets` table
- ✅ ENUM constraints enforce valid values
- ✅ CHECK constraint ensures `depreciation_start_date = acquisition_date`
- ✅ Trigger prevents Asset ID modification
- ✅ Migration script for legacy data with DEEMED_COST default

## Implementation Summary

All requirements from the specification have been fully implemented:

1. **Frontend Forms**: Asset creation modal includes all mandatory fields with proper validation
2. **Validation Layer**: Zod schemas enforce all business rules including date/cost basis constraints
3. **API Layer**: Backend validates all four mandatory fields and basis rules before accepting asset creation
4. **Database Layer**: Schema includes ENUMs, constraints, and triggers for data integrity
5. **Display Layer**: Asset details show basis fields with color-coded badges and transparency
6. **Audit Trail**: All basis information visible and exportable for compliance reporting

## Usage Examples

### Creating Asset with Original Cost
```typescript
{
  acquisition_cost: 1500000,
  acquisition_cost_basis: "ORIGINAL_COST",
  acquisition_date: "2018-03-15",
  acquisition_date_basis: "ORIGINAL_ACQUISITION_DATE"
}
// Result: Depreciation starts from 2018-03-15 (retroactive)
```

### Creating Asset with Recognition-Based Data
```typescript
{
  acquisition_cost: 2500000,
  acquisition_cost_basis: "DEEMED_COST",
  acquisition_date: "2025-01-15", // Today
  acquisition_date_basis: "DATE_OF_RECOGNITION"
}
// Result: Depreciation starts from 2025-01-15 (prospective)
```

## Compliance Verification

The system ensures IPSAS 17 compliance through:
- Deterministic and consistent logic
- Support for bulk onboarding of legacy assets
- No dependency on valuation management module
- Clear audit trail of cost/date basis for all assets
- Transparent reporting distinguishing original vs. deemed values
