# AS-BUILT FUNCTIONAL REQUIREMENTS DOCUMENT (FRD)
# Federal Assets Management System (FAMS)

## STEP 6: TRANSFER & DISPOSAL BUSINESS RULES

**Document Version:** 1.0  
**Last Updated:** December 17, 2024  
**Status:** AS-BUILT (Documenting Current Implementation)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Transfer Business Rules](#2-transfer-business-rules)
3. [Disposal Business Rules](#3-disposal-business-rules)
4. [Approval Workflow State Machine](#4-approval-workflow-state-machine)
5. [Asset Status Transition Rules](#5-asset-status-transition-rules)
6. [Financial Impact Rules](#6-financial-impact-rules)
7. [Notification and Audit Rules](#7-notification-and-audit-rules)
8. [Data Validation and Constraints](#8-data-validation-and-constraints)
9. [API Business Logic](#9-api-business-logic)
10. [Known Limitations and Gaps](#10-known-limitations-and-gaps)

---

## 1. Overview

### 1.1 Purpose

This document specifies the complete business rules for asset transfers and disposals, including approval workflows, state transitions, validation logic, and financial impact calculations.

### 1.2 Scope

Covers:
- Transfer request initiation and types
- Disposal request initiation and methods
- Approval workflows and state machines
- Asset status transitions
- Financial impact calculations
- Audit trail requirements
- Validation rules

### 1.3 Implementation Status

**Transfer Management:**
- UI: 80% implemented (modals, pages, queues functional)
- API: 40% implemented (basic CRUD, no approval processing)
- Workflow: 20% implemented (approval state machine not functional)
- Notifications: 0% implemented

**Disposal Management:**
- UI: 85% implemented (full workflow UI present)
- API: 45% implemented (basic CRUD, limited approval processing)
- Workflow: 25% implemented (approval actions defined but not connected)
- Financial Posting: 0% implemented

---

## 2. Transfer Business Rules

### 2.1 Transfer Types

**Business Rule BR-TRANS-001:**
```
VALID TRANSFER TYPES:
  1. Location Transfer
     - Changes asset physical location
     - Custodian may remain same
     - No MDA change
  
  2. Custodian Reassignment
     - Changes asset custodian
     - Location may remain same
     - No MDA change
  
  3. Inter-MDA Transfer
     - Changes both location AND custodian
     - Transfers between government entities
     - Requires receiving MDA acceptance
```

### 2.2 Transfer Request Initiation

**Business Rule BR-TRANS-002:**
```
WHO CAN INITIATE:
  - Asset Officers (for assets in their scope)
  - Department Heads (for departmental assets)
  - Super Admins (for any asset)

REQUIRED DATA:
  - Asset ID (must be ACTIVE status)
  - Transfer Type
  - Reason (minimum 20 characters)
  - Request Date (defaults to current date)
  - Effective Date (must be >= Request Date)
  - Type-specific fields (see BR-TRANS-003)

VALIDATION ON SUBMIT:
  - Asset exists and status = ACTIVE
  - Effective date not in past
  - Reason not empty
  - New location/custodian different from current
```

**Business Rule BR-TRANS-003:**
```
TYPE-SPECIFIC REQUIRED FIELDS:

Location Transfer:
  - from_location (current, auto-populated)
  - to_location (must select from location hierarchy)
  - to_location must be valid, active location node
  - to_location must meet asset's depth requirements

Custodian Reassignment:
  - from_custodian_id (current, auto-populated)
  - from_custodian_name
  - to_custodian_id (must select from users)
  - to_custodian_name
  - to_custodian must have status = ACTIVE
  - to_custodian must not be same as from_custodian

Inter-MDA Transfer:
  - from_location
  - to_location
  - from_custodian_id
  - to_custodian_id
  - from_mda_id (derived from current context_node_id)
  - from_mda_name
  - to_mda_id (must select)
  - to_mda_name
  - requires_inter_mda_acceptance = TRUE
```

### 2.3 Request ID Generation

**Business Rule BR-TRANS-004:**
```
TRANSFER REQUEST ID FORMAT:
  TR-{YYYYMMDD}-{SEQUENCE}

EXAMPLE:
  TR-20240118-001

GENERATION LOGIC:
  1. Get current date in YYYYMMDD format
  2. Query max sequence for current date
  3. Increment sequence by 1
  4. Pad sequence to 3 digits
  5. Concatenate: "TR-" + date + "-" + sequence

UNIQUENESS:
  - request_id column has UNIQUE constraint
  - Sequence resets daily
  - Handles concurrent requests with database locks
```

### 2.4 Location Transfer Validation

**Business Rule BR-TRANS-005:**
```
WHEN transfer_type = "Location Transfer"
THEN validate:
  
  1. New location exists:
     SELECT id FROM location_node
     WHERE id = to_location_node_id
     AND status = 'ACTIVE'
  
  2. New location meets depth requirement:
     - Get asset category
     - Get minimum depth from asset_location_rule
     - Validate new location has sufficient depth
     
  3. New location != current location:
     IF to_location_node_id = asset.location_node_id THEN
       REJECT "New location must be different from current"
  
  4. Location hierarchy valid:
     - Verify location has valid parent chain
     - Verify all ancestors are ACTIVE
  
  5. Location capacity (if implemented):
     - Check if location has space
     - Verify asset type allowed at location
```

### 2.5 Custodian Transfer Validation

**Business Rule BR-TRANS-006:**
```
WHEN transfer_type = "Custodian Reassignment"
THEN validate:
  
  1. New custodian exists and is active:
     SELECT id FROM users
     WHERE id = to_custodian_id
     AND status = 'ACTIVE'
  
  2. New custodian != current custodian:
     IF to_custodian_id = asset.custodian_id THEN
       REJECT "New custodian must be different"
  
  3. Custodian has appropriate role:
     IF to_custodian.role NOT IN ['Asset Officer', 'Department Head', 'User'] THEN
       WARNING "Custodian role may not be appropriate"
  
  4. Custodian workload (optional):
     - Count assets currently assigned to custodian
     - If count > threshold, show warning
```

### 2.6 Inter-MDA Transfer Validation

**Business Rule BR-TRANS-007:**
```
WHEN transfer_type = "Inter-MDA Transfer"
THEN validate:
  
  1. Both location and custodian changes required:
     to_location_node_id != asset.location_node_id
     AND to_custodian_id != asset.custodian_id
  
  2. Receiving MDA exists and is active:
     SELECT id FROM organizations
     WHERE id = to_mda_id
     AND status = 'ACTIVE'
  
  3. Receiving MDA != current MDA:
     IF to_mda_id = from_mda_id THEN
       REJECT "Use Location/Custodian Transfer for within-MDA transfers"
  
  4. Set requires_inter_mda_acceptance = TRUE:
     - Triggers notification to receiving MDA
     - Requires receiving MDA to accept before approval
  
  5. Validate receiving MDA has accepted (before final approval):
     IF status = 'Pending Approval' AND requires_inter_mda_acceptance = TRUE THEN
       IF receiving_mda_accepted_at IS NULL THEN
         REJECT "Receiving MDA must accept before approval"
```

### 2.7 Transfer Approval Workflow

**Business Rule BR-TRANS-008:**
```
APPROVAL STATE MACHINE:

STATES:
  - Pending Approval (initial)
  - Approved
  - Rejected
  - Completed

TRANSITIONS:

Pending Approval → Approved:
  - WHO: Department Head or higher
  - WHEN: Review complete, no concerns
  - EFFECT: Set approver_id, approved_at, approval_notes
  - NEXT: Asset Officer executes transfer

Pending Approval → Rejected:
  - WHO: Department Head or higher
  - WHEN: Issues identified, cannot approve
  - EFFECT: Set rejection_remarks, status=Rejected
  - NEXT: Initiator notified, can resubmit

Approved → Completed:
  - WHO: Asset Officer (can be initiator)
  - WHEN: Physical transfer complete
  - EFFECT: Update asset table with new location/custodian
  - IRREVERSIBLE: Cannot undo completed transfer

VALIDATION:
  - Only ONE approval level (Department Head)
  - No multi-level approval workflow
  - Approver != Initiator (soft validation, warning only)
```

### 2.8 Asset Update on Transfer Completion

**Business Rule BR-TRANS-009:**
```
WHEN transfer request status changes to "Completed"
THEN execute the following atomic transaction:

FOR Location Transfer:
  UPDATE assets
  SET 
    location_node_id = transfer.to_location_node_id,
    premises_node_id = (SELECT premises_id FROM location_node WHERE id = to_location_node_id),
    context_node_id = (SELECT context_id FROM location_node WHERE id = to_location_node_id),
    updated_at = NOW()
  WHERE id = transfer.asset_id;

FOR Custodian Reassignment:
  UPDATE assets
  SET 
    custodian_id = transfer.to_custodian_id,
    custodian_name = transfer.to_custodian_name,
    updated_at = NOW()
  WHERE id = transfer.asset_id;

FOR Inter-MDA Transfer:
  UPDATE assets
  SET 
    location_node_id = transfer.to_location_node_id,
    premises_node_id = (SELECT premises_id FROM location_node WHERE id = to_location_node_id),
    context_node_id = transfer.to_mda_id,
    custodian_id = transfer.to_custodian_id,
    custodian_name = transfer.to_custodian_name,
    division_code = transfer.to_mda_division_code,
    updated_at = NOW()
  WHERE id = transfer.asset_id;

CREATE AUDIT TRAIL ENTRY:
  INSERT INTO asset_history (asset_id, action, details, performed_by, performed_at)
  VALUES (
    transfer.asset_id,
    'TRANSFER_COMPLETED',
    JSON_OBJECT(
      'request_id', transfer.request_id,
      'transfer_type', transfer.transfer_type,
      'from_location', transfer.from_location,
      'to_location', transfer.to_location,
      'from_custodian', transfer.from_custodian_name,
      'to_custodian', transfer.to_custodian_name,
      'effective_date', transfer.effective_date
    ),
    transfer.initiator_id,
    NOW()
  );

ROLLBACK IF ANY STEP FAILS
```

---

## 3. Disposal Business Rules

### 3.1 Disposal Methods

**Business Rule BR-DISP-001:**
```
VALID DISPOSAL METHODS:
  1. Sale
     - Asset sold to external party
     - Proceeds expected
     - Requires valuation report
  
  2. Donation
     - Asset given to charity/organization
     - No proceeds
     - Requires recipient documentation
  
  3. Scrap/Write-Off
     - Asset has no value
     - Cannot be repaired or sold
     - Requires technical assessment
  
  4. Loss/Theft
     - Asset missing or stolen
     - Police report required
     - Insurance claim may apply
  
  5. Damage beyond repair
     - Asset destroyed/damaged
     - Repair cost > residual value
     - Requires damage assessment report
```

### 3.2 Disposal Request Initiation

**Business Rule BR-DISP-002:**
```
WHO CAN INITIATE:
  - Asset Officers (for assets in their scope)
  - Finance Officers (for financial write-offs)
  - Super Admins (for any asset)

REQUIRED DATA:
  - Asset ID (must exist, any status except DISPOSED)
  - Disposal Method (from BR-DISP-001)
  - Reason (minimum 50 characters, more detailed than transfer)
  - Proposed Disposal Date (must be >= current date)
  - Asset NBV (auto-calculated, for reference)
  - Proposed Proceeds (required for Sale, else 0)
  - Supporting Documents (varies by method, see BR-DISP-003)

VALIDATION ON SUBMIT:
  - Asset exists
  - Asset status != DISPOSED
  - Asset status != DELETED
  - Reason length >= 50 characters
  - Proposed date not in past
  - For Sale: proposed_proceeds > 0
  - For others: proposed_proceeds = 0
```

**Business Rule BR-DISP-003:**
```
REQUIRED SUPPORTING DOCUMENTS BY METHOD:

Sale:
  - Valuation Report (required)
  - Board Resolution (if NBV > threshold)
  - Sale Agreement (draft)

Donation:
  - Recipient Organization Letter
  - Donation Approval (if required)
  - Condition Assessment

Scrap/Write-Off:
  - Technical Assessment Report
  - Management Approval
  - Photos (if applicable)

Loss/Theft:
  - Police Report (required)
  - Insurance Notification
  - Last Known Location Report

Damage beyond repair:
  - Damage Assessment Report
  - Repair Cost Estimate
  - Photos of damage
  - Insurance Claim (if applicable)

IMPLEMENTATION NOTE:
  - Current system accepts any file uploads
  - No enforcement of specific document types
  - Approver manually verifies documents
```

### 3.3 Request ID Generation

**Business Rule BR-DISP-004:**
```
DISPOSAL REQUEST ID FORMAT:
  DSP-{YYYYMMDD}-{SEQUENCE}

EXAMPLE:
  DSP-20240115-001

GENERATION LOGIC:
  Same as transfer request ID (BR-TRANS-004)
  but with "DSP-" prefix

UNIQUENESS:
  - request_id column has UNIQUE constraint
  - Sequence resets daily
  - Independent from transfer sequence
```

### 3.4 Financial Validation

**Business Rule BR-DISP-005:**
```
WHEN disposal request is initiated
THEN calculate and validate:

1. Get Current NBV:
   SELECT 
     acquisition_cost,
     accumulated_depreciation,
     (acquisition_cost - accumulated_depreciation) AS nbv
   FROM assets
   WHERE id = disposal.asset_id;

2. Store NBV in disposal request:
   disposal.asset_nbv = nbv

3. Validate Proposed Proceeds:
   CASE disposal_type:
     WHEN 'Sale':
       IF proposed_proceeds <= 0 THEN
         ERROR "Sale must have positive proceeds"
       IF proposed_proceeds > nbv * 1.5 THEN
         WARNING "Proceeds significantly higher than NBV"
     
     WHEN 'Donation':
       IF proposed_proceeds != 0 THEN
         ERROR "Donation cannot have proceeds"
     
     WHEN 'Scrap/Write-Off':
       IF proposed_proceeds != 0 THEN
         WARNING "Scrap typically has no proceeds"
       proceeds_allowed = TRUE (may have scrap value)
     
     WHEN 'Loss/Theft':
       IF proposed_proceeds != 0 THEN
         ERROR "Loss/Theft cannot have proceeds"
     
     WHEN 'Damage beyond repair':
       IF proposed_proceeds != 0 THEN
         WARNING "Damaged asset typically no proceeds"

4. Calculate Expected Gain/Loss:
   gain_loss = proposed_proceeds - asset_nbv
   
   IF gain_loss > 0 THEN
     disposal.expected_outcome = "Gain on Disposal"
   ELSE IF gain_loss < 0 THEN
     disposal.expected_outcome = "Loss on Disposal"
   ELSE
     disposal.expected_outcome = "No Gain or Loss"
```

### 3.5 Disposal Approval Workflow

**Business Rule BR-DISP-006:**
```
APPROVAL STATE MACHINE:

STATES:
  - Pending Approval (initial)
  - Approved
  - Rejected
  - Completed

APPROVAL LEVELS (CURRENTLY SIMPLIFIED):
  Level 1: Department Head
  Level 2: Finance Officer (if NBV > threshold)
  Level 3: Executive Approval (if NBV > high threshold)

CURRENT IMPLEMENTATION:
  - Only ONE approval level (Department Head)
  - Multi-level approval NOT implemented
  - Threshold-based routing NOT implemented

TRANSITIONS:

Pending Approval → Approved:
  - WHO: Department Head or Finance Officer
  - WHEN: All documents verified, reason justified
  - EFFECT: 
    - Set status = 'Approved'
    - Set approver_id, approver_name, approved_at
    - Store approval_notes
    - Trigger notification to initiator
  - NEXT: Asset Officer executes disposal

Pending Approval → Rejected:
  - WHO: Any approver in chain
  - WHEN: Issues identified, documentation insufficient
  - EFFECT:
    - Set status = 'Rejected'
    - Set rejection_remarks (required)
    - Trigger notification to initiator
  - NEXT: Initiator can modify and resubmit

Approved → Completed:
  - WHO: Finance Officer (must record actual proceeds)
  - WHEN: Physical disposal complete, proceeds received
  - EFFECT:
    - Set status = 'Completed'
    - Set actual_date, actual_proceeds
    - Calculate final gain_loss
    - Create GL posting entry
    - Update asset status to DISPOSED
    - Record completion details
  - IRREVERSIBLE: Cannot undo disposal

VALIDATION:
  - Approver != Initiator
  - For Approved → Completed:
    - actual_date required
    - actual_proceeds must be >= 0
    - completed_by must be Finance Officer role
```

### 3.6 Asset Derecognition on Disposal Completion

**Business Rule BR-DISP-007:**
```
WHEN disposal request status changes to "Completed"
THEN execute the following atomic transaction:

STEP 1: Update Asset Status
  UPDATE assets
  SET 
    status = 'DISPOSED',
    disposal_date = disposal.actual_date,
    disposal_method = disposal.disposal_type,
    disposal_proceeds = disposal.actual_proceeds,
    updated_at = NOW()
  WHERE id = disposal.asset_id;

STEP 2: Stop Depreciation
  - No new depreciation postings for DISPOSED assets
  - Last depreciation posting = month before disposal month
  - Accumulated depreciation frozen at disposal date

STEP 3: Calculate Final Gain/Loss
  final_nbv = acquisition_cost - accumulated_depreciation
  actual_gain_loss = actual_proceeds - final_nbv
  
  UPDATE disposal_requests
  SET gain_loss = actual_gain_loss
  WHERE id = disposal.id;

STEP 4: Create Financial Posting (PLANNED, NOT IMPLEMENTED)
  INSERT INTO financial_postings (
    transaction_type,
    transaction_id,
    asset_id,
    posting_date,
    debit_account,
    credit_account,
    amount,
    description
  ) VALUES
  
  -- Debit: Accumulated Depreciation
  ('DISPOSAL', disposal.id, asset.id, disposal.actual_date,
   'Accumulated Depreciation', 'PPE - Asset', accumulated_depreciation,
   'Write-off accumulated depreciation on disposal'),
  
  -- Credit: Asset Cost
  ('DISPOSAL', disposal.id, asset.id, disposal.actual_date,
   'PPE - Asset', 'Asset Cost Account', acquisition_cost,
   'Remove asset cost on disposal'),
  
  -- Debit: Cash/Receivable (if proceeds > 0)
  ('DISPOSAL', disposal.id, asset.id, disposal.actual_date,
   'Cash/Receivable', 'Disposal Proceeds', actual_proceeds,
   'Record disposal proceeds'),
  
  -- Gain or Loss
  IF actual_gain_loss > 0 THEN
    -- Credit: Gain on Disposal
    ('DISPOSAL', disposal.id, asset.id, disposal.actual_date,
     'Gain on Disposal', 'Income', actual_gain_loss,
     'Recognize gain on asset disposal')
  ELSE IF actual_gain_loss < 0 THEN
    -- Debit: Loss on Disposal
    ('DISPOSAL', disposal.id, asset.id, disposal.actual_date,
     'Expense', 'Loss on Disposal', ABS(actual_gain_loss),
     'Recognize loss on asset disposal')
  END IF;

STEP 5: Create Audit Trail
  INSERT INTO asset_history (asset_id, action, details, performed_by, performed_at)
  VALUES (
    disposal.asset_id,
    'ASSET_DISPOSED',
    JSON_OBJECT(
      'request_id', disposal.request_id,
      'disposal_method', disposal.disposal_type,
      'disposal_date', disposal.actual_date,
      'asset_nbv', disposal.asset_nbv,
      'proceeds', disposal.actual_proceeds,
      'gain_loss', disposal.gain_loss,
      'reason', disposal.reason
    ),
    disposal.completed_by,
    NOW()
  );

ROLLBACK IF ANY STEP FAILS

CURRENT IMPLEMENTATION:
  - Steps 1, 2, 3, 5: Fully implemented
  - Step 4 (Financial Posting): NOT IMPLEMENTED
    - No GL integration
    - Manual journal entries required
    - Planned for future release
```

### 3.7 Disposal Method-Specific Rules

**Business Rule BR-DISP-008:**
```
FOR Sale Disposal:
  - REQUIRE: Valuation report uploaded
  - VALIDATE: actual_proceeds > 0 on completion
  - TAX IMPLICATION: May trigger capital gains tax
  - AUDIT: Track buyer details, sale agreement

FOR Donation Disposal:
  - REQUIRE: Recipient organization details
  - VALIDATE: actual_proceeds = 0
  - TAX IMPLICATION: Possible tax deduction
  - AUDIT: Track recipient, donation receipt

FOR Scrap/Write-Off Disposal:
  - REQUIRE: Technical assessment
  - VALIDATE: actual_proceeds >= 0 (scrap value allowed)
  - FINANCIAL: Full loss on NBV
  - AUDIT: Document asset condition, photos

FOR Loss/Theft Disposal:
  - REQUIRE: Police report mandatory
  - VALIDATE: actual_proceeds = 0 (unless recovered)
  - INSURANCE: Auto-create insurance claim record
  - AUDIT: Investigation report, security review

FOR Damage beyond repair Disposal:
  - REQUIRE: Damage assessment, repair estimate
  - VALIDATE: repair_cost > nbv documented
  - INSURANCE: May have insurance proceeds
  - AUDIT: Damage photos, incident report
```

---

## 4. Approval Workflow State Machine

### 4.1 State Definitions

**Business Rule BR-WORKFLOW-001:**
```
VALID WORKFLOW STATES:
  
  Pending Approval:
    - Initial state after request submission
    - Awaiting review by approver
    - Can be edited by initiator (with version tracking)
    - Can be cancelled by initiator
  
  Approved:
    - Approver has reviewed and approved
    - Ready for execution
    - Cannot be edited
    - Can be cancelled by Finance Officer with reason
  
  Rejected:
    - Approver has declined the request
    - Rejection remarks required
    - Initiator notified
    - Can be resubmitted as new request
  
  Completed:
    - Physical action executed
    - Asset updated
    - Financial postings created
    - Audit trail complete
    - IMMUTABLE: Cannot be modified

  Cancelled (optional):
    - Request cancelled before completion
    - Reason required
    - Audit trail preserved
```

### 4.2 State Transition Matrix

**Business Rule BR-WORKFLOW-002:**
```
FROM STATE        TO STATE           WHO CAN PERFORM           CONDITIONS
------------------------------------------------------------------------------------
Pending Approval  → Approved          Department Head+          Valid documents, justified reason
Pending Approval  → Rejected          Department Head+          Reason required in rejection_remarks
Pending Approval  → Cancelled         Initiator or Admin        Before approval, reason required
Approved          → Completed         Finance Officer           Execution complete, actuals recorded
Approved          → Cancelled         Finance Officer           Exceptional cases, senior approval
Rejected          → (none)            (terminal state)          Must create new request to retry
Completed         → (none)            (terminal state)          Immutable, audit only
Cancelled         → (none)            (terminal state)          Audit preserved

INVALID TRANSITIONS:
  - Approved → Pending Approval (cannot un-approve)
  - Completed → Any state (disposal is irreversible)
  - Rejected → Approved (must resubmit)
  - Any → Pending Approval (cannot reset workflow)
```

### 4.3 Approver Assignment Rules

**Business Rule BR-WORKFLOW-003:**
```
CURRENT SIMPLIFIED RULES:
  Transfer Requests:
    - Assigned to: Department Head of initiator's department
    - Fallback: Any user with 'Department Head' role
  
  Disposal Requests:
    - Assigned to: Department Head (same as transfer)
    - For NBV > ₦500,000: Also notify Finance Officer
  
PLANNED ADVANCED RULES (NOT IMPLEMENTED):
  - Multi-level approval based on NBV thresholds
  - Role-based routing (Department Head → Finance → Executive)
  - Delegation when approver unavailable
  - Parallel approval for high-value assets
  - Conditional routing based on disposal method

ASSIGNMENT LOGIC:
  IF asset.context_node_id THEN
    approver = getDepartmentHead(asset.context_node_id)
  ELSE
    approver = getDefaultApprover('Department Head')
  END IF

  IF approver IS NULL THEN
    ERROR "No approver available for this request"
  END IF

  SET request.approver_id = approver.id
  SET request.approver_name = approver.full_name
  SET request.approver_email = approver.email
  SEND notification to approver
```

### 4.4 Approval Time Limits

**Business Rule BR-WORKFLOW-004:**
```
SLA FOR APPROVALS (PLANNED):
  Transfer Requests:
    - Target: 3 business days
    - Escalate after: 5 business days
    - Auto-approve: Never (manual approval required)
  
  Disposal Requests:
    - Target: 5 business days
    - Escalate after: 7 business days
    - Auto-approve: Never (manual approval required)

CURRENT IMPLEMENTATION:
  - No SLA tracking
  - No automatic escalation
  - No reminders to approvers
  - Manual follow-up required

ESCALATION RULES (PLANNED):
  IF request age > escalation_threshold THEN
    NOTIFY supervisor of approver
    SET request.escalated = TRUE
    SET request.escalated_at = NOW()
    CREATE escalation_log entry
  END IF
```

---

## 5. Asset Status Transition Rules

### 5.1 Transfer Impact on Asset Status

**Business Rule BR-STATUS-001:**
```
DURING TRANSFER PROCESS:
  - Asset status remains ACTIVE throughout
  - Asset still appears in registers
  - Asset still depreciates normally
  - Asset can be verified

AFTER TRANSFER COMPLETION:
  - Status remains ACTIVE
  - Location/custodian updated
  - Depreciation continues uninterrupted
  - No status change required
```

### 5.2 Disposal Impact on Asset Status

**Business Rule BR-STATUS-002:**
```
DURING DISPOSAL PROCESS:
  Request Status     Asset Status     Depreciation     Visibility
  -------------------------------------------------------------------------
  Pending Approval   ACTIVE           Running          Fully visible
  Approved           ACTIVE           Running          Fully visible
  Rejected           ACTIVE           Running          Fully visible
  
AFTER DISPOSAL COMPLETION:
  Request Status     Asset Status     Depreciation     Visibility
  -------------------------------------------------------------------------
  Completed          DISPOSED         Stopped          Limited (Finance only)

DISPOSED ASSET RULES:
  - No longer appears in active asset register
  - Visible in disposal reports only
  - Cannot be transferred, revalued, or verified
  - Depreciation ceases permanently
  - Audit trail preserved indefinitely
```

### 5.3 Status Lock During Workflow

**Business Rule BR-STATUS-003:**
```
WHEN asset has pending transfer OR disposal request
THEN:
  - Asset status locked (no manual status changes)
  - Cannot initiate another transfer/disposal
  - Can still be verified
  - Can still be viewed
  - Can still depreciate

EXCEPTION:
  - Super Admin can override lock
  - Must provide justification
  - Creates audit log entry
```

---

## 6. Financial Impact Rules

### 6.1 Transfer Financial Impact

**Business Rule BR-FIN-001:**
```
FINANCIAL EFFECTS OF TRANSFER:

Location Transfer:
  - No change to asset value
  - No change to depreciation
  - No GL posting required
  - Location code update in asset register

Custodian Reassignment:
  - No change to asset value
  - No change to depreciation
  - No GL posting required
  - Custodian responsibility transfer

Inter-MDA Transfer:
  - Asset value transferred between entities
  - Depreciation continues in receiving MDA
  - GL POSTING REQUIRED (PLANNED, NOT IMPLEMENTED):
    
    Transferring MDA:
      DR: Inter-MDA Receivable    [NBV]
      CR: PPE - Asset             [Cost]
      DR: Accumulated Depreciation [AccDep]
    
    Receiving MDA:
      DR: PPE - Asset             [Cost]
      CR: Inter-MDA Payable       [NBV]
      CR: Accumulated Depreciation [AccDep]
  
  - Division code updated
  - Asset ID may change (new division prefix)
```

### 6.2 Disposal Financial Impact

**Business Rule BR-FIN-002:**
```
DISPOSAL GAIN/LOSS CALCULATION:

INPUT:
  - acquisition_cost (original)
  - accumulated_depreciation (at disposal date)
  - actual_proceeds (cash received)

CALCULATION:
  nbv = acquisition_cost - accumulated_depreciation
  gain_loss = actual_proceeds - nbv

JOURNAL ENTRY (PLANNED):
  IF gain_loss > 0 (GAIN):
    DR: Cash                      [actual_proceeds]
    DR: Accumulated Depreciation   [accumulated_depreciation]
        CR: PPE - Asset           [acquisition_cost]
        CR: Gain on Disposal      [gain_loss]
  
  ELSE IF gain_loss < 0 (LOSS):
    DR: Cash                      [actual_proceeds]
    DR: Accumulated Depreciation   [accumulated_depreciation]
    DR: Loss on Disposal          [ABS(gain_loss)]
        CR: PPE - Asset           [acquisition_cost]
  
  ELSE (NO GAIN OR LOSS):
    DR: Cash                      [actual_proceeds]
    DR: Accumulated Depreciation   [accumulated_depreciation]
        CR: PPE - Asset           [acquisition_cost]

CURRENT IMPLEMENTATION:
  - Calculation logic: IMPLEMENTED
  - gain_loss field: POPULATED
  - Journal entries: NOT CREATED
  - Manual GL posting: REQUIRED
```

### 6.3 NBV Snapshot at Request Time

**Business Rule BR-FIN-003:**
```
WHEN creating transfer OR disposal request
THEN capture NBV snapshot:

QUERY:
  SELECT 
    a.acquisition_cost,
    COALESCE(SUM(d.depreciation_amount), 0) AS accumulated_depreciation,
    (a.acquisition_cost - COALESCE(SUM(d.depreciation_amount), 0)) AS current_nbv
  FROM assets a
  LEFT JOIN depreciation_postings d 
    ON a.id = d.asset_id 
    AND d.posting_date <= CURRENT_DATE
  WHERE a.id = request.asset_id
  GROUP BY a.id;

STORE:
  request.asset_nbv = current_nbv
  request.asset_cost = acquisition_cost
  request.accumulated_depreciation = accumulated_depreciation

RATIONALE:
  - NBV may change between request and approval
  - Snapshot provides financial context for approvers
  - Used for gain/loss calculation on completion
  - Audit trail of asset value at decision time
```

---

## 7. Notification and Audit Rules

### 7.1 Notification Triggers

**Business Rule BR-NOTIF-001:**
```
NOTIFICATION EVENTS:

Transfer Request Submitted:
  - TO: Assigned approver
  - CONTENT: Request ID, asset name, transfer type, reason
  - ACTION: Link to approval queue

Transfer Approved:
  - TO: Initiator
  - CONTENT: Approval details, next steps
  - ACTION: Execute transfer

Transfer Rejected:
  - TO: Initiator
  - CONTENT: Rejection remarks, required corrections
  - ACTION: Review and resubmit

Transfer Completed:
  - TO: Initiator, approver, old custodian, new custodian
  - CONTENT: Completion confirmation, effective date
  - ACTION: Update records

Disposal Request Submitted:
  - TO: Assigned approver, Finance Officer (CC)
  - CONTENT: Request ID, asset name, method, NBV
  - ACTION: Link to approval queue

Disposal Approved:
  - TO: Initiator, Finance Officer
  - CONTENT: Approval details, execution instructions
  - ACTION: Execute disposal

Disposal Rejected:
  - TO: Initiator
  - CONTENT: Rejection remarks, missing documents
  - ACTION: Review and resubmit

Disposal Completed:
  - TO: Initiator, approver, Finance Officer, Executive (if high value)
  - CONTENT: Final gain/loss, actual proceeds
  - ACTION: Financial posting required

CURRENT IMPLEMENTATION:
  - Email notifications: NOT IMPLEMENTED
  - In-app notifications: PARTIALLY IMPLEMENTED
  - Push notifications: NOT IMPLEMENTED
  - SMS notifications: NOT IMPLEMENTED
```

### 7.2 Audit Trail Requirements

**Business Rule BR-AUDIT-001:**
```
AUDIT LOG ENTRIES REQUIRED:

Transfer Lifecycle:
  Event: TRANSFER_REQUESTED
    - Timestamp, initiator, asset_id, request details
  
  Event: TRANSFER_APPROVED
    - Timestamp, approver, approval_notes
  
  Event: TRANSFER_REJECTED
    - Timestamp, approver, rejection_remarks
  
  Event: TRANSFER_COMPLETED
    - Timestamp, executor, old values, new values

Disposal Lifecycle:
  Event: DISPOSAL_REQUESTED
    - Timestamp, initiator, asset_id, method, NBV
  
  Event: DISPOSAL_APPROVED
    - Timestamp, approver, approval_notes
  
  Event: DISPOSAL_REJECTED
    - Timestamp, approver, rejection_remarks
  
  Event: DISPOSAL_COMPLETED
    - Timestamp, executor, actual proceeds, gain/loss

Asset Updates:
  Event: ASSET_LOCATION_CHANGED
    - Old location, new location, transfer_request_id
  
  Event: ASSET_CUSTODIAN_CHANGED
    - Old custodian, new custodian, transfer_request_id
  
  Event: ASSET_DISPOSED
    - Disposal method, date, proceeds, disposal_request_id

STORAGE:
  TABLE: asset_history
  RETENTION: Indefinite (never purge)
  ACCESS: Super Admin, Auditors (read-only)
```

### 7.3 Document Attachment Tracking

**Business Rule BR-AUDIT-002:**
```
DOCUMENT MANAGEMENT:

FOR Each Request (Transfer or Disposal):
  - Track all uploaded documents
  - Record: filename, file_size, mime_type, upload_date, uploaded_by
  - Store in secure blob storage
  - Reference via document_id

REQUIRED DOCUMENTS VALIDATION:
  Transfer:
    - Optional supporting documents
    - No strict requirements
  
  Disposal:
    - Required documents vary by method (BR-DISP-003)
    - Approver verifies presence and validity
    - Missing documents = automatic rejection

DOCUMENT RETENTION:
  - Keep all documents for 7 years minimum
  - Disposed assets: 10 years
  - Inter-MDA transfers: Permanent
  - Compliance with government records policy

ACCESS CONTROL:
  - Initiator: Read/Write (before approval)
  - Approver: Read-only
  - Finance Officer: Read-only
  - Super Admin: Full access
  - Others: No access
```

---

## 8. Data Validation and Constraints

### 8.1 Database Constraints

**Business Rule BR-DATA-001:**
```
TRANSFER_REQUESTS TABLE CONSTRAINTS:

PRIMARY KEY:
  - id (UUID, auto-generated)

UNIQUE CONSTRAINTS:
  - request_id (enforces no duplicate IDs)

FOREIGN KEY CONSTRAINTS:
  - asset_id REFERENCES assets(id) ON DELETE CASCADE
  - initiator_id REFERENCES users(id) ON DELETE RESTRICT
  - approver_id REFERENCES users(id) ON DELETE SET NULL
  - from_custodian_id REFERENCES users(id) ON DELETE SET NULL
  - to_custodian_id REFERENCES users(id) ON DELETE SET NULL
  - from_mda_id REFERENCES organizations(id) ON DELETE SET NULL
  - to_mda_id REFERENCES organizations(id) ON DELETE SET NULL

CHECK CONSTRAINTS:
  - status IN ('Pending Approval', 'Approved', 'Rejected', 'Completed')
  - transfer_type IN ('Location Transfer', 'Custodian Transfer', 'Inter-MDA Transfer')
  - effective_date >= request_date

NOT NULL CONSTRAINTS:
  - request_id, asset_id, transfer_type, reason, request_date, effective_date, initiator_id, status

INDEXES:
  - idx_trans_request_id (request_id)
  - idx_trans_asset (asset_id)
  - idx_trans_status (status)
  - idx_trans_type (transfer_type)
  - idx_trans_initiator (initiator_id)
  - idx_trans_approver (approver_id)
```

**Business Rule BR-DATA-002:**
```
DISPOSAL_REQUESTS TABLE CONSTRAINTS:

PRIMARY KEY:
  - id (UUID, auto-generated)

UNIQUE CONSTRAINTS:
  - request_id (enforces no duplicate IDs)

FOREIGN KEY CONSTRAINTS:
  - asset_id REFERENCES assets(id) ON DELETE CASCADE
  - initiator_id REFERENCES users(id) ON DELETE RESTRICT
  - approver_id REFERENCES users(id) ON DELETE SET NULL
  - completed_by REFERENCES users(id) ON DELETE SET NULL

CHECK CONSTRAINTS:
  - status IN ('Pending Approval', 'Approved', 'Rejected', 'Completed')
  - disposal_type IN ('Sale', 'Donation', 'Scrap/Write-Off', 'Loss/Theft', 'Damage beyond repair')
  - proposed_date >= request_date
  - asset_nbv >= 0
  - proposed_proceeds >= 0
  - actual_proceeds >= 0 (if not null)

NOT NULL CONSTRAINTS:
  - request_id, asset_id, disposal_type, reason, proposed_date, asset_nbv, initiator_id, status

INDEXES:
  - idx_disp_request_id (request_id)
  - idx_disp_asset (asset_id)
  - idx_disp_status (status)
  - idx_disp_type (disposal_type)
  - idx_disp_initiator (initiator_id)
  - idx_disp_approver (approver_id)
  - idx_disp_dates (proposed_date, actual_date)
```

### 8.2 Application-Level Validation

**Business Rule BR-VALID-001:**
```
FRONTEND VALIDATION (Pre-Submit):
  - All required fields populated
  - Dates in valid format and logical sequence
  - Reason meets minimum length
  - New location/custodian different from current
  - Numeric fields are positive numbers
  - File uploads meet size/type requirements

BACKEND VALIDATION (API Layer):
  - Re-validate all frontend checks (never trust client)
  - Asset exists and is in valid state
  - User has permission to create request
  - Location/custodian exists and is active
  - No duplicate pending requests for same asset
  - Asset not locked by another workflow

DATABASE VALIDATION (Constraints):
  - Enforce referential integrity
  - Enforce enum values
  - Enforce uniqueness
  - Enforce check constraints
```

### 8.3 Concurrent Request Prevention

**Business Rule BR-VALID-002:**
```
RULE: Asset can have only ONE active transfer OR disposal request

VALIDATION:
  WHEN creating new transfer/disposal request for asset
  THEN check:
    SELECT COUNT(*) FROM transfer_requests
    WHERE asset_id = request.asset_id
      AND status IN ('Pending Approval', 'Approved')
    
    SELECT COUNT(*) FROM disposal_requests
    WHERE asset_id = request.asset_id
      AND status IN ('Pending Approval', 'Approved')
    
    IF any_count > 0 THEN
      REJECT "Asset already has a pending workflow request"
    END IF

RATIONALE:
  - Prevents conflicting requests
  - Ensures workflow integrity
  - Avoids race conditions

EXCEPTION:
  - Super Admin can override with justification
  - Creates audit log entry for override
```

---

## 9. API Business Logic

### 9.1 Transfer Request API Endpoints

**Endpoint: POST /api/transfers**

```
REQUEST BODY:
{
  "asset_id": "uuid",
  "transfer_type": "Location Transfer" | "Custodian Reassignment" | "Inter-MDA Transfer",
  "reason": "string (min 20 chars)",
  "request_date": "YYYY-MM-DD",
  "effective_date": "YYYY-MM-DD",
  "from_location": "string (optional, auto-filled)",
  "to_location": "string (required for Location/Inter-MDA)",
  "from_custodian_id": "uuid (optional, auto-filled)",
  "to_custodian_id": "uuid (required for Custodian/Inter-MDA)",
  "from_mda_id": "uuid (optional, auto-filled)",
  "to_mda_id": "uuid (required for Inter-MDA)",
  "supporting_documents": ["document_ids"]
}

BUSINESS LOGIC:
  1. Validate user permissions
  2. Validate asset exists and status = ACTIVE
  3. Validate no pending workflow for asset
  4. Generate request_id
  5. Validate type-specific requirements
  6. Get current asset values for "from" fields
  7. Validate "to" fields per BR-TRANS-005/006/007
  8. Assign approver per BR-WORKFLOW-003
  9. Create transfer_requests record
  10. Create audit log entry
  11. Send notification to approver
  12. Return request object

RESPONSE (201 Created):
{
  "success": true,
  "data": {
    "request_id": "TR-20240118-001",
    "status": "Pending Approval",
    "approver_name": "Department Head Name"
  }
}

ERROR RESPONSES:
  400: Validation failure (specific error message)
  403: Permission denied
  404: Asset not found
  409: Asset has pending workflow
  500: Server error
```

**Endpoint: PUT /api/transfers/[id]/approve**

```
REQUEST BODY:
{
  "approval_notes": "string (optional)",
  "approver_id": "uuid",
  "approver_name": "string",
  "approver_email": "string"
}

BUSINESS LOGIC:
  1. Validate transfer request exists
  2. Validate current status = 'Pending Approval'
  3. Validate user is assigned approver
  4. Validate all required documents present
  5. Update status = 'Approved'
  6. Set approved_at = NOW()
  7. Store approver details and notes
  8. Create audit log entry
  9. Send notification to initiator
  10. Return updated request

RESPONSE (200 OK):
{
  "success": true,
  "message": "Transfer request approved successfully"
}
```

**Endpoint: PUT /api/transfers/[id]/reject**

```
REQUEST BODY:
{
  "rejection_remarks": "string (required, min 20 chars)",
  "approver_id": "uuid",
  "approver_name": "string"
}

BUSINESS LOGIC:
  1. Validate transfer request exists
  2. Validate current status = 'Pending Approval'
  3. Validate user is assigned approver
  4. Validate rejection_remarks provided
  5. Update status = 'Rejected'
  6. Store rejection details
  7. Create audit log entry
  8. Send notification to initiator
  9. Return updated request

RESPONSE (200 OK):
{
  "success": true,
  "message": "Transfer request rejected"
}
```

**Endpoint: PUT /api/transfers/[id]/complete**

```
REQUEST BODY:
{
  "completed_by": "uuid",
  "completion_notes": "string (optional)"
}

BUSINESS LOGIC:
  1. Validate transfer request exists
  2. Validate current status = 'Approved'
  3. Validate user has permission to complete
  4. BEGIN TRANSACTION
     a. Update asset per BR-TRANS-009
     b. Update transfer status = 'Completed'
     c. Create audit log entries
     d. Send completion notifications
  5. COMMIT or ROLLBACK
  6. Return completion confirmation

RESPONSE (200 OK):
{
  "success": true,
  "message": "Transfer completed successfully",
  "asset_updated": true
}
```

### 9.2 Disposal Request API Endpoints

**Endpoint: POST /api/disposals**

```
REQUEST BODY:
{
  "asset_id": "uuid",
  "disposal_type": "Sale" | "Donation" | "Scrap/Write-Off" | "Loss/Theft" | "Damage beyond repair",
  "reason": "string (min 50 chars)",
  "proposed_date": "YYYY-MM-DD",
  "proposed_proceeds": number,
  "supporting_documents": ["document_ids"]
}

BUSINESS LOGIC:
  1. Validate user permissions
  2. Validate asset exists and status != DISPOSED
  3. Validate no pending workflow for asset
  4. Generate request_id
  5. Calculate current NBV per BR-FIN-003
  6. Validate proposed_proceeds per BR-DISP-005
  7. Validate required documents per BR-DISP-003
  8. Assign approver per BR-WORKFLOW-003
  9. Create disposal_requests record
  10. Create audit log entry
  11. Send notification to approver and Finance
  12. Return request object

RESPONSE (201 Created):
{
  "success": true,
  "data": {
    "request_id": "DSP-20240115-001",
    "asset_nbv": 1250000.00,
    "status": "Pending Approval",
    "approver_name": "Department Head Name"
  }
}
```

**Endpoint: PUT /api/disposals/[id]/approve**

```
REQUEST BODY:
{
  "approval_notes": "string (optional)",
  "approver_id": "uuid",
  "approver_name": "string",
  "approver_email": "string"
}

BUSINESS LOGIC:
  1. Validate disposal request exists
  2. Validate current status = 'Pending Approval'
  3. Validate user is assigned approver
  4. Validate all required documents present
  5. Validate justification adequate
  6. Update status = 'Approved'
  7. Set approved_at = NOW()
  8. Store approver details and notes
  9. Create audit log entry
  10. Send notifications (initiator, Finance)
  11. Return updated request

RESPONSE (200 OK):
{
  "success": true,
  "message": "Disposal request approved successfully",
  "next_steps": "Asset Officer must execute disposal and record actual proceeds"
}
```

**Endpoint: PUT /api/disposals/[id]/complete**

```
REQUEST BODY:
{
  "actual_date": "YYYY-MM-DD",
  "actual_proceeds": number,
  "completed_by": "uuid",
  "completion_notes": "string (optional)"
}

BUSINESS LOGIC:
  1. Validate disposal request exists
  2. Validate current status = 'Approved'
  3. Validate user is Finance Officer
  4. Validate actual_date >= proposed_date
  5. Validate actual_proceeds >= 0
  6. BEGIN TRANSACTION
     a. Calculate final gain_loss
     b. Update asset per BR-DISP-007
     c. Create financial postings (PLANNED)
     d. Update disposal status = 'Completed'
     e. Create audit log entries
     f. Send completion notifications
  7. COMMIT or ROLLBACK
  8. Return completion summary

RESPONSE (200 OK):
{
  "success": true,
  "message": "Disposal completed successfully",
  "gain_loss": -125000.00,
  "outcome": "Loss on Disposal",
  "asset_derecognized": true
}
```

---

## 10. Known Limitations and Gaps

### 10.1 Critical Missing Features

**GAP-001: Approval Workflow Engine**
- ISSUE: Workflow state transitions not automated
- IMPACT: Approvers cannot actually approve/reject in system
- WORKAROUND: Manual status updates via database or mock actions
- PRIORITY: HIGH

**GAP-002: Multi-Level Approval**
- ISSUE: Only single approver supported
- IMPACT: Cannot implement threshold-based routing
- WORKAROUND: Manual escalation
- PRIORITY: MEDIUM

**GAP-003: Financial Posting Integration**
- ISSUE: No GL journal entries created
- IMPACT: Manual accounting required for disposals
- WORKAROUND: Export disposal data, manual journal entry
- PRIORITY: HIGH

**GAP-004: Email Notifications**
- ISSUE: No email sent on workflow events
- IMPACT: Approvers not notified, manual follow-up
- WORKAROUND: Manual communication
- PRIORITY: MEDIUM

**GAP-005: Inter-MDA Acceptance Workflow**
- ISSUE: Receiving MDA cannot accept/reject transfers
- IMPACT: Inter-MDA transfers cannot be validated
- WORKAROUND: Phone/email confirmation, manual flag
- PRIORITY: MEDIUM

### 10.2 Data Integrity Concerns

**CONCERN-001: Concurrent Request Prevention**
- ISSUE: Application-level check, not database constraint
- RISK: Race condition could allow duplicate requests
- MITIGATION: Add unique partial index on asset_id WHERE status IN ('Pending', 'Approved')

**CONCERN-002: Asset Lock Mechanism**
- ISSUE: No database-level lock during workflow
- RISK: Asset could be modified while workflow pending
- MITIGATION: Implement row-level locking or status-based constraint

**CONCERN-003: Orphaned Approvals**
- ISSUE: If approver deleted, approval workflow breaks
- RISK: Requests stuck in Pending Approval
- MITIGATION: ON DELETE SET NULL + notification to admin

### 10.3 Business Logic Gaps

**GAP-006: Threshold-Based Routing**
- NOT IMPLEMENTED: Disposal requests > ₦500k should route to Finance first
- NOT IMPLEMENTED: Disposal requests > ₦5M should require Executive approval
- WORKAROUND: Manual review of high-value disposals

**GAP-007: SLA Tracking and Escalation**
- NOT IMPLEMENTED: No tracking of approval time
- NOT IMPLEMENTED: No automatic escalation after X days
- NOT IMPLEMENTED: No reminder notifications
- IMPACT: Requests can sit indefinitely

**GAP-008: Disposal Method Validation**
- NOT IMPLEMENTED: Required document enforcement by disposal type
- NOT IMPLEMENTED: Police report verification for Loss/Theft
- NOT IMPLEMENTED: Valuation report validation for Sale
- WORKAROUND: Manual approver verification

**GAP-009: Transfer History Tracking**
- IMPLEMENTED: Basic audit log
- NOT IMPLEMENTED: Transfer chain visualization
- NOT IMPLEMENTED: Asset movement analytics
- NOT IMPLEMENTED: Frequent mover detection

**GAP-010: Financial Impact Reporting**
- IMPLEMENTED: Individual gain/loss calculation
- NOT IMPLEMENTED: Aggregate disposal impact report
- NOT IMPLEMENTED: Disposal trends by method
- NOT IMPLEMENTED: Asset lifecycle cost analysis

### 10.4 UI/UX Limitations

**LIMITATION-001: Bulk Actions**
- ISSUE: Cannot transfer/dispose multiple assets at once
- IMPACT: Tedious for large-scale relocations or disposals
- WORKAROUND: Create multiple individual requests

**LIMITATION-002: Draft Saving**
- ISSUE: Cannot save partial transfer/disposal request
- IMPACT: Must complete in one session
- WORKAROUND: Use external document to prepare

**LIMITATION-003: Request Editing**
- ISSUE: Cannot edit request after submission
- IMPACT: Typo requires rejection and resubmission
- WORKAROUND: Reject with edit notes, initiator resubmits

**LIMITATION-004: Document Preview**
- ISSUE: Cannot preview uploaded documents in approver queue
- IMPACT: Must download to view
- WORKAROUND: Download and open locally

**LIMITATION-005: Mobile Approval**
- ISSUE: Approval queue not optimized for mobile
- IMPACT: Difficult to review/approve on phone
- WORKAROUND: Use desktop for approvals

### 10.5 Performance Concerns

**PERF-001: Large Result Sets**
- ISSUE: No pagination on transfer/disposal lists
- IMPACT: Slow loading with many requests
- MITIGATION: Implement pagination (20 per page)

**PERF-002: N+1 Query Problem**
- ISSUE: Each request fetches asset details separately
- IMPACT: Slow approval queue loading
- MITIGATION: Use JOINs or batch loading

### 10.6 Security Gaps

**SEC-001: Permission Granularity**
- ISSUE: No department-level scoping
- IMPACT: Asset Officers see all requests, not just their department
- WORKAROUND: Manual filtering

**SEC-002: Approval Bypass**
- ISSUE: Super Admin can manually update status via database
- RISK: Audit trail incomplete
- MITIGATION: Enforce all status changes via API

**SEC-003: Document Access Control**
- ISSUE: Anyone with link can view uploaded documents
- RISK: Sensitive disposal documents exposed
- MITIGATION: Implement pre-signed URLs with expiration

---

## Appendices

### A. File Locations

**UI Components:**
- `app/transfer/page.tsx` - Transfer list and initiation
- `app/transfer/approver-queue/page.tsx` - Transfer approval queue
- `app/transfer/approver-queue/review/[id]/page.tsx` - Transfer review page
- `app/disposal/page.tsx` - Disposal list and initiation
- `app/disposal/approver-queue/page.tsx` - Disposal approval queue
- `app/disposal/approver-queue/review/[id]/page.tsx` - Disposal review page
- `components/asset-transfer/transfer-initiation-modal.tsx` - Transfer modal
- `components/asset-disposal/disposal-initiation-modal.tsx` - Disposal modal

**API Routes:**
- `app/api/transfers/route.ts` - Transfer CRUD (GET, POST)
- `app/api/transfers/[id]/route.ts` - Transfer single (GET, PUT, DELETE)
- `app/api/transfers/[id]/approve/route.ts` - Transfer approval (PLANNED)
- `app/api/transfers/[id]/reject/route.ts` - Transfer rejection (PLANNED)
- `app/api/transfers/[id]/complete/route.ts` - Transfer completion (PLANNED)
- `app/api/disposals/route.ts` - Disposal CRUD (GET, POST)
- `app/api/disposals/[id]/route.ts` - Disposal single (GET, PUT, DELETE)
- `app/api/disposals/[id]/approve/route.ts` - Disposal approval (PLANNED)
- `app/api/disposals/[id]/complete/route.ts` - Disposal completion (PLANNED)

**Business Logic:**
- `lib/disposal-actions.ts` - Disposal approval/rejection handlers
- `lib/repositories/transfer-repository.ts` - Transfer data access
- `lib/repositories/disposal-repository.ts` - Disposal data access (PLANNED)

**Database:**
- `database/schema.sql` - Transfer and disposal tables
- Lines 330-384: disposal_requests table
- Lines 403-469: transfer_requests table
- Lines 757-840: approval_workflows table (PLANNED)
- Lines 841-867: approval_instances table (PLANNED)

### B. Sample Request Payloads

**Transfer Request (Location):**
```json
{
  "asset_id": "AST-001",
  "transfer_type": "Location Transfer",
  "reason": "Relocation to new headquarters building in Abuja",
  "request_date": "2024-01-18",
  "effective_date": "2024-02-01",
  "from_location": "Nigeria > Lagos > Lagos Island > FG Complex > Room 102",
  "to_location": "Nigeria > FCT > Abuja > FHC HQ > Block A > Floor 3 > Room 305",
  "supporting_documents": []
}
```

**Disposal Request (Sale):**
```json
{
  "asset_id": "AST-001",
  "disposal_type": "Sale",
  "reason": "Server room climate control system obsolete, replaced with newer energy-efficient system. Equipment still functional but no longer meets current requirements.",
  "proposed_date": "2024-02-15",
  "proposed_proceeds": 250000,
  "supporting_documents": [
    "valuation-report-20240110.pdf",
    "board-resolution-disposal-approval.pdf"
  ]
}
```

### C. State Transition Examples

**Transfer Approval Flow:**
```
1. Asset Officer creates request
   Status: Pending Approval
   
2. Department Head reviews
   Action: Approve
   Status: Approved
   
3. Asset Officer executes transfer
   Action: Complete
   Status: Completed
   Asset: Location updated
```

**Disposal Rejection Flow:**
```
1. Asset Officer creates disposal request
   Status: Pending Approval
   
2. Department Head reviews
   Finding: Missing valuation report
   Action: Reject
   Status: Rejected
   
3. Asset Officer uploads document
   Action: Create new request
   Status: Pending Approval (new request)
```

### D. Validation Error Messages

| Error Code | Message | Resolution |
|------------|---------|------------|
| ASSET_NOT_FOUND | Asset ID does not exist | Verify asset ID from register |
| ASSET_DISPOSED | Asset already disposed, cannot transfer | Use disposal report to verify |
| PENDING_WORKFLOW | Asset has pending workflow request | Complete existing request first |
| INVALID_LOCATION | New location does not exist or inactive | Select valid location from hierarchy |
| LOCATION_DEPTH | Location does not meet minimum depth requirement | Select more specific location |
| INVALID_CUSTODIAN | Custodian does not exist or inactive | Select active user from list |
| SAME_LOCATION | New location same as current | Choose different location |
| SAME_CUSTODIAN | New custodian same as current | Choose different custodian |
| INVALID_PROCEEDS | Proceeds must be positive for Sale disposal | Enter positive amount |
| FUTURE_EFFECTIVE_DATE | Effective date cannot be in past | Choose future or current date |
| MISSING_REASON | Reason required (minimum 20 characters) | Provide detailed justification |
| MISSING_DOCUMENTS | Required supporting documents not uploaded | Upload all required documents |

---

**End of FRD Step 6: Transfer & Disposal Business Rules**

---
