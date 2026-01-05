# FAMS Database Stored Procedures & Functions Guide

## Overview
This document provides comprehensive documentation for all stored procedures, functions, triggers, and views in the Fixed Asset Management System (FAMS) database.

---

## Stored Procedures

### 1. sp_calculate_asset_depreciation
**Purpose:** Calculate depreciation for a single asset at a specific date.

**Parameters:**
- `IN p_asset_id` - Asset ID to calculate
- `IN p_calculation_date` - Date for calculation
- `OUT p_depreciation_amount` - Calculated depreciation
- `OUT p_new_nbv` - New Net Book Value

**Usage:**
```sql
CALL sp_calculate_asset_depreciation(123, '2024-12-31', @depreciation, @new_nbv);
SELECT @depreciation AS depreciation_amount, @new_nbv AS new_nbv;
```

**Business Logic:**
- Supports straight-line and reducing balance methods
- Ensures NBV never goes below residual value
- Calculates based on months elapsed since acquisition

---

### 2. sp_run_depreciation_period
**Purpose:** Run depreciation for all active assets in a specific period.

**Parameters:**
- `IN p_period_year` - Year (e.g., 2024)
- `IN p_period_month` - Month (1-12)
- `IN p_run_by` - User ID executing the run

**Usage:**
```sql
CALL sp_run_depreciation_period(2024, 12, 1);
```

**Returns:**
- `assets_processed` - Number of assets depreciated
- `exceptions_found` - Number of exceptions detected

**Business Logic:**
- Iterates through all depreciable active assets
- Creates depreciation schedule entries
- Updates asset accumulated depreciation and NBV
- Commits all changes in a single transaction

---

### 3. sp_approve_disposal
**Purpose:** Approve a disposal request.

**Parameters:**
- `IN p_disposal_id` - Disposal request ID
- `IN p_approved_by` - User ID approving
- `IN p_approval_notes` - Approval notes

**Usage:**
```sql
CALL sp_approve_disposal(456, 2, 'Approved due to obsolescence');
```

**Business Logic:**
- Updates disposal status to 'approved'
- Changes asset status to 'pending_disposal'
- Creates notification for initiator
- All changes in transaction

---

### 4. sp_complete_disposal
**Purpose:** Complete a disposal with actual proceeds and calculate gain/loss.

**Parameters:**
- `IN p_disposal_id` - Disposal ID
- `IN p_actual_proceeds` - Actual sale/disposal proceeds
- `IN p_actual_disposal_date` - Actual date of disposal
- `IN p_completed_by` - User completing the disposal

**Returns:**
- `gain_loss_amount` - Calculated gain or loss

**Usage:**
```sql
CALL sp_complete_disposal(456, 50000.00, '2024-12-15', 3);
```

**Business Logic:**
- Calculates: Gain/Loss = Proceeds - Current NBV
- Updates disposal with actual data
- Marks asset as 'disposed'
- Returns calculated gain/loss

---

### 5. sp_approve_transfer
**Purpose:** Approve and complete an asset transfer.

**Parameters:**
- `IN p_transfer_id` - Transfer request ID
- `IN p_approved_by` - User approving

**Usage:**
```sql
CALL sp_approve_transfer(789, 2);
```

**Business Logic:**
- Approves transfer request
- Updates asset location and custodian
- Logs movement in asset_movements table
- All in single transaction

---

### 6. sp_approve_revaluation
**Purpose:** Approve and post a revaluation, updating asset carrying amount.

**Parameters:**
- `IN p_revaluation_id` - Revaluation ID
- `IN p_approved_by` - User approving

**Usage:**
```sql
CALL sp_approve_revaluation(321, 2);
```

**Business Logic:**
- Updates revaluation status
- Sets asset carrying amount to new fair value
- Resets accumulated depreciation (prospective approach)
- Records revaluation surplus
- Updates remaining useful life

---

### 7. sp_create_verification_exercise
**Purpose:** Create a new verification exercise.

**Parameters:**
- `IN p_exercise_name` - Name of exercise
- `IN p_scope_filters` - JSON filters for scope
- `IN p_created_by` - User creating
- `OUT p_exercise_id` - New exercise ID

