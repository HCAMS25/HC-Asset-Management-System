# Premises Types Support Implementation

## Overview

The FAMS application now supports typed premises/buildings to enable better asset classification and location-specific constraints. This allows organizations to differentiate between Courts, Residences, Guest Houses, Warehouses, Annexes, and other facility types.

## Database Changes

### Migration: `database/premises-types-migration.sql`

**New Column:**
```sql
ALTER TABLE locations 
ADD COLUMN premises_type ENUM('COURT', 'RESIDENCE', 'GUEST_HOUSE', 'WAREHOUSE', 'ANNEX', 'OTHER') NULL;
```

**Validation Triggers:**
- `validate_premises_type_before_insert`: Ensures `premises_type` is only set for building-level locations
- `validate_premises_type_before_update`: Validates on updates

**Constraints:**
- `premises_type` can only be set when `location_type` is 'building', 'premise', or 'site'
- Building-level locations now require a `premises_type` value
- Non-building locations (state, LGA, room, etc.) cannot have a `premises_type`

## API Endpoints

### GET /api/locations
**Query Parameters:**
- `premisesType`: Filter locations by premises type (COURT, RESIDENCE, etc.)
- `parentId`: Filter by parent location
- `locationType`: Filter by location type

**Example:**
```
GET /api/locations?locationType=building&premisesType=COURT
```

### POST /api/locations
**Request Body:**
```json
{
  "parent_id": 5,
  "location_type": "building",
  "location_code": "FCT-ABJ-HQ",
  "location_name": "Federal High Court Headquarters",
  "premises_type": "COURT",
  "address": "Central Business District, Abuja",
  "gps_coordinates": "9.0765, 7.3986"
}
```

**Validation:**
- `premises_type` is required for building-level locations
- `premises_type` cannot be set for non-building locations
- Returns 400 error if validation fails

### PUT /api/locations/[id]
**Request Body:**
```json
{
  "location_name": "Updated Court Name",
  "premises_type": "COURT",
  "address": "Updated address",
  "is_active": true
}
```

## Admin UI Integration

### Location Rules Tab

The Location Rules section now displays premises type constraints:

**Table Columns:**
- Asset Class
- Minimum Depth
- **Required Premises Type** (new column with badge)
- Status
- Actions

**Add/Edit Rule Dialog:**
- New dropdown for "Required Premises Type (Optional)"
- Shows all available premises types
- Allows setting "Any" (no constraint)

**Visual Indicators:**
- Premises type shown as colored badge
- "Any" displayed as muted text when no constraint

## Asset Creation Form

### Premises Selection Enhancement

When selecting a facility/premises in manual location mode:

**Display Format:**
```
[Facility Name] [TYPE BADGE]
```

**Example:**
```
Federal High Court Abuja HQ [COURT]
Chief Judge's Residence [RESIDENCE]
```

**Benefits:**
- Users can quickly identify facility type
- Prevents selecting wrong premises
- Improves data quality

### Validation

The form validates that:
1. Selected premises matches asset class requirements (if configured in rules)
2. Premises type is set for all building-level locations
3. Error messages guide users to correct premises selection

## Use Cases

### 1. Court Assets
**Rule:** Land, Buildings require COURT premises type

Assets like land parcels and court buildings must be located at COURT-type premises.

### 2. Residential Assets
**Rule:** Furniture for judges must be at RESIDENCE premises type

Ensures residential furniture isn't accidentally marked as located in court buildings.

### 3. Vehicle Management
**Rule:** Vehicles can be at any premises type

Flexible rules allow vehicles to be tracked across multiple facility types.

### 4. Warehouse Inventory
**Rule:** General supplies must be at WAREHOUSE premises type

Ensures inventory items are properly tracked in designated storage facilities.

## Configuration Examples

### Scenario 1: Strict Court Assets
```sql
INSERT INTO asset_location_rule (asset_class, min_depth, require_premises_type)
VALUES ('Land', 'PREMISES', 'COURT');
```

### Scenario 2: Flexible IT Equipment
```sql
INSERT INTO asset_location_rule (asset_class, min_depth, require_premises_type)
VALUES ('IT Equipment', 'ROOM', NULL);
```

### Scenario 3: Guest House Furniture
```sql
INSERT INTO asset_location_rule (asset_class, min_depth, require_premises_type)
VALUES ('Guest House Furniture', 'BUILDING', 'GUEST_HOUSE');
```

## Migration Guide

### For Existing Deployments

1. **Run Migration:**
```bash
mysql -u [user] -p [database] < database/premises-types-migration.sql
```

2. **Update Existing Buildings:**
All existing building records are set to `premises_type = 'OTHER'` by default.

3. **Categorize Facilities:**
Administrators should review and update premises types via admin panel:
- Navigate to Admin > Locations
- Edit each building/premises
- Select appropriate premises type

4. **Configure Rules:**
Set up asset location rules for classes that need premises type constraints.

## Best Practices

### Naming Conventions
- Use clear, descriptive premises names
- Include location context in name (e.g., "FCT Abuja Main Court")
- Avoid abbreviations that might confuse users

### Premises Type Selection
- **COURT**: Judicial buildings, court complexes
- **RESIDENCE**: Official residences for judges, staff
- **GUEST_HOUSE**: Temporary accommodation facilities
- **WAREHOUSE**: Storage and inventory facilities
- **ANNEX**: Additional buildings, support structures
- **OTHER**: Specialized facilities not in above categories

### Rule Configuration
- Start with loose rules and tighten as needed
- Use `require_premises_type` sparingly
- Document business reasons for constraints
- Review rules quarterly for relevance

## Troubleshooting

### Error: "premises_type can only be set for building/premises-level locations"
**Cause:** Trying to set premises type on a state, LGA, or room location

**Solution:** Only set premises type for building-level entries

### Error: "premises_type is required for building/premises-level locations"
**Cause:** Creating a building without specifying its type

**Solution:** Select one of the available premises types

### Asset Form Validation Error
**Cause:** Asset class requires specific premises type, but selected location doesn't match

**Solution:**
1. Check Location Rules in admin panel
2. Select a premises of the required type
3. Or update the location rule if constraint is too strict

## Future Enhancements

- Custom premises types per tenant
- Premises type hierarchies (sub-types)
- Automatic premises type suggestion based on location name
- Bulk update tool for categorizing existing facilities
- Premises type-specific asset templates
