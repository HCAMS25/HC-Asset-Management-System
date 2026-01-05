# Asset Bulk Upload System - Complete Overview

## System Architecture

The asset bulk upload system enables users to import multiple assets efficiently through category-specific CSV templates. The system ensures data accuracy by providing tailored templates for each asset category.

## Components

### 1. Template Generator (`lib/csv-template-generator.ts`)
- **Purpose**: Generate category-specific CSV templates with appropriate fields
- **Key Functions**:
  - `generateCategoryTemplate(category)`: Creates CSV template with common + category-specific fields
  - `getAvailableTemplates()`: Returns list of all supported categories
  - `getCategoryFieldDescriptions(category)`: Provides field descriptions for validation

### 2. CSV Parser (`lib/csv-parser.ts`)
- **Purpose**: Parse and validate uploaded CSV files
- **Features**:
  - Validates all required fields
  - Extracts category-specific attributes dynamically
  - Returns structured ParseResult with data, errors, and warnings
  - Validates IPSAS 17 compliance (depreciation_start_date = acquisition_date)

### 3. Bulk Upload Modal (`components/asset-register/bulk-upload-modal.tsx`)
- **Purpose**: User interface for category selection and file upload
- **Features**:
  - Category dropdown with all asset categories
  - Download category-specific template button
  - Drag-and-drop file upload
  - Real-time file processing and validation

### 4. Bulk Upload Preview (`components/asset-register/bulk-upload-preview.tsx`)
- **Purpose**: Display parsed data with validation results
- **Features**:
  - Expandable table showing all common fields
  - Dynamic category-specific columns
  - Error and warning indicators
  - Success/failure summary statistics

### 5. Bulk Upload API (`app/api/assets/bulk-upload/route.ts`)
- **Purpose**: Process and persist uploaded assets
- **Features**:
  - Validates asset data against schema
  - Generates unique asset IDs
  - Separates common fields from category-specific attributes
  - Returns detailed success/error responses

## Supported Asset Categories

Each category has its own template with specific required fields:

### 1. **Land**
   - Common fields + total_area_sqm, land_use_type, survey_plan_ref, boundary_status

### 2. **Buildings**
   - Common fields + land_size_sqm, building_type, number_of_floors, construction_year

### 3. **Vehicles**
   - Common fields + chassis_number, registration_number, engine_type, fuel_type

### 4. **Furniture**
   - Common fields + material, quantity, upholstery_condition

### 5. **IT Equipment**
   - Common fields + serial_number, brand, model, processor

### 6. **Machinery**
   - Common fields + serial_number, manufacturer, model_number, power_rating, installation_date

## Common Required Fields (All Categories)

1. **Identification**:
   - asset_name
   - category (auto-filled)
   - description

2. **Financial Information**:
   - acquisition_cost
   - acquisition_cost_basis
   - acquisition_date
   - acquisition_date_basis
   - depreciation_start_date (must equal acquisition_date)
   - depreciation_method
   - useful_life_years
   - residual_value

3. **Location Hierarchy**:
   - context_node (Division/Department)
   - premises
   - building (optional)
   - floor (optional)
   - room (optional)

4. **Management**:
   - custodian
   - condition
   - status

## User Workflow

1. **Select Category**
   - User chooses asset category from dropdown (e.g., "Vehicles")
   - System displays info about category-specific fields

2. **Download Template**
   - User clicks "Download Template" button
   - System generates CSV with:
     - All common required fields
     - Category-specific fields
     - 2-3 example rows with realistic data
   - File downloaded as `asset-upload-template-vehicles.csv`

3. **Fill Template**
   - User opens CSV in Excel/Google Sheets
   - Fills in asset data following examples
   - Ensures all required fields are completed

4. **Upload Completed Template**
   - User drags and drops or browses for the filled CSV file
   - System parses and validates the file
   - Real-time feedback shows validation results

5. **Review Preview**
   - System displays parsed data in table format
   - Shows all common fields + category-specific columns
   - Highlights errors (red) and warnings (yellow)
   - Displays summary: X valid assets, Y errors

6. **Import Assets**
   - User clicks "Import X Assets" button (disabled if errors exist)
   - System POSTs to API: `/api/assets/bulk-upload`
   - API validates, generates IDs, and persists assets
   - Success message shows imported count
   - User redirected to asset register

## Validation Rules

### Required Field Validation
- All common fields must be present
- Category-specific fields must match selected category
- Empty values in required fields trigger errors

### Format Validation
- **Dates**: YYYY-MM-DD format (e.g., 2023-01-15)
- **Numbers**: Valid numeric format (e.g., 150000, 10.5)
- **Enums**: Must match predefined values (e.g., "Straight-Line" for depreciation_method)

### Business Rule Validation
- **IPSAS 17 Compliance**: depreciation_start_date must equal acquisition_date
- **Useful Life**: Must be greater than 0
- **Residual Value**: Must be less than acquisition_cost
- **Category Match**: All rows must belong to the same category

### Location Validation
- context_node must exist in system
- premises must exist under selected context_node
- building, floor, room are optional but must be valid if provided

