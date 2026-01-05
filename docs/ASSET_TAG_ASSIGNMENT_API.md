# Asset-Tag Assignment API Documentation

## Overview
This document describes the backend API for assigning tags to assets through the existing PATCH endpoint.

## Endpoint: PATCH /api/assets/:id

### Extended Functionality
The existing asset update endpoint has been extended to support tag assignment through an optional `tag_ids` field.

### Request Body
```json
{
  "tag_ids": ["TAG-0001", "TAG-0015"],  // Optional: array of tag IDs to assign
  // ... other asset fields ...
}
```

### Tag Assignment Behavior
- **Idempotent Operation**: Replaces all existing tag assignments with the provided list
- **Empty Array**: Passing `[]` removes all tags from the asset
- **Omitted Field**: If `tag_ids` is not provided, existing tags are unchanged

### Validation Rules

#### 1. Tag Existence & Active Status
- Each tag must exist in the system
- Each tag must have `is_active = true`
- **Error Response**: `TAG_NOT_FOUND` or `TAG_INACTIVE`

#### 2. Category Scoping (Subcategory Behavior)
- If a tag has `category_filter` (scope_category_id), it can only be assigned to assets of that category
- Example: A tag "Sedan" scoped to "Vehicles" cannot be assigned to "Buildings"
- **Error Response**: `TAG_CATEGORY_MISMATCH`

### Example Requests

#### Assign Tags to Asset
```bash
PATCH /api/assets/ASSET-00001
Content-Type: application/json

{
  "tag_ids": ["TAG-0001", "TAG-0015"],
  "name": "Updated Asset Name"
}
```

#### Remove All Tags
```bash
PATCH /api/assets/ASSET-00001
Content-Type: application/json

{
  "tag_ids": []
}
```

#### Update Asset Without Changing Tags
```bash
PATCH /api/assets/ASSET-00001
Content-Type: application/json

{
  "name": "Updated Asset Name"
  // tag_ids omitted - existing tags preserved
}
```

### Response Format

#### Success Response
```json
{
  "success": true,
  "data": {
    "id": "ASSET-00001",
    "name": "Updated Asset",
    "updatedAt": "2025-01-23T10:30:00Z"
  },
  "tags_updated": true,
  "tag_count": 2
}
```

#### Error Responses

**Tag Not Found**
```json
{
  "success": false,
  "error": {
    "code": "TAG_NOT_FOUND",
    "message": "Tag TAG-9999 not found"
  }
}
```

**Tag Inactive**
```json
{
  "success": false,
  "error": {
    "code": "TAG_INACTIVE",
    "message": "Tag TAG-0001 is inactive"
  }
}
```

**Category Mismatch**
```json
{
  "success": false,
  "error": {
    "code": "TAG_CATEGORY_MISMATCH",
    "message": "Tag TAG-0001 is scoped to category 'Vehicles' but asset is category 'Buildings'"
  }
}
```

## Metadata Tracking

The `asset_tags` table stores the following metadata for each assignment:
- `assigned_at`: Timestamp when the tag was assigned
- `assigned_by`: User who performed the assignment (extracted from JWT in production)

## Database Operations

### Tag Replacement Logic
1. Fetch all existing tags for the asset
2. Remove all existing `asset_tags` entries for this asset
3. For each tag in `tag_ids`:
   - Validate tag (exists, active, category match)
   - Insert new `asset_tags` entry with current timestamp and user

### Why Idempotent?
- Simplifies client logic - no need to calculate diffs
- Prevents duplicate assignments
- Ensures consistency - what you send is what you get

## Alternative Endpoints (Not Implemented)

If the PATCH approach proves too sensitive, these dedicated endpoints could be added:

### POST /api/assets/:id/tags
Assign multiple tags to an asset (additive, not replacing)

### DELETE /api/assets/:id/tags/:tag_id
Remove a specific tag from an asset

## Implementation Notes

### Mock Data Functions Used
- `getMockTags()`: Fetch all available tags
- `getMockAssetTags()`: Fetch current asset-tag assignments
- `addMockAssetTag()`: Create new assignment
- `removeMockAssetTag()`: Remove assignment

### Production Considerations
1. **Authentication**: Extract `assigned_by` from JWT token claims
2. **Authorization**: Verify user has permission to update assets and assign tags
3. **Audit Trail**: Log all tag assignment/removal operations
4. **Performance**: Consider bulk operations for assets with many tags
5. **Transactions**: Wrap tag replacement in database transaction

## Testing Checklist

- [ ] Assign single tag to asset
- [ ] Assign multiple tags to asset
- [ ] Remove all tags by passing empty array
- [ ] Update asset fields without changing tags (omit tag_ids)
- [ ] Attempt to assign non-existent tag (should fail)
- [ ] Attempt to assign inactive tag (should fail)
- [ ] Attempt to assign category-scoped tag to wrong category (should fail)
- [ ] Verify idempotent behavior (same request twice = same result)
- [ ] Verify metadata (assigned_at, assigned_by) is recorded

## Related Documentation
- Tag System Schema: `docs/TAG_SYSTEM_SCHEMA_DOCUMENTATION.md`
- Tag CRUD APIs: `docs/TAG_API_IMPLEMENTATION.md`
- Asset API: `app/api/assets/[id]/route.ts`
