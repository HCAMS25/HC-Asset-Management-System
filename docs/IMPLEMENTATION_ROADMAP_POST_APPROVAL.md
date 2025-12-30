# Implementation Roadmap - Post Product Owner Approval
## FAMS Technical Debt Resolution & Feature Completion

**Document Version**: 1.0  
**Approval Date**: 19 December 2025  
**Approved By**: Philip Kuma (Product Owner)  
**Execution Period**: December 2024 - February 2025

---

## Executive Summary

Based on Product Owner decisions, this roadmap outlines the implementation sequence for approved changes. Total estimated effort: **6-7 weeks** of development work.

**Key Milestones**:
- Week 1-2: NBV calculation standardization
- Week 2-4: Location system migration
- Week 3-4: Depreciation automation
- Week 4-5: Transfer approval automation
- Week of Jan 6, 2025: Authentication enforcement

---

## Implementation Phases

### PHASE 1: Financial Data Integrity (Weeks 1-2)
**Priority**: CRITICAL  
**Goal**: Establish single source of truth for Net Book Value

#### Task 1.1: Create NBV Calculation Utility
**Effort**: 2 days  
**Owner**: Development Team

**Deliverables**:
- Create `lib/financial-calculations.ts` with `calculateNBV()` function
- Add comprehensive unit tests
- Document calculation logic per IPSAS 17

**Implementation**:
```typescript
// lib/financial-calculations.ts
export function calculateNBV(asset: Asset): number {
  return asset.acquisition_cost - (asset.accumulated_depreciation || 0);
}

export function calculateAccumulatedDepreciation(
  cost: number,
  usefulLife: number,
  monthsElapsed: number,
  method: 'STRAIGHT_LINE' | 'DECLINING_BALANCE'
): number {
  // Implementation per FRD Step 5
}
```

**Success Criteria**:
- Function tested with 20+ test cases
- Handles edge cases (zero cost, negative depreciation)
- Lock Point LP-FIN-001 test passes

---

#### Task 1.2: Update All NBV References
**Effort**: 3 days  
**Owner**: Development Team

**Files to Update** (~20 files):
- Components: Asset cards, detail views, reports
- API routes: Assets GET, disposal routes, transfer routes
- Database queries: Replace `net_book_value` with calculation

**Change Pattern**:
```typescript
// BEFORE
const nbv = asset.net_book_value;

// AFTER
const nbv = calculateNBV(asset);
```

**Validation**:
- Run regression tests TC-FIN-001 through TC-FIN-005
- Compare NBV values before/after (should be identical if accumulated_depreciation is current)
- Check all financial reports display correctly

---

#### Task 1.3: Create Database View for Performance
**Effort**: 1 day  
**Owner**: Development Team

**Deliverable**:
```sql
-- Create view for complex queries
CREATE VIEW v_assets_with_nbv AS
SELECT 
  a.*,
  (a.acquisition_cost - COALESCE(a.accumulated_depreciation, 0)) as net_book_value
FROM assets a;

-- Create index for performance
CREATE INDEX idx_assets_financial 
ON assets(acquisition_cost, accumulated_depreciation, status);
```

**Usage**: Use view in reports requiring NBV sorting/filtering

---

#### Task 1.4: Deprecate Stored NBV Column
**Effort**: 1 day  
**Owner**: Development Team

**Steps**:
1. Verify all code uses `calculateNBV()` function
2. Add migration to set column nullable and add deprecation comment
3. Schedule column removal for March 2025 (after 3-month verification)

```sql
-- Mark as deprecated
ALTER TABLE assets 
ALTER COLUMN net_book_value DROP NOT NULL;

COMMENT ON COLUMN assets.net_book_value IS 
  'DEPRECATED - Use calculateNBV() function. Scheduled for removal March 2025';
```

---

### PHASE 2: Location System Unification (Weeks 2-4)
**Priority**: HIGH  
**Goal**: Migrate all assets to location_node system

#### Task 2.1: Location Data Analysis
**Effort**: 2 days  
**Owner**: Development Team

