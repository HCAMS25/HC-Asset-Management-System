# Asset Creation Workflow Based on User Roles

## Overview
This document outlines the complete asset creation workflow in the Federal Assets Management System (FAMS) based on Role-Based Access Control (RBAC). The workflow ensures proper authorization, approval chains, and compliance with IPSAS 17 requirements.

---

## User Roles and Permissions

### 1. Super Admin
**Email:** `admin@fams.gov`  
**Password:** `Admin@123`  
**Department:** ICT Department  
**Permissions:** Full system access (all permissions)

**Capabilities:**
- Create, edit, delete, and approve assets
- Bypass all approval workflows
- Manage all system configurations
- Access all reports and analytics
- Manage user accounts and roles
- Override any restrictions

---

### 2. Asset Officer
**Email:** `officer@fams.gov`  
**Password:** `Officer@123`  
**Department:** Finance Ministry  
**Permissions:** `assets.create`, `assets.update`, `assets.view`

**Capabilities:**
- **Create new assets** (initiator role)
- Edit draft/pending assets
- View all assets in their MDA
- Cannot approve assets
- Cannot delete assets
- Cannot execute disposals or transfers

**Workflow Role:** Asset creation initiator

---

### 3. Finance Officer
**Email:** `finance@fams.gov`  
**Password:** `Finance@123`  
**Department:** Finance Ministry  
**Permissions:** `depreciation.run`, `reports.view`, `disposals.approve`

**Capabilities:**
- **Approve disposal requests**
- Run depreciation calculations
- View financial reports
- Cannot create or edit assets
- Cannot approve transfers or revaluations

**Workflow Role:** Disposal approver

---

### 4. Department Head
**Email:** `depthead@fams.gov`  
**Password:** `DeptHead@123`  
**Department:** Works Ministry  
**Permissions:** `transfers.approve`, `assets.view`

**Capabilities:**
- **Approve transfer requests**
- View assets in their department
- Cannot create or edit assets
- Cannot approve disposals

**Workflow Role:** Transfer approver

---

### 5. Verification Officer
**Email:** `verification@fams.gov`  
**Password:** `Verify@123`  
**Department:** Audit Department  
**Permissions:** `verification.create`, `verification.execute`, `assets.view`

**Capabilities:**
- Create verification exercises
- Execute physical verification
- Scan QR codes and verify asset tags
- Update asset location during verification
- Cannot create, edit, or delete assets

**Workflow Role:** Asset verification and audit

---

## Asset Creation Workflow

### Phase 1: Asset Creation (DRAFT Status)

**Who:** Asset Officer or Super Admin

**Steps:**
1. Navigate to **Asset Register** page
2. Click **"+ New Asset"** button
3. Fill in the asset creation form with **mandatory fields**:

   **Step 1: Basic Information**
   - Asset Name (required)
   - Asset Category (required)
   - Asset Sub-Category
   - Serial Number
   - Model/Make
   - Description

   **Step 2: Acquisition Details**
   - **Acquisition Cost** (required) - must be > 0
   - **Acquisition Cost Basis** (required) - select one:
     - `ORIGINAL_COST` - Historical cost from invoice/documentation
     - `FAIR_VALUE_RECOGNITION` - Fair value at initial recognition
     - `DEEMED_COST_RECOGNITION` - Deemed cost at transition to IPSAS
   - **Acquisition Date** (required) - cannot be in the future
   - **Acquisition Date Basis** (required) - select one:
     - `DATE_OF_PURCHASE` - Invoice/purchase order date
     - `DATE_OF_RECOGNITION` - Date asset was recognized in books
     - `ESTIMATED_DATE` - Best estimate when records unavailable
   - **Depreciation Start Date** (auto-filled) - equals Acquisition Date
   - Supplier Name
   - Invoice/PO Number

   **Step 3: Location & Custodian**
   - Division (required)
   - State/Location
   - Facility
   - Room/Office
   - Custodian (required)
   - Department

   **Step 4: Depreciation Configuration**
   - Useful Life (years)
   - Depreciation Method (Straight-Line, Reducing Balance)
   - Residual Value

4. Click **"Create Asset"**
5. Asset is saved with status **DRAFT**

**Important Notes:**
- Asset ID is NOT generated at this stage
- QR code is NOT generated at this stage
- Asset is NOT yet registered in the official register
- Only the creator can see and edit the draft asset

---

### Phase 2: Asset Approval (PENDING_APPROVAL → REGISTERED)

**Current Implementation:** Direct approval (simplified workflow)

**Who:** Super Admin or authorized approver

