# Admin Features Based on User Roles

## Overview
This document outlines all administrative features in the Federal Assets Management System (FAMS) mapped to each user role as defined in the system architecture. The system implements Role-Based Access Control (RBAC) with five distinct user roles, each with specific permissions and capabilities.

---

## User Role Hierarchy

```
Super Admin (Highest Authority)
    ↓
Asset Officer (Asset Management)
    ↓
Finance Officer (Financial Operations)
    ↓
Department Head (Approval Authority)
    ↓
Verification Officer (Audit & Compliance)
```

---

## 1. Super Admin Features

**Role:** Super Admin  
**Access Level:** Full System Access  
**Permissions:** `["all"]`  
**Primary Users:** System Administrator, ICT Department

### Dashboard & Analytics
- View system-wide dashboard with all KPIs
- Access all reports across all MDAs/departments
- View real-time system health metrics
- Monitor user activity and system usage statistics
- Access audit trail for all transactions

### Asset Management
- **Create Assets:** Full access to create any asset type
- **Edit Assets:** Modify any asset regardless of status (DRAFT, REGISTERED, DISPOSED)
- **Delete Assets:** Permanently remove assets (with audit trail)
- **Approve Assets:** Bypass approval workflows and directly approve assets
- **Bulk Operations:** Upload, update, and approve multiple assets simultaneously
- **Asset ID Override:** Modify asset IDs (not recommended, requires justification)
- **Historical Corrections:** Fix errors in historical asset data

### User & Access Management
- **Create Users:** Add new users to the system
- **Edit User Profiles:** Modify user information, roles, and permissions
- **Assign Roles:** Grant or revoke role assignments
- **Deactivate Users:** Suspend or reactivate user accounts
- **Reset Passwords:** Force password resets for any user
- **Manage Permissions:** Configure role-based permissions
- **View User Activity:** Monitor login history and user actions

### System Configuration
- **Depreciation Defaults:** Configure system-wide depreciation rules
  - Default depreciation method (Straight-Line mandatory)
  - Default useful life periods
  - Default residual value percentages
  - Depreciation frequency (monthly, quarterly, annually)
- **Asset Naming & ID Generation:** Configure Asset ID format and structure
- **Capitalization Threshold:** Set minimum value for asset capitalization
- **Workflow Configuration:** Define approval workflows and routing rules
- **Email Templates:** Customize system notification templates
- **Report Configuration:** Create and modify report definitions

### Security & Access Control
- **Password Policies:** Configure password complexity requirements
  - Minimum length (default: 8 characters)
  - Password expiry period (default: 90 days)
  - Password history enforcement
- **Session Management:** Configure session timeout periods
- **Multi-Factor Authentication:** Enforce or disable MFA
- **API Access:** Generate and manage API keys
- **IP Whitelisting:** Restrict access by IP address
- **Role Permissions:** Define granular permissions for each role

### Data Governance
- **Audit Log Access:** Full access to system audit trail
  - Filter by user, action, module, date range
  - Export audit logs for compliance reporting
  - Inspect detailed transaction records
- **Data Retention:** Configure retention policies for audit logs
- **Backup Management:** Schedule and manage system backups
- **Data Export:** Export entire datasets for external analysis
- **Data Import:** Import bulk data from external systems

### Lookup Values & Master Data
- **Asset Categories:** Add, edit, or deactivate asset categories
- **Asset Sub-Categories:** Manage classification taxonomy
- **Divisions/Locations:** Configure organizational structure
- **States & Facilities:** Manage geographical hierarchy
- **Custodian Registry:** Maintain list of authorized custodians
- **Supplier Database:** Manage vendor information
- **Depreciation Templates:** Create category-specific depreciation rules

### QR Code Management
- **Bulk QR Generation:** Generate QR codes for multiple assets
- **QR Format Configuration:** Configure QR code size, error correction level
- **Reprint Tracking:** View and authorize QR label reprints
- **QR Audit Trail:** Monitor all QR code scans and verifications

### Approval & Workflow Management
- **Bypass Approvals:** Directly approve any pending request
- **Bulk Approvals:** Approve multiple assets, transfers, or disposals at once
- **Reassign Workflows:** Redirect approval tasks to different users
- **Override Rejections:** Reverse rejected transactions

### Reports & Analytics
- **IPSAS PPE Schedule:** Full access to financial reports
- **Depreciation Reports:** View and export depreciation calculations
- **Disposal Reports:** Track asset disposals and write-offs
- **Transfer Reports:** Monitor inter-departmental transfers
- **Revaluation Reports:** Review fair value adjustments
- **Verification Reports:** Audit physical verification results
- **Custom Reports:** Create ad-hoc reports with SQL queries