**Deliverables**:
- Generate report of all unique location strings in legacy system
- Map to existing location_node hierarchy
- Identify unmapped locations requiring manual intervention
- Create mapping CSV for review

**Script**:
```sql
-- Analyze legacy location data
SELECT 
  location, 
  division, 
  department,
  COUNT(*) as asset_count
FROM assets
WHERE location_node_id IS NULL
GROUP BY location, division, department
ORDER BY asset_count DESC;
```

**Output**: `location_migration_analysis.csv`

---

#### Task 2.2: Build Migration Script
**Effort**: 3 days  
**Owner**: Development Team

**Deliverable**: `scripts/migrate-locations.ts`

**Features**:
- Automatic mapping for recognizable patterns
- Manual mapping interface for ambiguous cases
- Dry-run mode for testing
- Rollback capability
- Detailed migration log

**Logic**:
```typescript
// Migration strategy
for each asset with legacy location:
  1. Try automatic mapping (location string → location_node_id)
  2. If no match, flag for manual review
  3. Update asset with location_node references
  4. Preserve legacy data as backup
  5. Log migration action
```

**Safety**:
- Transaction-based (rollback on error)
- Backup database before execution
- Dry-run generates preview report

---

#### Task 2.3: Execute Migration
**Effort**: 2 days  
**Owner**: Development Team + Product Owner (for manual mappings)

**Steps**:
1. Review mapping analysis with Product Owner
2. Manually map ambiguous locations
3. Run dry-run migration → review results
4. Backup production database
5. Execute migration
6. Verify random sample of 50 assets
7. Run regression tests TC-LOC-001 through TC-LOC-007

**Rollback Plan**: Restore location references from backup if >5% of assets have incorrect mappings

---

#### Task 2.4: Update Code to Remove Legacy References
**Effort**: 3 days  
**Owner**: Development Team

**Files to Update** (~30 files):
- Remove all references to `location`, `division`, `department` fields
- Update forms to use location picker only
- Update reports to use location_node hierarchy
- Remove legacy location validation

**Validation**:
- Search codebase for legacy field references (should find none)
- Test asset creation, editing, transfer workflows
- Verify all reports work correctly

---

#### Task 2.5: Deprecate Legacy Columns
**Effort**: 1 day  
**Owner**: Development Team

```sql
-- Mark legacy columns as deprecated
ALTER TABLE assets 
ALTER COLUMN location DROP NOT NULL,
ALTER COLUMN division DROP NOT NULL,
ALTER COLUMN department DROP NOT NULL;

COMMENT ON COLUMN assets.location IS 
  'DEPRECATED - Migrated to location_node system. Scheduled for removal April 2025';
```

**Schedule**: Remove columns April 2025 after 3-month verification period

---

### PHASE 3: Depreciation Automation (Weeks 3-4)
**Priority**: MEDIUM  
**Goal**: Implement monthly depreciation batch job

#### Task 3.1: Build Depreciation Service
**Effort**: 3 days  
**Owner**: Development Team

**Deliverable**: `lib/services/depreciation-service.ts`

**Functions**:
```typescript
class DepreciationService {
  // Calculate monthly depreciation for period
  async calculateMonthlyDepreciation(
    year: number, 
    month: number
  ): Promise<DepreciationBatch>;
  
  // Post depreciation entries
  async postDepreciation(
    batch: DepreciationBatch
  ): Promise<PostingResult>;
  
  // Generate depreciation report
  async generateReport(
    year: number,
    month: number
  ): Promise<DepreciationReport>;
}
```

**Business Rules** (per FRD Step 5):
- Only depreciate ACTIVE assets
- Skip assets with `depreciation_start_date` after period end
- Handle first-year proration
- Respect useful life limits
- Stop when NBV reaches residual value

---

#### Task 3.2: Create Batch Job Endpoint
**Effort**: 2 days  
**Owner**: Development Team

**Deliverable**: `app/api/depreciation/run-monthly/route.ts`

**Endpoint**: `POST /api/depreciation/run-monthly`

**Request**:
```json
{
  "year": 2024,
  "month": 12,
  "dryRun": false
}
```

