# Location Depth Rules Configuration

## Overview

The Location Depth Rules system provides configurable validation that enforces minimum location detail requirements based on asset class. This ensures that each type of asset is tracked at the appropriate level of granularity.

## Location Hierarchy Levels

1. **CONTEXT_ONLY** - Division/Department level only
2. **PREMISES** - Requires Site/Premises selection
3. **BUILDING** - Requires Building selection  
4. **FLOOR** - Requires Floor/Level selection
5. **ROOM** - Requires Room/Space selection (most granular)

## Default Rules

The system ships with sensible defaults:

| Asset Class | Minimum Depth | Reasoning |
|------------|---------------|-----------|
| Land | PREMISES | Land is identified by site/plot |
| Buildings | PREMISES | Buildings are premises-level assets |
| Furniture | BUILDING | Furniture tracked at building level |
| IT Equipment | ROOM | ICT assets require room-level precision |
| Machinery | BUILDING | Plant/machinery tracked at building level |
| Vehicles | PREMISES | Vehicles assigned to premises/motor pool |

## Configuration

### Admin UI

Navigate to **Admin → Location Rules** to:

- View current depth requirements for each asset class
- Edit minimum depth levels
- Set specific premises type requirements (e.g., COURT, RESIDENCE)
- Activate/deactivate rules

### API Endpoints

**GET `/api/location-rules`**
- Fetch all location rules
- Query param: `assetClass` to filter by specific class

**POST `/api/location-rules`**
- Create or update a location rule
- Body: `{ asset_class, min_depth, require_premises_type }`

**PUT `/api/location-rules/[id]`**
- Update existing rule
- Body: `{ min_depth, require_premises_type, is_active }`

**DELETE `/api/location-rules/[id]`**
- Delete a location rule

## Validation Behavior

### During Asset Creation

1. User selects asset category
2. System fetches applicable location rule
3. UI displays depth requirement indicator
4. Progressive disclosure shows only required fields
5. On submit, backend validates location depth
6. Clear error message if requirement not met

### Error Messages

Examples of validation errors:
- "IT Equipment requires Room-level location. Please select a Room/Space."
- "Land requires Premises-level location. Please select a Site/Premises."
- "Furniture requires Building-level location. Please select a Building."

## Integration Points

### Asset Create/Edit Forms
- Fetches rules on category selection
- Shows requirement indicator
- Validates before preview/submission
- Displays specific error messages

### Bulk Upload
- Validates each row against location depth rules
- Flags errors with specific requirements
- Prevents import if depth requirements not met

### API Validation
- Backend enforces rules on POST/PUT
- Returns 400 with clear error message
- Logs validation failures for audit

## Best Practices

1. **Review Defaults** - Customize rules to match organizational needs
2. **Be Specific** - More granular = better asset tracking
3. **Communicate Changes** - Notify users when rules change
4. **Test Thoroughly** - Validate rules with sample data
5. **Document Exceptions** - Note any special cases

## Database Schema

```sql
CREATE TABLE asset_location_rule (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  asset_class VARCHAR(100) NOT NULL,
  min_depth VARCHAR(20) CHECK (min_depth IN ('CONTEXT_ONLY', 'PREMISES', 'BUILDING', 'FLOOR', 'ROOM')),
  require_premises_type VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(tenant_id, asset_class)
);
```

## Migration Guide

When migrating existing assets:

1. Run location rule configuration
2. Audit existing assets against new rules
3. Generate exception report
4. Bulk update assets that don't meet requirements
5. Communicate required updates to asset custodians

## Support

For questions or issues with location depth rules:
- Check Admin → Location Rules tab
- Review asset category classification
- Verify location hierarchy is complete
- Contact system administrator for rule changes
