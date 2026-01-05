# Tag System - Complete Implementation Guide

**Version:** 1.0  
**Last Updated:** December 2025  
**Status:** Production Ready

---

## Executive Summary

The Tag System is a comprehensive categorization and organization feature that allows users to apply flexible labels to assets beyond the rigid category structure. Tags provide enhanced filtering, searching, and reporting capabilities while maintaining IPSAS compliance.

---

## System Architecture

### Database Schema

#### Tags Table
```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('SUBCATEGORY', 'DESCRIPTIVE')),
    color VARCHAR(7),
    category VARCHAR(50),
    is_system BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
```

#### Asset Tags Junction Table
```sql
CREATE TABLE asset_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id VARCHAR(50) NOT NULL,
    tag_id UUID NOT NULL,
    assigned_at TIMESTAMP DEFAULT NOW(),
    assigned_by VARCHAR(100),
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
    UNIQUE(asset_id, tag_id)
);
```

---

## API Endpoints

### Tag Management APIs

#### GET /api/tags
**Description:** Retrieve all tags with optional filtering

**Query Parameters:**
- `type` - Filter by tag type (SUBCATEGORY | DESCRIPTIVE)
- `category` - Filter by asset category
- `active` - Filter by active status (true | false)

**Response:**
```json
{
  "success": true,
  "data": {
    "tags": [
      {
        "id": "tag-uuid",
        "name": "Laptop",
        "type": "SUBCATEGORY",
        "category": "IT Equipment",
        "color": "#3B82F6",
        "is_system": false,
        "is_active": true
      }
    ]
  }
}
```

#### POST /api/tags
**Description:** Create a new tag (Admin/Asset Manager only)

**Permission Required:** `tags.create`

**Request Body:**
```json
{
  "name": "Conference Room Equipment",
  "type": "DESCRIPTIVE",
  "category": "Furniture",
  "color": "#10B981"
}
```

**Validation Rules:**
- Name: 1-100 characters, trimmed, unique
- Type: Must be SUBCATEGORY or DESCRIPTIVE
- Category: Optional, must exist in ASSET_CATEGORIES if provided
- Color: Optional, hex color format

#### PATCH /api/tags/:id
**Description:** Update an existing tag (Admin/Asset Manager only)

**Permission Required:** `tags.update`

**Restrictions:**
- System tags (is_system=true) cannot be modified
- Cannot change tag to duplicate existing name

#### DELETE /api/tags/:id
**Description:** Soft delete a tag (Admin only)

**Permission Required:** `tags.delete`

**Restrictions:**
- System tags cannot be deleted
- Sets is_active = false (soft delete)
- Asset associations remain intact

---

### Asset Tag Assignment APIs

#### GET /api/assets/:id/tags
**Description:** Get all tags assigned to a specific asset

**Response:**
```json
{
  "success": true,
  "data": {
    "tags": [
      {
        "tag_id": "uuid",
        "tag_name": "Laptop",
        "tag_type": "SUBCATEGORY",
        "color": "#3B82F6",
        "assigned_at": "2025-12-01T10:00:00Z",
        "assigned_by": "admin@example.com"
      }
    ]
  }
}
```

#### PATCH /api/assets/:id (with tags field)
**Description:** Assign/remove tags from an asset

**Request Body:**
```json
{
  "tags": ["tag-uuid-1", "tag-uuid-2", "tag-uuid-3"]
}
```

**Validation:**
- All tag IDs must exist and be active
- SUBCATEGORY tags must match asset category
- Replaces all existing tag assignments (idempotent)

**Response:**
```json
{
  "success": true,
  "data": {
    "asset": {
      "id": "AST-001",
      "tags": [...]
    }
  }
}
```

---

## UI Components

### AssetTagManager Component
**Location:** `components/tags/asset-tag-manager.tsx`

**Features:**
- Display current asset tags
- Add new tags with category filtering
- Remove tags with confirmation
- Real-time updates
- Loading states
- Permission-aware (respects user roles)

**Usage:**
```tsx
<AssetTagManager
  assetId="AST-001"
  assetCategory="IT Equipment"
  initialTags={asset.tags}
  onUpdate={(tags) => console.log('Tags updated:', tags)}
  readOnly={false}
/>
```

### TagSelector Component
**Location:** `components/tags/tag-selector.tsx`

**Features:**
- Multi-select tag picker
- Category filtering
- Tag type grouping
- Search functionality
- Color preview

**Usage:**
```tsx
<TagSelector
  assetCategory="Vehicle"
  selectedTags={['tag-1', 'tag-2']}
  onTagsChange={(selectedIds) => handleTags(selectedIds)}
  onCancel={() => setIsAdding(false)}
/>
```

### TagDisplay Component
**Location:** `components/tags/tag-display.tsx`

**Features:**
- Compact tag badge display
- Color-coded by type
- Truncation for large lists
- Responsive design

---

## Integration Points

### Asset Creation Flow
Tags are integrated into Step 3 (Attributes) of the asset creation page:

1. User selects asset category
2. Tag selector filters to relevant subcategory tags
3. User can add multiple tags
4. Tags are saved with the asset

