# Lookup Values System - Comprehensive Guide

## Overview

The Lookup Values system is the **foundational data management layer** of the Federal Assets Management System (FAMS). It provides centralized, standardized reference data that ensures consistency, data integrity, and proper categorization across all asset management operations.

## Purpose and Importance

### Why Lookup Values Matter

1. **Data Consistency**: Ensures all users select from the same standardized values, preventing data entry errors and inconsistencies
2. **Referential Integrity**: Maintains relationships between assets and their attributes throughout the database
3. **Reporting Accuracy**: Enables reliable aggregation and filtering in reports and analytics
4. **Compliance**: Supports IPSAS 17 compliance by maintaining proper asset classification
5. **Operational Efficiency**: Reduces data entry time and errors through dropdown selections instead of free-text entry

### System-Wide Impact

Every asset in FAMS must reference lookup values for critical attributes. Changing lookup values affects:
- Asset creation and editing
- Search and filter operations
- Reports and analytics
- Data validation rules
- Approval workflows
- Transfer and disposal processes

---

## Lookup Value Categories

### 1. Asset Categories

**Purpose**: Classifies assets into IPSAS 17-compliant Property, Plant & Equipment categories.

**Examples**:
- Information Technology Assets (ITA)
- Furniture and Fittings (FRN)
- Motor Vehicles (VEH)
- Buildings and Structures (BLD)
- Land (LND)
- Office Equipment (OFE)
- Library Books (LIB)

**Application Impact**:
- **Asset ID Generation**: Category code appears in Asset ID format (e.g., FHC-ABJ01-**ITA**-2025-0001)
- **Depreciation**: Different categories have different useful life and depreciation rates
- **Reports**: IPSAS PPE Schedule groups assets by category
- **Approval Workflows**: Some categories may require additional approvals
- **QR Code**: Division code derived from category appears on QR labels

**Database Tables Affected**:
- `assets.category_id` (foreign key)
- `asset_categories` (master table)
- `depreciation_schedules` (grouped by category)
- `reports_ipsas_ppe` (aggregated by category)

**Cascading Effects of Changes**:
- **Adding a Category**: 
  - Update asset creation form dropdowns
  - Define depreciation rules for new category
  - Update report templates
  - Train users on new classification
- **Editing a Category Name**: 
  - Updates appear in all assets using that category
  - Reports reflect new name
  - Historical data maintains integrity through ID reference
- **Deleting a Category**: 
  - **BLOCKED** if any assets use it
  - Requires reassigning assets to different category first
  - Affects historical reports if deleted improperly

---

### 2. States

**Purpose**: Geographic location tracking at the state level for Federal High Court divisions.

**Examples**:
- Abuja (Federal Capital Territory)
- Lagos
- Kano
- Rivers
- Enugu
- All 36 Nigerian states + FCT

**Application Impact**:
- **Asset Location Tracking**: Primary geographic identifier
- **LGA Filtering**: Parent value for Local Government Area selection
- **Division Assignment**: Determines which court division manages the asset
- **Transfer Workflows**: Validates inter-state transfers
- **Reports**: Geographic distribution analysis and regional summaries

**Database Tables Affected**:
- `assets.state_id` (foreign key)
- `states` (master table)
- `local_government_areas.state_id` (parent-child relationship)
- `facilities.state_id` (location hierarchy)
- `transfers` (origin/destination tracking)

**Cascading Effects of Changes**:
- **Adding a State**: 
  - Requires adding corresponding LGAs
  - Update facility assignments
  - Enable new division registrations
- **Editing State Name**: 
  - Updates all assets, facilities, and LGAs
  - Affects geographic reports
- **Deleting a State**: 
  - **BLOCKED** if any assets, facilities, or LGAs reference it
  - Requires comprehensive data migration

---

### 3. Local Government Areas (LGAs)

**Purpose**: Second-level geographic subdivision for precise asset location.

