# Tag API Implementation - CRUD Endpoints with Permission Guardrails

## Overview

This document details the implementation of RESTful Tag API endpoints with role-based permission controls as specified in the requirements.

## API Endpoints

### 1. GET /api/tags

**Purpose:** Retrieve active tags with optional category scoping

**Query Parameters:**
- `category_id` (optional): Filter tags by category scope
- `include_global` (optional): Include global tags (where scope_category_id is NULL)

**Response:**
```json
[
  {
    "id": 1,
    "tag_id": "TAG-0001",
    "tag_name": "Residential Plot",
    "tag_type": "SUBCATEGORY",
    "category_filter": "Land",
    "color_hex": "#3b82f6",
    "is_system_tag": true,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
]
```

**Authorization:** Public (no auth required)

**Filtering Logic:**
- If `category_id` is provided:
  - Returns tags where `category_filter` matches the category
  - If `include_global=true`, also returns tags where `category_filter` is NULL
- If no `category_id` and no `include_global`:
  - Returns only global tags

**Examples:**
```bash
# Get all tags for Buildings category
GET /api/tags?category_id=Buildings

# Get Buildings tags + global tags
GET /api/tags?category_id=Buildings&include_global=true

# Get only global tags
GET /api/tags
```

---

### 2. POST /api/tags

**Purpose:** Create a new tag

**Authorization:** Required - `tags.create` permission (Admin or Asset Officer)

**Request Body:**
```json
{
  "name": "High-Rise Building",
  "tag_type": "SUBCATEGORY",
  "scope_category_id": "Buildings",
  "color_hex": "#3b82f6"
}
```

**Validation Rules:**
1. `name` is required and cannot be empty (trimmed)
2. `name` must be unique within the same scope (category + name combination)
3. If `scope_category_id` is provided, the category must exist
4. `tag_type` defaults to "custom" if not provided

