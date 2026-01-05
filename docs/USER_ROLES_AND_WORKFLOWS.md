# User Roles and Workflows in FAMS

## Overview
The Fixed Asset Management System (FAMS) implements a role-based access control (RBAC) system with 5 distinct user roles, each with specific responsibilities and permissions for managing organizational assets.

## Current User Roles

### 1. Super Admin
**Email:** admin@fams.gov  
**Password:** Admin@123  
**Department:** ICT Department  
**User ID:** user-001

#### Permissions
- All permissions (full system access)
- `tags.*` - Full tag management
- `assets.*` - Full asset management
- `depreciation.*` - Depreciation calculations
- `reports.*` - All reporting capabilities
- `disposals.*` - Disposal approvals
- `transfers.*` - Transfer approvals
- `verification.*` - Verification operations
- `admin.*` - Administrative functions

#### Responsibilities & Workflow
1. **System Configuration**
   - Create and manage tags (categories, scopes, status)
   - Configure location hierarchy and context defaults
   - Manage feature flags and A/B tests
   - Set system environment variables

2. **Asset Governance**
   - Oversee all asset management operations
   - Approve high-value transfers and disposals
   - Monitor system usage and compliance
   - Generate comprehensive audit reports

3. **User & Role Management**
   - Create and manage user accounts
   - Assign roles and permissions
   - Monitor user activities and access logs
   - Configure security policies

#### Dashboard Access
- Full access to all modules: Asset Register, Disposal, Transfer, Revaluation, Verification, Reports, Admin

---

### 2. Asset Officer
**Email:** officer@fams.gov  
**Password:** Officer@123  
**Department:** Finance Ministry  
**User ID:** user-002

#### Permissions
- `assets.create` - Create new assets
- `assets.update` - Modify asset details
- `assets.view` - View asset information
- `tags.create` - Create new tags
- `tags.update` - Edit existing tags

#### Responsibilities & Workflow
1. **Asset Registration**
   - Register new assets into the system
   - Capture asset details (name, category, location, value)
   - Assign tags for categorization
   - Generate and print QR codes
   - Upload assets in bulk via CSV

2. **Asset Maintenance**
   - Update asset information as needed
   - Record asset movements
   - Manage asset custodianship
   - Track asset condition changes

3. **Asset Verification**
   - Conduct periodic asset verifications
   - Scan QR codes to verify asset presence
   - Report missing or misplaced assets
   - Participate in verification processes

#### Typical Daily Workflow
```
1. Login → Asset Register
2. View asset list with tag filters
3. Create new asset (Form: 3 steps)
4. Edit existing asset details
5. Bulk upload new assets from CSV
6. Generate and print QR codes
7. Search and tag assets
8. Export asset list for reporting
9. Logout
```

#### Dashboard Access
- Asset Register (full)
- Asset Create/Edit
- Tag Management (within asset workflows)
- QR Code generation and printing

---

### 3. Finance Officer
**Email:** finance@fams.gov  
**Password:** Finance@123  
**Department:** Finance Ministry  
**User ID:** user-003

#### Permissions
- `depreciation.run` - Execute depreciation calculations
- `reports.view` - Access financial reports
- `disposals.approve` - Approve asset disposals
- `assets.view` - View asset information

#### Responsibilities & Workflow
1. **Depreciation Management**
   - Calculate asset depreciation schedules
   - Review depreciation impact on financial statements
   - Generate depreciation reports
   - Monitor depreciation by asset category

2. **Disposal Approvals**
   - Review disposal requests from departments
   - Evaluate financial implications
   - Approve/reject disposal proposals
   - Generate disposal documentation

3. **Financial Reporting**
   - Generate asset value reports
   - Monitor asset acquisition costs
   - Track capital expenditures
   - Generate financial impact reports
   - Create IPSAS PPE schedules

#### Typical Workflow
```
1. Login → Dashboard
2. View depreciation calculations
3. Run monthly depreciation batch
4. Review disposal queue
5. Approve/reject disposal requests
6. Generate financial reports
7. Export reports for audit
8. Logout
```

#### Dashboard Access
- Depreciation module (full)
- Disposal module (review & approve queue)
- Reports module (financial reports only)
- View-only access to Asset Register

---

### 4. Department Head
**Email:** depthead@fams.gov  
**Password:** DeptHead@123  
**Department:** Works Ministry  
**User ID:** user-004