---

## 2. Asset Officer Features

**Role:** Asset Officer  
**Access Level:** Asset Operations  
**Permissions:** `["assets.create", "assets.update", "assets.view"]`  
**Primary Users:** Asset Management Unit Staff

### Asset Management
- **Create Assets:** Initiate new asset registrations (status: DRAFT)
- **Edit Draft Assets:** Modify assets in DRAFT or PENDING_APPROVAL status
- **View Assets:** Access all assets within their MDA
- **Bulk Upload:** Import multiple assets via CSV template
- **Asset Search:** Search and filter asset register
- **Asset Details:** View comprehensive asset information

### Asset Lifecycle Operations
- **Initiate Transfers:** Request inter-departmental asset transfers
- **Initiate Disposals:** Submit assets for disposal approval
- **Update Location:** Modify asset location information
- **Change Custodian:** Reassign asset custodians
- **Add Maintenance Records:** Log maintenance activities
- **Upload Documents:** Attach invoices, photos, and supporting documents

### QR Code Operations
- **Print QR Labels:** Generate printable QR code labels
- **Request QR Reprint:** Submit reprint requests for damaged/lost labels
- **View QR History:** Check QR printing and scanning history

### Reporting (Limited)
- **Asset Register Report:** Export asset lists for their MDA
- **Asset Status Summary:** View counts by status
- **Custodian Reports:** List assets by custodian
- **Location Reports:** Assets grouped by location

### Restrictions
- ❌ Cannot approve assets
- ❌ Cannot delete assets
- ❌ Cannot modify REGISTERED assets without authorization
- ❌ Cannot access system configuration
- ❌ Cannot manage users or roles
- ❌ Cannot approve transfers or disposals
- ❌ Cannot run depreciation calculations

---

## 3. Finance Officer Features

**Role:** Finance Officer  
**Access Level:** Financial Operations  
**Permissions:** `["depreciation.run", "reports.view", "disposals.approve"]`  
**Primary Users:** Finance Department, Accounting Unit

### Depreciation Management
- **Run Depreciation:** Execute monthly/quarterly/annual depreciation calculations
- **View Depreciation Schedule:** Access depreciation reports by asset/category
- **Depreciation Adjustments:** Correct depreciation calculation errors
- **Useful Life Updates:** Modify remaining useful life estimates
- **Residual Value Adjustments:** Update salvage value estimates

### Disposal Management
- **View Disposal Requests:** Access pending disposal approvals
- **Approve Disposals:** Authorize asset write-offs and disposals
- **Reject Disposals:** Return disposal requests with comments
- **Disposal Valuation:** Review and validate disposal proceeds
- **Disposal Completion:** Record actual disposal amounts and dates

### Financial Reporting
- **IPSAS PPE Schedule:** Generate property, plant & equipment reports
- **Depreciation Reports:** Export depreciation calculations
- **Disposal Reports:** Track disposal proceeds and losses
- **Impairment Analysis:** Review asset impairment indicators
- **Fair Value Reports:** Monitor revaluation surpluses/deficits
- **Financial Summaries:** Asset values by category, location, or MDA

### Revaluation (View Only)
- **View Revaluation Requests:** Monitor pending revaluations
- **Review Valuation Reports:** Access professional valuation certificates
- **Track Fair Value Changes:** Monitor carrying amount adjustments

### Restrictions
- ❌ Cannot create or edit assets
- ❌ Cannot approve transfers
- ❌ Cannot manage users
- ❌ Cannot access system configuration
- ❌ Cannot execute verifications
- ❌ Cannot print QR codes (view only)

---

## 4. Department Head Features

**Role:** Department Head  
**Access Level:** Transfer Approval Authority  
**Permissions:** `["transfers.approve", "assets.view"]`  
**Primary Users:** Heads of Departments, Division Managers

### Transfer Management
- **View Transfer Requests:** Access pending transfer approvals
- **Approve Transfers:** Authorize inter-departmental asset movements
- **Reject Transfers:** Return transfer requests with justification
- **Transfer History:** View completed transfers for their department

### Asset Viewing
- **View Department Assets:** Access all assets assigned to their department
- **Asset Search:** Search and filter by custodian, location, status
- **Asset Details:** View comprehensive asset information
- **Custodian Lists:** See assets assigned to staff in their department

### Reporting (Limited)
- **Department Asset Register:** Export asset lists for their department
- **Transfer Reports:** Track incoming and outgoing asset movements
- **Custodian Reports:** Assets by staff member
- **Status Summaries:** Asset counts by status

### Restrictions
- ❌ Cannot create or edit assets
- ❌ Cannot approve disposals
- ❌ Cannot run depreciation
- ❌ Cannot access system configuration
- ❌ Cannot manage users
- ❌ Cannot execute verifications
- ❌ Cannot initiate transfers (only approve)