### Asset Details Page
Tags appear in the General tab:

1. Current tags displayed as badges
2. Add/Remove buttons for tag management
3. Real-time updates via API
4. Permission-based editing

### Bulk Upload
Tags can be included in bulk upload CSV:

**CSV Columns:**
```
tag_1, tag_2, tag_3, ...
```

**Parser Logic:**
- Extracts all tag_* columns
- Looks up tags by name
- Associates with asset during import

---

## Business Rules

### Tag Type Rules

**SUBCATEGORY Tags:**
- Represent asset subtypes within a category
- Must be associated with a specific category
- Can only be assigned to assets in that category
- Examples: "Laptop", "Desktop", "Server" for IT Equipment

**DESCRIPTIVE Tags:**
- General-purpose labels for any asset
- Not tied to specific categories
- Examples: "High Priority", "Under Maintenance", "Leased"

### Permission Rules

| Action | Required Permission | Roles |
|--------|-------------------|-------|
| View Tags | None (public) | All |
| Create Tag | `tags.create` | Admin, Asset Manager |
| Update Tag | `tags.update` | Admin, Asset Manager |
| Delete Tag | `tags.delete` | Admin Only |
| Assign Tags to Asset | `assets.update` | Admin, Asset Manager, Custodian |

### System Tag Protection
- System tags (is_system=true) are created during initial setup
- Cannot be modified or deleted
- Provide baseline categorization
- Examples: Default subcategory tags per category

---

## Testing Guide

### Manual Testing Checklist

**Tag CRUD Operations:**
- [ ] Create new SUBCATEGORY tag with category
- [ ] Create new DESCRIPTIVE tag without category
- [ ] Update tag name and color
- [ ] Attempt to update system tag (should fail)
- [ ] Delete custom tag (soft delete)
- [ ] Attempt to delete system tag (should fail)
- [ ] Create duplicate tag name (should fail)

**Asset Tag Assignment:**
- [ ] Assign multiple tags to an asset
- [ ] Remove tag from asset
- [ ] Assign SUBCATEGORY tag to matching category asset
- [ ] Attempt to assign SUBCATEGORY tag to wrong category (should fail)
- [ ] Assign DESCRIPTIVE tag to any asset
- [ ] Verify tag metadata (assigned_at, assigned_by)

**UI Component Testing:**
- [ ] Open AssetTagManager on asset detail page
- [ ] Add tags using TagSelector
- [ ] Remove tags via badge X button
- [ ] Verify loading states during API calls
- [ ] Test with read-only mode
- [ ] Test with no tags assigned
- [ ] Verify permission-based UI visibility

**Bulk Upload with Tags:**
- [ ] Include tags in CSV file
- [ ] Verify tags are assigned during import
- [ ] Test with invalid tag names
- [ ] Test with category mismatch

---

## Performance Considerations

### Database Indexes
```sql
CREATE INDEX idx_tags_type ON tags(type);
CREATE INDEX idx_tags_category ON tags(category);
CREATE INDEX idx_tags_active ON tags(is_active);
CREATE INDEX idx_asset_tags_asset_id ON asset_tags(asset_id);
CREATE INDEX idx_asset_tags_tag_id ON asset_tags(tag_id);
```

### Query Optimization
- Use JOIN queries to fetch tags with assets
- Cache frequently used tag lists
- Batch tag assignments during bulk operations
- Use pagination for large tag lists

---

## Future Enhancements

### Phase 2 Features
1. **Tag Analytics**
   - Tag usage statistics
   - Popular tags dashboard
   - Tag cloud visualization

2. **Smart Tag Suggestions**
   - ML-based tag recommendations
   - Auto-tagging based on asset attributes
   - Similar asset tag copying

3. **Tag Hierarchies**
   - Parent-child tag relationships
   - Tag groups and collections
   - Nested categorization

4. **Advanced Filtering**
   - Multi-tag search (AND/OR logic)
   - Saved tag filter presets
   - Tag-based reports

---

## Support & Maintenance

### Common Issues

**Issue:** Tags not appearing in selector  
**Solution:** Check tag is_active status and category matching

**Issue:** Cannot assign tag to asset  
**Solution:** Verify SUBCATEGORY tag category matches asset category

**Issue:** System tag modification fails  
**Solution:** Expected behavior - system tags are protected

### Monitoring
- Track tag creation/deletion rates
- Monitor tag assignment frequency
- Alert on excessive tag proliferation

---

## Appendix

### Sample Tag Data

```javascript
// Subcategory Tags for IT Equipment
{ name: "Laptop", type: "SUBCATEGORY", category: "IT Equipment" }
{ name: "Desktop", type: "SUBCATEGORY", category: "IT Equipment" }
{ name: "Server", type: "SUBCATEGORY", category: "IT Equipment" }

// Descriptive Tags (any category)
{ name: "Under Maintenance", type: "DESCRIPTIVE" }
{ name: "High Priority", type: "DESCRIPTIVE" }
{ name: "Leased Equipment", type: "DESCRIPTIVE" }
```

---

**Document Control**
- Author: System Development Team
- Reviewers: Asset Management Team, IT Operations
- Next Review: March 2026
