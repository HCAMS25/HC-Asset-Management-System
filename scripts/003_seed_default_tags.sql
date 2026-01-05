-- Migration: Seed Default Tags for Common Subcategories
-- Purpose: Pre-populate common subcategory tags scoped to asset categories
-- Date: 2025-01-23
-- Note: These are examples - admin can create more via UI

-- Furniture subcategories
INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Office Table', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Furniture'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Wooden Chair', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Furniture'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Leather Sofa', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Furniture'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Filing Cabinet', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Furniture'
ON DUPLICATE KEY UPDATE name = name;

-- IT Equipment subcategories
INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Desktop Computer', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'IT Equipment'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Laptop', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'IT Equipment'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Printer', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'IT Equipment'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Server', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'IT Equipment'
ON DUPLICATE KEY UPDATE name = name;

-- Vehicle subcategories
INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Sedan', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Vehicles'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'SUV', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Vehicles'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Van', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Vehicles'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Motorcycle', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Vehicles'
ON DUPLICATE KEY UPDATE name = name;

-- Buildings subcategories
INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Office Building', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Buildings'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Warehouse', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Buildings'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Residential', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Buildings'
ON DUPLICATE KEY UPDATE name = name;

-- Machinery subcategories
INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Generator', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Machinery'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Air Conditioner', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Machinery'
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO tags (name, scope_category_id, tag_type, is_active, created_by) 
SELECT 'Industrial Equipment', id, 'SUBCATEGORY', TRUE, 1 
FROM asset_categories WHERE category_name = 'Machinery'
ON DUPLICATE KEY UPDATE name = name;
