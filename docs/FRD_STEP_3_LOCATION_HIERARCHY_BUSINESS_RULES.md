# AS-BUILT FRD: FAMS
# Step 3: Location Hierarchy Business Rules

**Document Version:** 1.0  
**Date:** December 17, 2024  
**Status:** AS-BUILT (Stabilization Mode)  
**System:** Federal Assets Management System (FAMS)

---

## Table of Contents

1. [Location Node Structure](#1-location-node-structure)
2. [Location Depth Requirements](#2-location-depth-requirements)
3. [Location Templates](#3-location-templates)
4. [Context Resolution and Defaults](#4-context-resolution-and-defaults)
5. [Premises Types](#5-premises-types)
6. [Location History and Shortcuts](#6-location-history-and-shortcuts)
7. [Validation Rules](#7-validation-rules)
8. [API Business Logic](#8-api-business-logic)
9. [Migration and Inference](#9-migration-and-inference)
10. [Appendices](#appendices)

---

## 1. Location Node Structure

### 1.1 Location Hierarchy Levels

**Business Rule BR-LOC-001:**
```
LOCATION HIERARCHY (5 LEVELS):

Level 1: COUNTRY
  - Example: Nigeria
  - Root level, no parent

Level 2: STATE
  - Example: FCT, Lagos, Kano
  - Parent: COUNTRY

Level 3: LGA (Local Government Area)
  - Example: MAITAMA, GWAG WALADA, CENTRAL AREA
  - Parent: STATE

Level 4: PREMISES (Facilities/Buildings)
  - Example: FHC Headquarters, Main Court Building
  - Parent: LGA
  - Optional: premises_type field

Level 5: ROOM/LOCATION
  - Example: Room 201, Parking Lot, Registry
  - Parent: PREMISES
  - Leaf nodes (no children)

CONSTRAINT: Maximum 5 levels deep
```

### 1.2 Location Node Fields

**Business Rule BR-LOC-002:**
```
LOCATION NODE FIELDS:

REQUIRED:
  - id: INT UNSIGNED PRIMARY KEY AUTO_INCREMENT
  - location_type: ENUM('state', 'lga', 'building', 'room', 'zone', 'office')
  - location_code: VARCHAR(50) UNIQUE
  - location_name: VARCHAR(255)
  - is_active: BOOLEAN DEFAULT TRUE

OPTIONAL:
  - parent_id: INT UNSIGNED (NULL for root nodes)
  - full_path: VARCHAR(1000) - computed hierarchical path
  - address: TEXT
  - gps_coordinates: VARCHAR(100)
  - premises_type: ENUM (only for buildings)

METADATA:
  - created_at: TIMESTAMP
  - updated_at: TIMESTAMP
  - created_by: INT UNSIGNED FK to users

CONSTRAINTS:
  - parent_id MUST reference valid location.id
  - location_code MUST be unique across system
  - Full path automatically computed on insert/update
```

### 1.3 Location Type Mapping

**Business Rule BR-LOC-003:**
```
TYPE MAPPING TO HIERARCHY LEVELS:

'state' → Level 2 (STATE)
  - Must have parent of type COUNTRY (implicit)
  - Examples: FCT, Lagos State

'lga' → Level 3 (LGA)
  - Must have parent of type 'state'
  - Examples: Abuja Municipal, Ikeja

'building' → Level 4 (PREMISES)
  - Must have parent of type 'lga'
  - Can have premises_type
  - Examples: Court Building, Staff Quarters

'room' → Level 5 (ROOM)
'office' → Level 5 (ROOM)
'zone' → Level 5 (ROOM)
  - Must have parent of type 'building'
  - Leaf nodes only
  - Examples: Room 201, Registry Office, Parking Zone A
```

###1.4 Full Path Computation

**Business Rule BR-LOC-004:**
```
FULL_PATH GENERATION:

Algorithm:
  1. Start with current node name
  2. Recursively climb parent_id chain
  3. Concatenate names with ' > ' separator
  4. Store in full_path field

Example:
  Room 201 (id=25)
    parent→ Floor 2 (id=20)
      parent→ Block A (id=15)
        parent→ FHC HQ (id=10)
          parent→ Abuja (id=5)
            parent→ FCT (id=3)
              parent→ Nigeria (id=1)

Result: "Nigeria > FCT > Abuja > FHC HQ > Block A > Floor 2 > Room 201"

TRIGGER: Update full_path on INSERT/UPDATE of parent_id or location_name

PERFORMANCE: Indexed on full_path(255) for fast LIKE queries
```

---

## 2. Location Depth Requirements

### 2.1 Depth Levels

**Business Rule BR-DEPTH-001:**
```
DEPTH LEVEL DEFINITIONS:

CONTEXT_ONLY: Only division/department selected
  - Minimum: Context node (Level 3: LGA)
  - No premises required
  - Use case: Land parcels, regional assets

PREMISES: Facility-level detail required
  - Minimum: Context + Premises (Level 4)
  - Use case: Buildings, Vehicles

BUILDING: Building detail required (legacy alias for PREMISES)
  - Same as PREMISES
  - Kept for backward compatibility

FLOOR: Floor/wing detail required (NOT IMPLEMENTED)
  - Would require: Context + Premises + Floor
  - Currently unused

ROOM: Room-level detail required
  - Minimum: Context + Premises + Room (Level 5)
  - Use case: Furniture, IT Equipment
```

### 2.2 Asset Class Rules

**Business Rule BR-DEPTH-002:**
```
DEPTH REQUIREMENTS BY ASSET CLASS:

Table: asset_location_rule

Structure:
  - tenant_id: UUID
  - asset_class: VARCHAR(100)
  - min_depth: VARCHAR(20)
  - require_premises_type: VARCHAR(50) NULLABLE
  - is_active: BOOLEAN

DEFAULT RULES (as implemented):

| Asset Class       | min_depth      | require_premises_type |
|-------------------|----------------|-----------------------|
| Land              | PREMISES       | COURT                 |
| Buildings         | PREMISES       | NULL                  |
| Furniture         | BUILDING       | NULL                  |
| IT Equipment      | ROOM           | NULL                  |
| Machinery         | BUILDING       | NULL                  |
| Vehicles          | PREMISES       | NULL                  |
| Motor Vehicles    | PREMISES       | NULL                  |
| Plant & Machinery | BUILDING       | NULL                  |
| Equipment         | BUILDING       | NULL                  |

VALIDATION:
  - If min_depth = ROOM, must provide location_node_id
  - If min_depth = PREMISES, must provide premises_node_id
  - If min_depth = CONTEXT_ONLY, only context_node_id required
```

### 2.3 Depth Validation Logic

**Business Rule BR-DEPTH-003:**
```
VALIDATION ALGORITHM:

INPUT:
  - assetClass: string
  - contextNodeId: number
  - premisesNodeId: number | null
  - locationNodeId: number | null

STEPS:
  1. Fetch rule for assetClass from asset_location_rule table
  2. If no rule found, default to CONTEXT_ONLY
  3. Check minimum depth met:
  
     IF rule.min_depth === 'CONTEXT_ONLY':
       RETURN contextNodeId IS NOT NULL
     
     IF rule.min_depth === 'PREMISES' OR 'BUILDING':
       RETURN contextNodeId IS NOT NULL AND premisesNodeId IS NOT NULL
     
     IF rule.min_depth === 'ROOM':
       RETURN contextNodeId IS NOT NULL 
         AND premisesNodeId IS NOT NULL 
         AND locationNodeId IS NOT NULL
  
  4. If require_premises_type specified, verify premises matches
  5. Return { valid: boolean, error?: string }

IMPLEMENTATION:
  - Frontend: components/asset-register/asset-create-modal.tsx
  - Backend: lib/validation.ts → validateLocationDepth()
```

### 2.4 Premises Type Constraint

**Business Rule BR-DEPTH-004:**
```
PREMISES TYPE VALIDATION:

IF rule.require_premises_type IS NOT NULL:
  THEN fetch premises node record
  AND verify premises_node.premises_type === rule.require_premises_type

EXAMPLE:
  Asset Class: Land
  Rule: min_depth=PREMISES, require_premises_type='COURT'
  
  Valid: premises_node_id=10, premises_type='COURT'
  Invalid: premises_node_id=12, premises_type='RESIDENCE'
  
  Error: "Land assets must be assigned to COURT premises"

USE CASE:
  - Ensure judicial land is assigned to court buildings
  - Prevent residential assets in court premises
  - Enforce procurement/disposal policy constraints
```

---

## 3. Location Templates

### 3.1 Template Structure

**Business Rule BR-TEMPLATE-001:**
```
LOCATION TEMPLATE TABLES:

location_template:
  - id: INT UNSIGNED PRIMARY KEY AUTO_INCREMENT
  - tenant_id: INT UNSIGNED FK to organizations
  - name: VARCHAR(255) - "Abuja HQ - IT Department"
  - description: TEXT NULLABLE
  - is_active: BOOLEAN DEFAULT TRUE
  - created_by: INT UNSIGNED FK to users
  - created_at, updated_at: TIMESTAMP

location_template_binding:
  - id: INT UNSIGNED PRIMARY KEY AUTO_INCREMENT
  - template_id: INT UNSIGNED FK to location_template
  - context_node_id: INT UNSIGNED FK to locations (REQUIRED)
  - premises_node_id: INT UNSIGNED FK to locations (OPTIONAL)
  - building_node_id: INT UNSIGNED FK to locations (OPTIONAL)
  - floor_node_id: INT UNSIGNED FK to locations (OPTIONAL)
  - room_node_id: INT UNSIGNED FK to locations (OPTIONAL)
  - notes: TEXT NULLABLE

RELATIONSHIPS:
  - One template can have one binding (1:1)
  - All node IDs must form valid hierarchy
  - Binding validated via database triggers
```

### 3.2 Template Creation Rules

**Business Rule BR-TEMPLATE-002:**
```
TEMPLATE CREATION VALIDATION:

STEP 1: Validate hierarchy chain
  - IF premises_node_id provided:
      VERIFY premises is descendant of context
  - IF building_node_id provided:
      VERIFY building is descendant of premises
  - IF floor_node_id provided:
      VERIFY floor is descendant of building
  - IF room_node_id provided:
      VERIFY room is descendant of floor

STEP 2: Check tenant isolation
  - All nodes must belong to same tenant
  - Query: SELECT full_path WHERE id IN (nodes)
  - Verify paths share common ancestor

STEP 3: Validate location types
  - context_node_id: must be 'lga' type
  - premises_node_id: must be 'building' type
  - room_node_id: must be 'room'/'office'/'zone' type

TRIGGERS:
  - trg_validate_template_binding_insert
  - trg_validate_template_binding_update
  - SIGNAL SQLSTATE '45000' on validation failure
```

### 3.3 Template Application

**Business Rule BR-TEMPLATE-003:**
```
APPLYING TEMPLATE TO ASSET:

WHEN user selects template in asset creation form:
  1. Fetch template binding by template_id
  2. Extract node IDs from binding
  3. Auto-populate form fields:
     - context_node_id → formData.context_node_id
     - premises_node_id → formData.premises_node_id
     - location_node_id → formData.location_node_id (room)
  4. Fetch location names for display
  5. Lock fields (user cannot edit without switching to Manual mode)
  6. Validate depth requirements still met

BEHAVIOR:
  - Template mode vs Manual mode toggle
  - Template selection is ONE-CLICK application
  - All downstream dropdowns pre-filled
  - User can switch to Manual to customize

PERFORMANCE GAIN:
  - Reduces 5 dropdown selections to 1 template pick
  - 80% faster asset entry for repetitive locations
```

### 3.4 Template Display

**Business Rule BR-TEMPLATE-004:**
```
TEMPLATE DISPLAY FORMAT:

Query: vw_location_template_details view

Display path computation:
  CONCAT_WS(' > ',
    context_name,
    premises_name,
    building_name,
    floor_name,
    room_name
  ) AS display_path

Example:
  Name: "IT Department - Server Room"
  Display Path: "FCT Abuja > HQ Building > Floor 2 > Server Room"
  
IN DROPDOWN:
  - Show name as primary text
  - Show display_path as secondary text (gray)
  - Badge if inactive

SORTING:
  - Active templates first
  - Alphabetical by name
  - Recently used templates at top (from user history)
```

---

## 4. Context Resolution and Defaults

### 4.1 Context Resolution Service

**Business Rule BR-CONTEXT-001:**
```
CONTEXT RESOLUTION ALGORITHM:

Function: resolveLocationContext(tenantId, selectedNodeId)

STEP 1: Query vw_location_resolved_context view
  - Recursive CTE climbs parent chain
  - Returns all ancestors by type
  - Computes hierarchy depth

STEP 2: Query location_context_defaults table
  - Match tenant_id + location_node_id
  - Fetch derived defaults if exists:
    - default_country_id
    - default_state_id
    - default_institution_id
    - default_premises_node_id
    - default_building_node_id

STEP 3: Fetch recommended anchor details
  - If default_premises_node_id exists:
      Query locations for premises name/type
      Return as recommendedAnchor

STEP 4: Build response object:
  {
    selectedNodeId,
    selectedNodeName,
    selectedNodeType,
    resolvedAncestors: {
      stateId, stateName,
      lgaId, lgaName, ...
    },
    derivedDefaults: { ... },
    recommendedAnchor: { nodeId, nodeName, nodeType },
    fullPath: "Nigeria > FCT > ...",
    hierarchyDepth: 5
  }
```

### 4.2 Derived Defaults Logic

**Business Rule BR-CONTEXT-002:**
```
DERIVED DEFAULTS PURPOSE:

Auto-fill upstream fields when user selects downstream node

EXAMPLE:
  User selects: "Room 201" (id=25)
  System resolves:
    - Country: Nigeria (auto)
    - State: FCT (auto)
    - LGA: Abuja (auto)
    - Premises: HQ Building (suggested)
  
  User only selects room, system fills 4 upstream fields

HOW IT WORKS:
  1. Admin pre-configures defaults in location_context_defaults
  2. Maps location_node_id → upstream ancestors
  3. Asset creation form calls resolveLocationContext()
  4. Form auto-populates resolved fields
  5. User sees resolved path, can override if needed

BENEFITS:
  - Reduces data entry errors
  - Ensures hierarchical consistency
  - Faster asset registration
```

### 4.3 Context Defaults Table

**Business Rule BR-CONTEXT-003:**
```
LOCATION_CONTEXT_DEFAULTS TABLE:

Structure:
  - id: INT UNSIGNED PRIMARY KEY
  - tenant_id: INT UNSIGNED FK
  - location_node_id: INT UNSIGNED FK (the node this applies to)
  - default_country_id: INT UNSIGNED FK NULLABLE
  - default_state_id: INT UNSIGNED FK NULLABLE
  - default_institution_id: INT UNSIGNED FK NULLABLE
  - default_premises_node_id: INT UNSIGNED FK NULLABLE
  - default_building_node_id: INT UNSIGNED FK NULLABLE
  - is_active: BOOLEAN DEFAULT TRUE
  - created_by, updated_by: INT UNSIGNED FK

CONSTRAINTS:
  - UNIQUE(tenant_id, location_node_id)
  - Premises node must be descendant of location_node
  - Validated via triggers

USAGE:
  - One record per significant location node
  - Admin configures via Admin > Location Rules
  - System auto-applies during asset creation
```

### 4.4 Recommended Anchor

**Business Rule BR-CONTEXT-004:**
```
RECOMMENDED ANCHOR CONCEPT:

Purpose: Suggest "entry point" for asset assignment

Example:
  Context: "FHC Abuja Division"
  Recommended Anchor: "Main Court Building"
  
  Meaning: When assigning assets to Abuja Division,
           start from Main Court Building as default premises

LOGIC:
  - Stored in location_context_defaults.default_premises_node_id
  - Fetched during context resolution
  - Displayed as suggestion in UI
  - User can accept or choose different premises

UI BEHAVIOR:
  - Show blue info box: "Suggested premises: Main Court Building"
  - Auto-select in dropdown
  - User can change without restriction
  - Not enforced, just a convenience
```

---

## 5. Premises Types

### 5.1 Premises Type Enum

**Business Rule BR-PREMISES-001:**
```
PREMISES_TYPE ENUM:

Allowed values:
  - COURT: Judicial court buildings
  - RESIDENCE: Staff/judicial officer residences
  - GUEST_HOUSE: Guest accommodations
  - WAREHOUSE: Storage facilities
  - ANNEX: Auxiliary buildings
  - OTHER: General purpose

FIELD DETAILS:
  - Column: locations.premises_type
  - Type: ENUM('COURT', 'RESIDENCE', 'GUEST_HOUSE', 'WAREHOUSE', 'ANNEX', 'OTHER')
  - Nullable: TRUE
  - Only applicable when location_type IN ('building', 'premise', 'site')

INDEX:
  - idx_premises_type on locations(premises_type) WHERE premises_type IS NOT NULL
```

### 5.2 Premises Type Validation

**Business Rule BR-PREMISES-002:**
```
VALIDATION TRIGGERS:

validate_premises_type_before_insert:
  IF NEW.premises_type IS NOT NULL 
    AND NEW.location_type NOT IN ('building', 'premise', 'site'):
      SIGNAL ERROR 'premises_type can only be set for building/premises-level locations'

validate_premises_type_before_update:
  - Same logic as insert

ENFORCEMENT:
  - Database-level constraint via triggers
  - Prevents premises_type on room/office/zone nodes
  - Prevents premises_type on state/lga nodes

REASON:
  - Premises type only meaningful at facility level
  - Rooms inherit type from parent building
```

### 5.3 Premises Type in Asset Rules

**Business Rule BR-PREMISES-003:**
```
REQUIRE_PREMISES_TYPE FIELD:

In asset_location_rule table:
  - require_premises_type: VARCHAR(50) NULLABLE
  - If set, asset must be assigned to matching premises

VALIDATION:
  1. Check if rule.require_premises_type EXISTS
  2. If YES, fetch premises record:
       SELECT premises_type FROM locations WHERE id = premisesNodeId
  3. Verify premises.premises_type === rule.require_premises_type
  4. If mismatch:
       ERROR: "{AssetClass} must be assigned to {RequiredType} premises"

EXAMPLE:
  Rule: Land assets require premises_type='COURT'
  Asset: Land parcel
  Selected Premises: id=10, premises_type='RESIDENCE'
  Result: VALIDATION ERROR
  
  Fix: Select premises with premises_type='COURT'
```

### 5.4 Premises Type UI Display

**Business Rule BR-PREMISES-004:**
```
UI DISPLAY RULES:

In Location Dropdowns:
  - Show premises type badge next to name
  - Badge colors:
      COURT: Blue
      RESIDENCE: Green
      GUEST_HOUSE: Purple
      WAREHOUSE: Orange
      ANNEX: Gray
      OTHER: Gray

Example dropdown item:
  "Main Court Building [COURT]" - blue badge
  "Staff Quarters [RESIDENCE]" - green badge

In Location Rules Table (Admin):
  - Show required type in "Constraint" column
  - Display as "Must be COURT" or "Any premises type"

In Asset Details:
  - Show premises type next to facility name
  - "Location: Main Court Building (COURT type)"
```

---

## 6. Location History and Shortcuts

### 6.1 User Location History Table

**Business Rule BR-HISTORY-001:**
```
USER_LOCATION_HISTORY TABLE:

Structure:
  - id: SERIAL PRIMARY KEY
  - user_id: INT FK to users
  - location_node_id: INT FK to location_node
  - used_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  - usage_count: INT DEFAULT 1
  - context: TEXT ('asset_create', 'asset_edit', 'transfer', etc.)

CONSTRAINT:
  - UNIQUE(user_id, location_node_id, context)
  - ON CONFLICT: UPDATE used_at, increment usage_count

INDEX:
  - idx_user_location_history_user_context(user_id, context, used_at DESC)
```

### 6.2 Recording Usage

**Business Rule BR-HISTORY-002:**
```
RECORD LOCATION USAGE:

Function: record_location_usage(userId, locationNodeId, context)

Logic:
  INSERT INTO user_location_history (user_id, location_node_id, context, used_at, usage_count)
  VALUES (userId, locationNodeId, context, NOW(), 1)
  ON CONFLICT (user_id, location_node_id, context)
  DO UPDATE SET
    used_at = NOW(),
    usage_count = user_location_history.usage_count + 1

TRIGGER POINTS:
  - After successful asset creation
  - After asset edit with location change
  - After transfer approval
  - Context parameter identifies workflow

CLEANUP:
  - Function: cleanup_old_location_history()
  - Keeps last 100 records per user per context
  - Scheduled job runs weekly
```

### 6.3 Recent Locations

**Business Rule BR-HISTORY-003:**
```
FETCH RECENT LOCATIONS:

Query:
  SELECT location_node_id, used_at
  FROM user_location_history
  WHERE user_id = ?
    AND context = 'asset_create'
  ORDER BY used_at DESC
  LIMIT 5

Returns: Last 5 locations used in last 24 hours

UI DISPLAY:
  - Component: RecentLocationsShortcuts
  - Shows as chips above location dropdowns
  - Click chip to auto-fill location fields
  - Displays time since last use ("2 hours ago")

BENEFITS:
  - Zero typing for repetitive entries
  - Faster than searching in dropdown
  - Personalized per user
```

### 6.4 Frequent Locations

**Business Rule BR-HISTORY-004:**
```
FETCH FREQUENT LOCATIONS:

Query:
  SELECT location_node_id, usage_count
  FROM user_location_history
  WHERE user_id = ?
    AND context = 'asset_create'
  ORDER BY usage_count DESC, used_at DESC
  LIMIT 5

Returns: Top 5 most-used locations (all time)

UI DISPLAY:
  - Separate section from "Recent"
  - Shows usage count badge
  - "Server Room (Used 24 times)"
  - Click to apply

SORTING:
  - Primary: usage_count DESC
  - Secondary: used_at DESC (tiebreaker)
  
REFRESH:
  - Recalculated on every page load
  - No caching (queries are fast)
```

### 6.5 Session Lock Mode

**Business Rule BR-HISTORY-005:**
```
SESSION LOCK FEATURE:

Purpose: Lock selected location for bulk asset entry

IMPLEMENTATION:
  - Storage: localStorage.getItem('lockedLocation')
  - Structure: JSON { contextNodeId, premisesNodeId, locationNodeId, lockedAt }
  - Expiry: 24 hours from lockedAt timestamp

BEHAVIOR:
  - Toggle button in asset creation form
  - When locked:
      Auto-fill location fields with locked values
      Display banner: "Location locked to {path}"
      Prevent changing location (fields disabled)
      Still allow template override
  - When unlocked:
      Normal location selection workflow
      Clear localStorage

USE CASE:
  - User registering 50 laptops all in same room
  - Lock location once, register 50 assets
  - No need to re-select location each time

AUTO-EXPIRY:
  - Check if (NOW() - lockedAt) > 24 hours
  - If expired, auto-unlock and clear localStorage
  - Show toast: "Location lock expired"
```

---

## 7. Validation Rules

### 7.1 Hierarchy Validation

**Business Rule BR-VALID-001:**
```
PARENT-CHILD HIERARCHY VALIDATION:

RULE: Child node parent_id MUST reference valid ancestor

Validation on INSERT/UPDATE:
  1. Verify parent_id exists in locations table
  2. Verify parent_id is not same as id (prevent self-reference)
  3. Verify depth doesn't exceed maximum (5 levels)
  4. Verify no circular references

CIRCULAR REFERENCE CHECK:
  - Recursive query up parent chain
  - If current node.id found in ancestry: ERROR
  - Example prevented:
      Node A (parent=B) → Node B (parent=C) → Node C (parent=A) ❌

MAX DEPTH CHECK:
  - Count ancestors recursively
  - If depth > 5: ERROR "Maximum location depth exceeded"
```

### 7.2 Full Path Consistency

**Business Rule BR-VALID-002:**
```
FULL_PATH CONSISTENCY:

TRIGGER: After INSERT or UPDATE of parent_id or location_name

Logic:
  1. Recompute full_path for updated node
  2. Recursively recompute for all descendant nodes
  3. Update all affected rows

Algorithm:
  WITH RECURSIVE path_builder AS (
    SELECT id, location_name, parent_id, location_name AS path
    FROM locations
    WHERE id = NEW.id
    
    UNION ALL
    
    SELECT l.id, l.location_name, l.parent_id, 
           CONCAT(l.location_name, ' > ', pb.path)
    FROM locations l
    INNER JOIN path_builder pb ON l.id = pb.parent_id
  )
  UPDATE locations SET full_path = (SELECT path FROM path_builder WHERE id = locations.id)

PERFORMANCE IMPACT:
  - Moderate on deep hierarchies
  - Necessary for fast LIKE queries
  - Index on full_path(255) mitigates cost
```

### 7.3 Location Code Uniqueness

**Business Rule BR-VALID-003:**
```
LOCATION_CODE UNIQUENESS:

CONSTRAINT: UNIQUE KEY(location_code)

Enforcement:
  - Database-level unique constraint
  - Prevents duplicate codes
  - Error message: "Location code {code} already exists"

RECOMMENDATION:
  - Use hierarchical codes: FCT-ABJ-HQ-BLK-A
  - Avoids conflicts across regions
  - Makes codes self-descriptive

VALIDATION:
  - Frontend: Check uniqueness via API before submit
  - Backend: Database constraint is final enforcement
```

### 7.4 Active Status Propagation

**Business Rule BR-VALID-004:**
```
IS_ACTIVE PROPAGATION:

RULE: If parent location is inactive, descendants should be inaccessible

Implementation:
  - Query includes: WHERE is_active = TRUE
  - Inactive nodes hidden from dropdowns
  - Assets assigned to inactive nodes show warning

CONSIDERATION:
  - Do NOT cascade is_active = FALSE to children
  - Children remain active in database
  - Application layer filters by parent active status

REASON:
  - Allows re-activation without data loss
  - Historical assignments remain valid
  - Audit trail preserved
```

---

## 8. API Business Logic

### 8.1 GET /api/location-nodes

**Business Rule BR-API-001:**
```
ENDPOINT: GET /api/location-nodes

QUERY PARAMETERS:
  - parent_id: INT OPTIONAL (filter by parent)
  - type: STRING OPTIONAL (filter by location_type)
  - active: BOOLEAN OPTIONAL (filter by is_active)
  - search: STRING OPTIONAL (search in location_name)

LOGIC:
  1. Build base query: SELECT * FROM locations
  2. Apply filters conditionally:
     - IF parent_id: AND parent_id = ?
     - IF type: AND location_type = ?
     - IF active: AND is_active = ?
     - IF search: AND location_name LIKE %?%
  3. Order by: location_name ASC
  4. Execute query
  5. Return JSON array

RESPONSE FORMAT:
  {
    "success": true,
    "data": [
      {
        "id": 5,
        "parent_id": 3,
        "location_type": "lga",
        "location_code": "ABJ",
        "location_name": "Abuja Municipal",
        "full_path": "Nigeria > FCT > Abuja Municipal",
        "is_active": true
      }
    ]
  }

PERFORMANCE:
  - Indexes on parent_id, location_type, is_active
  - Fast queries even with millions of nodes
```

### 8.2 GET /api/location-nodes/[id]/path

**Business Rule BR-API-002:**
```
ENDPOINT: GET /api/location-nodes/[id]/path

PURPOSE: Fetch complete ancestry chain for a node

LOGIC:
  WITH RECURSIVE ancestors AS (
    SELECT id, parent_id, location_name, location_type, 0 AS level
    FROM locations
    WHERE id = ?
    
    UNION ALL
    
    SELECT l.id, l.parent_id, l.location_name, l.location_type, a.level + 1
    FROM locations l
    INNER JOIN ancestors a ON l.id = a.parent_id
  )
  SELECT * FROM ancestors ORDER BY level DESC

RESPONSE:
  {
    "success": true,
    "data": {
      "nodeId": 25,
      "path": [
        { "id": 1, "name": "Nigeria", "type": "country", "level": 0 },
        { "id": 3, "name": "FCT", "type": "state", "level": 1 },
        { "id": 5, "name": "Abuja", "type": "lga", "level": 2 },
        { "id": 10, "name": "HQ Building", "type": "building", "level": 3 },
        { "id": 25, "name": "Room 201", "type": "room", "level": 4 }
      ]
    }
  }

USE CASE:
  - Display breadcrumb navigation
  - Validate hierarchy in forms
  - Generate full_path display
```

### 8.3 GET /api/location-nodes/[id]/context

**Business Rule BR-API-003:**
```
ENDPOINT: GET /api/location-nodes/[id]/context

PURPOSE: Resolve context defaults for selected node

LOGIC:
  1. Call resolveLocationContext(tenantId, nodeId)
  2. Fetch from vw_location_resolved_context view
  3. Query location_context_defaults table
  4. Build enriched response with ancestors and defaults

RESPONSE:
  {
    "success": true,
    "data": {
      "selectedNodeId": 25,
      "selectedNodeName": "Room 201",
      "selectedNodeType": "room",
      "resolvedAncestors": {
        "stateId": 3,
        "stateName": "FCT",
        "lgaId": 5,
        "lgaName": "Abuja"
      },
      "derivedDefaults": {
        "defaultPremisesNodeId": 10,
        "defaultBuildingNodeId": 15
      },
      "recommendedAnchor": {
        "nodeId": 10,
        "nodeName": "HQ Building",
        "nodeType": "building"
      },
      "fullPath": "Nigeria > FCT > Abuja > HQ Building > Floor 2 > Room 201",
      "hierarchyDepth": 5
    }
  }

USE CASE:
  - Auto-fill location fields in asset forms
  - Display resolved context to user
  - Validate hierarchy completeness
```

### 8.4 POST /api/location-templates

**Business Rule BR-API-004:**
```
ENDPOINT: POST /api/location-templates

PURPOSE: Create new location template

REQUEST BODY:
  {
    "name": "IT Server Room",
    "description": "Standard template for server room assets",
    "contextNodeId": 5,
    "premisesNodeId": 10,
    "locationNodeId": 25
  }

VALIDATION:
  1. Verify name is unique for tenant
  2. Verify all node IDs exist
  3. Verify hierarchy chain is valid
  4. Verify tenant isolation

LOGIC:
  1. INSERT into location_template (name, description, tenant_id, created_by)
  2. Get generated template_id
  3. INSERT into location_template_binding (template_id, context_node_id, premises_node_id, room_node_id)
  4. Database triggers validate hierarchy
  5. Return template with generated ID

RESPONSE:
  {
    "success": true,
    "data": {
      "templateId": 123,
      "name": "IT Server Room",
      "displayPath": "FCT Abuja > HQ Building > Floor 2 > Room 201"
    }
  }

ERROR HANDLING:
  - If trigger fires: Return 400 with validation error
  - If duplicate name: Return 400 "Template name already exists"
```

---

## 9. Migration and Inference

### 9.1 Legacy to Node Mapping

**Business Rule BR-MIGRATE-001:**
```
LEGACY FIELDS:
  - location_country: VARCHAR(100)
  - location_state: VARCHAR(100)
  - location_lga: VARCHAR(100)
  - location_facility: VARCHAR(255)
  - location_room: VARCHAR(255)
  - location_full_path: TEXT

NEW FIELDS:
  - context_node_id: INT UNSIGNED FK
  - premises_node_id: INT UNSIGNED FK
  - location_node_id: INT UNSIGNED FK

MIGRATION COLUMNS ADDED:
  - ALTER TABLE assets ADD COLUMN context_node_id INT UNSIGNED NULL
  - ALTER TABLE assets ADD COLUMN premises_node_id INT UNSIGNED NULL
  - ALTER TABLE assets ADD COLUMN location_node_id INT UNSIGNED NULL

CONSTRAINT: Legacy fields preserved for backward compatibility
```

### 9.2 Inference Script Logic

**Business Rule BR-MIGRATE-002:**
```
INFERENCE ALGORITHM:

FOR EACH asset in assets table:
  
  IF context_node_id IS NULL:
    1. Match location_lga text to locations.location_name WHERE type='lga'
    2. If exact match found: SET context_node_id = matched_id
    3. If multiple matches: Log ambiguity, set first match
    4. If no match: Log error, SET context_node_id = NULL
  
  IF premises_node_id IS NULL AND context_node_id IS NOT NULL:
    1. Match location_facility text to locations.location_name 
       WHERE type='building' AND parent_id = context_node_id
    2. If exact match: SET premises_node_id = matched_id
    3. If no match: Try fuzzy match (Levenshtein distance < 3)
    4. If still no match: Log error
  
  IF location_node_id IS NULL AND premises_node_id IS NOT NULL:
    1. Match location_room text to locations.location_name
       WHERE type='room' AND parent_id IN (descendants of premises_node_id)
    2. If match: SET location_node_id = matched_id
    3. If no match: Leave NULL (depth requirement may not need room)

UPDATE assets SET context_node_id = ?, premises_node_id = ?, location_node_id = ? WHERE id = ?

LOG results to migration_log table
```

### 9.3 Migration Report

**Business Rule BR-MIGRATE-003:**
```
MIGRATION SUCCESS METRICS:

Query:
  SELECT 
    COUNT(*) AS total_assets,
    COUNT(context_node_id) AS context_inferred,
    COUNT(premises_node_id) AS premises_inferred,
    COUNT(location_node_id) AS room_inferred,
    COUNT(*) - COUNT(context_node_id) AS context_failed
  FROM assets

Report displays:
  - Total assets: 5000
  - Context inferred: 4800 (96%)
  - Premises inferred: 4500 (90%)
  - Room inferred: 3200 (64%)
  - Manual intervention needed: 200 (4%)

MANUAL INTERVENTION LIST:
  - Query: SELECT * FROM assets WHERE context_node_id IS NULL
  - Display in table with edit buttons
  - User can manually assign nodes
```

### 9.4 Backward Compatibility

**Business Rule BR-MIGRATE-004:**
```
API DUAL RESPONSE FORMAT:

Legacy format (preserved):
  {
    "location": "Nigeria > FCT > Abuja > HQ Building > Room 201",
    "location_facility": "HQ Building",
    "location_room": "Room 201"
  }

New format (added):
  {
    "location_context": {
      "context_node_id": 5,
      "context_node_name": "Abuja",
      "premises_node_id": 10,
      "premises_node_name": "HQ Building",
      "premises_type": "COURT",
      "location_node_id": 25,
      "location_node_name": "Room 201",
      "full_path": "Nigeria > FCT > Abuja > HQ Building > Room 201"
    }
  }

BOTH formats returned in GET /api/assets response

WRITE BEHAVIOR:
  - POST /api/assets accepts EITHER format
  - If new node IDs provided: Use nodes, derive legacy text
  - If only legacy text provided: Attempt inference to nodes
  - Prefer node IDs for new registrations
```

---

## Appendices

### A. Database Views

**vw_location_resolved_context:**
```sql
-- Recursive CTE that climbs parent chain and resolves ancestors by type
WITH RECURSIVE location_ancestry AS (...)
SELECT location_node_id, resolved_state_id, resolved_state_name, ...
```

**vw_location_template_details:**
```sql
-- Joins template with binding and all location nodes
-- Computes display_path as concatenated names
SELECT template_id, template_name, display_path, ...
```

### B. Stored Functions

**record_location_usage(userId, locationNodeId, context):**
- Upserts user_location_history record
- Increments usage_count on conflict

**cleanup_old_location_history():**
- Deletes records beyond last 100 per user per context
- Scheduled weekly

**resolveLocationContext(tenantId, nodeId):**
- Returns LocationContextResolution object
- See BR-CONTEXT-001 for full algorithm

### C. Validation Error Codes

| Code | Description |
|------|-------------|
| `LOCATION_DEPTH_ERROR` | Selected location does not meet minimum depth requirement |
| `PREMISES_TYPE_MISMATCH` | Selected premises type does not match asset class requirement |
| `INVALID_HIERARCHY` | Parent-child relationship violates hierarchy rules |
| `CIRCULAR_REFERENCE` | Location node references itself in parent chain |
| `MAX_DEPTH_EXCEEDED` | Location hierarchy exceeds 5 levels |
| `TENANT_ISOLATION_VIOLATION` | Location nodes belong to different tenants |
| `INACTIVE_NODE_SELECTED` | Cannot assign asset to inactive location |

### D. File Locations

**Database:**
- `database/additional-tables.sql` - locations table
- `database/location-templates.sql` - template tables
- `database/asset-location-rules.sql` - depth rules table
- `database/location-context-defaults.sql` - context defaults table
- `database/premises-types-migration.sql` - premises_type column
- `database/user-location-history.sql` - history table

**Backend Services:**
- `lib/services/location-context-service.ts` - resolveLocationContext()
- `lib/validation.ts` - validateLocationDepth()

**API Routes:**
- `app/api/location-nodes/route.ts` - GET list
- `app/api/location-nodes/[id]/path/route.ts` - GET ancestry
- `app/api/location-nodes/[id]/context/route.ts` - GET context resolution
- `app/api/location-templates/route.ts` - Template CRUD

**Frontend Components:**
- `components/asset-register/asset-create-modal.tsx` - Location selection UI
- `components/location/recent-locations-shortcuts.tsx` - Shortcuts display

---

**End of FRD Step 3: Location Hierarchy Business Rules**

---