**Response (201 Created):**
```json
{
  "id": 42,
  "tag_id": "TAG-0042",
  "tag_name": "High-Rise Building",
  "tag_type": "SUBCATEGORY",
  "category_filter": "Buildings",
  "color_hex": "#3b82f6",
  "is_system_tag": false,
  "is_active": true,
  "created_at": "2024-12-23T10:30:00.000Z",
  "updated_at": "2024-12-23T10:30:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Empty name or validation failure
- `401 Unauthorized`: No authentication token
- `403 Forbidden`: User doesn't have `tags.create` permission
- `409 Conflict`: Tag name already exists in the same scope

---

### 3. PATCH /api/tags/:id

**Purpose:** Update tag name and/or active status

**Authorization:** Required - `tags.update` permission (Admin or Asset Officer)

**Request Body:**
```json
{
  "name": "Updated Tag Name",
  "is_active": false
}
```

**Validation Rules:**
1. `name` (if provided) cannot be empty after trimming
2. Updated name must be unique within the same scope
3. System tags cannot be modified
4. At least one field (`name` or `is_active`) must be provided

**Response (200 OK):**
```json
{
  "id": 42,
  "tag_id": "TAG-0042",
  "tag_name": "Updated Tag Name",
  "tag_type": "SUBCATEGORY",
  "category_filter": "Buildings",
  "color_hex": "#3b82f6",
  "is_system_tag": false,
  "is_active": false,
  "created_at": "2024-12-23T10:30:00.000Z",
  "updated_at": "2024-12-23T11:45:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Empty name or validation failure
- `401 Unauthorized`: No authentication token
- `403 Forbidden`: User doesn't have `tags.update` permission OR trying to modify system tag
- `404 Not Found`: Tag doesn't exist
- `409 Conflict`: Updated name conflicts with existing tag

---

### 4. GET /api/tags/:id

**Purpose:** Retrieve a single tag by ID

**Authorization:** Public (no auth required)

**Response (200 OK):**
```json
{
  "id": 42,
  "tag_id": "TAG-0042",
  "tag_name": "High-Rise Building",
  "tag_type": "SUBCATEGORY",
  "category_filter": "Buildings",
  "color_hex": "#3b82f6",
  "is_system_tag": false,
  "is_active": true,
  "created_at": "2024-12-23T10:30:00.000Z",
  "updated_at": "2024-12-23T10:30:00.000Z"
}
```

**Error Responses:**
- `404 Not Found`: Tag doesn't exist

---

### 5. DELETE /api/tags/:id

**Purpose:** Soft delete a tag (set `is_active` to false)

**Authorization:** Public (no strict permission check, but system tags are protected)

**Response (200 OK):**
```json
{
  "message": "Tag deleted successfully"
}
```

**Error Responses:**
- `403 Forbidden`: Trying to delete a system tag
- `404 Not Found`: Tag doesn't exist

---

## Permission System

### Permission Utility (`lib/permission-utils.ts`)

**Functions:**

#### `getUserFromRequest(request: NextRequest): Promise<AuthenticatedUser | null>`
Extracts and verifies JWT token from Authorization header. Returns user object or null.

#### `requireAuth(request: NextRequest): Promise<AuthenticatedUser>`
Throws "UNAUTHORIZED" if no valid user found.

#### `requirePermission(request: NextRequest, permission: string): Promise<AuthenticatedUser>`
Throws "UNAUTHORIZED" or "FORBIDDEN" if user doesn't have the required permission.

#### `hasPermission(user: AuthenticatedUser, permission: string): boolean`
Checks if user has a specific permission based on role.

### Permission Mapping

```typescript
const permissionMap: Record<string, string[]> = {
  "tags.create": ["Super Admin", "admin", "Asset Officer"],
  "tags.update": ["Super Admin", "admin", "Asset Officer"],
  "tags.delete": ["Super Admin", "admin"],
}
```

### Roles with Full Access
- `Super Admin`
- `admin`

These roles bypass all permission checks.

---

## Data Model

### MockTag Interface

```typescript
export interface MockTag {
  id: number                    // Internal numeric ID
  tag_id: string                // Public-facing ID (TAG-0001)
  tag_name: string              // Tag display name
  tag_type: "SUBCATEGORY" | "DESCRIPTIVE" | "STATUS" | "LOCATION" | "CUSTOM"
  category_filter?: string      // Optional category scope (NULL = global)
  color_hex?: string            // Optional color for UI display
  is_system_tag: boolean        // System tags cannot be modified/deleted
  is_active: boolean            // Soft delete flag
  created_at: string            // ISO timestamp
  updated_at: string            // ISO timestamp
}
```

### Database Functions

```typescript
getMockTags(): MockTag[]           // Get all tags
addMockTag(tag: MockTag): void     // Add new tag
updateMockTag(tag: MockTag): void  // Update existing tag (new)
```

---

## Security Considerations

1. **Token Extraction:** Uses `extractTokenFromHeader()` to safely parse Bearer tokens
2. **JWT Verification:** Uses `verifyAuthToken()` to validate token signatures
3. **Error Handling:** Clear separation between auth errors (401) and permission errors (403)
4. **System Tag Protection:** System tags cannot be modified or deleted
5. **Soft Deletes:** Tags are never hard-deleted, preserving historical data integrity

---

## Testing Checklist

### GET /api/tags
- [ ] Returns only active tags
- [ ] Filters by category_id correctly
- [ ] Includes global tags when include_global=true
- [ ] Returns empty array when no matching tags
- [ ] No authentication required

### POST /api/tags
- [ ] Rejects request without auth token (401)
- [ ] Rejects request from non-admin/non-asset-officer (403)
- [ ] Rejects empty tag name (400)
- [ ] Rejects duplicate tag name in same scope (409)
- [ ] Creates tag successfully with valid data (201)
- [ ] Logs creation with user email

### PATCH /api/tags/:id
- [ ] Rejects request without auth token (401)
- [ ] Rejects request from non-admin/non-asset-officer (403)
- [ ] Rejects empty tag name (400)
- [ ] Rejects modification of system tags (403)
- [ ] Rejects duplicate name in same scope (409)
- [ ] Updates name successfully (200)
- [ ] Updates is_active successfully (200)
- [ ] Updates both name and is_active (200)
- [ ] Returns 404 for non-existent tag
- [ ] Logs update with user email

### DELETE /api/tags/:id
- [ ] Prevents deletion of system tags (403)
- [ ] Soft deletes custom tags (200)
- [ ] Returns 404 for non-existent tag

---

## Future Enhancements

1. **Hard Delete Endpoint:** Add admin-only hard delete for cleanup
2. **Bulk Operations:** Support creating/updating multiple tags
3. **Tag Usage Statistics:** Track how many assets use each tag
4. **Tag History:** Audit trail for tag modifications
5. **Tag Categories:** Group tags into hierarchical categories
6. **Permission Refinement:** More granular permissions (create vs update)

---

## Changelog

**Version 1.0 - Initial Implementation**
- Created RESTful CRUD endpoints for tags
- Implemented role-based permission guardrails
- Added validation and uniqueness checks
- Protected system tags from modification
- Added comprehensive error handling
- Implemented soft delete pattern
