# Tag System Database Schema Documentation

## Overview

The Tag System provides a flexible subcategory capability for assets without modifying the existing IPSAS category structure. Tags can be scoped to specific asset categories (behaving like subcategories) or created as global tags.

## Database Tables

### 1. `tags` Table

Stores all tags that can be assigned to assets.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique tag identifier |
| `name` | VARCHAR(100) | NOT NULL | Tag name/label |
| `scope_category_id` | INT | NULL, FK to asset_categories | Scopes tag to a specific asset category (NULL = global) |
| `tag_type` | VARCHAR(50) | DEFAULT 'SUBCATEGORY' | Type: SUBCATEGORY, CUSTOM, or SYSTEM |
| `is_active` | BOOLEAN | DEFAULT TRUE | Whether tag is active and assignable |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| `created_by` | INT | NULL | User ID who created the tag |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last update timestamp |
| `updated_by` | INT | NULL | User ID who last updated |

**Constraints:**
- `UNIQUE (name, scope_category_id)` - Same tag name cannot exist twice within the same category scope
- `FK scope_category_id → asset_categories(id) ON DELETE SET NULL`

**Indexes:**
- `idx_tags_scope_category` on `scope_category_id`
- `idx_tags_active` on `is_active`
- `idx_tags_type` on `tag_type`
- `idx_tags_name` on `name`

### 2. `asset_tags` Table

Junction table for many-to-many relationship between assets and tags.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `asset_id` | INT | NOT NULL, FK to assets | Reference to asset |
| `tag_id` | INT | NOT NULL, FK to tags | Reference to tag |
| `assigned_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | When tag was assigned |
| `assigned_by` | INT | NULL | User ID who assigned the tag |

**Constraints:**
- `PRIMARY KEY (asset_id, tag_id)` - Prevents duplicate tag assignments
- `FK asset_id → assets(id) ON DELETE CASCADE`
- `FK tag_id → tags(id) ON DELETE CASCADE`

**Indexes:**
- `idx_asset_tags_asset` on `asset_id`
- `idx_asset_tags_tag` on `tag_id`
- `idx_asset_tags_assigned_at` on `assigned_at`

## Tag Types

### SUBCATEGORY
Primary type for tags that act as subcategories. These should be scoped to a specific asset category.

**Example:**
- Category: Furniture → Tags: "Office Table", "Wooden Chair", "Leather Sofa"
- Category: IT Equipment → Tags: "Desktop Computer", "Laptop", "Printer"

### CUSTOM
User-defined tags for additional classification needs beyond subcategories.

### SYSTEM
Reserved for system-generated or special-purpose tags.

## Usage Patterns

### 1. Category-Scoped Tags (Subcategories)

```sql
-- Create a subcategory tag for Furniture
INSERT INTO tags (name, scope_category_id, tag_type) 
VALUES ('Office Table', (SELECT id FROM asset_categories WHERE category_name = 'Furniture'), 'SUBCATEGORY');

-- Assign to asset
INSERT INTO asset_tags (asset_id, tag_id, assigned_by)
VALUES (123, (SELECT id FROM tags WHERE name = 'Office Table'), 1);
```

### 2. Global Tags

```sql
-- Create a global tag (NULL scope_category_id)
INSERT INTO tags (name, scope_category_id, tag_type) 
VALUES ('High Priority', NULL, 'CUSTOM');
```

### 3. Query Assets by Tag

```sql
-- Get all assets with a specific tag
SELECT a.*
FROM assets a
INNER JOIN asset_tags at ON a.id = at.asset_id
INNER JOIN tags t ON at.tag_id = t.id
WHERE t.name = 'Office Table';
```

### 4. Get Tags for an Asset

```sql
-- Get all tags assigned to an asset
SELECT t.*
FROM tags t
INNER JOIN asset_tags at ON t.id = at.tag_id
WHERE at.asset_id = 123 AND t.is_active = TRUE;
```

## Non-Breaking Design Principles

1. **Additive Only** - No changes to existing `assets` or `asset_categories` tables
2. **Optional** - Assets function normally without any tags assigned
3. **Independent** - Tag deletion doesn't affect asset integrity (CASCADE on junction table only)
4. **IPSAS Compliant** - Tags do not affect depreciation calculations or financial reporting
5. **Audit Trail** - Tracks who created/assigned tags and when

## Migration Execution Order

1. `001_create_tags_table.sql` - Creates tags table
2. `002_create_asset_tags_table.sql` - Creates junction table
3. `003_seed_default_tags.sql` - Populates common subcategory tags

## Rollback Strategy

```sql
-- To rollback, execute in reverse order:
DROP TABLE IF EXISTS asset_tags;
DROP TABLE IF EXISTS tags;
```

## Performance Considerations

- Indexes on foreign keys ensure efficient joins
- Composite primary key on `asset_tags` prevents duplicates efficiently
- `is_active` flag allows soft deletion without breaking referential integrity
- Name index supports fast autocomplete/search functionality

## Future Enhancements (Not in Scope)

- Tag hierarchy (parent-child relationships)
- Tag color coding for UI
- Tag usage analytics
- Bulk tag operations
- Tag templates for common asset configurations