**Examples**:
- Lagos: Ikeja, Lagos Island, Surulere, etc. (20 LGAs)
- Abuja: Municipal Area Council, Bwari, Gwagwalada, etc. (6 Area Councils)
- Kano: Kano Municipal, Fagge, Nassarawa, etc. (44 LGAs)

**Application Impact**:
- **Detailed Location**: Provides city/district-level precision
- **Facility Assignment**: Links assets to specific court facilities
- **Regional Analysis**: Enables sub-state reporting
- **Transfer Logistics**: Helps plan asset movements within states

**Database Tables Affected**:
- `assets.lga_id` (foreign key)
- `local_government_areas` (master table with `state_id` parent)
- `facilities.lga_id` (location hierarchy)

**Hierarchical Relationship**:
```
State (Parent)
  └── LGA (Child)
       └── Facility (Grandchild)
            └── Asset (Great-grandchild)
```

**Cascading Effects of Changes**:
- **Adding an LGA**: 
  - Must belong to existing state
  - Enables more precise asset tracking
  - Update facility dropdown options
- **Editing LGA Name**: 
  - Updates all associated assets and facilities
- **Deleting an LGA**: 
  - **BLOCKED** if any assets or facilities reference it
  - May affect transfer records

---

### 4. Facilities

**Purpose**: Identifies specific Federal High Court buildings, courtrooms, and administrative offices where assets are physically located.

**Examples**:
- Abuja High Court Complex - Main Building
- Lagos Division - Ikoyi Registry
- Port Harcourt Division - Courtroom 3
- Kano High Court - Administrative Block
- Enugu Division - Judges' Chambers

**Application Impact**:
- **Physical Location**: Tracks exactly where each asset is situated
- **Custodian Assignment**: Links assets to responsible officers at specific locations
- **Verification Exercises**: Defines inspection routes and schedules
- **Transfer Management**: Records asset movements between facilities
- **Security**: Enables facility-level access control

**Database Tables Affected**:
- `assets.facility_id` (foreign key)
- `facilities` (master table with state_id, lga_id)
- `verification_exercises.facility_id` (scope definition)
- `transfers.from_facility_id, to_facility_id` (movement tracking)
- `custodians.facility_id` (assignment scope)

**Cascading Effects of Changes**:
- **Adding a Facility**: 
  - Must belong to existing LGA and State
  - Create custodian assignments
  - Update verification schedules
  - Enable asset transfers to new location
- **Editing Facility Name/Details**: 
  - Updates all associated assets
  - Affects location-based reports
  - May require updating building signage
- **Deleting a Facility**: 
  - **BLOCKED** if any assets assigned to it
  - Requires transferring all assets first
  - May affect historical transfer records

---

### 5. Custodians

**Purpose**: Identifies individual officers or departments responsible for asset custody, care, and daily management.

**Examples**:
- Chief Registrar's Office
- Court 1 - Presiding Judge
- ICT Department - Systems Administrator
- Finance Department - Accountant General
- Registry - Head of Registry
- Security Department - Chief Security Officer

**Application Impact**:
- **Accountability**: Assigns clear responsibility for asset care
- **Verification**: Identifies who must confirm asset presence and condition
- **Transfer Authorization**: Custodian approval required for transfers
- **Loss/Damage Reporting**: Custodian must report and explain incidents
- **Asset Handover**: Facilitates proper handover during staff changes

**Database Tables Affected**:
- `assets.custodian_id` (foreign key)
- `custodians` (master table with user_id, facility_id)
- `transfers.from_custodian_id, to_custodian_id` (handover tracking)
- `verification_exceptions.custodian_id` (accountability for issues)
- `asset_issues.reported_by` (incident responsibility)

**Cascading Effects of Changes**:
- **Adding a Custodian**: 
  - Link to user account
  - Assign to facility
  - Grant appropriate access permissions
  - Enable asset assignments
