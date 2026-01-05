# Location Context Defaults - Implementation Documentation

## Overview

The Location Context Defaults feature enables automatic resolution and pre-filling of hierarchical location data to speed up asset creation without modifying the core location hierarchy structure.

## Database Schema

### Table: `location_context_defaults`

Stores derived context defaults for location nodes, enabling auto-resolution of upstream ancestors and downstream anchors.

**Key Fields:**
- `location_node_id`: The location node this default applies to
- `default_state_id`: Auto-resolved state ancestor
- `default_institution_id`: Auto-resolved institution/MDA
- `default_premises_node_id`: Default premises/facility entry point for convenience
- `is_active`: Toggle to enable/disable without deletion

**Constraints:**
- Unique per tenant + location_node combination
- Premises node must be descendant or within same institution branch
- Tenant isolation enforced on all foreign keys

## Service Layer

### `resolveLocationContext(tenantId, selectedNodeId)`

Returns comprehensive context resolution:

```typescript
{
  selectedNodeId: number
  selectedNodeName: string
  resolvedAncestors: {
    stateId?: number
    stateName?: string
    // ... other ancestors
  }
  derivedDefaults: {
    defaultStateId?: number
    defaultPremisesNodeId?: number
    // ... other defaults
  }
  recommendedAnchor?: {
    nodeId: number
    nodeName: string
  }
  fullPath: string
  hierarchyDepth: number
}
```

### `validatePremisesNode(tenantId, locationNodeId, premisesNodeId)`

Validates that a default premises node:
- Exists and is correct type (building/office/zone)
- Belongs to the same tenant
- Is a valid descendant or within same branch

## API Endpoints

### Context Resolution

**GET** `/api/location-nodes/:id/context`

Returns derived context for a selected location node.

**Response:**
```json
{
  "success": true,
  "data": {
    "selectedNodeId": 123,
    "resolvedAncestors": { ... },
    "derivedDefaults": { ... },
    "recommendedAnchor": { ... }
  }
}
```

### Admin CRUD Operations

**GET** `/api/admin/location-context-defaults`
- List all context defaults for tenant

**POST** `/api/admin/location-context-defaults`
- Create new context default
- Validates premises node before insertion

**PUT** `/api/admin/location-context-defaults/:id`
- Update existing context default
- Re-validates premises node

**PATCH** `/api/admin/location-context-defaults/:id/activate`
- Toggle is_active status

## Validation Rules

1. **Premises Node Validation:**
   - Must reference a valid building/office/zone type location
   - Must belong to the same tenant
   - Should be descendant or within same institution branch

2. **Tenant Isolation:**
   - All queries filtered by tenant_id
   - Foreign keys enforce tenant boundaries

3. **Ancestry Check:**
   - Recursive CTE validates proper hierarchy
   - Prevents circular references

## Database Views

### `vw_location_resolved_context`

Pre-computed view of location ancestry using recursive CTE:
- Climbs parent hierarchy up to 10 levels
- Resolves state, LGA, building ancestors
- Provides full ancestry path string
- Optimized with appropriate indexes

## Usage Example

1. User selects "Legal Department" location node
2. System calls `/api/location-nodes/456/context`
3. Returns:
   - Resolved State: "FCT Abuja"
   - Derived Default Premises: "High Court Complex"
4. UI auto-fills these values
5. User only needs to select specific room within complex

## Testing Checklist

- [x] Context resolution returns correct ancestors
- [x] Context resolution includes derived defaults when available
- [x] Invalid premises node rejection (wrong type)
- [x] Invalid premises node rejection (wrong tenant)
- [x] Invalid premises node rejection (wrong branch)
- [x] Tenant isolation verified on all endpoints
- [x] CRUD operations work correctly
- [x] Activate/deactivate toggle works
- [x] Database triggers prevent invalid data

## Next Steps (Future Prompts)

- UI integration for auto-fill on asset creation forms
- Recent/last-used location shortcuts
- Location templates for common patterns
- Bulk operations support

## Notes

- This is backend-only implementation (V0 Prompt 1)
- No UI changes made yet
- Asset screens remain unchanged
- Ready for frontend integration in subsequent prompts
