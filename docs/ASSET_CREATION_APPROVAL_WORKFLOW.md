# Asset Creation Approval Workflow

## Overview
The FAMS application implements a multi-stage approval workflow for asset creation. Assets can be created as drafts or registered directly, with approval processes that generate Asset IDs and QR codes.

## Workflow Stages

### Stage 1: Asset Creation (Draft)
**Actors:** Asset Officer, Custodian
**Entry Point:** `/asset-create` page
**API Endpoint:** `POST /api/assets`

#### Process:
1. Asset Officer or Custodian creates asset with basic information:
   - Name, Category, Acquisition Cost/Date
   - Location (Context, Premises, Building)
   - Custodian assignment
   - Tags (optional)
   - Attributes (category-specific)

2. System validates:
   - All required fields present
   - Valid cost basis (ORIGINAL_COST, ESTIMATED_HISTORICAL_COST, FAIR_VALUE_AT_RECOGNITION, REPLACEMENT_COST, DEEMED_COST)
   - Valid date basis (ORIGINAL_ACQUISITION_DATE, DATE_OF_RECOGNITION)
   - Location depth matches category requirements
   - Future dates not allowed for original acquisition

3. Asset Status Options:
   - **DRAFT**: Asset created without Asset ID generation (requires approval)
   - **REGISTERED**: Asset registered directly (bypasses approval for certain users)

4. If DRAFT Status:
   - Asset ID remains null until approval
   - QR Code not generated
   - Asset saved with `DRAFT-{timestamp}` temporary ID
   - Asset appears in approver queue

5. If REGISTERED Status:
   - Asset ID generated automatically
   - QR Code generated
   - Asset ready for use

6. Tag Association:
   - If tags provided, associated via `POST /api/assets/{id}/tags`
   - Tags must be active and match asset category scope

#### Mock Data Output:
```json
{
  "success": true,
  "data": {
    "asset": {
      "id": "DRAFT-1704067200000",
      "assetId": null,
      "name": "Building Item 1",
      "status": "DRAFT",
      "qrCode": null
    }
  },
  "message": "Asset draft created. Asset ID will be generated upon approval."
}
```

---

### Stage 2: Approver Review (Pending Approval)
**Actors:** Asset Manager, Department Head, Finance Director
**Entry Point:** `/disposal/approver-queue` (Note: Currently used for disposal approvals, not asset creation)
**API Endpoint:** `POST /api/assets/{id}/approve`

#### Current Implementation Status:
- **Asset creation approval queue NOT YET IMPLEMENTED**
- The `/asset-create/page.tsx` allows direct registration bypass
- The `POST /api/assets/{id}/approve` endpoint exists but is NOT called from UI

#### Expected Workflow (When Implemented):
1. Approver accesses approval queue dashboard
2. Views list of pending asset approvals:
   - Asset name, category, acquisition cost
   - Custodian, location, creation date
   - Creation requestor name

3. Approver reviews asset details:
   - Validates data accuracy
   - Checks location assignment
   - Reviews category and custodian
   - Examines supporting documents (if attached)

4. Approver decision:
   - **Approve**: Generates Asset ID and QR Code
   - **Reject**: Returns to Draft with comments
   - **Request Changes**: Sends back for revision

#### Approval API Contract:
```typescript
POST /api/assets/{id}/approve
Request Body:
{
  "divisionCode": "DIV-001",
  "assetClassCode": "BLD",
  "approverNotes": "Approved for recognition"
}

Response (Success):
{
  "success": true,
  "data": {
    "assetId": "FHC-DIV-BLD-2025-0001",
    "qrCode": "data:image/png;base64...",
    "status": "REGISTERED",
    "approvedAt": "2025-01-05T10:30:00Z"
  }
}

Response (Error):
{
  "success": false,
  "error": {
    "code": "MISSING_FIELDS",
    "message": "Division code and asset class code are required for approval"
  }
}
```

---

### Stage 3: Asset Registration Complete
**Status:** REGISTERED
**Asset ID Generated:** Yes
**QR Code Generated:** Yes

#### System Actions:
1. Asset ID generated using pattern: `{divisionCode}-{assetClassCode}-{year}-{sequence}`
   - Example: `FHC-CAD-BLD-2025-0001`

2. QR Code generated and stored
   - Encodes Asset ID
   - Can be printed or displayed

3. Audit trail recorded:
   - Action: "Asset Created/Approved"
   - Actor: Approver name
   - Timestamp: Approval datetime
   - Approver notes: Captured

4. Asset available in:
   - Asset Register (`/asset-register`)
   - Asset Details (`/asset-details`)
   - Reports and analytics

---

## Permission Requirements

### Asset Creation (Draft/Direct Registration)
- `assets.create` permission required
- Roles with permission: Asset Officer, Custodian, Asset Manager

### Asset Approval
- `assets.approve` permission required (NOT YET IMPLEMENTED)
- Roles with permission: Asset Manager, Department Head, Finance Director

### Asset Registration (Bypass Draft)
- `assets.register` permission required (NOT YET IMPLEMENTED)
- Roles with permission: Asset Manager

---

## Current Implementation Gaps

### Critical Issues:
1. **No Asset Creation Approval Queue UI**
   - Approver queue pages exist for Disposal, Transfer, Revaluation
   - No equivalent for asset creation approvals
   - Approvers cannot view pending asset approvals

