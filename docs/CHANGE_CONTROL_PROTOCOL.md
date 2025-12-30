# FAMS Change Control Protocol

**Version:** 1.0  
**Effective Date:** December 17, 2024  
**Status:** MANDATORY for all future changes  
**Authority:** Derived from AS-BUILT PRD/FRD and Lock Points Registry

---

## 1. Overview

### 1.1 Purpose

This Change Control Protocol governs all modifications to the Federal Assets Management System (FAMS) codebase. It ensures:

- **Traceability**: Every change links to documented requirements
- **Consistency**: Implementation matches approved specifications
- **Safety**: Lock Points are preserved, regressions are prevented
- **Quality**: Changes are tested against the Regression Test Matrix

### 1.2 Scope

**Applies to:**
- Feature additions
- Bug fixes
- Refactoring
- Configuration changes
- Database schema modifications
- API endpoint changes
- UI/UX updates

**Does NOT apply to:**
- Documentation updates (unless changing specs)
- Non-code assets (images, fonts)
- Development environment configuration
- Build tooling updates (with exceptions noted below)

### 1.3 Authority Chain

1. **Product Owner**: Approves changes affecting Lock Points
2. **Tech Lead**: Approves changes affecting system architecture
3. **Developer**: Implements changes following this protocol
4. **QA**: Validates changes against Regression Test Matrix

---

## 2. Change Classification

### 2.1 Class A: Emergency Hotfix

**Definition**: Critical production issue requiring immediate resolution

**Criteria**:
- System down or major functionality broken
- Data loss or corruption risk
- Security vulnerability
- Compliance violation

**Examples**:
- Database connection failure
- Authentication bypass exploit
- Data integrity corruption
- Asset deletion bug

**Process**: See Section 4 (Emergency Fix Process)

### 2.2 Class B: Standard Bug Fix

**Definition**: Deviation from documented FRD behavior

**Criteria**:
- Implementation does not match FRD specifications
- Validation rules not enforced
- Calculation errors
- UI displaying incorrect data

**Examples**:
- Backend validation missing (Issue 4.1)
- Enum value mismatch (Issue 4.2)
- Depreciation calculation wrong
- Status badge colors incorrect

**Process**: See Section 5 (Standard Change Process)

### 2.3 Class C: Feature Addition

**Definition**: New functionality not in current PRD/FRD

**Criteria**:
- Adds new user-facing capability
- Introduces new database tables
- Creates new API endpoints
- Extends existing workflows

**Examples**:
- Add barcode scanning
- Implement email notifications
- Create custom reports
- Add bulk transfer

**Process**: See Section 6 (New Feature Process)

### 2.4 Class D: Refactoring

**Definition**: Code improvement without behavior change

**Criteria**:
- No user-facing changes
- No API contract changes
- Same inputs produce same outputs
- Performance or maintainability improvement

**Examples**:
- Extract duplicate code to utility
- Rename variables for clarity
- Optimize database queries
- Consolidate API calls

**Process**: See Section 7 (Refactoring Process)

### 2.5 Class E: Deprecation

**Definition**: Removal or replacement of existing behavior

**Criteria**:
- Legacy code being phased out
- Dual implementations being consolidated
- Technical debt resolution

**Examples**:
- Remove old location system (Issue 1.1)
- Consolidate NBV calculation (Issue 3.1)
- Replace mock authentication
- Migrate from localStorage

**Process**: See Section 8 (Deprecation Process)

---

## 3. Change Request Template

### 3.1 Required Sections

Every change request MUST include:

```markdown
# Change Request: [TITLE]

## 1. Classification
- [ ] Class A: Emergency Hotfix
- [ ] Class B: Standard Bug Fix
- [ ] Class C: Feature Addition
- [ ] Class D: Refactoring
- [ ] Class E: Deprecation

## 2. Traceability

### 2.1 PRD References
- **Section(s)**: [e.g., PRD Step 2, Section 3.4]
- **Module**: [e.g., Core Asset Management]
- **Feature**: [e.g., Asset ID Generation]

### 2.2 FRD References
- **Section(s)**: [e.g., FRD Step 2, BR-ASSETID-002]
- **Business Rule(s)**: [e.g., BR-ASSETID-002, BR-VALIDATION-001]
- **API Endpoint(s)**: [e.g., POST /api/assets]

### 2.3 Lock Points
- **Impacted Lock Point(s)**: [e.g., LP-002: Asset ID Format]
- **Requires PO Approval**: YES/NO
- **Justification**: [Why Lock Point must change, if applicable]

## 3. Problem Statement

### 3.1 Current Behavior
[Describe what currently happens]

### 3.2 Expected Behavior (per FRD)
[Describe what should happen according to documentation]

### 3.3 Deviation Analysis
[Explain the gap between current and expected]

## 4. Proposed Solution

### 4.1 Implementation Approach
[Detailed technical approach]

### 4.2 Impacted Modules
- **Module 1**: [e.g., Asset Creation Modal]
  - Files: [list files]
  - Changes: [describe changes]
- **Module 2**: [e.g., Asset API]
  - Files: [list files]
  - Changes: [describe changes]

### 4.3 Backward Compatibility
- **Breaking Changes**: YES/NO
- **Migration Required**: YES/NO
- **Migration Strategy**: [if applicable]
- **Rollback Plan**: [how to undo if needed]

## 5. Testing Requirements

### 5.1 Regression Tests (from Test Matrix)
- [ ] Test ID: [e.g., TC-ASSET-001]
- [ ] Test ID: [e.g., TC-ASSET-002]
- [ ] Test ID: [e.g., TC-LOCKPOINT-002]

### 5.2 New Test Cases
[Document any new tests needed]

### 5.3 Manual Verification Steps
1. [Step-by-step verification process]

## 6. Acceptance Criteria

### 6.1 Functional Criteria
- [ ] Criterion 1: [e.g., Asset ID format validated]
- [ ] Criterion 2: [e.g., Error message displayed]

### 6.2 Non-Functional Criteria
- [ ] Performance: [e.g., Response time < 500ms]
- [ ] Security: [e.g., Input sanitized]
- [ ] Accessibility: [e.g., Screen reader compatible]

### 6.3 Lock Point Validation
- [ ] All impacted Lock Points tested
- [ ] No Lock Point behavior changed without approval

## 7. Approvals

- **Developer**: [Name] - [Date]
- **Tech Lead**: [Name] - [Date]
- **Product Owner**: [Name] - [Date] (if Lock Point impacted)
- **QA**: [Name] - [Date]

## 8. Implementation Checklist

- [ ] Code changes implemented
- [ ] Unit tests written
- [ ] Regression tests passed
- [ ] Documentation updated
- [ ] Change log updated
- [ ] Deployed to staging
- [ ] Smoke tests passed
- [ ] Deployed to production
```

### 3.2 Template Usage

**Location**: `docs/change-requests/CR-YYYYMMDD-[TITLE].md`

**Naming Convention**: 
- `CR-20241217-FIX-VALIDATION-MISMATCH.md`
- `CR-20241220-FEAT-EMAIL-NOTIFICATIONS.md`
- `CR-20250105-REFACTOR-LOCATION-SERVICE.md`

---

## 4. Emergency Fix Process

### 4.1 Criteria for Emergency Classification

**MUST meet ALL of:**
1. Production system impacted
2. User-facing functionality broken
3. No reasonable workaround available
4. Immediate fix required (< 4 hours)

**AND at least ONE of:**
- Data loss/corruption occurring
- Security vulnerability exploitable
- System completely unavailable
- Compliance violation active

### 4.2 Emergency Process

**Step 1: Incident Declaration (< 15 minutes)**
1. Tech Lead declares emergency
2. Create incident ticket: `INC-YYYYMMDD-[TITLE]`
3. Notify Product Owner (Slack/Email/Phone)
4. Assemble response team

**Step 2: Root Cause Analysis (< 30 minutes)**
1. Identify failing component
2. Review recent changes
3. Check logs and error reports
4. Determine scope of impact

**Step 3: Immediate Fix (< 2 hours)**
1. Create hotfix branch: `hotfix/inc-YYYYMMDD-[title]`
2. Implement minimal fix
3. Add console.log("[v0] HOTFIX: ...") for debugging
4. Test on staging (if possible) or local
5. Deploy to production

**Step 4: Verification (< 30 minutes)**
1. Verify fix resolves issue
2. Monitor for 30 minutes
3. Run smoke tests
4. Confirm no new issues introduced

**Step 5: Post-Mortem (< 48 hours)**
1. Complete Change Request retrospectively
2. Document root cause
3. Update FRD/PRD if behavior changed
4. Update Regression Test Matrix with new test
5. Schedule follow-up for permanent fix if needed

### 4.3 Emergency Fix Exceptions

**Allowed Deviations:**
- Skip full Change Request upfront (complete within 48 hours)
- Skip regression test suite (run critical tests only)
- Deploy without full approval chain (notify within 1 hour)

**NOT Allowed:**
- Change Lock Points without Product Owner approval
- Skip testing entirely
- Deploy without any verification
- Ignore backward compatibility

### 4.4 Emergency Fix Rollback