**Usage:**
```sql
CALL sp_create_verification_exercise(
    'Q4 2024 Verification', 
    '{"location": "Abuja", "category": "IT Equipment"}',
    1,
    @exercise_id
);
SELECT @exercise_id;
```

---

## Stored Functions

### 1. fn_calculate_nbv_at_date
**Purpose:** Calculate Net Book Value at a specific historical date.

**Parameters:**
- `p_asset_id` - Asset ID
- `p_calculation_date` - Date for calculation

**Returns:** DECIMAL(15,2) - NBV at that date

**Usage:**
```sql
SELECT fn_calculate_nbv_at_date(123, '2024-06-30') AS nbv_june_2024;
```

---

### 2. fn_get_asset_age_years
**Purpose:** Get asset age in years with decimal precision.

**Parameters:**
- `p_asset_id` - Asset ID

**Returns:** DECIMAL(10,2) - Age in years

**Usage:**
```sql
SELECT asset_code, fn_get_asset_age_years(id) AS age_years
FROM assets;
```

---

### 3. fn_format_currency
**Purpose:** Format amount with Naira symbol and commas.

**Parameters:**
- `p_amount` - Amount to format

**Returns:** VARCHAR(50) - Formatted currency

**Usage:**
```sql
SELECT fn_format_currency(1250000.50);
-- Returns: ₦1,250,000.50
```

---

### 4. fn_get_user_fullname
**Purpose:** Get user's full name from ID.

**Parameters:**
- `p_user_id` - User ID

**Returns:** VARCHAR(255) - Full name

**Usage:**
```sql
SELECT fn_get_user_fullname(initiated_by) AS initiator_name
FROM disposals;
```

---

### 5. fn_calculate_disposal_gain_loss
**Purpose:** Calculate gain/loss on disposal.

**Parameters:**
- `p_current_nbv` - Current Net Book Value
- `p_proceeds` - Disposal proceeds

**Returns:** DECIMAL(15,2) - Gain (positive) or Loss (negative)

**Usage:**
```sql
SELECT fn_calculate_disposal_gain_loss(80000, 95000);
-- Returns: 15000.00 (Gain)
```

---

## Triggers

### 1. trg_before_asset_insert
**Event:** BEFORE INSERT on assets

**Purpose:** Auto-generate asset code and set initial values

**Actions:**
- Generates asset code if not provided (AST-000001 format)
- Sets initial NBV = acquisition cost
- Sets carrying amount = acquisition cost

---

### 2. trg_after_asset_insert
**Event:** AFTER INSERT on assets

**Purpose:** Create audit log entry for new asset

**Actions:**
- Logs asset creation to audit_log table
- Captures key fields in new_values JSON

---

### 3. trg_after_asset_update
**Event:** AFTER UPDATE on assets

**Purpose:** Track all asset changes

**Actions:**
- Logs changes to audit_log with before/after values
- Captures: name, status, location, custodian, NBV changes

---

### 4. trg_before_depreciation_insert
**Event:** BEFORE INSERT on depreciation_schedule

**Purpose:** Validate depreciation entries

**Actions:**
- Prevents negative closing NBV
- Prevents duplicate period entries
- Raises error if validation fails

---

### 5. trg_after_disposal_approval
**Event:** AFTER UPDATE on disposals

**Purpose:** Auto-update asset status when disposal approved

**Actions:**
- Changes asset status to 'approved_for_disposal'
- Only triggers when approval status changes to 'approved'

---

### 6. trg_after_transfer_complete
**Event:** AFTER UPDATE on transfers

**Purpose:** Log asset movement when transfer completes

**Actions:**
- Creates entry in asset_movements table
- Records from/to location and custodian
- Only triggers on completion status change

---

### 7. trg_before_revaluation_insert
**Event:** BEFORE INSERT on revaluations

**Purpose:** Validate and auto-calculate revaluation data

**Actions:**
- Fetches current NBV from assets table
- Calculates revaluation surplus/deficit
- Sets current NBV if not provided

---

### 8. trg_after_verification_exception_resolved
**Event:** AFTER UPDATE on verification_exceptions

**Purpose:** Update exercise statistics when exception resolved

**Actions:**
- Increments resolved_exceptions count
- Updates parent verification exercise

---

## Views

### 1. v_active_assets_summary
**Purpose:** Comprehensive view of all active assets