- **Editing Custodian Details**: 
  - Updates all assets under their care
  - May trigger notification to affected staff
  - Affects verification assignment lists
- **Deleting/Deactivating a Custodian**: 
  - **BLOCKED** if any active assets assigned
  - Requires transferring custody first
  - Historical records remain intact
  - May trigger automatic notifications to supervisor

---

## Data Flow and Relationships

### Asset Creation Flow
```
1. User clicks "Create Asset" → Opens modal
2. System loads dropdown options from lookup values:
   - Asset Categories
   - States
3. User selects State → System filters LGAs for selected state
4. User selects LGA → System filters Facilities for selected LGA
5. User selects Facility → System filters Custodians for selected facility
6. User completes form → System validates all lookup value references
7. Asset created with foreign keys to lookup value tables
8. Asset ID generated using category code from selected category
```

### Search and Filter Flow
```
1. User accesses Asset Register
2. Filter dropdowns populated from lookup values:
   - Categories (from asset_categories)
   - States (from states)
   - LGAs (filtered by selected state)
   - Facilities (filtered by selected LGA)
   - Custodians (all active)
3. User applies filters → System queries assets WHERE foreign keys match
4. Results displayed with lookup value names (JOINed from master tables)
```

### Report Generation Flow
```
1. User generates IPSAS PPE Schedule
2. System queries assets grouped by category_id
3. JOINs asset_categories to get category names
4. Aggregates acquisition_cost by category
5. Displays: Category Name | Opening Balance | Additions | Disposals | Closing Balance
6. Changes to category names instantly reflect in reports
```

---

## Database Schema Relationships

### Foreign Key Constraints

All assets reference lookup values through foreign keys with **ON DELETE RESTRICT**:

```sql
-- Asset Table Foreign Keys
ALTER TABLE assets
  ADD CONSTRAINT fk_assets_category 
    FOREIGN KEY (category_id) 
    REFERENCES asset_categories(id) 
    ON DELETE RESTRICT,
  
  ADD CONSTRAINT fk_assets_state 
    FOREIGN KEY (state_id) 
    REFERENCES states(id) 
    ON DELETE RESTRICT,
  
  ADD CONSTRAINT fk_assets_lga 
    FOREIGN KEY (lga_id) 
    REFERENCES local_government_areas(id) 
    ON DELETE RESTRICT,
  
  ADD CONSTRAINT fk_assets_facility 
    FOREIGN KEY (facility_id) 
    REFERENCES facilities(id) 
    ON DELETE RESTRICT,
  
  ADD CONSTRAINT fk_assets_custodian 
    FOREIGN KEY (custodian_id) 
    REFERENCES custodians(id) 
    ON DELETE RESTRICT;
```

**ON DELETE RESTRICT** ensures:
- Cannot delete a lookup value if any asset references it
- Data integrity maintained
- Prevents orphaned records
- Forces proper data migration before deletion

---

## System-Wide Impact Examples

### Example 1: Adding a New Asset Category

**Scenario**: Federal High Court acquires medical equipment for the first time. Admin needs to add "Medical Equipment (MED)" category.

**Steps in Admin Panel**:
1. Navigate to Admin > Lookup Values > Asset Categories
2. Click "Add Category"
3. Enter:
   - Code: MED
   - Name: Medical Equipment
   - Description: Medical devices and healthcare equipment
   - Useful Life: 8 years
   - Depreciation Rate: 12.5%
4. Click "Save"

**System Changes**:
- New category appears in asset creation form dropdown
- Asset Officer can now create assets with category "Medical Equipment"
- Asset IDs will include MED code: FHC-ABJ01-**MED**-2025-0001
- Depreciation module automatically applies 8-year useful life
- IPSAS PPE Schedule adds new row for Medical Equipment category
- Reports include new category in filters and breakdowns

**Affected Users**:
- Asset Officers: Can now classify medical equipment properly
- Finance Officers: See new category in financial reports
- Verification Officers: Include medical equipment in verification exercises
- Report viewers: Medical equipment appears as separate line item