---

## 5. Verification Officer Features

**Role:** Verification Officer  
**Access Level:** Verification & Audit  
**Permissions:** `["verification.create", "verification.execute", "assets.view"]`  
**Primary Users:** Internal Audit, Compliance Unit

### Verification Exercise Management
- **Create Verification Exercise:** Initiate physical asset verification campaigns
- **Define Verification Scope:** Select assets, locations, or categories to verify
- **Assign Verification Teams:** Allocate staff to verification tasks
- **Set Verification Deadlines:** Configure exercise timelines
- **Track Verification Progress:** Monitor completion rates

### Field Verification Operations
- **Scan QR Codes:** Use mobile app to scan asset QR codes
- **Record Asset Status:** Mark assets as:
  - Verified and present
  - Missing or not found
  - Damaged or requiring repair
  - Incorrect location
  - Untagged (missing QR label)
- **Capture GPS Coordinates:** Record actual physical location
- **Upload Photos:** Document asset condition with images
- **Add Verification Notes:** Record observations and discrepancies

### Exception Management
- **Report Issues:** Flag discrepancies and exceptions
- **Request Investigations:** Escalate missing asset cases
- **Recommend QR Reprints:** Identify assets needing new labels
- **Update Location Data:** Correct location information during verification

### Verification Reporting
- **Verification Summary Reports:** Overall exercise completion statistics
- **Exception Reports:** List missing, damaged, or discrepant assets
- **Compliance Reports:** Verification rates by department/location
- **Variance Analysis:** Compare physical counts vs. register data

### QR Code Support
- **View QR History:** Check when assets were last scanned
- **Request QR Reprints:** Submit reprint requests for missing labels
- **Print Verification Labels:** Generate labels during field work

### Restrictions
- ❌ Cannot create or edit asset master data
- ❌ Cannot approve assets, transfers, or disposals
- ❌ Cannot run depreciation
- ❌ Cannot access system configuration
- ❌ Cannot manage users
- ❌ Cannot delete verification records

---

## Feature Comparison Matrix

| Feature Category | Super Admin | Asset Officer | Finance Officer | Dept Head | Verification Officer |
|-----------------|-------------|---------------|-----------------|-----------|---------------------|
| **Asset Creation** | ✅ Full | ✅ Create | ❌ | ❌ | ❌ |
| **Asset Editing** | ✅ All statuses | ✅ Draft only | ❌ | ❌ | ❌ |
| **Asset Deletion** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Asset Approval** | ✅ Bypass workflow | ❌ | ❌ | ❌ | ❌ |
| **View Assets** | ✅ All | ✅ MDA only | ✅ All | ✅ Dept only | ✅ All |
| **Transfer Initiation** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Transfer Approval** | ✅ | ❌ | ❌ | ✅ | ❌ |
| **Disposal Initiation** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Disposal Approval** | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Run Depreciation** | ✅ | ❌ | ✅ | ❌ | ❌ |
| **QR Code Printing** | ✅ | ✅ | ❌ | ❌ | ✅ |
| **QR Code Scanning** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Create Verification** | ✅ | ❌ | ❌ | ❌ | ✅ |
| **Execute Verification** | ✅ | ✅ | ❌ | ❌ | ✅ |
| **System Configuration** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **User Management** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Audit Log Access** | ✅ Full | ✅ Own actions | ✅ Own actions | ✅ Own actions | ✅ Own actions |
| **Financial Reports** | ✅ All | ✅ Limited | ✅ Full | ✅ Limited | ✅ Limited |
| **Bulk Operations** | ✅ | ✅ Upload only | ❌ | ❌ | ❌ |

---

## Admin Dashboard Features by Role

### Super Admin Dashboard
- System health indicators
- Total users by role
- Total assets by status
- Recent admin actions
- Failed login attempts
- System configuration status
- Pending approvals across all workflows
- Audit log retention status
- Active MDAs count
- Quick access to all configuration tabs

### Asset Officer Dashboard
- Assets created this month
- Assets pending approval
- Recent asset creations
- Transfer requests initiated
- Disposal requests submitted
- QR codes printed
- My assigned assets
- Quick access to create new asset

### Finance Officer Dashboard
- Depreciation summary (current month)
- Assets requiring depreciation review
- Pending disposal approvals
- Recent disposal completions
- Depreciation schedule alerts
- Financial reports quick access
- Disposal proceeds tracking

### Department Head Dashboard
- Pending transfer approvals
- Department asset summary
- Recent transfer activities
- Assets by custodian in department
- Transfer approval backlog
- Quick approve/reject actions