**Response**:
```json
{
  "status": "success",
  "batch_id": "DEP-2024-12-001",
  "assets_processed": 1247,
  "total_depreciation": 523450.75,
  "entries_posted": 1247,
  "errors": []
}
```

**Features**:
- Dry-run mode for preview
- Idempotency (prevent duplicate runs for same period)
- Transaction-based (all-or-nothing posting)
- Detailed error handling

---

#### Task 3.3: Build Scheduled Job
**Effort**: 2 days  
**Owner**: Development Team

**Options**:
1. **Vercel Cron** (if hosting on Vercel)
2. **Node-cron** (if self-hosted)
3. **Manual trigger** (interim solution)

**Implementation** (Vercel Cron):
```typescript
// app/api/cron/monthly-depreciation/route.ts
export async function GET(request: Request) {
  // Verify cron secret for security
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  // Only run on last day of month
  if (now.getDate() !== lastDayOfMonth.getDate()) {
    return Response.json({ skipped: 'Not last day of month' });
  }

  const result = await depreciationService.runMonthly(
    now.getFullYear(),
    now.getMonth() + 1
  );

  return Response.json(result);
}
```

**Schedule**: Last day of each month at 11:00 PM

---

#### Task 3.4: Email Notification Integration
**Effort**: 1 day  
**Owner**: Development Team

**Deliverable**: Email sent to Finance Officer after depreciation run

**Email Template**:
```
Subject: Monthly Depreciation Completed - December 2024

Dear Finance Officer,

The monthly depreciation calculation for December 2024 has been completed successfully.

Summary:
- Assets Processed: 1,247
- Total Depreciation: ₦523,450.75
- Entries Posted: 1,247
- Errors: 0

View detailed report: [Link to report]

Regards,
FAMS Automated System
```

**Dependencies**: Requires email service setup (Task 5.1)

---

### PHASE 4: Transfer Approval Automation (Weeks 4-5)
**Priority**: MEDIUM  
**Goal**: Auto-assign transfers and send notifications

#### Task 4.1: Implement Assignment Logic
**Effort**: 2 days  
**Owner**: Development Team

**Deliverable**: Update `app/api/transfers/route.ts`

**Logic**:
```typescript
async function assignTransferApprover(transfer: Transfer): Promise<string> {
  const asset = await getAsset(transfer.asset_id);
  
  switch (transfer.transfer_type) {
    case 'CUSTODIAN':
    case 'LOCATION':
      // Assign to Division Admin of asset's division
      return await getDivisionAdmin(asset.division_id);
      
    case 'INTER_ENTITY':
      // Assign to Super Admin
      return await getSuperAdmin();
      
    default:
      throw new Error('Unknown transfer type');
  }
}
```

**Database Update**:
```sql
-- Add assigned_to field to transfers table
ALTER TABLE transfers 
ADD COLUMN assigned_to_user_id UUID REFERENCES users(id),
ADD COLUMN assigned_at TIMESTAMP;
```

---

#### Task 4.2: Build Notification Service
**Effort**: 3 days  
**Owner**: Development Team

**Deliverable**: `lib/services/notification-service.ts`

**Functions**:
```typescript
class NotificationService {
  // Send email notification
  async sendEmail(
    to: string,
    subject: string,
    template: string,
    data: any
  ): Promise<void>;
  
  // Create in-app notification
  async createNotification(
    userId: string,
    type: string,
    message: string,
    link: string
  ): Promise<void>;
  
  // Schedule reminder
  async scheduleReminder(
    userId: string,
    entityType: string,
    entityId: string,
    daysFromNow: number
  ): Promise<void>;
}
```

**Email Templates**:
- `transfer-assigned.html` - Sent on assignment
- `transfer-reminder.html` - Sent after 3 days
- `transfer-approved.html` - Sent to requester on approval
- `transfer-rejected.html` - Sent to requester on rejection

---

#### Task 4.3: Update Approver Queue UI
**Effort**: 2 days  
**Owner**: Development Team

**Changes**:
- Show "Assigned To" column in queue
- Filter "My Assignments" vs "All Pending"
- Add notification badge showing count of user's assignments
- Add "Reassign" button for Super Admin