**Criteria for Rollback:**
- Fix introduces new critical bug
- Fix does not resolve original issue
- Fix causes data corruption
- Product Owner rejects change

**Rollback Process:**
1. Revert deployment immediately
2. Document rollback reason
3. Return to Step 2 (Root Cause Analysis)
4. Develop alternative fix

---

## 5. Standard Change Process

### 5.1 Overview

Standard changes fix deviations from documented FRD specifications. They align implementation to approved requirements.

### 5.2 Process Steps

**Step 1: Identify Deviation (Day 1)**
1. Locate deviation in Conflict Analysis Report or discover during development
2. Reference specific FRD section documenting correct behavior
3. Confirm deviation is a bug, not a design change
4. Check if Lock Point is impacted

**Step 2: Create Change Request (Day 1)**
1. Use Change Request Template (Section 3.1)
2. Complete all required sections
3. Reference FRD sections explicitly
4. List impacted Lock Points
5. Save to `docs/change-requests/`

**Step 3: Technical Design (Day 1-2)**
1. Read all impacted files
2. Understand existing patterns
3. Check for similar implementations
4. Design minimal fix
5. Document approach in Change Request

**Step 4: Get Approval (Day 2)**
1. Submit Change Request to Tech Lead
2. If Lock Point impacted, escalate to Product Owner
3. Address review comments
4. Get written approval (comment on ticket)

**Step 5: Implementation (Day 2-3)**
1. Create feature branch: `fix/[issue-number]-[title]`
2. Implement changes
3. Add Change Comments: `// [description]`
4. Use comments for unchanged code
5. Write/update tests

**Step 6: Testing (Day 3)**
1. Run impacted Regression Tests
2. Run new tests
3. Manual verification per acceptance criteria
4. Document test results

**Step 7: Code Review (Day 3-4)**
1. Submit pull request
2. Link to Change Request
3. Include test results
4. Address review feedback

**Step 8: Deployment (Day 4-5)**
1. Merge to main branch
2. Deploy to staging
3. Run smoke tests
4. Deploy to production
5. Monitor for 24 hours

**Step 9: Close (Day 5)**
1. Update Change Request with deployment info
2. Mark as COMPLETE
3. Update change log
4. Archive Change Request

### 5.3 Rejection Handling

**If Change Request is rejected:**
1. Document rejection reason
2. If Lock Point conflict, escalate to Product Owner
3. If technical approach flawed, return to Step 3
4. If not a bug, close as WONTFIX

---

## 6. New Feature Process

### 6.1 Overview

New features add functionality not in current PRD/FRD. They require PRD/FRD updates BEFORE implementation.

### 6.2 Process Steps

**Step 1: Feature Proposal (Week 1)**
1. Create Feature Proposal document
2. Define user stories and use cases
3. Specify acceptance criteria
4. Estimate effort and impact
5. Submit to Product Owner

**Step 2: PRD Update (Week 1-2)**
1. Product Owner reviews proposal
2. If approved, update PRD with new section
3. Define feature requirements
4. Specify UI/UX requirements
5. Define success metrics

**Step 3: FRD Update (Week 2)**
1. Tech Lead translates PRD to FRD
2. Define business rules
3. Specify data model changes
4. Define API contracts
5. List validation rules

**Step 4: Lock Point Review (Week 2)**
1. Identify if feature affects existing Lock Points
2. Define new Lock Points if needed
3. Update Lock Points Registry
4. Get Product Owner approval for any Lock Point changes

**Step 5: Implementation Plan (Week 2-3)**
1. Break feature into tasks
2. Identify dependencies
3. Create Change Requests for each task
4. Estimate timeline
5. Get Tech Lead approval

**Step 6: Implementation (Week 3-N)**
1. Follow Standard Change Process for each task
2. Implement in priority order
3. Integrate continuously
4. Test incrementally

**Step 7: Feature Testing (Week N)**
1. Run full Regression Test Matrix
2. Run new feature tests
3. User acceptance testing
4. Performance testing
5. Security review

**Step 8: Documentation (Week N)**
1. Update user documentation
2. Update API documentation
3. Update Regression Test Matrix
4. Create training materials

**Step 9: Deployment (Week N+1)**
1. Deploy to staging
2. Beta testing (if applicable)
3. Deploy to production
4. Monitor for 1 week
5. Collect user feedback

**Step 10: Close (Week N+1)**
1. Mark feature as COMPLETE
2. Update change log
3. Archive Feature Proposal
4. Schedule retrospective

### 6.3 Feature Proposal Template

