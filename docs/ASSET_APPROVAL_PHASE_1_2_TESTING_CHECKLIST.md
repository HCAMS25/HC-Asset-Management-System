# Asset Approval Workflow - Phase 1 & 2 Testing Checklist

## Overview
Comprehensive testing plan for Phase 1 (Asset Approval Queue UI) and Phase 2 (Permission Enforcement) of the asset creation approval workflow implementation.

---

## Phase 1: Asset Approval Queue UI Testing

### 1.1 Approver Queue Page (/assets/approver-queue)

#### Navigation & Access
- [ ] Approver can navigate to Asset Approval Queue from sidebar
- [ ] Page title displays "Asset Approval Queue"
- [ ] Breadcrumb navigation shows correct path
- [ ] Non-approvers cannot access the page (redirected or hidden)

#### Queue Display
- [ ] Pending assets list displays all DRAFT status assets
- [ ] Table shows columns: Asset Name, Category, Created By, Created Date, Status
- [ ] Asset count summary shows correct number of pending approvals
- [ ] Empty state displays when no pending assets
- [ ] Table is sortable by created date (ascending/descending)

#### Filtering & Search
- [ ] Search by asset name works correctly
- [ ] Filter by category works correctly
- [ ] Filter by created by user works correctly
- [ ] Multiple filters can be applied simultaneously
- [ ] Clear filters button resets all filters
- [ ] Asset count updates when filters are applied

#### Row Actions
- [ ] "Review" button opens detail review page
- [ ] Clicking asset name opens review page
- [ ] Hover states display correctly

### 1.2 Asset Approval Review Page (/assets/approver-queue/review/[id])

#### Asset Information Display
- [ ] Asset name displays at page header
- [ ] Basic asset information is read-only
- [ ] All asset details are visible and formatted correctly
- [ ] Location information displays with full hierarchy
- [ ] Custodian information displays correctly
- [ ] Acquisition details display correctly
- [ ] Tags display with correct colors and badges
- [ ] Attachments display if present

#### Approval Form
- [ ] Division code field is required and shows validation
- [ ] Asset class code field is required and shows validation
- [ ] Approver notes field is optional and accepts free text
- [ ] Form validation prevents submission with missing required fields
- [ ] Approval notes have character limit enforced
- [ ] Form state persists if page is not submitted

#### Approval Actions
- [ ] "Approve" button is visible and enabled when form is valid
- [ ] "Reject" button is visible and enabled
- [ ] "Cancel" button returns to approver queue without saving
- [ ] Confirm dialog appears before approve action
- [ ] Confirm dialog appears before reject action

#### Rejection Form
- [ ] Rejection reason dropdown shows all valid reasons
- [ ] Custom rejection notes field accepts free text
- [ ] Both fields are required for rejection
- [ ] Character limit enforced on notes

#### Navigation
- [ ] Back button returns to approver queue
- [ ] Breadcrumb navigation works correctly
- [ ] Page header shows asset being reviewed

---

## Phase 2: Permission Enforcement Testing

### 2.1 Role-Based Access Control

#### Asset Manager Permissions
- [ ] Asset Manager can create draft assets
- [ ] Asset Manager can edit their own draft assets
- [ ] Asset Manager CANNOT approve assets
- [ ] Asset Manager CANNOT access approval queue
- [ ] Asset Manager can view approval status on asset details

#### Approver/Reviewer Permissions
- [ ] Approver can access approval queue
- [ ] Approver can view pending draft assets
- [ ] Approver can approve assets and generate Asset IDs
- [ ] Approver can reject assets with reasons
- [ ] Approver CANNOT create assets
- [ ] Approver CANNOT delete assets

#### Admin Permissions
- [ ] Admin can access approval queue
- [ ] Admin can approve/reject assets
- [ ] Admin can view all assets
- [ ] Admin can override approvals if needed

### 2.2 API Permission Checks

#### GET /api/assets?status=DRAFT
- [ ] Only approvers can fetch draft assets
- [ ] Non-approvers receive 403 Forbidden
- [ ] Response includes only DRAFT status assets
- [ ] Pagination works correctly

#### POST /api/assets/[id]/approve
- [ ] Only approvers can call approve endpoint
- [ ] Non-approvers receive 403 Forbidden
- [ ] Non-DRAFT assets cannot be approved (400 error)
- [ ] Missing division/asset class code returns 400
- [ ] Asset ID is generated successfully
- [ ] QR code is generated and returned
- [ ] Status changes to REGISTERED

#### POST /api/assets/[id]/reject
- [ ] Only approvers can call reject endpoint
- [ ] Non-approvers receive 403 Forbidden
- [ ] Non-DRAFT assets cannot be rejected (400 error)
- [ ] Missing rejection reason returns 400
- [ ] Status changes to REJECTED
- [ ] Rejection details are stored

### 2.3 Audit Trail Recording

#### Approval Audit Records
- [ ] Approval action creates audit log entry
- [ ] Audit log records approver identity
- [ ] Audit log records timestamp
- [ ] Audit log records approver notes
- [ ] Audit log records generated Asset ID

#### Rejection Audit Records
- [ ] Rejection action creates audit log entry
- [ ] Audit log records rejection reason
- [ ] Audit log records rejection notes
- [ ] Audit log records rejector identity
- [ ] Audit log records timestamp

---

## Regression Testing

### 3.1 Asset Creation Flow

- [ ] Asset Manager can still create draft assets
- [ ] All required fields still validate correctly
- [ ] Asset creation form still saves to mock data
- [ ] Created asset has DRAFT status by default
- [ ] Asset ID is NOT generated until approval
- [ ] QR code is NOT generated until approval