---

### Example 2: Deleting a Facility

**Scenario**: Lagos Division - Old Registry facility is permanently closed. Admin wants to delete it.

**Steps in Admin Panel**:
1. Navigate to Admin > Lookup Values > Facilities
2. Find "Lagos Division - Old Registry"
3. Click "Delete"

**System Response**:
- System checks: Are any assets assigned to this facility?
- **If YES** (e.g., 45 assets still assigned):
  - **ERROR**: "Cannot delete facility. 45 assets are still assigned to this location."
  - Provides link to: "View Assets at This Facility"
  - Admin must transfer all 45 assets to other facilities first
- **If NO** (0 assets assigned):
  - Confirmation dialog: "Are you sure? This will permanently delete the facility."
  - Upon confirmation, facility deleted
  - Historical records (transfers, verifications) retain facility name for audit trail

**Required Pre-Deletion Actions**:
1. Generate report of all assets at Old Registry
2. Initiate bulk transfer to new facility (e.g., "Lagos Division - New Complex")
3. Obtain approval for transfers
4. Update custodian assignments
5. Verify all assets physically moved
6. Confirm 0 assets remain at old facility
7. Delete facility from lookup values

**Post-Deletion Impact**:
- Old Registry no longer appears in facility dropdown for new assets
- Historical asset records show original facility name
- Transfer records show movement from old to new facility
- Verification exercises exclude old facility going forward

---

### Example 3: Editing a State Name

**Scenario**: FCT name standardization - changing "Federal Capital Territory" to "Abuja (FCT)" for clarity.

**Steps in Admin Panel**:
1. Navigate to Admin > Lookup Values > States
2. Find "Federal Capital Territory"
3. Click "Edit"
4. Change name to: "Abuja (FCT)"
5. Click "Save"

**Immediate System-Wide Changes**:
- All 5,342 assets with state = "Federal Capital Territory" now show "Abuja (FCT)"
- Asset Register filter dropdown displays "Abuja (FCT)"
- Asset details pages show updated state name
- Reports automatically use new name
- Export files (CSV, PDF) reflect new name
- No data loss - change is instant across entire system via foreign key reference

**What's Preserved**:
- All asset IDs remain unchanged (FHC-**ABJ01**-ITA-2025-0001)
- Foreign key relationships intact
- Audit logs record the name change
- Historical transaction records unaffected

---

## CRUD Operations for Lookup Values

### Create (Add New Lookup Value)

**Permission Required**: Super Admin only

**Process**:
1. Click "Add [Category/State/LGA/Facility/Custodian]"
2. Fill required fields in modal dialog
3. System validates:
   - No duplicate codes/names
   - Parent relationship exists (for LGA, Facility, Custodian)
   - Required fields completed
4. Click "Save"
5. New value immediately available system-wide

**Validation Rules**:
- **Categories**: Unique code, unique name, valid depreciation rate
- **States**: Unique name
- **LGAs**: Must belong to existing state, unique name within state
- **Facilities**: Must belong to existing LGA, unique name within LGA
- **Custodians**: Must link to valid user and facility

---

### Read (View Lookup Values)

**Permission Required**: All users can view, only admins can edit

**Features**:
- Search/filter within each category
- View count of associated assets
- See creation date and last modified date
- Export to CSV for analysis
- Sort by name, code, date, usage count

---

### Update (Edit Existing Lookup Value)

**Permission Required**: Super Admin only

**Safe to Edit**:
- Display names (Category name, State name, etc.)
- Descriptions
- Depreciation rates (applies to future calculations only)
- Facility addresses
- Custodian contact information

**Dangerous to Edit**:
- Codes (used in Asset ID generation - **DO NOT CHANGE**)
- Parent relationships (State for LGA, etc. - may orphan records)

**Process**:
1. Click "Edit" on lookup value row
2. Modify fields in modal
3. System validates changes
4. Click "Update"
5. Changes propagate instantly across all referencing records