```markdown
# Feature Proposal: [TITLE]

## 1. Executive Summary
[2-3 sentence overview]

## 2. Business Justification
- **Problem**: [What problem does this solve?]
- **Impact**: [Who benefits?]
- **Value**: [What's the ROI?]

## 3. User Stories
- As a [role], I want [feature] so that [benefit]
- As a [role], I want [feature] so that [benefit]

## 4. Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

## 5. Out of Scope
[What this feature does NOT include]

## 6. Dependencies
[Existing features/systems this depends on]

## 7. Risks
[Potential issues or concerns]

## 8. Alternatives Considered
[Other approaches and why rejected]

## 9. Effort Estimate
- Development: [X days]
- Testing: [X days]
- Documentation: [X days]
- **Total**: [X days]

## 10. Approvals
- **Product Owner**: [Name] - [Date]
- **Tech Lead**: [Name] - [Date]
```

---

## 7. Refactoring Process

### 7.1 Overview

Refactoring improves code quality without changing behavior. It must not affect user-facing functionality or API contracts.

### 7.2 Safe Refactoring Criteria

**Allowed:**
- Extract duplicate code to shared utility
- Rename variables/functions for clarity
- Reorganize file structure
- Optimize performance (same output)
- Add type safety
- Improve error handling (same user experience)
- Add logging/debugging

**NOT Allowed:**
- Change API request/response format
- Modify validation rules
- Alter calculation logic
- Change UI behavior
- Modify database schema
- Change Lock Point behavior

### 7.3 Process Steps

**Step 1: Identify Refactoring Opportunity (Day 1)**
1. Find code duplication or complexity
2. Verify refactoring won't change behavior
3. Check Conflict Analysis Report for related issues
4. Estimate effort (should be < 2 days)

**Step 2: Create Lightweight Change Request (Day 1)**
1. Use simplified template (no full FRD references needed)
2. Document current code structure
3. Document proposed structure
4. List files to be changed
5. Confirm no behavior change

**Step 3: Implementation (Day 1-2)**
1. Create branch: `refactor/[description]`
2. Make incremental changes
3. Run tests after each change
4. Commit frequently
5. Add comments explaining refactoring

**Step 4: Testing (Day 2)**
1. Run FULL Regression Test Matrix
2. Verify all tests still pass
3. Verify no performance degradation
4. Manual spot-checks

**Step 5: Review & Merge (Day 2)**
1. Submit pull request
2. Emphasize "no behavior change" in PR
3. Address review comments
4. Merge and deploy

### 7.4 Refactoring Change Request Template

```markdown
# Refactoring: [TITLE]

## 1. Motivation
[Why is this refactoring needed?]

## 2. Current Structure
[Describe current code organization]

## 3. Proposed Structure
[Describe refactored code organization]

## 4. Behavior Guarantee
- [ ] No user-facing changes
- [ ] No API contract changes
- [ ] No validation rule changes
- [ ] No calculation logic changes
- [ ] All regression tests pass

## 5. Impacted Files
- File 1: [description of changes]
- File 2: [description of changes]

## 6. Testing Plan
- [ ] Full Regression Test Matrix
- [ ] Performance benchmarks (before/after)
- [ ] Manual verification steps

## 7. Rollback Plan
[How to undo if issues arise]
```

---

## 8. Deprecation Process

### 8.1 Overview

Deprecation safely removes or replaces legacy behavior. This is high-risk and requires careful planning.

### 8.2 Deprecation Phases

**Phase 1: Mark as Deprecated (Month 1)**
1. Add deprecation warnings to code
2. Update documentation
3. Notify users (if user-facing)
4. Provide migration guide

**Phase 2: Provide Alternative (Month 1-2)**
1. Ensure replacement functionality exists
2. Test replacement thoroughly
3. Document migration path
4. Offer dual support period

**Phase 3: Migrate Users (Month 2-3)**
1. Migrate internal usage first
2. Provide migration scripts if needed
3. Track migration progress
4. Support users during migration

**Phase 4: Remove Legacy Code (Month 3+)**
1. Verify all users migrated
2. Remove deprecated code
3. Clean up database (if applicable)
4. Update all documentation

### 8.3 Process Steps

**Step 1: Deprecation Proposal (Week 1)**
1. Identify legacy behavior to deprecate
2. Reference Conflict Analysis Report issue
3. Verify replacement exists and is tested
4. Estimate migration effort
5. Get Product Owner approval

**Step 2: Deprecation Plan (Week 1-2)**
1. Create detailed migration guide
2. List all usages of legacy behavior
3. Define deprecation timeline (usually 3 months)
4. Plan communication strategy
5. Prepare migration scripts/tools

**Step 3: Phase 1 Implementation (Week 2)**
1. Add `@deprecated` comments to code
2. Add console warnings: `console.warn("[DEPRECATED] ...")`
3. Update documentation with migration guide
4. Announce deprecation to users