### 3.2 Asset Editing Flow

- [ ] Asset Manager can edit draft assets
- [ ] Asset Manager cannot edit non-draft assets
- [ ] All existing validation rules still apply
- [ ] Edit form prepopulates existing data correctly
- [ ] Edit successfully updates mock data
- [ ] Asset status remains DRAFT after edit

### 3.3 Asset Listing & Filtering

- [ ] Asset register still displays all registered assets
- [ ] Draft assets display in approver queue (not in register)
- [ ] Status filter still works correctly
- [ ] Category filter still works correctly
- [ ] Tag filter still works correctly
- [ ] Search functionality still works
- [ ] Pagination still works

### 3.4 Asset Details Page

- [ ] Asset details page displays correctly
- [ ] Status field shows DRAFT for pending assets
- [ ] Status field shows REGISTERED for approved assets
- [ ] Status field shows REJECTED for rejected assets
- [ ] Approval status tab/section appears
- [ ] Approval history displays correctly
- [ ] Edit button is available for draft assets
- [ ] Edit button is disabled for non-draft assets

### 3.5 Navigation & Sidebar

- [ ] All existing sidebar links work correctly
- [ ] Asset Register link still shows registered assets
- [ ] Admin section still accessible
- [ ] Profile/Settings links still work
- [ ] New Asset Approval Queue appears in sidebar
- [ ] Sidebar navigation doesn't break with new items

### 3.6 Bulk Upload & Exports

- [ ] Bulk upload still works for creating assets
- [ ] Bulk uploaded assets have DRAFT status
- [ ] CSV export still includes all asset data
- [ ] CSV export includes status column
- [ ] Batch print QR code still works for registered assets
- [ ] Batch print doesn't include draft assets in queue

---

## Error Handling Testing

### 4.1 Validation Errors

- [ ] Missing division code shows clear error message
- [ ] Missing asset class code shows clear error message
- [ ] Missing rejection reason shows clear error message
- [ ] Invalid asset status shows appropriate error
- [ ] Non-existent asset shows 404 error

### 4.2 Permission Errors

- [ ] Non-approver accessing queue shows permission denied
- [ ] Non-approver calling approve API shows 403
- [ ] Non-approver calling reject API shows 403
- [ ] Error messages are user-friendly

### 4.3 Edge Cases

- [ ] Concurrent approvals don't cause conflicts
- [ ] Asset cannot be approved twice
- [ ] Approved asset cannot be rejected
- [ ] Rejected asset can be edited and re-submitted
- [ ] Approval notes with special characters save correctly
- [ ] Very long rejection notes are truncated correctly

---

## Performance Testing

- [ ] Approval queue page loads within 2 seconds
- [ ] Review page loads within 2 seconds
- [ ] Approval action completes within 5 seconds
- [ ] Rejection action completes within 5 seconds
- [ ] Search/filter operations complete within 1 second
- [ ] No memory leaks when navigating between pages

---

## Cross-Browser Testing

- [ ] All features work in Chrome
- [ ] All features work in Firefox
- [ ] All features work in Safari
- [ ] All features work in Edge
- [ ] Mobile responsive on tablets
- [ ] Mobile responsive on phones

---

## User Experience Testing

- [ ] Form validation provides real-time feedback
- [ ] Success/error messages display clearly
- [ ] Toast notifications appear for all actions
- [ ] Loading states display during API calls
- [ ] No broken links or missing pages
- [ ] All buttons are clickable and responsive
- [ ] Form fields have clear labels
- [ ] Required fields are clearly marked
- [ ] Help text/tooltips are available where needed

---

## Accessibility Testing

- [ ] Page is keyboard navigable
- [ ] Screen reader announces all content correctly
- [ ] Color contrast meets WCAG standards
- [ ] Focus states are visible
- [ ] Form labels are associated with inputs
- [ ] Error messages are announced to screen readers
- [ ] Tables have proper header associations

---

## Test Data Scenarios

### Scenario 1: Successful Approval
1. Create asset as Asset Manager
2. Submit for approval
3. Log in as Approver
4. Navigate to approval queue
5. Review asset
6. Approve with valid division/class codes
7. Verify Asset ID generated
8. Verify QR code generated
9. Verify asset now shows as REGISTERED

### Scenario 2: Rejection with Reason
1. Create asset as Asset Manager
2. Log in as Approver
3. Navigate to approval queue
4. Open asset for review
5. Click Reject
6. Select rejection reason
7. Add rejection notes
8. Submit rejection
9. Verify asset status changed to REJECTED
10. Verify rejection reason is recorded

### Scenario 3: Multiple Pending Approvals
1. Asset Manager creates 5 draft assets
2. Approver navigates to queue
3. Verify all 5 assets appear
4. Approve 2 assets
5. Reject 1 asset
6. Verify remaining 2 assets still pending
7. Verify count updates correctly

### Scenario 4: Resubmission After Rejection
1. Asset Manager creates asset
2. Approver rejects asset
3. Asset Manager edits rejected asset
4. Asset Manager resubmits
5. Approver can see resubmitted asset in queue
6. Approver can approve resubmitted asset

---

## Sign-Off Checklist

- [ ] All test cases passed
- [ ] No critical bugs identified
- [ ] No regression issues found
- [ ] Performance acceptable
- [ ] Accessibility compliant
- [ ] User experience satisfactory
- [ ] Documentation complete
- [ ] Ready for production deployment

---

**Test Date:** _______________
**Tested By:** _______________
**Approved By:** _______________
