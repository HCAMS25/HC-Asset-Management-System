# Location Migration Guide - V0 Prompt 7

## Overview

This guide covers the safe migration from the legacy location system to the new location node hierarchy while maintaining full backward compatibility with existing deployments.

## Migration Strategy

### 1. Database Schema Changes

**New Columns Added to `assets` Table:**
- `context_node_id` (CHAR(36), nullable) - Administrative context (State/Division)
- `premises_node_id` (CHAR(36), nullable) - Building/Premises reference
- `location_node_id` (CHAR(36), nullable) - Deepest physical location (Room/Floor)

**Legacy Columns Retained:**
- All existing location fields remain unchanged
- `location_country`, `location_state`, `location_lga`, `location_facility`, `location_room`
- `location_full_path` continues to work as before

### 2. Migration Process

#### Step 1: Apply Schema Migration
```sql
-- Run: database/migration-add-location-nodes.sql
-- Adds nullable columns without breaking existing functionality
```

#### Step 2: Populate Location Nodes
Ensure the `location_node` table is fully populated with your organizational hierarchy before running inference.

#### Step 3: Run Inference Script
```sql
-- Run: scripts/infer-location-nodes.sql
-- Attempts to map legacy text fields to location nodes
```

**Inference Logic:**
1. Match `location_room` + `location_facility` to find ROOM nodes
2. If no room match, map to PREMISES level
3. Climb hierarchy to find `premises_node_id`
4. Climb to STATE/ADMIN_UNIT level for `context_node_id`
5. Log all results to `location_migration_log`

#### Step 4: Review Migration Report
Access the admin migration report at `/admin/migration-report` to see:
- Overall success rate
- Assets with incomplete mappings
- Field-by-field inference statistics
- Detailed list of assets requiring manual intervention

### 3. API Compatibility

**Backward Compatible Response Format:**

```json
{
  "id": "ASSET-00001",
  "assetId": "FHC-ABJ01-LND-2025-0001",
  "name": "Land Parcel Alpha",
  "location": "Abuja Division - Main Court",  // Legacy field maintained
  "location_context": {                        // New structured context
    "context_node_id": "CTX-0001",
    "context_node_name": "Abuja Division",
    "context_node_type": "ADMIN_UNIT",
    "premises_node_id": "PRM-0001",
    "premises_node_name": "Main Court Building",
    "premises_type": "COURT",
    "location_node_id": "LOC-0001",
    "location_node_name": "Ground Floor",
    "location_node_type": "FLOOR",
    "full_path": "Nigeria > FCT > AMAC > Main Court > Ground Floor"
  }
}
```

**Key Points:**
- Old `location` field continues to return string value
- New `location_context` object added to all asset responses
- Clients using old field are unaffected
- New clients can use structured `location_context`

### 4. Handling Incomplete Mappings

**Assets with Missing Node IDs:**

If automatic inference fails for an asset:
1. Asset remains fully functional with legacy location fields
2. `location_context` may have null values
3. Asset appears in migration report with status "PARTIAL" or "FAILED"
4. Admin can manually assign nodes via asset edit form

**Manual Assignment:**
```typescript
// Admin can update via API
PATCH /api/assets/{id}
{
  "context_node_id": "CTX-0001",
  "premises_node_id": "PRM-0005",
  "location_node_id": "LOC-0042"
}
```

### 5. Migration Status Definitions

| Status | Meaning | Action Required |
|--------|---------|-----------------|
| SUCCESS | All three nodes inferred successfully | None - fully migrated |
| PARTIAL | Some nodes inferred, others missing | Review and manually assign missing nodes |
| FAILED | No nodes could be inferred | Requires manual location node assignment |
| SKIPPED | Asset intentionally excluded from migration | Verify exclusion reason |

### 6. Rollback Plan

If migration needs to be rolled back:

```sql
-- Remove new columns (data preserved in legacy fields)
ALTER TABLE assets
DROP COLUMN context_node_id,
DROP COLUMN premises_node_id,
DROP COLUMN location_node_id;

-- Drop migration tracking table
DROP TABLE location_migration_log;
```

**Safety:** Legacy location fields are never modified, allowing complete rollback.

### 7. Testing Checklist

Before deploying migration to production:

- [ ] Backup database
- [ ] Verify `location_node` table is fully populated
- [ ] Run inference script on copy of production data
- [ ] Review migration report for success rate
- [ ] Test API responses include both old and new formats
- [ ] Verify asset creation/edit forms work with new fields
- [ ] Confirm assets with incomplete mappings still function
- [ ] Test location templates and context defaults
- [ ] Validate reporting still works with legacy fields

### 8. Post-Migration Monitoring

Monitor these metrics after migration:

1. **Inference Success Rate** - Target: >85% fully mapped
2. **API Performance** - Ensure no regression with added fields
3. **User Feedback** - Track any location selection issues
4. **Data Quality** - Monitor for incorrect node assignments

### 9. Timeline Recommendations

**Week 1:** Schema migration in staging
**Week 2:** Location node population and validation
**Week 3:** Run inference script, review report
**Week 4:** Manual cleanup of incomplete mappings
**Week 5:** Deploy to production with monitoring
**Week 6:** Gradual rollout of new UI features

### 10. Support

For assistance with migration:
- Review migration report at `/admin/migration-report`
- Check `location_migration_log` table for detailed errors
- Contact system administrators for manual node assignments
- Refer to `docs/LOOKUP_VALUES_SYSTEM.md` for location hierarchy details

## Conclusion

This migration is designed to be **non-breaking** and **reversible**. The system continues to work with legacy fields while gradually transitioning to the more powerful location node structure. Assets with incomplete mappings remain fully functional and can be updated over time without urgency.