**Columns:**
- Asset code, name, category
- Location hierarchy
- Custodian name
- Financial values (cost, depreciation, NBV)
- Status, condition, age

**Usage:**
```sql
SELECT * FROM v_active_assets_summary
WHERE category_name = 'IT Equipment'
ORDER BY net_book_value DESC;
```

---

### 2. v_depreciation_by_category
**Purpose:** Depreciation summary grouped by category

**Columns:**
- Category name
- Asset count
- Total acquisition cost
- Total accumulated depreciation
- Total NBV
- Depreciation percentage

**Usage:**
```sql
SELECT * FROM v_depreciation_by_category
ORDER BY total_net_book_value DESC;
```

---

### 3. v_pending_approvals
**Purpose:** Unified view of all pending approvals

**Includes:**
- Disposals awaiting approval
- Transfers awaiting approval
- Revaluations awaiting approval

**Usage:**
```sql
SELECT * FROM v_pending_approvals
WHERE initiator = 'John Doe'
ORDER BY request_date DESC;
```

---

### 4. v_asset_movement_history
**Purpose:** Complete audit trail of asset movements

**Columns:**
- Movement type (transfer, revaluation, etc.)
- From/To locations and custodians
- Movement date and who moved it
- Notes

**Usage:**
```sql
SELECT * FROM v_asset_movement_history
WHERE asset_code = 'AST-000123'
ORDER BY movement_date DESC;
```

---

### 5. v_verification_progress
**Purpose:** Real-time verification exercise progress

**Columns:**
- Exercise name and status
- Total, verified, missing, misplaced counts
- Verification percentage
- Coordinator name

**Usage:**
```sql
SELECT * FROM v_verification_progress
WHERE status = 'in_progress';
```

---

### 6. v_financial_dashboard
**Purpose:** Single-row summary for dashboard metrics

**Columns:**
- Total active assets
- Total NBV
- Total accumulated depreciation
- Assets under maintenance
- Pending counts (disposals, transfers, revaluations)
- Active verifications

**Usage:**
```sql
SELECT * FROM v_financial_dashboard;
```

---

### 7. v_ipsas_ppe_schedule
**Purpose:** IPSAS 17 compliant PPE reconciliation data

**Columns:**
- Opening balance, additions, disposals
- Transfers, revaluations, impairments
- Depreciation, closing balance (cost & NBV)

**Usage:**
```sql
SELECT * FROM v_ipsas_ppe_schedule
ORDER BY category_name;
```

---

### 8. v_user_activity_summary
**Purpose:** User activity statistics for admin monitoring

**Columns:**
- User details and role
- Total actions, last activity
- Breakdown: creates, updates, deletes

**Usage:**
```sql
SELECT * FROM v_user_activity_summary
ORDER BY total_actions DESC
LIMIT 10;
```

---

## Performance Optimization

### Composite Indexes Created:
- `idx_assets_status_category` - Common filtering
- `idx_assets_location_custodian` - Location/custodian queries
- `idx_depreciation_period` - Period-based queries
- `idx_audit_timestamp_user` - Audit log searches

### Full-Text Indexes:
- `idx_assets_search` - Search asset name/code/description
- `idx_locations_search` - Search location hierarchy

---

## Best Practices

1. **Always use stored procedures for complex operations** - Ensures data integrity
2. **Never bypass triggers** - They maintain audit trails
3. **Use views for reporting** - Pre-optimized and consistent
4. **Call functions in SELECT statements** - Efficient for calculations
5. **Check procedure return values** - Handle errors appropriately

---

## Security Notes

- All procedures use transactions for atomicity
- Triggers cannot be disabled by users
- Views provide read-only access to sensitive data
- Audit log captures all changes automatically

---

## Maintenance

### Regular Tasks:
1. **Analyze tables monthly:**
   ```sql
   ANALYZE TABLE assets, depreciation_schedule, audit_log;
   ```

2. **Optimize tables quarterly:**
   ```sql
   OPTIMIZE TABLE assets, depreciation_schedule;
   ```

3. **Review slow query log weekly**

4. **Archive old audit logs annually** (keep 7 years per IPSAS)

---

## Version History
- v2.0 - Complete stored procedures, functions, triggers, views
- v1.0 - Initial schema with basic tables
