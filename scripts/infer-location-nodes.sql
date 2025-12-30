-- Location Node Inference Script
-- Attempts to map existing location text fields to new location_node structure

-- This script should be run AFTER location_node table is populated with hierarchy

-- Step 1: Infer location_node_id from existing location fields
-- Match by concatenating location hierarchy fields
UPDATE assets a
SET 
    location_node_id = (
        SELECT ln.id
        FROM location_node ln
        WHERE ln.node_type = 'ROOM'
        AND ln.name = a.location_room
        AND EXISTS (
            SELECT 1 FROM location_node parent
            WHERE parent.id = ln.parent_id
            AND parent.node_type = 'PREMISES'
            AND parent.name = a.location_facility
        )
        LIMIT 1
    )
WHERE a.location_node_id IS NULL
AND a.location_room IS NOT NULL
AND a.location_room != '';

-- Step 2: If no room match, try facility level
UPDATE assets a
SET 
    location_node_id = (
        SELECT ln.id
        FROM location_node ln
        WHERE ln.node_type = 'PREMISES'
        AND ln.name = a.location_facility
        LIMIT 1
    )
WHERE a.location_node_id IS NULL
AND a.location_facility IS NOT NULL
AND a.location_facility != '';

-- Step 3: Infer premises_node_id by climbing from location_node
UPDATE assets a
SET 
    premises_node_id = (
        SELECT ancestor.id
        FROM location_node current
        CROSS JOIN location_node ancestor
        WHERE current.id = a.location_node_id
        AND ancestor.node_type = 'PREMISES'
        AND (
            ancestor.id = current.parent_id
            OR ancestor.id IN (
                SELECT parent.id
                FROM location_node parent
                WHERE parent.id = current.parent_id
                OR parent.id = (SELECT parent_id FROM location_node WHERE id = current.parent_id)
            )
        )
        LIMIT 1
    )
WHERE a.location_node_id IS NOT NULL
AND a.premises_node_id IS NULL;

-- Step 4: Infer context_node_id (administrative unit like State/Division)
UPDATE assets a
SET 
    context_node_id = (
        SELECT ancestor.id
        FROM location_node current
        CROSS JOIN location_node ancestor
        WHERE current.id = a.location_node_id
        AND ancestor.node_type IN ('STATE', 'ADMIN_UNIT')
        AND ancestor.id IN (
            -- Climb up to find state/admin unit
            SELECT DISTINCT p.id
            FROM location_node n
            LEFT JOIN location_node p ON p.id = n.parent_id
            LEFT JOIN location_node pp ON pp.id = p.parent_id
            LEFT JOIN location_node ppp ON ppp.id = pp.parent_id
            WHERE n.id = current.id
            AND (p.node_type IN ('STATE', 'ADMIN_UNIT')
                OR pp.node_type IN ('STATE', 'ADMIN_UNIT')
                OR ppp.node_type IN ('STATE', 'ADMIN_UNIT'))
        )
        LIMIT 1
    )
WHERE a.location_node_id IS NOT NULL
AND a.context_node_id IS NULL;

-- Step 5: Log migration results
INSERT INTO location_migration_log (asset_id, migration_status, inference_method, context_node_inferred, premises_node_inferred, location_node_inferred)
SELECT 
    a.id,
    CASE 
        WHEN a.context_node_id IS NOT NULL AND a.premises_node_id IS NOT NULL AND a.location_node_id IS NOT NULL THEN 'SUCCESS'
        WHEN a.location_node_id IS NOT NULL THEN 'PARTIAL'
        ELSE 'FAILED'
    END as migration_status,
    'text_matching' as inference_method,
    a.context_node_id IS NOT NULL as context_node_inferred,
    a.premises_node_id IS NOT NULL as premises_node_inferred,
    a.location_node_id IS NOT NULL as location_node_inferred
FROM assets a
WHERE NOT EXISTS (
    SELECT 1 FROM location_migration_log lml WHERE lml.asset_id = a.id
);

-- Summary query
SELECT 
    migration_status,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM assets), 2) as percentage
FROM location_migration_log
GROUP BY migration_status
ORDER BY migration_status;