**Steps:**
1. Asset Officer submits asset for approval
2. Asset status changes to **PENDING_APPROVAL**
3. Approver reviews asset details:
   - Validates acquisition cost and basis
   - Verifies acquisition date and basis
   - Confirms depreciation start date = acquisition date
   - Reviews location and custodian information
4. Approver takes action:
   - **Approve:** Asset moves to REGISTERED status
   - **Reject:** Asset returns to DRAFT with rejection notes

**When Approved:**
- System generates **immutable Asset ID** using format:
  ```
  FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}
  Example: FHC-ABJ01-ITA-2025-000134
  ```
- System generates **QR code** encoding URL:
  ```
  {BASE_URL}/a/{ASSET_ID}
  Example: https://far.fhc.gov.ng/a/FHC-ABJ01-ITA-2025-000134
  ```
- Asset is now officially registered
- Asset appears in all reports and registers
- QR code label can be printed

---

### Phase 3: QR Code Printing and Tagging

**Who:** Asset Officer or Verification Officer

**Actions:**
1. From Asset Detail page, click **"Print QR Label"**
2. Label includes:
   - "PROPERTY OF THE FEDERAL HIGH COURT OF NIGERIA"
   - QR code (scannable)
   - Asset ID in human-readable format
3. Physical label is affixed to the asset
4. During verification exercise, officer scans QR code
5. System records:
   - Verification timestamp
   - Verifier identity
   - GPS location (if enabled)
   - Photo evidence (optional)
6. Asset status updated to **TAGGED_VERIFIED**

---

## Asset Lifecycle Status Flow

```
DRAFT
  ↓ (Submit for Approval)
PENDING_APPROVAL
  ↓ (Approve)
REGISTERED → QR Code Generated → Asset ID Created
  ↓ (Print & Tag)
TAGGED_VERIFIED
  ↓ (In Use)
IN_USE
  ↓ (Various Actions)
├─→ UNDER_MAINTENANCE
├─→ MISSING (requires investigation)
├─→ TRANSFERRED (ownership change)
├─→ REVALUED (fair value adjustment)
└─→ DISPOSED (end of lifecycle)
```

---

## Multi-Level Approval Workflow (Future Enhancement)

**Planned Approval Chain:**

1. **Step 1: Asset Officer** (Initiator)
   - Creates asset
   - Status: DRAFT

2. **Step 2: Department Head** (First Reviewer)
   - Reviews and validates asset details
   - Status: PENDING_DEPT_APPROVAL
   - Can approve or reject

3. **Step 3: Finance Officer** (Financial Validation)
   - Validates acquisition cost and depreciation
   - Verifies basis compliance with IPSAS 17
   - Status: PENDING_FINANCE_APPROVAL
   - Can approve or reject

4. **Step 4: Asset Committee** (Final Approval)
   - Final approval for high-value assets
   - Status: PENDING_COMMITTEE_APPROVAL
   - Asset ID and QR code generated upon approval

**Approval Thresholds:**
- Assets < ₦100,000: Department Head only
- Assets ₦100,000 - ₦1,000,000: Finance Officer required
- Assets > ₦1,000,000: Asset Committee required

---

## Validation Rules

### During Asset Creation:
- ✅ Acquisition cost must be > 0
- ✅ Acquisition date cannot be in the future
- ✅ Both cost basis and date basis are mandatory
- ✅ Depreciation start date must equal acquisition date
- ✅ Custodian must be an active user
- ✅ Location must be valid within the division hierarchy

### During Approval:
- ✅ All mandatory fields must be filled
- ✅ Financial values must be validated
- ✅ Asset ID must not already exist (system ensures uniqueness)
- ✅ Division code must be valid
- ✅ Asset class must exist in master data

---

## Asset Editing Rules by Role

### Super Admin:
- Can edit any asset at any status
- Can change Asset ID (not recommended)
- Can modify approved assets

### Asset Officer:
- Can edit DRAFT assets they created
- Can edit PENDING_APPROVAL assets (before approval)
- **Cannot edit REGISTERED assets** (read-only)
- To modify REGISTERED asset: must create amendment request

### Finance Officer:
- **Cannot edit assets**
- Can only approve/reject disposals

### Department Head:
- **Cannot edit assets**
- Can only approve/reject transfers

### Verification Officer:
- **Cannot edit asset master data**
- Can update verification status
- Can add inspection notes

---

## Bulk Asset Upload Workflow

**Who:** Asset Officer or Super Admin

**Process:**
1. Download CSV template from Asset Register page
2. Fill in all mandatory fields including:
   - acquisition_cost
   - acquisition_cost_basis
   - acquisition_date
   - acquisition_date_basis
3. Upload CSV file
4. System validates all rows:
   - Shows preview with validation errors
   - Highlights invalid rows in red