### Verification Officer Dashboard
- Active verification exercises
- Verification completion rate
- Exception count
- Recently scanned assets
- Missing assets list
- Untagged assets requiring QR codes
- Verification reports quick access

---

## Security & Access Control Features

### Password & Authentication (Super Admin Only)
- Configure password complexity rules
- Set password expiry policies
- Enable/disable password history
- Configure lockout thresholds
- Manage MFA enforcement
- Generate temporary access codes

### Session Management (Super Admin Only)
- Set session timeout duration
- View active user sessions
- Force logout specific users
- Monitor concurrent sessions per user
- Configure remember me settings

### IP & Network Security (Super Admin Only)
- Configure IP whitelisting
- Set allowed IP ranges
- Block suspicious IP addresses
- Configure VPN requirements
- Manage CORS policies

### API Configuration (Super Admin Only)
- Generate API keys
- Set API rate limits
- Configure API endpoints
- Manage webhook subscriptions
- View API usage logs

---

## Data Governance Features

### Audit Trail (Super Admin Full Access, Others Limited)
- View all system actions (Super Admin)
- Filter by:
  - Date range
  - User
  - Action type (Create, Update, Delete, Login, etc.)
  - Module (Assets, Transfers, Disposals, etc.)
  - Object ID
- Export audit logs to Excel/PDF
- Inspect detailed transaction records
- Track changes to critical fields

### Backup & Recovery (Super Admin Only)
- Schedule automated backups
- Manual backup triggers
- View backup history
- Restore from backup points
- Configure backup retention
- Monitor backup status

### Data Export (Role-Based)
- **Super Admin:** Export all data tables
- **Asset Officer:** Export assets in MDA
- **Finance Officer:** Export financial reports
- **Dept Head:** Export department assets
- **Verification Officer:** Export verification results

---

## Notification & Alert Features

### System Notifications (Super Admin Configuration)
- Configure email notification templates
- Set notification triggers:
  - Asset approval required
  - Transfer pending approval
  - Disposal pending approval
  - Depreciation run completed
  - Verification exercise assigned
  - QR code reprint request
  - Password expiry warning
- Manage notification preferences per role
- Configure escalation rules for overdue approvals

### Alert Thresholds (Super Admin Only)
- Set thresholds for:
  - Assets approaching end of useful life
  - Assets requiring revaluation
  - Overdue maintenance
  - Missing assets
  - Untagged assets
  - Depreciation calculation failures
  - System performance issues

---

## Integration & API Features (Super Admin Only)

### Environment Variables
- Manage system environment variables
- Configure API keys for third-party services:
  - Email service (SendGrid, etc.)
  - SMS gateway
  - Cloud storage (for documents)
  - QR code generator
  - Geolocation services
- Set production vs. development flags

### API Configuration
- Enable/disable API endpoints
- Generate API documentation
- Configure rate limiting
- Manage CORS policies
- Set API versioning

---

## Best Practices by Role

### Super Admin:
- Audit all configuration changes before applying
- Document reasons for overriding system rules
- Review audit logs weekly
- Maintain backup of critical configurations
- Limit Super Admin accounts to essential personnel

### Asset Officer:
- Always fill mandatory acquisition basis fields
- Upload supporting documentation (invoices, photos)
- Verify custodian information before submission
- Use bulk upload for large-scale registrations
- Request approval promptly after creating assets

### Finance Officer:
- Review depreciation calculations monthly
- Validate disposal proceeds against market values
- Maintain supporting documentation for write-offs
- Coordinate with Asset Officers on financial discrepancies
- Generate IPSAS reports before period-end

### Department Head:
- Review transfer requests within 3 business days
- Verify custodian acceptance before approving transfers
- Escalate suspicious transfer patterns to Super Admin
- Maintain accountability for assets in department

### Verification Officer:
- Plan verification exercises quarterly
- Use mobile scanning app for efficiency
- Document all exceptions thoroughly
- Report missing assets immediately
- Recommend QR reprints during verification

---

## Support Escalation Matrix

| Issue Type | First Contact | Escalation | Final Authority |
|-----------|---------------|------------|-----------------|
| Asset Creation | Asset Officer | Super Admin | ICT Support |
| Approval Delays | Department Head | Finance Officer | Super Admin |
| System Access | ICT Support | Super Admin | System Administrator |
| Financial Queries | Finance Officer | Super Admin | Finance Director |
| Verification Issues | Verification Officer | Super Admin | Internal Audit Head |
| Technical Errors | ICT Support | Super Admin | System Administrator |

---

**Document Version:** 1.0  
**Last Updated:** December 2024  
**Owner:** ICT Department & Asset Management Unit  
**Review Cycle:** Quarterly