2. **No Permission Enforcement**
   - All permission checks commented out or bypassed
   - Users can create assets regardless of role
   - Users can call `/api/assets/{id}/approve` without authorization

3. **No Approval Status Tracking**
   - Asset status set during creation (not updated on approval)
   - No "Pending Approval" status in asset list
   - No indicator showing which assets need approval

4. **No Audit Trail**
   - Approval details not recorded
   - Approver identity not captured
   - Approval timestamp not stored
   - Approval comments not saved

5. **Missing Notifications**
   - Approvers not notified of pending approvals
   - Requestors not notified of approval status
   - No approval deadline tracking

---

## Recommended Implementation Plan

### Phase 1: Enable Asset Approval Queue (3 days)
1. Create `/app/assets/approver-queue/page.tsx`
   - List pending asset approvals
   - Filter by status, category, date range
   - Sort by priority, creation date

2. Create `/app/assets/approver-queue/review/[id]/page.tsx`
   - Review asset details
   - Approve/Reject/Request Changes
   - Add approver notes

3. Update `POST /api/assets/{id}/approve`
   - Update asset status to REGISTERED
   - Store approver information
   - Record audit trail

### Phase 2: Permission Enforcement (2 days)
1. Enable permission checks in API endpoints
2. Add role-based UI conditional rendering
3. Implement audit logging

### Phase 3: Notifications (2 days)
1. Send email notifications to approvers
2. Send status updates to requestors
3. Track approval deadlines

### Phase 4: Advanced Features (Ongoing)
1. Approval workflows with multiple stages
2. SLA tracking and escalation
3. Batch approval processing
4. Template-based approvals

---

## Asset Status States

```
DRAFT
  ├─ (Approve) → REGISTERED
  ├─ (Reject) → REJECTED
  └─ (Request Changes) → DRAFT (returned to requester)

REGISTERED
  ├─ (Transfer) → IN_TRANSFER
  ├─ (Revalue) → IN_REVALUATION
  └─ (Dispose) → IN_DISPOSAL
```

---

## API Endpoints Summary

| Method | Endpoint | Purpose | Permission | Status |
|--------|----------|---------|-----------|--------|
| POST | `/api/assets` | Create asset (draft or registered) | `assets.create` | ✅ Implemented |
| POST | `/api/assets/{id}/approve` | Approve asset & generate ID | `assets.approve` | ✅ API exists, ❌ Not called |
| GET | `/api/assets` | List assets | `assets.view` | ✅ Implemented |
| GET | `/api/assets/{id}` | Get asset details | `assets.view` | ✅ Implemented |
| PATCH | `/api/assets/{id}` | Update asset | `assets.update` | ✅ Implemented |
| DELETE | `/api/assets/{id}` | Delete asset | `assets.delete` | ✅ Implemented |

---

## Current User Workflows

### Asset Officer Creating Asset:
```
1. Navigate to `/asset-create`
2. Fill in required fields
3. Select tags (optional)
4. Click "Create as Draft"
5. Asset saved with status DRAFT
6. (Waits for approver, but NO approval queue exists)
```

### Asset Manager Approving Asset:
```
1. (No UI for this - MISSING)
2. Could call POST /api/assets/{id}/approve directly
3. Asset ID and QR code generated
4. Asset status updated to REGISTERED
```

---

## Data Models

### Asset Creation Schema:
```typescript
{
  name: string
  category: string
  acquisitionCost: number
  acquisitionCostBasis: "ORIGINAL_COST" | "ESTIMATED_HISTORICAL_COST" | "FAIR_VALUE_AT_RECOGNITION" | "REPLACEMENT_COST" | "DEEMED_COST"
  acquisitionDate: string (ISO date)
  acquisitionDateBasis: "ORIGINAL_ACQUISITION_DATE" | "DATE_OF_RECOGNITION"
  divisionCode: string
  context_node_id: number
  premises_node_id: number
  custodian: string
  status?: "DRAFT" | "REGISTERED"
  tags?: string[]
  attributes?: Record<string, any>
}
```

### Approval Input Schema:
```typescript
{
  divisionCode: string
  assetClassCode: string
  approverNotes: string
}
```

---

## Testing Checklist

- [ ] Asset can be created in DRAFT status
- [ ] Asset ID is null for DRAFT assets
- [ ] QR code is null for DRAFT assets
- [ ] Asset can be created in REGISTERED status (if user has permission)
- [ ] Asset ID is generated for REGISTERED assets
- [ ] QR code is generated for REGISTERED assets
- [ ] Approval endpoint generates correct Asset ID format
- [ ] Approval endpoint generates valid QR code
- [ ] Tags are associated with asset after creation
- [ ] Location validation prevents invalid locations
- [ ] Cost basis validation enforces valid values
- [ ] Date basis validation enforces valid values
- [ ] Future dates rejected for original acquisition dates
- [ ] Current date enforced for DATE_OF_RECOGNITION basis

---

## Summary

The asset creation approval workflow infrastructure exists in the API but lacks:
1. UI for approvers to review pending assets
2. Permission enforcement
3. Audit trail recording
4. Status tracking and notifications

The workflow is **50% implemented** - backend ready, frontend missing. Requires 7-10 developer days to complete production-ready implementation.