#### Permissions
- `transfers.approve` - Approve asset transfers
- `assets.view` - View department assets

#### Responsibilities & Workflow
1. **Transfer Approvals**
   - Review asset transfer requests from staff
   - Verify business justification
   - Approve/reject transfers between locations/staff
   - Monitor transfer compliance

2. **Asset Oversight**
   - View all assets under their department
   - Monitor asset utilization
   - Identify unused or under-utilized assets
   - Generate departmental asset reports

3. **Compliance & Governance**
   - Ensure asset transfers follow policy
   - Participate in asset verification
   - Approve high-value transfers

#### Typical Workflow
```
1. Login → Transfer module
2. Review pending transfer requests
3. Evaluate transfer justifications
4. Approve/reject transfers
5. View department asset list (filtered)
6. Check asset allocation by location
7. Generate utilization report
8. Logout
```

#### Dashboard Access
- Transfer module (approver queue only)
- Asset Register (read-only, dept filtered)
- Reports (departmental view)

---

### 5. Verification Officer
**Email:** verification@fams.gov  
**Password:** Verify@123  
**Department:** Audit Department  
**User ID:** user-005

#### Permissions
- `verification.create` - Create verification schedules
- `verification.execute` - Execute verification operations
- `assets.view` - View asset information

#### Responsibilities & Workflow
1. **Verification Planning**
   - Create verification schedules
   - Define verification scopes (by location, category, custodian)
   - Schedule verification teams
   - Generate verification batches

2. **Verification Execution**
   - Conduct physical asset verification
   - Scan QR codes to verify asset presence
   - Compare physical inventory to system records
   - Record verification results
   - Document discrepancies

3. **Exception Handling**
   - Report missing assets
   - Document damaged assets
   - Identify data entry errors
   - Create exception reports for management

#### Typical Workflow
```
1. Login → Verification module
2. Create verification schedule
3. Generate verification batch (QR codes)
4. Export verification checklist
5. Execute field verification:
   - Scan asset QR codes
   - Mark verified
   - Document exceptions
6. Submit verification results
7. Review verification summary
8. Generate exception report
9. Logout
```

#### Dashboard Access
- Verification module (full)
- Asset Register (read-only for reference)
- Reports (verification reports)

---

## Cross-Functional Workflows

### Asset Lifecycle Workflow
```
Asset Officer → Finance Officer → Department Head → Verification Officer
    1. Register         2. Depreciate        3. Transfer       4. Verify
    (Create)           (Track value)        (Approve move)    (Physical check)
       ↓                   ↓                    ↓                  ↓
   Create asset      Calculate monthly    Approve transfers   Schedule verification
   → Assign tags    depreciation          → Monitor custody   → Execute verification
   → Print QR code  → Generate reports    → Track movement    → Document exceptions
```

### Disposal Workflow
```
Asset Officer → Department Head → Finance Officer
    1. Request              2. Approve              3. Approve
    (Recommend disposal)    (Dept authorization)   (Financial review)
        ↓                        ↓                      ↓
    Create disposal      Evaluate business    Review financial
    request             case                  impact
    → Justify disposal  → Confirm department  → Approve disposal
    → Document reason   → Sign authorization  → Generate disposal doc
```

### Tag Management Workflow
```
Asset Officer / Super Admin
    → Create tag (category scope, color, status)
    → Use in asset creation/editing
    → Filter asset lists by tags
    → Export assets with tag information
    → Deprecate tag (set inactive)
```

---

## Feature Access Matrix