**Audit Trail**:
- System logs: Who edited, what changed, when
- Maintains history for compliance

---

### Delete (Remove Lookup Value)

**Permission Required**: Super Admin only

**Strict Constraints**:
- **CANNOT DELETE** if any asset references the value
- **CANNOT DELETE** if any historical transaction references it
- **CANNOT DELETE** parent values with child dependencies

**Safe Deletion Process**:
1. Check reference count: "Used by X assets"
2. If X > 0:
   - Provide "View Assets" link
   - Bulk reassign assets to alternative value
   - Verify 0 references remain
3. Click "Delete"
4. Confirm deletion in dialog
5. Value removed (may be soft-deleted for audit trail)

**Soft Delete Option**:
- Mark as "Inactive" instead of hard delete
- Preserves historical data integrity
- Hides from dropdowns for new entries
- Remains visible in existing asset records

---

## Best Practices for Lookup Value Management

### 1. Planning Before Creation
- **Standardize Naming**: Use consistent conventions (e.g., "Lagos Division - Main Building" not "Lagos main bldg")
- **Use Codes Carefully**: Codes appear in Asset IDs - choose short, meaningful codes
- **Think Long-Term**: Lookup values should be stable; frequent changes confuse users

### 2. Data Migration Strategy
- **Never Delete in Use**: Always reassign assets first
- **Communicate Changes**: Notify users before major lookup value changes
- **Test in Staging**: Try changes in test environment first

### 3. Governance
- **Single Source of Truth**: Only Super Admin should modify lookup values
- **Change Request Process**: Require written justification for new categories/facilities
- **Regular Review**: Quarterly audit of unused or duplicate lookup values

### 4. User Training
- **Educate on Impact**: Users should understand how categories affect depreciation
- **Provide Guidance**: Create documentation on when to use each category
- **Enforce Standards**: Asset Officers should follow classification guidelines

---

## Technical Implementation Details

### API Endpoints

```typescript
// Fetch all categories
GET /api/lookup-values/categories
Response: [{ id, code, name, description, useful_life, depreciation_rate }]

// Fetch LGAs filtered by state
GET /api/lookup-values/lgas?state_id=5
Response: [{ id, name, state_id, state_name }]

// Fetch facilities filtered by LGA
GET /api/lookup-values/facilities?lga_id=12
Response: [{ id, name, address, lga_id, lga_name, state_id, state_name }]

// Create new category (Admin only)
POST /api/lookup-values/categories
Body: { code, name, description, useful_life, depreciation_rate }
Response: { success, category_id }

// Update category (Admin only)
PUT /api/lookup-values/categories/:id
Body: { name, description, useful_life, depreciation_rate }
Response: { success }

// Delete category (Admin only, with validation)
DELETE /api/lookup-values/categories/:id
Response: { success } OR { error: "Category in use by X assets" }
```

### Frontend Components

```typescript
// Dropdown with dependent filtering
<Select
  value={selectedState}
  onValueChange={(value) => {
    setSelectedState(value)
    loadLGAs(value) // Fetch child LGAs
  }}
>
  {states.map(state => (
    <SelectItem key={state.id} value={state.id}>
      {state.name}
    </SelectItem>
  ))}
</Select>

// Cascading dropdowns: State → LGA → Facility → Custodian
```

### Database Queries

```sql
-- Get all assets with lookup value names (efficient JOIN)
SELECT 
  a.id,
  a.asset_id,
  a.name,
  c.name AS category_name,
  s.name AS state_name,
  l.name AS lga_name,
  f.name AS facility_name,
  cu.name AS custodian_name
FROM assets a
  LEFT JOIN asset_categories c ON a.category_id = c.id
  LEFT JOIN states s ON a.state_id = s.id
  LEFT JOIN local_government_areas l ON a.lga_id = l.id
  LEFT JOIN facilities f ON a.facility_id = f.id
  LEFT JOIN custodians cu ON a.custodian_id = cu.id;

-- Check if category can be deleted
SELECT COUNT(*) AS asset_count
FROM assets
WHERE category_id = ?;
-- If asset_count > 0, prevent deletion
```