**Step 4: Phase 2 Implementation (Week 3-6)**
1. Ensure replacement feature is production-ready
2. Run dual implementation in parallel
3. Log usage of deprecated feature
4. Monitor for issues

**Step 5: Phase 3 Migration (Week 7-10)**
1. Migrate internal code first
2. Assist users with migration
3. Track migration progress dashboard
4. Address migration blockers

**Step 6: Phase 4 Removal (Week 11+)**
1. Verify 100% migration complete
2. Remove deprecated code
3. Remove database tables/columns (if applicable)
4. Update Regression Test Matrix
5. Archive deprecation documentation

### 8.4 Deprecation Change Request Template

```markdown
# Deprecation: [TITLE]

## 1. Legacy Behavior
[What is being deprecated?]

## 2. Replacement
[What replaces it?]

## 3. Justification
- **Conflict Issue**: [e.g., Issue 1.1: Dual Location Systems]
- **Technical Debt**: [Why is this problematic?]
- **Business Impact**: [Why deprecate now?]

## 4. Migration Path

### 4.1 For Developers
[Code changes required]

### 4.2 For Users
[User-facing changes]

### 4.3 Migration Scripts
[Automated migration tools]

## 5. Timeline
- **Phase 1** (Deprecation Warning): [Date]
- **Phase 2** (Dual Support): [Date]
- **Phase 3** (Migration): [Date]
- **Phase 4** (Removal): [Date]

## 6. Risk Assessment
- **High Risk**: [Describe critical risks]
- **Medium Risk**: [Describe moderate risks]
- **Mitigation**: [How to reduce risks]

## 7. Rollback Plan
[How to restore legacy behavior if needed]

## 8. Communication Plan
- **Announcement**: [How users will be notified]
- **Documentation**: [Where migration guide lives]
- **Support**: [Who to contact for help]

## 9. Validation
- [ ] Replacement feature tested
- [ ] Migration script tested
- [ ] All usages identified
- [ ] Rollback plan tested
- [ ] Product Owner approval
```

---

## 9. Lock Point Management

### 9.1 Lock Point Change Requirements

**ANY change affecting a Lock Point MUST:**
1. Reference Lock Point ID explicitly (e.g., LP-002)
2. Get Product Owner written approval BEFORE implementation
3. Update Lock Points Registry with change justification
4. Update Regression Test Matrix with new test
5. Run ALL Lock Point tests before merge

### 9.2 Lock Point Impact Analysis

**For EVERY change, check:**
1. Does this affect Asset ID format? → LP-002
2. Does this affect depreciation start date? → LP-008
3. Does this affect location hierarchy? → LP-013, LP-014
4. Does this affect verification reconciliation? → LP-019
5. Does this affect QR code format? → LP-024

**If YES to any:**
1. STOP immediately
2. Escalate to Product Owner
3. Do NOT proceed without approval

### 9.3 Lock Point Waiver Process

**Only Product Owner can waive Lock Point.**

**Waiver Request:**
```markdown
# Lock Point Waiver Request

## Lock Point ID: [e.g., LP-002]

## Current Behavior
[What the Lock Point protects]

## Requested Change
[What you want to change]

## Business Justification
[Why Lock Point must be violated]

## Impact Analysis
- **Affected Modules**: [list]
- **Affected Users**: [list]
- **Data Migration**: [required/not required]
- **Backward Compatibility**: [broken/maintained]

## Alternatives Considered
[Other approaches that preserve Lock Point]

## Risk Assessment
- **Critical Risks**: [list]
- **Mitigation**: [how to reduce risks]

## Approval
- **Product Owner**: [Signature] - [Date]
```

---

## 10. Testing Requirements

### 10.1 Mandatory Tests

**ALL changes MUST pass:**
1. Impacted Regression Tests (from Test Matrix)
2. ALL Lock Point Tests (if Lock Point affected)
3. New tests specific to change
4. Manual verification steps

### 10.2 Test Execution Order

1. **Unit Tests**: Test individual functions
2. **Integration Tests**: Test API endpoints
3. **Regression Tests**: Test impacted functionality
4. **Lock Point Tests**: Test all Lock Points
5. **Manual Tests**: Follow acceptance criteria

### 10.3 Test Failure Handling

**If ANY test fails:**
1. Change is BLOCKED
2. Fix issue or revert change
3. Re-run ALL tests
4. Do NOT merge until all tests pass

**If Lock Point test fails:**
1. STOP immediately
2. Revert change
3. Escalate to Product Owner
4. Do NOT proceed without resolution

---

## 11. Documentation Requirements

### 11.1 Code Documentation