| Feature | Super Admin | Asset Officer | Finance Officer | Dept Head | Verification Officer |
|---------|:-----------:|:-------------:|:---------------:|:---------:|:--------------------:|
| **Assets** |
| Create Asset | ✓ | ✓ | ✗ | ✗ | ✗ |
| Edit Asset | ✓ | ✓ | ✗ | ✗ | ✗ |
| View Asset | ✓ | ✓ | ✓ | ✓ (filtered) | ✓ |
| Bulk Upload | ✓ | ✓ | ✗ | ✗ | ✗ |
| Delete Asset | ✓ | ✗ | ✗ | ✗ | ✗ |
| **Tags** |
| Create Tag | ✓ | ✓ | ✗ | ✗ | ✗ |
| Edit Tag | ✓ | ✓ | ✗ | ✗ | ✗ |
| Delete Tag | ✓ | ✗ | ✗ | ✗ | ✗ |
| Disable Tag | ✓ | ✗ | ✗ | ✗ | ✗ |
| **QR Codes** |
| Generate QR | ✓ | ✓ | ✗ | ✗ | ✗ |
| Print QR | ✓ | ✓ | ✗ | ✗ | ✓ |
| Scan QR | ✓ | ✓ | ✗ | ✗ | ✓ |
| **Depreciation** |
| Run Depreciation | ✓ | ✗ | ✓ | ✗ | ✗ |
| View Depreciation | ✓ | ✗ | ✓ | ✗ | ✗ |
| **Disposals** |
| Create Disposal | ✓ | ✗ | ✗ | ✗ | ✗ |
| Approve Disposal | ✓ | ✗ | ✓ | ✗ | ✗ |
| View Disposal | ✓ | ✗ | ✓ | ✗ | ✗ |
| **Transfers** |
| Create Transfer | ✓ | ✗ | ✗ | ✗ | ✗ |
| Approve Transfer | ✓ | ✗ | ✗ | ✓ | ✗ |
| View Transfer | ✓ | ✗ | ✗ | ✓ | ✗ |
| **Verification** |
| Create Schedule | ✓ | ✗ | ✗ | ✗ | ✓ |
| Execute Verification | ✓ | ✗ | ✗ | ✗ | ✓ |
| View Verification | ✓ | ✗ | ✗ | ✗ | ✓ |
| **Revaluation** |
| Create Revaluation | ✓ | ✗ | ✗ | ✗ | ✗ |
| Approve Revaluation | ✓ | ✗ | ✓ | ✗ | ✗ |
| **Admin** |
| User Management | ✓ | ✗ | ✗ | ✗ | ✗ |
| Tag Management | ✓ | ✗ | ✗ | ✗ | ✗ |
| Feature Flags | ✓ | ✗ | ✗ | ✗ | ✗ |
| Reports | ✓ | ✓ | ✓ | ✓ (filtered) | ✓ |

---

## Login Credentials Summary

| Role | Email | Password | MDA |
|------|-------|----------|-----|
| Super Admin | admin@fams.gov | Admin@123 | ICT Department |
| Asset Officer | officer@fams.gov | Officer@123 | Finance Ministry |
| Finance Officer | finance@fams.gov | Finance@123 | Finance Ministry |
| Department Head | depthead@fams.gov | DeptHead@123 | Works Ministry |
| Verification Officer | verification@fams.gov | Verify@123 | Audit Department |

---

## Implementation Notes

### Current State (Development)
- All authentication checks are **BYPASSED** for development
- All users have **FULL ACCESS** to all features
- Permission system is **NOT ENFORCED**
- System currently logs in as Super Admin by default

### Production Readiness (January 1, 2026)
- Authentication enforcement will be **MANUALLY ENABLED** via deployment
- RBAC rules will be **ACTIVELY ENFORCED**
- Permission checks will be **PERFORMED ON ALL API ENDPOINTS**
- Role-based dashboard customization will be **IMPLEMENTED**

### Required Pre-Production Work
- [ ] Uncomment authentication middleware in `proxy.ts`
- [ ] Enable RBAC checks in `lib/auth-context.tsx`
- [ ] Implement dashboard role-based customization
- [ ] Add role-specific page filtering and visibility
- [ ] Implement permission checks on all 71+ API endpoints
- [ ] Create role-specific reports and analytics
- [ ] Test all workflows with each user role
- [ ] Document audit trail and compliance logging

---

## Workflow Diagrams

### Asset Management Workflow
```
┌─────────────┐
│ Asset Officer│
└──────┬──────┘
       │ Create/Update Asset
       ▼
┌──────────────────────┐
│ Asset Register Page  │
│ - Form (3 steps)     │
│ - Bulk Upload        │
│ - QR Code Print      │
│ - Tag Assignment     │
└──────────┬───────────┘
           │
    ┌──────┴──────┬─────────────┐
    │             │             │
    ▼             ▼             ▼
┌────────┐  ┌──────────┐  ┌────────────┐
│Finance │  │Dept Head │  │Verification│
│Officer │  │          │  │Officer     │
└────┬───┘  └────┬─────┘  └──────┬─────┘
     │           │               │
     │ Deprecate │ Approve       │ Verify
     │           │ Transfer      │
     ▼           ▼               ▼
┌─────────────────────────────────────┐
│        Asset Lifecycle Complete      │
└─────────────────────────────────────┘
```

---