---

## Troubleshooting Common Issues

### Issue 1: "Cannot find LGA in dropdown"
**Cause**: LGA belongs to different state than selected
**Solution**: 
1. Check State selection first
2. LGAs filter by parent state
3. If LGA truly missing, admin must add it under correct state

### Issue 2: "Cannot delete facility - still has assets"
**Cause**: Assets still assigned to facility being deleted
**Solution**:
1. Admin panel shows "View Assets at This Facility" link
2. Initiate bulk transfer to alternative facility
3. Verify all assets transferred
4. Retry deletion

### Issue 3: "Asset ID shows wrong category code"
**Cause**: Category code changed after asset creation
**Solution**:
1. **NEVER change category codes** - they're embedded in Asset IDs
2. If absolutely necessary, regenerate Asset IDs (major operation)
3. Better: Create new category with correct code

### Issue 4: "Duplicate category names in dropdown"
**Cause**: Multiple categories with same display name but different IDs
**Solution**:
1. Audit asset_categories table for duplicates
2. Consolidate: Reassign assets from duplicate to primary
3. Delete duplicate entry
4. Enforce unique constraints on name field

---

## Security and Access Control

### Role-Based Access to Lookup Values

| Role | View | Create | Edit | Delete |
|------|------|--------|------|--------|
| Super Admin | ✅ | ✅ | ✅ | ✅ |
| Asset Officer | ✅ | ❌ | ❌ | ❌ |
| Finance Officer | ✅ | ❌ | ❌ | ❌ |
| Department Head | ✅ | ❌ | ❌ | ❌ |
| Verification Officer | ✅ | ❌ | ❌ | ❌ |

**Rationale**: Only Super Admin can modify lookup values to maintain data integrity and prevent unauthorized changes that could disrupt system-wide operations.

### Audit Logging

All lookup value changes are logged:
- **Who**: User ID and name
- **What**: Action (Create/Update/Delete) and affected table
- **When**: Timestamp
- **Details**: Old value → New value
- **Impact**: Number of affected assets

**Log Retention**: 7 years for compliance

---

## Performance Optimization

### Caching Strategy

Lookup values are cached aggressively because they change infrequently:
- **Client-side cache**: 1 hour TTL (time-to-live)
- **Server-side cache**: 24 hours TTL
- **Cache invalidation**: Triggered immediately on admin updates

**Benefits**:
- Faster dropdown population
- Reduced database queries
- Better user experience

### Database Indexing

```sql
-- Indexes for fast lookups
CREATE INDEX idx_lgas_state_id ON local_government_areas(state_id);
CREATE INDEX idx_facilities_lga_id ON facilities(lga_id);
CREATE INDEX idx_custodians_facility_id ON custodians(facility_id);
CREATE INDEX idx_assets_category_id ON assets(category_id);
CREATE INDEX idx_assets_facility_id ON assets(facility_id);
```

**Result**: Sub-millisecond query times even with thousands of assets

---

## Conclusion

The Lookup Values system is the **backbone** of FAMS data integrity. Every asset must reference standardized lookup values for categories, locations, and custodians. Changes to lookup values have **immediate, system-wide impact** on:

- Asset creation and editing
- Search and filtering
- Reports and analytics
- Transfer and disposal workflows
- Verification exercises
- Data export and import

**Key Takeaways**:
1. **Only Super Admin** should modify lookup values
2. **Never delete** lookup values with active references
3. **Plan carefully** before creating new values
4. **Communicate changes** to all users
5. **Maintain consistency** in naming and classification

Proper management of lookup values ensures FAMS remains accurate, compliant, and efficient across all Federal High Court divisions.
