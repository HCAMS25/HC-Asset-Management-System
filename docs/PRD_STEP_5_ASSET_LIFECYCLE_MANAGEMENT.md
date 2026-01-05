# AS-BUILT PRD: Federal Assets Management System (FAMS)
## Step 5: Asset Lifecycle Management

**Document Version**: 1.0  
**Last Updated**: December 17, 2024  
**Status**: Stabilization Mode - Documentation Only

---

## Table of Contents

1. [Module Overview](#1-module-overview)
2. [Asset Transfer Management](#2-asset-transfer-management)
3. [Asset Disposal Management](#3-asset-disposal-management)
4. [Asset Status Management](#4-asset-status-management)
5. [Database Schema](#5-database-schema)
6. [API Contracts](#6-api-contracts)
7. [Known Limitations](#7-known-limitations)

---

## 1. Module Overview

### 1.1 Purpose

The Asset Lifecycle Management module handles critical state changes throughout an asset's operational life:
- **Transfers**: Moving assets between locations, custodians, or organizational entities
- **Disposals**: Removing assets from the register through sale, donation, write-off, or loss
- **Status Tracking**: Managing asset operational states throughout their lifecycle

### 1.2 Key Principles

**Workflow-Based Approval**:
- All transfers and disposals require approval before execution
- Clear separation between initiators (Asset Officers) and approvers (Department Heads)
- Audit trail maintained for all lifecycle transactions

**Financial Integrity**:
- NBV captured at disposal initiation
- Gain/loss calculated automatically for sales
- Financial impacts traced through accounting modules

**IPSAS Compliance**:
- Disposals trigger immediate derecognition
- Transfer accounting preserves asset valuation
- Complete audit trail per IPSAS 17 requirements

### 1.3 User Roles

| Role | Transfers | Disposals | Status Updates |
|------|-----------|-----------|----------------|
| Asset Officer | Initiate, View Own | Initiate, View Own | Update operational status |
| Department Head | Approve/Reject | Approve/Reject | View all in department |
| Finance Manager | View All | View All, Monitor Financial Impact | View all |
| Super Admin | Full Access | Full Access | Full Access |

---

## 2. Asset Transfer Management

### 2.1 Overview

**Route**: `/transfer`

**Purpose**: Manage the movement of assets between locations, custodians, or organizational entities with full approval workflow.

### 2.2 Transfer Types

#### 2.2.1 Location Transfer

**Scenario**: Physical move of asset between facilities or rooms

**Fields Captured**:
- From Location (current location full path)
- To Location (new location selection via hierarchy)
- Reason for transfer
- Effective date

**Validation**:
- New location must be active
- Location depth rules validated for asset class
- Cannot transfer to same location

**Example**: Server moved from "Lagos Office - Room 102" to "Abuja Office - Room 305"

#### 2.2.2 Custodian Transfer

**Scenario**: Change of responsible officer without physical move

**Fields Captured**:
- From Custodian (current custodian name & ID)
- To Custodian (selection from active custodians list)
- Reason for transfer (e.g., promotion, retirement)
- Effective date

**Validation**:
- New custodian must be active user
- Cannot transfer to same custodian
- Custodian must be within organization

**Example**: Laptop reassigned from "Ms. Ife Adeyemi" to "Mr. Segun Okafor" due to staff transfer

#### 2.2.3 Inter-MDA Transfer

**Scenario**: Asset moves between federal government departments/agencies

**Fields Captured**:
- From MDA (current Ministry/Department/Agency)
- To MDA (receiving organization)
- Reason for transfer
- Effective date
- Financial transfer documentation

**Validation**:
- Both MDAs must be registered in system
- Requires dual approval (sending and receiving MDAs)
- Asset must be in "Active" or "In-Use" status

**Special Requirements**:
- Inter-governmental memo required (attachment)
- Asset retains original Asset ID
- Financial records transferred to receiving MDA
- Depreciation history preserved

**Example**: Vehicle transferred from "Transport Department" to "Logistics Division"

### 2.3 Transfer Initiation Workflow

#### Step 1: Asset Selection
**Component**: `TransferInitiationModal`

**Trigger**: "New Transfer" button on `/transfer` page

**Fields**:
- Asset selection (dropdown or search)
- Current location display (read-only)
- Current custodian display (read-only)

#### Step 2: Transfer Details
**Form Fields**:
1. Transfer Type (radio buttons)
   - Location Transfer
   - Custodian Transfer
   - Inter-MDA Transfer

2. Type-Specific Fields (conditional display):
   - **Location Transfer**: To Location (hierarchy dropdowns)
   - **Custodian Transfer**: To Custodian (dropdown)
   - **Inter-MDA Transfer**: To MDA (dropdown), Transfer Memo (file upload)

3. Common Fields:
   - Reason (textarea, required, min 20 chars)
   - Request Date (auto-filled, today)
   - Effective Date (date picker, must be >= today)

#### Step 3: Review & Submit
**Preview Display**:
- Asset details card
- Transfer summary (from → to)
- Reason display
- Effective date confirmation

**Actions**:
- Edit (return to form)
- Submit for Approval

**On Submit**:
- POST to `/api/transfers`
- Generate Transfer Request ID (format: `TR-{SEQUENCE}`)
- Status set to "Pending Approval"
- Email notification sent to approver
- Success toast displayed
- Redirect to transfer list

### 2.4 Transfer Management Page

**Layout**: Dashboard with filters and table

#### Statistics Cards
1. **Total Transfers**: Count of all transfer requests
2. **Pending Approval**: Transfers awaiting approval (yellow badge)
3. **Approved**: Completed transfers (green badge)

#### Filters
- Status: All, Pending Approval, Approved, Rejected, Completed
- Transfer Type: All, Location, Custodian, Inter-MDA
- Date Range: Custom date picker

#### Transfer Requests Table

**Columns**:
1. Request ID (monospace font, clickable)
2. Asset (name + ID)
3. Type (color-coded badge)
4. Officer (initiator name)
5. Request Date
6. Status (badge with icon)

**Row Actions**:
- Click row → Navigate to `/transfer/review/{ID}`

**Transfer Type Badges**:
- Location Transfer: Blue
- Custodian Reassignment: Green
- Inter-MDA Transfer: Indigo

**Status Badges**:
- Pending Approval: Yellow with clock icon
- Approved: Green with checkmark icon
- Rejected: Red with X icon
- Completed: Gray with check icon

#### Sample Data Display

```
TR-001 | Server Room Climate Control | Location Transfer | Mr. Olawale Johnson | 2024-01-18 | [Pending]
TR-002 | Office Furniture Set | Custodian Reassignment | Ms. Ayesha Patel | 2024-01-16 | [Approved]
TR-003 | Toyota Hilux Van | Inter-MDA Transfer | Mr. Chukwu Obi | 2024-01-15 | [Pending]
```

### 2.5 Approver Queue

**Route**: `/transfer/approver-queue`

**Access**: Department Heads and above

**Purpose**: Centralized dashboard for reviewing pending transfer requests

**Features**:
- Filtered view (only pending approvals)
- Prioritized by request date
- Quick approve/reject actions
- Batch processing capability (future enhancement)

### 2.6 Transfer Review Page

**Route**: `/transfer/approver-queue/review/{ID}`

**Status**: NOT IMPLEMENTED (referenced but file missing)

**Expected Features**:
- Complete asset details
- Transfer justification
- Current vs. proposed comparison
- Supporting documents
- Approve/Reject actions with notes
- Email notifications on decision

### 2.7 Transfer Completion

**Trigger**: Approval granted

**Actions**:
1. Update asset record:
   - `location_*` fields (for location transfers)
   - `custodian_*` fields (for custodian transfers)
   - `organization_id` (for inter-MDA transfers)
2. Update transfer_requests.status = 'Completed'
3. Create audit log entry
4. Send confirmation email to initiator
5. Update asset history timeline

### 2.8 Transfer Database Schema

**Table**: `transfer_requests`

```sql
CREATE TABLE transfer_requests (
    id CHAR(36) PRIMARY KEY,
    request_id VARCHAR(50) UNIQUE NOT NULL,  -- TR-001
    asset_id CHAR(36) NOT NULL,
    
    transfer_type ENUM('Location Transfer', 'Custodian Transfer', 'Inter-MDA Transfer'),
    reason TEXT NOT NULL,
    request_date DATE NOT NULL,
    effective_date DATE NOT NULL,
    
    -- From Details
    from_location VARCHAR(500),
    from_custodian_id CHAR(36),
    from_custodian_name VARCHAR(255),
    from_mda_id CHAR(36),
    from_mda_name VARCHAR(255),
    
    -- To Details
    to_location VARCHAR(500),
    to_custodian_id CHAR(36),
    to_custodian_name VARCHAR(255),
    to_mda_id CHAR(36),
    to_mda_name VARCHAR(255),
    
    status ENUM('Pending Approval', 'Approved', 'Rejected', 'Completed'),
    
    -- Approver Details
    initiator_id CHAR(36) NOT NULL,
    initiator_name VARCHAR(255) NOT NULL,
    initiator_email VARCHAR(255),
    
    approver_id CHAR(36),
    approver_name VARCHAR(255),
    approver_email VARCHAR(255),
    approved_at TIMESTAMP NULL,
    approval_notes TEXT,
    rejection_remarks TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (initiator_id) REFERENCES users(id),
    FOREIGN KEY (approver_id) REFERENCES users(id)
);
```

---

## 3. Asset Disposal Management

### 3.1 Overview

**Route**: `/disposal`

**Purpose**: Manage the removal of assets from the register with full approval workflow and financial accounting.

### 3.2 Disposal Types

#### 3.2.1 Sale

**Scenario**: Asset sold to external party for proceeds

**Requirements**:
- Market valuation report (attachment)
- Auction sheet or sale agreement (attachment)
- Proposed proceeds amount
- Buyer information (captured in notes)

**Financial Impact**:
- Gain/Loss = Actual Proceeds - Current NBV
- Gain recorded as other income
- Loss recorded as other expense

**Validation**:
- Proposed proceeds must be > 0
- Cannot sell asset with encumbrance
- Must be in "Active" or "Under Maintenance" status

**Example**: Obsolete server sold for ₦250,000 (NBV: ₦1,250,000) - Loss of ₦1,000,000

#### 3.2.2 Donation

**Scenario**: Asset given to approved institution (charity, educational, government)

**Requirements**:
- Recipient organization details
- Donation acceptance letter (attachment)
- Reason for donation
- Approval from management

**Financial Impact**:
- Full NBV written off as loss
- No proceeds captured

**Validation**:
- Recipient must be approved entity
- Asset must be functional
- Donation letter required

**Example**: Working printer donated to local school (NBV: ₦0)

#### 3.2.3 Scrap/Write-Off

**Scenario**: Asset no longer functional, beyond economical repair

**Requirements**:
- Technical assessment report (attachment)
- Repair cost estimate showing uneconomical repair
- Scrap value estimate (if any)
- Disposal method (landfill, recycling center)

**Financial Impact**:
- Full NBV written off as loss
- Minimal/no proceeds

**Validation**:
- Must have maintenance history showing repair attempts
- Technical justification required
- Environmental disposal compliance

**Example**: Failed laptop with no salvage value (NBV: ₦320,000) - Full write-off

#### 3.2.4 Loss/Theft

**Scenario**: Asset missing, stolen, or lost

**Requirements**:
- Police report (attachment, required for theft)
- Internal investigation report
- Date of loss/discovery
- Circumstances description
- Insurance claim details (if applicable)

**Financial Impact**:
- Full NBV written off as loss
- Insurance proceeds recorded separately if recovered

**Validation**:
- Police report mandatory for theft claims
- Investigation report mandatory
- Asset status must be updated to "Missing"

**Example**: Vehicle reported stolen (NBV: ₦2,500,000) - Full loss

#### 3.2.5 Damage Beyond Repair

**Scenario**: Asset destroyed by accident, fire, flood, or other disaster

**Requirements**:
- Incident report (attachment)
- Photos of damage
- Insurance claim documentation
- Technical assessment confirming total loss

**Financial Impact**:
- Full NBV written off as loss
- Insurance proceeds offset loss

**Validation**:
- Incident report required
- Photos recommended
- Insurance documentation if applicable

**Example**: Generator destroyed in fire (NBV: ₦850,000) - Total loss

### 3.3 Disposal Initiation Workflow

**Component**: `DisposalInitiationModal`

**File**: `components/asset-disposal/disposal-initiation-modal.tsx`

**Trigger**: "Initiate Disposal" button on `/disposal` page

#### Step 1: Asset Selection
**Fields**:
- Asset selection (dropdown or ID entry)
- Current asset details display:
  - Name, Category, Location
  - Current NBV (auto-fetched)
  - Custodian
  - Acquisition date

#### Step 2: Disposal Details
**Form Fields**:
1. **Disposal Type** (dropdown, required)
   - Sale
   - Donation
   - Scrap/Write-Off
   - Loss/Theft
   - Damage beyond repair

2. **Reason** (textarea, required, min 50 chars)
   - Detailed justification for disposal
   - Reference to reports/assessments

3. **Proposed Disposal Date** (date picker, required)
   - Must be >= today
   - Suggested: 30-60 days from request date

4. **Proposed Proceeds** (number, conditional)
   - Required for "Sale" type
   - Optional for "Scrap/Write-Off" (if scrap value)
   - Hidden for other types (auto-set to 0)

5. **Supporting Documents** (file upload, required)
   - Accepts: PDF, DOCX, XLSX, JPG, PNG
   - Max size: 10MB per file
   - Multiple files allowed
   - Document types validated based on disposal type

#### Step 3: Review & Submit
**Preview Display**:
- Asset summary card
- Disposal type badge
- Financial impact calculation:
  - Current NBV: ₦X,XXX,XXX
  - Proposed Proceeds: ₦X,XXX,XXX
  - Estimated Gain/Loss: ₦X,XXX,XXX (color-coded)
- Reason display
- Attached documents list

**Actions**:
- Edit (return to form)
- Submit for Approval

**On Submit**:
- POST to `/api/disposals`
- Generate Disposal Request ID (format: `DSP-{SEQUENCE}`)
- Status set to "Pending Approval"
- Email notification sent to approver
- Success toast displayed
- Redirect to disposal list

### 3.4 Disposal Management Page

**Route**: `/disposal`

**Layout**: Dashboard with statistics, filters, and table

#### Statistics Cards
1. **Total Requests**: Count of all disposal requests
2. **Pending Approval**: Disposals awaiting approval (yellow)
3. **Approved**: Approved disposals (green)

#### Filters
- Status: All, Pending Approval, Approved, Rejected, Completed
- Disposal Type: All types
- Date Range: Custom picker

#### Disposal Requests Table

**Columns**:
1. Request ID (monospace, clickable)
2. Asset (name + ID)
3. Type (color-coded badge)
4. Officer (initiator)
5. Request Date
6. Status (badge with icon)
7. Action (eye icon - view details)

**Disposal Type Badges**:
- Sale: Blue
- Donation: Green
- Scrap/Write-Off: Red
- Loss/Theft: Orange
- Damage beyond repair: Purple

**Sample Data Display**:

```
DSP-001 | Server Room Climate Control | Sale | Mr. Olawale Johnson | 2024-01-15 | [Pending]
DSP-002 | Old Dell Desktop | Scrap/Write-Off | Ms. Ayesha Patel | 2024-01-10 | [Approved]
DSP-003 | Toyota Hilux Van | Loss/Theft | Mr. Chukwu Obi | 2024-01-08 | [Approved]
```

#### Export Functionality
**Feature**: "Download Disposal Report" button

**Format**: CSV export

**Columns**: All disposal request fields plus financial calculations

**Use Case**: External auditing, financial reporting

### 3.5 Disposal Approver Queue

**Route**: `/disposal/approver-queue`

**Access**: Department Heads and above

**Layout**: Focused dashboard for pending approvals

#### Statistics Cards
1. **Pending for Review**: Count of pending disposals
2. **Total NBV at Risk**: Sum of all pending disposal NBVs
3. **Average Processing Time**: Days from request to approval

#### Pending Approvals Table

**Columns**:
1. Request ID
2. Asset Name (with Asset ID)
3. Current NBV (right-aligned, emphasized)
4. Type (badge)
5. Request Date
6. Initiator (name + department)
7. Status (badge)

**Row Click**: Navigate to review page

**Sample Display**:

```
DSP-001 | Server Room Climate Control | ₦1,250,000 | Sale | 2024-01-15 | Mr. Olawale Johnson (IT) | [Pending]
DSP-004 | Office Furniture Set | ₦450,000 | Donation | 2024-01-20 | Ms. Ife Adeyemi (Admin) | [Pending]
```

#### Approval Guidelines Section
**Content**: Card with approval process reminders
- Review all supporting documents
- Verify NBV and asset details
- Ensure proper valuation for sales
- Document concerns in notes field

### 3.6 Disposal Review Page

**Route**: `/disposal/approver-queue/review/{ID}`

**Status**: IMPLEMENTED

**File**: `app/disposal/approver-queue/review/[id]/page.tsx`

**Layout**: Split-screen design (left: asset context, right: disposal details)

#### Left Panel: Asset Context

**Section 1: Asset Photo**
- Full-width image card
- Placeholder if no photo available

**Section 2: Asset Information Card**
- Asset ID (monospace)
- Category
- Location
- Acquisition Date (with basis badge)
- Depreciation Start Date (with IPSAS 17 note)

**Section 3: Financial Snapshot Card**
- Acquisition Cost (with basis badge)
  - Badge colors:
    - ORIGINAL_COST: Green
    - FAIR_VALUE_AT_RECOGNITION: Blue
    - Other bases: Amber
- Accumulated Depreciation (red text, with depreciation rate)
- **Current Net Book Value** (large, blue, emphasized)

#### Right Panel: Disposal Details

**Section 1: Request Header Card**
- Asset Name (large heading)
- Request ID (subheading)
- Disposal Type (color-coded badge)

**Section 2: Request Information Card**
- Initiated By (name + department)
- Request Date
- Proposed Disposal Date
- Proposed Proceeds (if Sale type, green, large)

**Section 3: Disposal Reason Card**
- Reason & Justification (full text in styled box)

**Section 4: Supporting Documents Card**
- List of attached files
- Each file shows:
  - File type icon
  - File name
  - File size
  - Download button

**Section 5: Approver Notes Card**
- Textarea for reviewer comments
- Placeholder: "Enter any comments, observations, or conditions..."
- Persists across session

#### Action Buttons (Sticky Footer)
**Layout**: Fixed to bottom, 3 buttons

1. **Cancel** (outline) - Return to queue
2. **Reject Request** (red destructive) - Opens rejection remarks modal
3. **Approve Request** (green) - Opens approval confirmation modal

#### Approval Confirmation Dialog

**Trigger**: "Approve Request" button click

**Content**:
- Warning icon (green circle)
- Title: "Confirm Disposal Approval"
- Message: "You are about to approve the disposal of {Asset Name}"
- Warning box (amber):
  - Alert icon
  - "This action will **derecognize the asset** from the system. This cannot be undone."

**Actions**:
- Cancel (outline)
- Yes, Approve (green with checkmark icon)

**On Confirm**:
- Call `handleDisposalApproval()` function
- Parameters: disposal ID, asset name, NBV, approver details, notes
- Update disposal_requests.status = 'Approved'
- Update disposal_requests.approved_at = NOW()
- Show success screen

#### Rejection Remarks Dialog

**Trigger**: "Reject Request" button click

**Content**:
- Warning icon (red circle)
- Title: "Reject Disposal Request"
- Message: "Please provide remarks explaining the rejection..."
- Textarea: rejection_remarks (required, min 20 chars)

**Actions**:
- Cancel
- Submit Rejection (red)

**On Submit**:
- Call `handleDisposalRejection()` function
- Parameters: disposal ID, asset name, approver details, rejection remarks, notes
- Update disposal_requests.status = 'Rejected'
- Send email to initiator with remarks
- Show rejection confirmation screen

#### Success/Rejection Screen

**Display**:
- Centered content
- Large icon (green checkmark or red X)
- Heading: "Disposal Approved" or "Disposal Rejected"
- Explanation message
- "Back to Queue" button

### 3.7 Disposal Completion

**Trigger**: Approved disposal + actual disposal date reached

**Actions**:
1. Update assets.status = 'Disposed'
2. Record actual_date in disposal_requests
3. If Sale:
   - Record actual_proceeds
   - Calculate gain_loss = actual_proceeds - asset_nbv
   - Post financial entries (gain to other income, loss to other expense)
4. Update disposal_requests.status = 'Completed'
5. Create audit log entry
6. Generate disposal certificate (PDF)
7. Send completion email to initiator and approver

### 3.8 Disposal Database Schema

**Table**: `disposal_requests`

```sql
CREATE TABLE disposal_requests (
    id CHAR(36) PRIMARY KEY,
    request_id VARCHAR(50) UNIQUE NOT NULL,  -- DSP-001
    asset_id CHAR(36) NOT NULL,
    
    disposal_type ENUM('Sale', 'Donation', 'Scrap/Write-Off', 'Loss/Theft', 'Damage beyond repair'),
    reason TEXT NOT NULL,
    proposed_date DATE NOT NULL,
    actual_date DATE,
    
    -- Financial Details
    asset_nbv DECIMAL(15, 2) NOT NULL,
    proposed_proceeds DECIMAL(15, 2) DEFAULT 0.00,
    actual_proceeds DECIMAL(15, 2),
    gain_loss DECIMAL(15, 2),  -- Calculated: actual_proceeds - asset_nbv
    
    status ENUM('Pending Approval', 'Approved', 'Rejected', 'Completed'),
    
    -- Workflow Details
    initiator_id CHAR(36) NOT NULL,
    initiator_name VARCHAR(255) NOT NULL,
    initiator_email VARCHAR(255),
    
    approver_id CHAR(36),
    approver_name VARCHAR(255),
    approver_email VARCHAR(255),
    approved_at TIMESTAMP NULL,
    approval_notes TEXT,
    rejection_remarks TEXT,
    
    completed_by CHAR(36),
    completed_at TIMESTAMP NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (initiator_id) REFERENCES users(id),
    FOREIGN KEY (approver_id) REFERENCES users(id)
);
```

**Table**: `disposal_attachments`

```sql
CREATE TABLE disposal_attachments (
    id CHAR(36) PRIMARY KEY,
    disposal_request_id CHAR(36) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT,
    file_type VARCHAR(50),
    uploaded_by CHAR(36),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (disposal_request_id) REFERENCES disposal_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);
```

---

## 4. Asset Status Management

### 4.1 Overview

Asset status tracks the operational state of an asset throughout its lifecycle.

### 4.2 Status Values

**ENUM**: `assets.status`

| Status | Description | Triggers | Restrictions |
|--------|-------------|----------|--------------|
| **Active** | Asset registered and available | Initial registration | Default status |
| **In-Use** | Asset actively deployed | Assignment to custodian | Can be transferred |
| **Under Maintenance** | Asset being repaired | Maintenance request | Cannot be transferred |
| **Missing** | Asset location unknown | Verification variance | Disposal (Loss/Theft) only |
| **Disposed** | Asset removed from register | Disposal completion | No further transactions |

### 4.3 Status Lifecycle Flow

```
Registration → Active
     ↓
Assignment → In-Use
     ↓
Maintenance Request → Under Maintenance → In-Use (repaired)
     ↓
Verification Scan Missing → Missing → Disposed (Loss/Theft)
     ↓
Disposal Approval → Disposed
```

### 4.4 Status Update Rules

**Automatic Status Changes**:
1. Asset creation → Status = "Active"
2. Custodian assignment → Status = "In-Use"
3. Maintenance request → Status = "Under Maintenance"
4. Verification scan missing → Status = "Missing"
5. Disposal completion → Status = "Disposed"

**Manual Status Updates**:
- Asset Officers can update status via Asset Details page
- Requires reason/notes
- Audit logged

**Status Restrictions**:
1. Cannot transfer asset with status "Under Maintenance"
2. Cannot dispose asset with status "Missing" (except Loss/Theft)
3. Cannot update "Disposed" assets (read-only)
4. Inter-MDA transfer requires "Active" or "In-Use" status

### 4.5 Condition Rating

**Separate Field**: `assets.condition_rating`

**Values**:
- Excellent (like new)
- Good (minor wear)
- Fair (moderate wear, functional)
- Poor (significant wear, marginal function)
- Unknown (not assessed)

**Update Trigger**:
- Verification exercises
- Maintenance completion
- Asset inspection

**Relation to Status**:
- Condition is physical state
- Status is operational state
- Independent but related

---

## 5. Database Schema

### 5.1 Assets Table (Status Fields)

```sql
CREATE TABLE assets (
    -- ... other fields ...
    
    status ENUM('Active', 'In-Use', 'Under Maintenance', 'Missing', 'Disposed') DEFAULT 'Active',
    condition_rating ENUM('Excellent', 'Good', 'Fair', 'Poor', 'Unknown') DEFAULT 'Good',
    
    -- ... other fields ...
);
```

### 5.2 Transfer Requests Table

See Section 2.8 above

### 5.3 Disposal Requests Table

See Section 3.8 above

### 5.4 Disposal Attachments Table

See Section 3.8 above

---

## 6. API Contracts

### 6.1 Transfer APIs

#### POST /api/transfers

**Purpose**: Create new transfer request

**Request Body**:
```json
{
  "assetId": "ASSET-00001",
  "transferType": "Location Transfer",
  "reason": "Office relocation project",
  "requestDate": "2024-01-18",
  "effectiveDate": "2024-02-01",
  "fromLocation": "Room 102, Lagos Office",
  "toLocation": "Room 305, Abuja Office",
  "initiatorId": "USER-001",
  "initiatorName": "Mr. Olawale Johnson",
  "initiatorEmail": "olawale.johnson@mda.gov.ng"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "requestId": "TR-001",
    "status": "Pending Approval",
    "message": "Transfer request submitted successfully"
  }
}
```

#### GET /api/transfers

**Purpose**: Fetch transfer requests (with filters)

**Query Parameters**:
- `status` (optional): Pending Approval, Approved, Rejected, Completed
- `transferType` (optional): Location Transfer, Custodian Transfer, Inter-MDA Transfer
- `page`, `limit`: Pagination

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "TR-001",
      "requestId": "TR-001",
      "assetId": "AST-001",
      "assetName": "Server Room Climate Control",
      "transferType": "Location Transfer",
      "fromLocation": "Room 102, Lagos Office",
      "toLocation": "Room 305, Abuja Office",
      "requestDate": "2024-01-18",
      "effectiveDate": "2024-02-01",
      "status": "Pending Approval",
      "reason": "Relocation to new headquarters",
      "initiatorName": "Mr. Olawale Johnson"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 3
  }
}
```

#### PUT /api/transfers/[id]/approve

**Purpose**: Approve transfer request

**Request Body**:
```json
{
  "approverId": "USER-005",
  "approverName": "Ms. Department Head",
  "approverEmail": "dh@mda.gov.ng",
  "approvalNotes": "Approved per organizational restructure"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Transfer approved successfully"
}
```

#### PUT /api/transfers/[id]/reject

**Purpose**: Reject transfer request

**Request Body**:
```json
{
  "approverId": "USER-005",
  "approverName": "Ms. Department Head",
  "rejectionRemarks": "Insufficient justification, please provide more details"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Transfer rejected"
}
```

### 6.2 Disposal APIs

#### POST /api/disposals

**Purpose**: Create new disposal request

**Request Body**:
```json
{
  "assetId": "ASSET-00001",
  "disposalType": "Sale",
  "reason": "Equipment obsolete, replaced with newer system",
  "proposedDate": "2024-02-15",
  "assetNbv": 1250000,
  "proposedProceeds": 250000,
  "initiatorId": "USER-001",
  "initiatorName": "Mr. Olawale Johnson",
  "initiatorEmail": "olawale.johnson@mda.gov.ng",
  "attachments": [
    {
      "fileName": "Auction_Sheet.pdf",
      "filePath": "/uploads/disposals/DSP-001/auction.pdf",
      "fileSize": 2457600,
      "fileType": "application/pdf"
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "requestId": "DSP-001",
    "status": "Pending Approval",
    "estimatedGainLoss": -1000000,
    "message": "Disposal request submitted successfully"
  }
}
```

#### GET /api/disposals

**Purpose**: Fetch disposal requests (with filters)

**Query Parameters**:
- `status` (optional): Pending Approval, Approved, Rejected, Completed
- `disposalType` (optional): Sale, Donation, etc.
- `page`, `limit`: Pagination

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "DSP-001",
      "requestId": "DSP-001",
      "assetId": "FHC-EQP-2019-0001",
      "assetName": "Server Room Climate Control",
      "disposalType": "Sale",
      "requestDate": "2024-01-15",
      "proposedDate": "2024-02-15",
      "assetNbv": 1250000,
      "proposedProceeds": 250000,
      "estimatedGainLoss": -1000000,
      "status": "Pending Approval",
      "initiatorName": "Mr. Olawale Johnson",
      "initiatorDept": "IT Department"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 5
  }
}
```

#### PUT /api/disposals/[id]/approve

**Purpose**: Approve disposal request

**Request Body**:
```json
{
  "approverId": "USER-005",
  "approverName": "Ms. Department Head",
  "approverEmail": "dh@mda.gov.ng",
  "approvalNotes": "Approved after review of supporting documents"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Disposal approved. Asset will be derecognized."
}
```

#### PUT /api/disposals/[id]/reject

**Purpose**: Reject disposal request

**Request Body**:
```json
{
  "approverId": "USER-005",
  "approverName": "Ms. Department Head",
  "rejectionRemarks": "Insufficient valuation documentation. Please obtain independent assessment."
}
```

**Response**:
```json
{
  "success": true,
  "message": "Disposal rejected"
}
```

#### PUT /api/disposals/[id]/complete

**Purpose**: Record disposal completion and actual proceeds

**Request Body**:
```json
{
  "actualDate": "2024-02-20",
  "actualProceeds": 275000,
  "completedBy": "USER-001",
  "completionNotes": "Asset sold via public auction"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "actualGainLoss": -975000,
    "financialPostingId": "FP-123",
    "message": "Disposal completed. Asset derecognized."
  }
}
```

---

## 7. Known Limitations

### 7.1 Incomplete Implementations

**Transfer Review Page**:
- Route exists: `/transfer/approver-queue/review/{ID}`
- Component does not exist
- Approval/rejection actions not functional
- Workaround: Approvals handled via direct database updates or admin panel

**Transfer APIs**:
- POST /api/transfers - NOT IMPLEMENTED
- PUT /api/transfers/[id]/approve - NOT IMPLEMENTED
- PUT /api/transfers/[id]/reject - NOT IMPLEMENTED
- Current: Transfer page uses mock data only

**Disposal APIs**:
- POST /api/disposals - NOT IMPLEMENTED
- PUT /api/disposals/[id]/approve - PARTIALLY IMPLEMENTED (function exists in `lib/disposal-actions.ts` but API route missing)
- PUT /api/disposals/[id]/complete - NOT IMPLEMENTED
- Current: Disposal approval page functional but backend incomplete

### 7.2 Missing Features

**Inter-MDA Transfer**:
- Dual approval workflow not implemented
- No mechanism for receiving MDA to accept/reject
- Financial record transfer logic missing
- Asset ownership change not tracked

**File Uploads**:
- Disposal attachments UI exists but upload endpoint missing
- File storage mechanism not configured
- No file validation on backend
- Workaround: Manual document submission

**Financial Posting**:
- Disposal gain/loss calculation exists but not posted to GL
- No integration with accounting module
- Manual journal entries required

**Batch Operations**:
- No bulk transfer capability
- No bulk disposal processing
- Each request processed individually

### 7.3 Data Issues

**Mock Data Dependency**:
- Transfer page shows hardcoded sample data
- Disposal page shows hardcoded sample data
- Actual database may be empty or have different data
- Testing limited to UI/UX review

**Status Transitions**:
- No automated status updates on approval
- Manual database updates required
- Audit trail incomplete

**Email Notifications**:
- Email sending functions exist but not integrated
- No email service configured
- Notifications displayed in console only

### 7.4 Workflow Gaps

**No Reversal Mechanism**:
- Approved transfers cannot be undone
- Approved disposals cannot be cancelled
- No "pending execution" state

**No Multi-Level Approval**:
- Single approver only
- No escalation workflow
- No approval delegation

**No Conditional Approvals**:
- Cannot approve with conditions
- Cannot request modifications
- Binary approve/reject only

### 7.5 Reporting Gaps

**No Disposal Register Report**:
- Cannot generate disposal summary
- No disposal certificate generation
- Manual reporting required

**No Transfer History Report**:
- Asset transfer trail not easily accessible
- No transfer analytics
- Audit reports incomplete

### 7.6 UI/UX Issues

**No Inline Editing**:
- Cannot edit pending requests
- Must cancel and resubmit
- Lost form data on cancellation

**Limited Filtering**:
- Basic filters only
- No advanced search
- No saved filter presets

**No Notifications Panel**:
- Users don't see pending approvals requiring action
- Must manually check queue pages
- No reminder system

---

## Appendices

### A. File Locations

**Pages**:
- `app/transfer/page.tsx` - Transfer management dashboard
- `app/transfer/approver-queue/page.tsx` - MISSING (referenced in link)
- `app/transfer/approver-queue/review/[id]/page.tsx` - MISSING
- `app/disposal/page.tsx` - Disposal management dashboard
- `app/disposal/approver-queue/page.tsx` - Disposal approver queue
- `app/disposal/approver-queue/review/[id]/page.tsx` - Disposal review page

**Components**:
- `components/asset-transfer/transfer-initiation-modal.tsx`
- `components/asset-disposal/disposal-initiation-modal.tsx`

**Libraries**:
- `lib/disposal-actions.ts` - Disposal approval/rejection handlers

**Database**:
- `database/schema.sql` - Lines 330-466 (disposal and transfer tables)

### B. Status Reference

**Asset Status Values**:
```typescript
type AssetStatus = 
  | 'Active'
  | 'In-Use'
  | 'Under Maintenance'
  | 'Missing'
  | 'Disposed'
```

**Transfer Status Values**:
```typescript
type TransferStatus = 
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Completed'
```

**Disposal Status Values**:
```typescript
type DisposalStatus = 
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Completed'
```

### C. Badge Color Reference

**Transfer Types**:
- Location Transfer: `bg-blue-100 text-blue-800`
- Custodian Reassignment: `bg-green-100 text-green-800`
- Inter-MDA Transfer: `bg-indigo-100 text-indigo-800`

**Disposal Types**:
- Sale: `bg-blue-100 text-blue-800`
- Donation: `bg-green-100 text-green-800`
- Scrap/Write-Off: `bg-red-100 text-red-800`
- Loss/Theft: `bg-orange-100 text-orange-800`
- Damage beyond repair: `bg-purple-100 text-purple-800`

**Status Badges**:
- Pending Approval: `bg-yellow-100 text-yellow-800` with Clock icon
- Approved: `bg-green-100 text-green-800` with CheckCircle icon
- Rejected: `bg-red-100 text-red-800` with XCircle icon
- Completed: `bg-gray-100 text-gray-800` with Check icon

---

**End of Step 5: Asset Lifecycle Management**

---