**UI Enhancement**:
```typescript
// Show notification badge
<Badge variant="destructive">{myAssignmentCount}</Badge>

// Filter dropdown
<Select>
  <option>My Assignments ({myCount})</option>
  <option>All Pending ({totalCount})</option>
  <option>Completed</option>
</Select>
```

---

#### Task 4.4: Implement Reminder System
**Effort**: 1 day  
**Owner**: Development Team

**Logic**:
- Daily cron job checks transfers pending >3 days
- Send reminder email to assigned approver
- Log reminder sent in notification history

**Cron Endpoint**: `app/api/cron/transfer-reminders/route.ts`

```typescript
export async function GET() {
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  
  const pendingTransfers = await db.query(`
    SELECT * FROM transfers 
    WHERE status = 'PENDING'
    AND assigned_at < $1
    AND last_reminder_sent_at IS NULL 
       OR last_reminder_sent_at < NOW() - INTERVAL '1 day'
  `, [threeDaysAgo]);
  
  for (const transfer of pendingTransfers) {
    await notificationService.sendReminderEmail(transfer);
  }
}
```

**Schedule**: Daily at 9:00 AM

---

### PHASE 5: Authentication Implementation (Week of Jan 6, 2025)
**Priority**: CRITICAL (after January 1, 2025)  
**Goal**: Enforce authentication and role-based access control

**Note**: Deferred until January 1, 2025 per Product Owner decision.

#### Task 5.1: Implement Authentication Middleware
**Effort**: 3 days  
**Owner**: Development Team

**Deliverable**: `lib/auth-middleware.ts`

**Features**:
- Session validation on every request
- Token-based authentication
- 8-hour session expiration
- Automatic redirect to login if unauthenticated

---

#### Task 5.2: Add Permission Checks to API Routes
**Effort**: 3 days  
**Owner**: Development Team

**Pattern**:
```typescript
// Add to every API route
export async function POST(request: Request) {
  const session = await requireAuth(request);
  requireRole(session, ['ADMIN', 'DIVISION_ADMIN']);
  
  // ... rest of handler
}
```

**Files**: Update all 42 API routes

---

#### Task 5.3: Implement Password Security
**Effort**: 2 days  
**Owner**: Development Team

**Features**:
- Hash passwords with bcrypt (10 rounds)
- Password complexity requirements
- Account lockout after 5 failed attempts
- Password reset flow

---

#### Task 5.4: Enable Audit Trail User Tracking
**Effort**: 1 day  
**Owner**: Development Team

**Change**: Update all audit log entries to include `user_id`

```typescript
await auditLog.create({
  user_id: session.user.id,  // <-- Now available
  action: 'ASSET_CREATED',
  entity_type: 'ASSET',
  entity_id: asset.id,
  details: { ... }
});
```

---

## Timeline Overview

```
Week 1-2: Financial Data Integrity (NBV calculation)
├─ Task 1.1: Create NBV utility (2 days)
├─ Task 1.2: Update references (3 days)
├─ Task 1.3: Database view (1 day)
└─ Task 1.4: Deprecate column (1 day)

Week 2-4: Location System Migration
├─ Task 2.1: Data analysis (2 days)
├─ Task 2.2: Build migration script (3 days)
├─ Task 2.3: Execute migration (2 days)
├─ Task 2.4: Update code (3 days)
└─ Task 2.5: Deprecate columns (1 day)

Week 3-4: Depreciation Automation (parallel with location)
├─ Task 3.1: Depreciation service (3 days)
├─ Task 3.2: Batch job endpoint (2 days)
├─ Task 3.3: Scheduled job (2 days)
└─ Task 3.4: Email notifications (1 day)

Week 4-5: Transfer Approval Automation
├─ Task 4.1: Assignment logic (2 days)
├─ Task 4.2: Notification service (3 days)
├─ Task 4.3: Update UI (2 days)
└─ Task 4.4: Reminder system (1 day)

Week of Jan 6: Authentication Enforcement
├─ Task 5.1: Auth middleware (3 days)
├─ Task 5.2: API permission checks (3 days)
├─ Task 5.3: Password security (2 days)
└─ Task 5.4: Audit trail (1 day)
```

