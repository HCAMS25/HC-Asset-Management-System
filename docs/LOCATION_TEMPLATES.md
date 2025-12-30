# Location Templates Feature

## Overview
Location Templates allow administrators to predefine bundles of location selections for rapid asset entry. This feature significantly speeds up asset creation by allowing users to select a template instead of manually choosing each location level.

## Database Schema

### Tables

**location_template**
- Stores template metadata (name, description, active status)
- Tenant-isolated for multi-tenancy support

**location_template_binding**
- Stores the actual location selections for each template
- Links to context node (division/department) and optional premises/building/floor/room nodes
- All bound nodes must be descendants of the context node (enforced by trigger)

### Validation
- Database trigger ensures all bound nodes belong to the same hierarchical branch
- Validates that premises is under context, building is under premises, etc.

## API Endpoints

### GET /api/location-templates
Query parameters:
- `activeOnly` (boolean): Filter to show only active templates
- `tenantId` (number): Filter by tenant

Returns: Array of templates with computed display paths

### POST /api/location-templates
Create a new location template

Request body:
```json
{
  "name": "Main Office Standard",
  "description": "Default setup for main office",
  "isActive": true,
  "binding": {
    "contextNodeId": 5,
    "premisesNodeId": 10,
    "buildingNodeId": 20,
    "floorNodeId": 30,
    "roomNodeId": null,
    "notes": "Standard configuration"
  }
}
```

### PUT /api/location-templates/:id
Update an existing template

### DELETE /api/location-templates/:id
Delete a template (cascade deletes bindings)

## Admin UI

### Location Tab → Templates Tab
- View all location templates
- Create new templates with hierarchical node selection
- Edit existing templates
- Delete templates with confirmation
- Toggle active/inactive status

### Template Form Fields
1. Template Name (required)
2. Description (optional)
3. Context Node ID (required) - Division/Department
4. Premises Node ID (optional)
5. Building Node ID (optional)
6. Floor Node ID (optional)
7. Room Node ID (optional)
8. Notes (optional)
9. Active checkbox

## Usage Scenarios

1. **Rapid Asset Entry**: Select "Main Office Standard" template to auto-fill location fields
2. **Partial Templates**: Create templates that stop at premises level for flexible completion
3. **Department-Specific**: Different templates for different divisions/departments
4. **Standardization**: Ensure consistent location selection across asset entries

## Next Steps (V0 Prompt 3)
The next enhancement will integrate these templates into the asset creation form with a template selector dropdown and auto-fill functionality.