**Every change MUST include:**
1. Change Comments: `// [description]`
2. Function/class comments updated
3. Complex logic explained
4. Lock Point references in code

**Example:**
```typescript
// Lock Point LP-013: Location depth requirements must be enforced
async function validateLocationDepth(
  assetClass: string,
  locationNodeId: number
): Promise<boolean> {
  // Implementation per FRD Step 3, Section 4.2
  // ...
}
```

### 11.2 FRD/PRD Updates

**If behavior changes, update:**
1. PRD section documenting feature
2. FRD section documenting business rules
3. Lock Points Registry (if Lock Point affected)
4. Regression Test Matrix (add new tests)
5. Conflict Analysis Report (mark as resolved)

### 11.3 Change Log

**Update `CHANGELOG.md` with:**
```markdown
## [Version] - YYYY-MM-DD

### Added
- Feature description [CR-YYYYMMDD-TITLE]

### Fixed
- Bug description [CR-YYYYMMDD-TITLE]
- References: FRD Step X, BR-XXX-XXX

### Changed
- Change description [CR-YYYYMMDD-TITLE]
- Lock Point Impact: LP-XXX

### Deprecated
- Deprecation description [CR-YYYYMMDD-TITLE]
- Migration guide: docs/change-requests/...

### Removed
- Removal description [CR-YYYYMMDD-TITLE]

### Security
- Security fix description [CR-YYYYMMDD-TITLE]
```

---

## 12. Approval Authority

### 12.1 Approval Matrix

| Change Type | Developer | Tech Lead | Product Owner | QA |
|-------------|-----------|-----------|---------------|-----|
| Class A (Emergency) | Implement | Notify | Notify | Verify |
| Class B (Bug Fix) | Implement | Approve | Notify* | Verify |
| Class C (Feature) | Implement | Approve | Approve | Verify |
| Class D (Refactor) | Implement | Approve | - | Verify |
| Class E (Deprecation) | Implement | Approve | Approve | Verify |
| Lock Point Change | - | - | Approve | Verify |

*Product Owner approval required if Lock Point impacted

### 12.2 Approval Process

**Developer:**
1. Create Change Request
2. Implement change
3. Submit for review
4. Address feedback
5. Deploy after approval

**Tech Lead:**
1. Review Change Request
2. Assess technical approach
3. Check backward compatibility
4. Verify Lock Point preservation
5. Approve or reject with comments

**Product Owner:**
1. Review if Lock Point impacted
2. Assess business impact
3. Verify requirements alignment
4. Approve or reject with justification

**QA:**
1. Review Change Request
2. Execute test plan
3. Verify acceptance criteria
4. Sign off or report issues

---

## 13. Conflict Resolution

### 13.1 Technical Conflicts

**If Tech Lead rejects change:**
1. Developer addresses technical concerns
2. Update Change Request
3. Re-submit for review
4. If still rejected, escalate to Product Owner

### 13.2 Business Conflicts

**If Product Owner rejects change:**
1. Document rejection reason
2. Explore alternatives
3. If no alternative, close as WONTFIX
4. Update Conflict Analysis Report

### 13.3 Lock Point Conflicts

**If change must violate Lock Point:**
1. Exhaust all alternatives first
2. Prepare comprehensive waiver request
3. Schedule review meeting with Product Owner
4. Get written approval before proceeding

---

## 14. Rollback Procedures

### 14.1 Immediate Rollback Triggers

**Rollback IMMEDIATELY if:**
- Critical bug introduced
- Data corruption detected
- System performance severely degraded
- Lock Point violated unintentionally
- User-facing functionality broken

### 14.2 Rollback Process

**Step 1: Stop (< 5 minutes)**
1. Freeze deployments
2. Notify team
3. Assess impact

**Step 2: Revert (< 15 minutes)**
1. Revert code changes
2. Rollback database migrations (if applicable)
3. Deploy previous version
4. Verify system restored

**Step 3: Investigate (< 1 hour)**
1. Identify root cause
2. Document what went wrong
3. Update Change Request with findings

**Step 4: Fix (< 24 hours)**
1. Develop corrected fix
2. Test thoroughly
3. Re-submit for approval
4. Deploy fixed version

### 14.3 Rollback Testing

**Before rolling back, verify:**
1. Previous version is available
2. Database is compatible
3. No data loss will occur
4. Rollback tested in staging

---

## 15. Metrics & Monitoring

### 15.1 Change Metrics

**Track monthly:**
- Number of changes by class
- Average time to implement
- Change success rate
- Rollback frequency
- Lock Point waiver requests

### 15.2 Quality Metrics

**Track monthly:**
- Regression test pass rate
- Code review turnaround time
- Bug escape rate (bugs in production)
- Lock Point violation incidents