## Error Handling

### Upload Errors
- **Format Error**: "Failed to parse file. Please check the format."
- **Missing Columns**: "Required column 'asset_name' not found"
- **Empty File**: "File contains no data rows"

### Validation Errors
- Row-specific errors with messages
- Error count prevents import until resolved
- Examples:
  - "Row 5: acquisition_cost is required"
  - "Row 8: depreciation_start_date must equal acquisition_date"

### API Errors
- Network errors with retry option
- Server errors with detailed messages
- Partial success handling (some rows imported, some failed)

## Best Practices

### Template Management
1. Always download fresh template before new upload
2. Keep category-consistent (don't mix categories in one file)
3. Use example rows as reference
4. Save working templates for reuse

### Data Entry
1. Fill all required fields
2. Use consistent date format (YYYY-MM-DD)
3. Validate data in Excel before upload
4. Keep file size under 1000 rows per upload

### Error Resolution
1. Review all errors before attempting to fix
2. Fix errors in Excel, then re-upload
3. Use warnings as improvement suggestions
4. Contact admin for location/custodian issues

## API Integration

### Endpoint: POST `/api/assets/bulk-upload`

**Request Body**:
```json
{
  "assets": [
    {
      "asset_name": "Toyota Hilux 2022",
      "category": "Vehicles",
      "acquisition_cost": 25000000,
      // ... other common fields
      "attributes": {
        "chassis_number": "JTFDE626500123456",
        "registration_number": "FG-001-LAG",
        "engine_type": "2.8L Diesel",
        "fuel_type": "Diesel"
      }
    }
  ]
}
```

**Response (Success)**:
```json
{
  "success": true,
  "imported": 25,
  "failed": 0,
  "assets": [/* array of created assets */]
}
```

**Response (Partial Failure)**:
```json
{
  "success": false,
  "imported": 20,
  "failed": 5,
  "errors": [
    { "row": 3, "message": "Invalid acquisition_date format" },
    { "row": 7, "message": "Custodian 'John Smith' not found" }
  ]
}
```

## File Structure

```
/lib
  ├── csv-template-generator.ts    # Template generation logic
  ├── csv-parser.ts                 # CSV parsing and validation
  └── validation.ts                 # Schema definitions

/components/asset-register
  ├── bulk-upload-modal.tsx         # Upload UI component
  └── bulk-upload-preview.tsx       # Preview table component

/app/api/assets
  └── bulk-upload/route.ts          # API endpoint

/docs
  ├── BULK_UPLOAD_SYSTEM_OVERVIEW.md        # This file
  ├── CATEGORY_SPECIFIC_BULK_UPLOAD_GUIDE.md # Category guide
  ├── BULK_UPLOAD_USER_GUIDE.md              # User instructions
  └── BULK_UPLOAD_QUICK_REFERENCE.md         # Quick reference
```

## Future Enhancements

### Phase 1 (Immediate)
- [ ] Add Excel (.xlsx) direct parsing (currently converts to CSV)
- [ ] Implement batch upload (multiple files at once)
- [ ] Add upload history/audit log

### Phase 2 (Short-term)
- [ ] Add data mapping wizard for custom formats
- [ ] Implement duplicate detection
- [ ] Add bulk edit capability for uploaded assets

### Phase 3 (Long-term)
- [ ] Support for asset images/attachments in bulk upload
- [ ] Integration with external asset databases
- [ ] Scheduled/automated imports

## Testing Checklist

### Template Generation
- [ ] All 6 categories generate valid templates
- [ ] Example rows contain realistic data
- [ ] All required fields are included
- [ ] Category-specific fields are correct

### Upload & Parsing
- [ ] CSV files parse correctly
- [ ] Excel files convert and parse correctly
- [ ] Validation catches missing fields
- [ ] IPSAS 17 compliance is enforced

### Preview & Submission
- [ ] Preview displays all columns correctly
- [ ] Category-specific columns appear dynamically
- [ ] Errors prevent submission
- [ ] Warnings allow submission

### API Integration
- [ ] Assets created with correct IDs
- [ ] Category-specific attributes stored properly
- [ ] Location hierarchy validated
- [ ] Error responses provide actionable feedback

## Troubleshooting

### "Template download not working"
- Ensure category is selected
- Check browser popup blocker settings
- Try different browser

### "File upload fails immediately"
- Verify file format is CSV or Excel
- Check file is not corrupted
- Ensure file size is reasonable (<10MB)

### "All rows show errors"
- Verify you used the correct category template
- Check date format is YYYY-MM-DD
- Ensure no special characters in field values

### "Import succeeds but assets don't appear"
- Refresh the asset register page
- Check filters are not hiding new assets
- Verify user has permission to view created assets

## Support

For technical issues or questions:
- Review documentation in `/docs` folder
- Check validation error messages carefully
- Contact system administrator for location/user setup issues
- Report bugs with sample CSV file attached

---

**Document Version**: 1.0  
**Last Updated**: 2025-01-23  
**Maintained By**: Development Team