**Total Effort**: 6-7 weeks (with some parallel work)

---

## Risk Management

### High-Risk Activities

**1. Location Migration (Week 2-4)**
- **Risk**: Incorrect mapping breaks asset location data
- **Mitigation**: 
  - Dry-run with full validation
  - Database backup before execution
  - Manual review of ambiguous cases
  - Rollback plan ready
  - Keep legacy data for 3 months as safety net

**2. Depreciation Automation (Week 3-4)**
- **Risk**: Calculation errors cause incorrect financial statements
- **Mitigation**:
  - Extensive unit tests (50+ test cases)
  - Dry-run mode for verification
  - Manual comparison with spreadsheet for first month
  - Transaction-based posting (rollback on error)

**3. Authentication Enforcement (Jan 2025)**
- **Risk**: Locks out users if not properly configured
- **Mitigation**:
  - Seed user accounts before deployment
  - Test with multiple roles
  - Keep bypass mode available as emergency fallback
  - Deploy during low-usage window

---

## Success Criteria

Each phase must meet these criteria before proceeding:

**Phase 1 Complete When**:
- All NBV calculations match previous values
- Financial reports display correctly
- Regression tests TC-FIN-001 through TC-FIN-005 pass
- No performance degradation

**Phase 2 Complete When**:
- 100% of assets have location_node_id populated
- All location-based reports work correctly
- Regression tests TC-LOC-001 through TC-LOC-007 pass
- Legacy location fields unused in codebase

**Phase 3 Complete When**:
- Depreciation batch job runs successfully for test month
- All depreciation entries posted correctly
- Email notification received by Finance Officer
- Regression tests TC-FIN-006 through TC-FIN-010 pass

**Phase 4 Complete When**:
- All new transfers auto-assigned correctly
- Email notifications sent successfully
- Reminders triggered after 3 days
- Regression tests TC-TRX-001 through TC-TRX-005 pass

**Phase 5 Complete When**:
- All users can log in successfully
- Role-based permissions enforced on all routes
- Audit trail captures user_id for all actions
- Regression tests TC-SEC-001 through TC-SEC-008 pass

---

## Post-Implementation Validation

After all phases complete (estimated February 2025):

**Week 1: Full System Test**
- Run complete regression test suite (77 tests)
- All Lock Point tests must pass (32 tests)
- Performance testing (load test with 1000+ assets)
- User acceptance testing with Product Owner

**Week 2: Documentation Update**
- Update all PRD/FRD sections to reflect implemented changes
- Mark resolved conflicts in Conflict Analysis Report
- Update Lock Points document with implementation notes
- Create user training materials for new features

**Week 3: Deployment Preparation**
- Final security audit
- Database backup procedures documented
- Rollback plans tested
- Production deployment checklist completed

---

## Change Control During Implementation

All changes during this implementation period MUST follow the Change Control Protocol (`docs/CHANGE_CONTROL_PROTOCOL.md`):

**For Each Task**:
1. Create Change Request (use template)
2. Document approach and affected files
3. Implement with comprehensive testing
4. Run relevant regression tests
5. Update documentation
6. Get approval before merging

**No Exceptions**: Even during approved implementation, Lock Points remain protected.

---

## Resource Requirements

**Development Team**:
- 1 full-time developer for 6-7 weeks
- OR 2 developers for 3-4 weeks (parallel work)

**Product Owner**:
- 2 hours for location mapping review (Week 2)
- 1 hour for UAT after each phase
- 4 hours for final system acceptance (February)

**Infrastructure**:
- Email service (for notifications) - Setup in Week 3
- Cron job hosting (Vercel Cron or equivalent)
- Database backup storage

---

## Contact & Escalation

**Project Manager**: TBD  
**Technical Lead**: Development Team  
**Product Owner**: Philip Kuma

**Weekly Status Updates**: Every Friday  
**Issue Escalation**: Contact Product Owner if any Lock Point violation detected

---

**END OF IMPLEMENTATION ROADMAP**

Generated: 19 December 2025  
Next Review: After Phase 1 completion (Week 2)