### 15.3 Process Compliance

**Audit quarterly:**
- Change Request completeness
- Approval chain followed
- Testing requirements met
- Documentation updated
- Lock Points preserved

---

## 16. Tools & Automation

### 16.1 Required Tools

**Git:**
- Branch naming conventions enforced
- Commit message format enforced
- Pre-commit hooks for testing

**CI/CD:**
- Automated regression tests
- Lock Point test suite
- Code quality checks
- Security scans

**Documentation:**
- Change Request templates
- Auto-generated changelogs
- FRD/PRD versioning

### 16.2 Automation Opportunities

**Future enhancements:**
- Auto-link Change Requests to PRD/FRD
- Auto-run impacted regression tests
- Auto-detect Lock Point impacts
- Auto-generate migration scripts

---

## 17. Training & Onboarding

### 17.1 New Developer Onboarding

**Day 1:**
1. Read this Change Control Protocol
2. Read AS-BUILT PRD (Executive Summary)
3. Read Lock Points Registry
4. Review Regression Test Matrix

**Week 1:**
1. Shadow experienced developer on change
2. Review recent Change Requests
3. Practice creating Change Request
4. Learn testing procedures

**Month 1:**
1. Implement first small bug fix
2. Complete full change cycle
3. Present change to team
4. Get feedback and improve

### 17.2 Ongoing Training

**Quarterly:**
- Review updated Lock Points
- Review new FRD sections
- Share lessons learned
- Practice emergency procedures

---

## 18. Change Control FAQ

### Q1: Do I need a Change Request for a typo fix?

**A:** No, if it's purely documentation (README, comments, etc.). Yes, if it's user-facing text in the UI.

### Q2: Can I combine multiple bug fixes in one Change Request?

**A:** Only if they're closely related (same module, same FRD section). Otherwise, separate Change Requests.

### Q3: What if I discover a Lock Point violation after implementing?

**A:** Stop immediately. Revert the change. Create Change Request requesting Lock Point waiver. Get Product Owner approval before proceeding.

### Q4: How long should emergency fixes take?

**A:** Maximum 4 hours from incident to deployment. If longer, it's not an emergency; follow standard process.

### Q5: Can I skip tests for "obviously safe" changes?

**A:** No. All changes must pass regression tests. "Obviously safe" changes have caused production issues before.

### Q6: What if Product Owner is unavailable for approval?

**A:** For Lock Point changes, wait. For other changes, Tech Lead can approve with Product Owner notification.

### Q7: Do refactorings need full FRD references?

**A:** No, simplified template is fine. But all regression tests must still pass.

### Q8: What if I find the FRD is wrong?

**A:** Document the discrepancy. If code is correct, update FRD. If code is wrong, update code. Never leave them misaligned.

### Q9: How do I handle conflicting requirements?

**A:** Escalate to Product Owner immediately. Add to Conflict Analysis Report. Get decision documented.

### Q10: Can I implement a feature requested by a user directly?

**A:** No. User requests go through Feature Proposal process. Product Owner must approve new features.

---

## 19. Enforcement

### 19.1 Compliance Checks

**Before merge, verify:**
- [ ] Change Request exists and is complete
- [ ] Appropriate approvals obtained
- [ ] All required tests pass
- [ ] Documentation updated
- [ ] Change log updated
- [ ] Lock Points preserved (if applicable)

### 19.2 Violations

**Minor violations** (Warning)
- Incomplete Change Request
- Missing test documentation
- Unclear commit messages

**Major violations** (Blocked)
- No Change Request
- Missing approvals
- Failing regression tests
- Lock Point violation without approval

**Critical violations** (Immediate rollback)
- Unauthorized Lock Point change
- Production deployment without testing
- Data corruption risk
- Security vulnerability introduced

### 19.3 Consequences

**First violation**: Education and retraining  
**Second violation**: Formal warning  
**Third violation**: Escalation to management  
**Lock Point violation**: Immediate rollback + Product Owner review

---

## 20. Protocol Updates

### 20.1 Protocol Versioning

**Version format**: MAJOR.MINOR.PATCH

- **MAJOR**: Fundamental process change
- **MINOR**: New section or significant addition
- **PATCH**: Clarification or typo fix

### 20.2 Update Process

**Protocol changes follow same process:**
1. Create Change Request for protocol update
2. Get Tech Lead and Product Owner approval
3. Update protocol document
4. Communicate to all developers
5. Provide training on changes

### 20.3 Review Schedule

**Review this protocol:**
- Monthly: Metrics and compliance review
- Quarterly: Process effectiveness review
- Annually: Comprehensive protocol update