5. Confirm upload
6. All valid assets created with status DRAFT
7. Bulk approval can be performed by Super Admin
8. Asset IDs and QR codes generated upon approval

---

## Permission Matrix

| Action | Super Admin | Asset Officer | Finance Officer | Dept Head | Verification Officer |
|--------|-------------|---------------|-----------------|-----------|---------------------|
| Create Asset | ✅ | ✅ | ❌ | ❌ | ❌ |
| Edit Draft Asset | ✅ | ✅ (own) | ❌ | ❌ | ❌ |
| Edit Registered Asset | ✅ | ❌ | ❌ | ❌ | ❌ |
| Delete Asset | ✅ | ❌ | ❌ | ❌ | ❌ |
| Approve Asset | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Assets | ✅ | ✅ | ✅ | ✅ | ✅ |
| Print QR Labels | ✅ | ✅ | ❌ | ❌ | ✅ |
| Scan QR Codes | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verify Assets | ✅ | ✅ | ❌ | ❌ | ✅ |
| Initiate Disposal | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Disposal | ✅ | ❌ | ✅ | ❌ | ❌ |
| Initiate Transfer | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Transfer | ✅ | ❌ | ❌ | ✅ | ❌ |
| Run Depreciation | ✅ | ❌ | ✅ | ❌ | ❌ |
| View Reports | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage Users | ✅ | ❌ | ❌ | ❌ | ❌ |
| System Config | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## Common Scenarios

### Scenario 1: New Laptop Purchase
1. Asset Officer logs in
2. Creates new asset:
   - Name: "Dell Latitude 7430"
   - Category: "IT Equipment"
   - Acquisition Cost: ₦850,000
   - Acquisition Cost Basis: ORIGINAL_COST
   - Acquisition Date: 2025-01-15
   - Acquisition Date Basis: DATE_OF_PURCHASE
3. Submits for approval
4. Super Admin approves
5. Asset ID generated: FHC-ABJ01-ITE-2025-000245
6. QR code generated and label printed
7. Label affixed to laptop
8. Handed over to custodian

### Scenario 2: Historical Asset Recognition
1. Asset Officer creates asset for old generator (no invoice):
   - Name: "Cummins Generator 100KVA"
   - Category: "Plant & Machinery"
   - Acquisition Cost: ₦2,500,000 (estimated)
   - Acquisition Cost Basis: DEEMED_COST_RECOGNITION
   - Acquisition Date: 2020-01-01 (estimated)
   - Acquisition Date Basis: ESTIMATED_DATE
2. Finance Officer reviews and approves
3. Asset registered with proper basis documentation
4. QR code generated and tagged

### Scenario 3: Bulk Upload of Office Furniture
1. Asset Officer downloads CSV template
2. Fills 50 rows of furniture data
3. Uploads CSV
4. System validates and shows preview
5. Confirms upload
6. All 50 assets created as DRAFT
7. Super Admin performs bulk approval
8. 50 Asset IDs and QR codes generated
9. Batch print all labels
10. Field team tags all furniture

---

## Error Handling

### Common Validation Errors:
- **"Acquisition cost must be greater than zero"**
  - Solution: Enter valid positive amount
  
- **"Acquisition date cannot be in the future"**
  - Solution: Select valid historical date
  
- **"Cost basis and date basis are required"**
  - Solution: Select appropriate basis from dropdown
  
- **"Depreciation start date must equal acquisition date"**
  - System auto-fills this field; if error persists, refresh form
  
- **"You do not have permission to edit this asset"**
  - Solution: Contact Super Admin or submit amendment request

### Permission Denied Errors:
- Asset Officer trying to approve: "Only authorized approvers can approve assets"
- Finance Officer trying to create asset: "You do not have permission to create assets"
- Verification Officer trying to delete: "You do not have permission to delete assets"

---

## Best Practices

1. **Always select accurate acquisition basis** - this ensures IPSAS 17 compliance
2. **Document the reason** for using DEEMED_COST or ESTIMATED_DATE in notes
3. **Verify custodian information** before submitting for approval
4. **Print and tag QR codes immediately** after approval to avoid untagged assets
5. **Conduct regular verification exercises** to ensure physical assets match records
6. **Never modify Asset IDs** after generation - they are immutable identifiers
7. **Use bulk upload** for large-scale asset registration to save time
8. **Assign proper custodians** - they are accountable for the physical asset

---

## Support and Escalation

For issues or questions:
- **Technical Support:** ICT Department
- **Process Questions:** Asset Management Unit
- **Approval Delays:** Contact your Department Head
- **System Access:** Contact Super Admin at admin@fams.gov

---

**Document Version:** 1.0  
**Last Updated:** December 2024  
**Owner:** Asset Management Unit, Federal High Court of Nigeria