---

## Appendices

### A. Quick Reference Card

```
┌─────────────────────────────────────────────────────────────┐
│               FAMS CHANGE CONTROL QUICK REFERENCE            │
├─────────────────────────────────────────────────────────────┤
│ BEFORE CODING:                                              │
│  1. Create Change Request (docs/change-requests/)          │
│  2. Reference PRD & FRD sections                           │
│  3. Check Lock Points Registry                             │
│  4. Get required approvals                                  │
├─────────────────────────────────────────────────────────────┤
│ WHILE CODING:                                               │
│  1. Add Change Comments: // [description]         │
│  2. Use comments for skipped code                    │
│  3. Reference FRD business rules in code                    │
│  4. Test incrementally                                      │
├─────────────────────────────────────────────────────────────┤
│ BEFORE MERGING:                                             │
│  1. Run impacted regression tests                           │
│  2. Run ALL Lock Point tests (if applicable)               │
│  3. Update documentation                                    │
│  4. Update change log                                       │
│  5. Get code review approval                                │
├─────────────────────────────────────────────────────────────┤
│ LOCK POINT RULE:                                            │
│  ANY Lock Point change requires Product Owner approval     │
│  BEFORE implementation. No exceptions.                      │
└─────────────────────────────────────────────────────────────┘
```

### B. Change Request Checklist

```markdown
## Pre-Implementation Checklist
- [ ] Change Request created
- [ ] PRD section(s) referenced
- [ ] FRD section(s) referenced
- [ ] Lock Point impact assessed
- [ ] Approvals obtained
- [ ] Implementation approach documented

## Implementation Checklist
- [ ] Code changes complete
- [ ] Change Comments added
- [ ] FRD business rules referenced
- [ ] Unit tests written
- [ ] Integration tests written

## Testing Checklist
- [ ] Regression tests passed
- [ ] Lock Point tests passed (if applicable)
- [ ] Manual verification complete
- [ ] Performance acceptable
- [ ] No new bugs introduced

## Documentation Checklist
- [ ] Code comments updated
- [ ] FRD updated (if behavior changed)
- [ ] PRD updated (if requirements changed)
- [ ] Regression Test Matrix updated
- [ ] Change log updated

## Deployment Checklist
- [ ] Deployed to staging
- [ ] Smoke tests passed
- [ ] Deployed to production
- [ ] Monitoring for 24 hours
- [ ] Change Request closed
```

### C. Emergency Hotfix Checklist

```markdown
## Emergency Hotfix Checklist

### Immediate (< 30 minutes)
- [ ] Incident declared
- [ ] Product Owner notified
- [ ] Root cause identified
- [ ] Hotfix approach determined

### Implementation (< 2 hours)
- [ ] Hotfix branch created
- [ ] Minimal fix implemented
- [ ] Critical tests passed
- [ ] Deployed to production

### Verification (< 30 minutes)
- [ ] Fix verified working
- [ ] No new issues introduced
- [ ] Monitoring active

### Post-Mortem (< 48 hours)
- [ ] Change Request completed retrospectively
- [ ] Root cause documented
- [ ] FRD/PRD updated if needed
- [ ] Regression test added
- [ ] Team notified
```

### D. Lock Point Impact Quick Check

```
┌─────────────────────────────────────────────────────────────┐
│              LOCK POINT QUICK CHECK                          │
├─────────────────────────────────────────────────────────────┤
│ Does your change affect:                                    │
│                                                              │
│ [ ] Asset ID format (FHC-XXX-XXX-YYYY-NNNNNN)              │
│     → LP-002: STOP - Need PO approval                       │
│                                                              │
│ [ ] Depreciation start date = acquisition date              │
│     → LP-008: STOP - Need PO approval                       │
│                                                              │
│ [ ] Location hierarchy (5 levels)                           │
│     → LP-013/LP-014: STOP - Need PO approval                │
│                                                              │
│ [ ] Verification reconciliation logic                       │
│     → LP-019: STOP - Need PO approval                       │
│                                                              │
│ [ ] QR code format/content                                  │
│     → LP-024: STOP - Need PO approval                       │
│                                                              │
│ If ANY checked, escalate to Product Owner BEFORE coding.    │
└─────────────────────────────────────────────────────────────┘
```

---

**END OF CHANGE CONTROL PROTOCOL**

---

**Version History:**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024-12-17 | v0 | Initial protocol creation |

---

**Approval Signatures:**

- **Product Owner**: _________________ Date: _______
- **Tech Lead**: _________________ Date: _______
- **Development Team**: _________________ Date: _______

---

**Protocol Status: ACTIVE - MANDATORY COMPLIANCE REQUIRED**
