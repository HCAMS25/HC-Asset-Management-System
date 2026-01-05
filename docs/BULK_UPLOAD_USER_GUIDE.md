# Asset Bulk Upload Template - User Guide

## Table of Contents
1. [Overview](#overview)
2. [Downloading the Template](#downloading-the-template)
3. [Category-Specific Templates](#category-specific-templates)
4. [Template Field Descriptions](#template-field-descriptions)
5. [Step-by-Step Instructions](#step-by-step-instructions)
6. [Field Validation Rules](#field-validation-rules)
7. [Upload Process](#upload-process)
8. [Common Errors & Troubleshooting](#common-errors--troubleshooting)
9. [Examples](#examples)

---

## Overview

The Asset Bulk Upload feature allows you to register multiple assets simultaneously by importing data from an Excel/CSV file. This is ideal for:

- **Initial system setup**: Importing existing asset inventories
- **Batch acquisitions**: Adding multiple new assets at once
- **Data migration**: Transferring asset data from other systems
- **Annual updates**: Bulk updating asset information

**Benefits:**
- Save time by registering hundreds of assets in minutes
- Reduce manual data entry errors
- Ensure data consistency across multiple assets
- Validate all data before committing to the system

**NEW**: Category-specific templates ensure you capture all required fields for each asset type!

---

## Downloading the Template

### From Asset Register Page

1. Navigate to **Asset Register** from the main navigation menu
2. Click the **"Bulk Upload"** button (located next to "Add New Asset")
3. **Select Asset Category** from the dropdown (e.g., "Vehicles", "IT Equipment")
4. Click **"Download Template"** to get the category-specific template
5. The template file `asset-upload-template-[category].csv` will download to your computer

### Why Category-Specific Templates?

Each asset category has unique attributes that need to be captured:
- **Vehicles** need chassis numbers and registration details
- **Buildings** require construction year and floor information
- **IT Equipment** needs serial numbers and specifications
- **Land** requires area measurements and survey references

By selecting your category first, you get a template with ALL the right fields for that asset type.

---

## Category-Specific Templates

### Available Categories

The system provides specialized templates for:

1. **Land** - Plots, parcels, and land holdings
2. **Buildings** - Structures, facilities, and constructions
3. **Vehicles** - Cars, trucks, motorcycles, and other transport
4. **Furniture** - Office furniture, fixtures, and fittings
5. **IT Equipment** - Computers, printers, servers, and peripherals
6. **Machinery** - Industrial equipment, generators, and tools

### Template Contents

Each template includes:
- **Common required fields** - Standard fields for all assets
- **Category-specific fields** - Unique fields for that category
- **2-3 example rows** - Realistic sample data showing proper format
- **Field descriptions** - Guidance on what each field requires

**For detailed category-specific field requirements, see**: [Category-Specific Bulk Upload Guide](./CATEGORY_SPECIFIC_BULK_UPLOAD_GUIDE.md)

---

## Template Field Descriptions

### Required Fields (*)

These fields MUST be filled for every asset. Empty values will cause validation errors.

| Field Name | Description | Example |
|------------|-------------|---------|
| **asset_name*** | Full descriptive name of the asset | "Dell Latitude 7420 Laptop" |
| **category*** | Asset category (must match system categories) | "IT Equipment", "Furniture", "Vehicle" |
| **sub_category** | More specific classification | "Laptops", "Office Chairs", "Sedan" |
| **acquisition_cost*** | Purchase price in currency (numbers only) | "150000" (₦150,000.00) |
| **acquisition_date*** | Date asset was acquired (YYYY-MM-DD) | "2024-01-15" |
| **acquisition_basis*** | How cost was determined | "Invoice", "Market Value", "Donation" |
| **useful_life_years*** | Expected lifespan in years | "5" |
| **residual_value** | Estimated salvage value at end of life | "10000" |
| **depreciation_start_date*** | When depreciation begins (YYYY-MM-DD) | "2024-01-15" |
| **depreciation_basis*** | Method of depreciation | "Straight Line", "Reducing Balance" |
| **status*** | Current operational status | "Active", "In Storage", "Under Repair" |

### Location Fields (*)

Location is mandatory and follows a hierarchical structure.

| Field Name | Description | Example |
|------------|-------------|---------|
| **context_node*** | Division/Department (Level 1) | "Court of Appeal Lagos" |
| **premises*** | Specific location/facility (Level 2) | "Main Court Building" |
| **building** | Building name if applicable | "Administrative Block" |
| **floor** | Floor/level if applicable | "3rd Floor" |
| **room** | Specific room number/name | "Room 305" |

**Note**: At minimum, you must provide `context_node` and `premises`.

### Custodian Fields (*)

| Field Name | Description | Example |
|------------|-------------|---------|
| **custodian_id** | Employee ID of responsible person | "EMP-001" |
| **custodian_name*** | Full name of custodian | "John Adebayo" |
| **custodian_email** | Email address for notifications | "john.adebayo@judiciary.gov.ng" |
| **custodian_phone** | Contact phone number | "+2348012345678" |

### Optional Fields

| Field Name | Description | Example |
|------------|-------------|---------|
| **description** | Additional details about the asset | "Core i7, 16GB RAM, 512GB SSD" |
| **serial_number** | Manufacturer serial number | "SN123456789" |
| **model** | Model number/name | "Latitude 7420" |
| **manufacturer** | Company that made the asset | "Dell Technologies" |
| **supplier** | Where purchased from | "Computer Warehouse Ltd" |
| **warranty_expiry** | Warranty end date (YYYY-MM-DD) | "2027-01-15" |
| **condition*** | Physical condition | "Excellent", "Good", "Fair", "Poor" |
| **funding_source** | Budget source | "Capital Budget 2024" |
| **purchase_order** | PO reference number | "PO-2024-0123" |
| **invoice_number** | Invoice reference | "INV-45678" |
| **barcode** | Existing barcode (if migrating data) | "BC123456789" |

### Category-Specific Fields

Each asset category has additional required or optional fields. These are automatically included in your category-specific template:

#### Land Assets
- `total_area_sqm` - Total land area in square meters
- `land_use_type` - Designated use (Commercial, Residential, etc.)
- `survey_plan_ref` - Survey plan reference number
- `boundary_status` - Boundary status (Fenced, Surveyed, etc.)

#### Building Assets
- `land_size_sqm` - Land area occupied
- `building_type` - Type of structure
- `number_of_floors` - Total floors/stories
- `construction_year` - Year built

#### Vehicle Assets
- `chassis_number` - Vehicle chassis/VIN number
- `registration_number` - License plate number
- `engine_type` - Engine specification
- `fuel_type` - Fuel type (Petrol, Diesel, etc.)

#### Furniture Assets
- `material` - Primary material
- `quantity` - Number of units
- `upholstery_condition` - Condition of covering

#### IT Equipment
- `serial_number` - Manufacturer serial number
- `brand` - Brand/manufacturer name
- `model` - Model number/name
- `processor` - CPU specification (for computers)

#### Machinery
- `serial_number` - Equipment serial number
- `manufacturer` - Manufacturer name
- `model_number` - Model designation
- `power_rating` - Power capacity
- `installation_date` - Date installed

---

## Step-by-Step Instructions

### Step 1: Select Your Category

1. **Choose the asset category** you want to upload (e.g., "Vehicles")
2. **Important**: All assets in one upload file must be the same category
3. **Download** the category-specific template for that type

### Step 2: Prepare Your Data

1. **Gather asset information** from purchase orders, invoices, inventory lists
2. **Open the template** in Excel or Google Sheets
3. **Review the example rows** (rows 2-4) to understand the format
4. **Delete or keep examples** - you can keep them as reference or delete them

### Step 3: Fill In Asset Data

**Best Practices:**

- **One asset per row**: Each row represents a single asset
- **Consistent formatting**: Use the same date format (YYYY-MM-DD) throughout
- **No special characters**: Avoid symbols in numeric fields (use `150000` not `₦150,000.00`)
- **Match system values**: Categories, statuses must match exactly (see validation rules below)
- **Complete required fields first**: Ensure all mandatory columns have data
- **Double-check locations**: Verify division/premises names are correct

**Column-by-Column Tips:**

1. **Asset Name**: Be descriptive but concise
   - ✅ Good: "HP LaserJet Pro M404dn Printer"
   - ❌ Bad: "Printer"

2. **Category**: Must be one of the system categories
   - IT Equipment, Furniture, Vehicles, Buildings, Land, Equipment, Other

3. **Dates**: Always use YYYY-MM-DD format
   - ✅ Good: "2024-01-15"
   - ❌ Bad: "15/01/2024", "Jan 15, 2024"

4. **Costs**: Numbers only, no currency symbols or commas
   - ✅ Good: "150000"
   - ❌ Bad: "₦150,000.00", "150,000"

5. **Location**: Must exist in the system hierarchy
   - First, select the Context Node (Division)
   - Then select the Premises under that division
   - Optionally add Building, Floor, Room

**Category-Specific Fields:**

- Fill in all category-specific required fields (marked with * in template)
- Refer to example rows for proper format
- Leave optional category fields blank if not applicable
- See [Category-Specific Guide](./CATEGORY_SPECIFIC_BULK_UPLOAD_GUIDE.md) for detailed field explanations

---

## Field Validation Rules

### Category Options
Must be exactly one of:
- `IT Equipment`
- `Furniture`
- `Vehicles`
- `Buildings`
- `Land`
- `Equipment`
- `Other`

### Status Options
Must be exactly one of:
- `Active`
- `In Storage`
- `Under Repair`
- `Disposed`
- `Missing`

### Condition Options
Must be exactly one of:
- `Excellent`
- `Good`
- `Fair`
- `Poor`
- `Damaged`

### Acquisition Basis Options
- `Invoice`
- `Market Value`
- `Valuation`
- `Donation`
- `Transfer`

### Depreciation Basis Options
- `Straight Line`
- `Reducing Balance`
- `Sum of Years Digits`

### Date Format Rules
- **Format**: YYYY-MM-DD
- **Valid**: 2024-01-15, 2023-12-31
- **Invalid**: 15/01/2024, Jan 15 2024, 2024/01/15

### Numeric Field Rules
- **No currency symbols**: ₦, $, €
- **No thousand separators**: Remove commas (,)
- **No decimals**: Use whole numbers (150000 not 150000.00)
- **Positive numbers only**: No negative values

### IPSAS 17 Compliance
- **Depreciation start date MUST equal acquisition date**
- This ensures compliance with IPSAS 17 accounting standards
- The system will reject uploads where these dates differ

---

## Upload Process

### Step 1: Access Bulk Upload

1. Go to **Asset Register** page
2. Click **"Bulk Upload"** button
3. The bulk upload modal opens
4. **Select the same category** you used for the template
5. The system will validate your upload matches the selected category

### Step 2: Upload File

1. Click **"Choose File"** or drag and drop your CSV file
2. The system validates the file format
3. **Wait for validation** - this may take a few seconds for large files

### Step 3: Review Preview

After upload, you'll see:

- **Summary statistics**: Total rows, valid assets, errors
- **Preview table**: All common fields + category-specific columns
- **Validation results**: Any errors or warnings

**If there are errors:**
- Red highlighted rows indicate validation failures
- Click on error messages to see details
- Download the error report for reference
- Fix errors in your CSV file
- Re-upload the corrected file

**If validation passes:**
- Green checkmarks on all rows
- "All assets validated successfully" message
- Proceed to submission

### Step 4: Submit

1. Review the preview carefully
2. Click **"Upload Assets"** to commit
3. Wait for processing (do not close the window)
4. Success notification appears when complete
5. Assets are now visible in the Asset Register

---

## Common Errors & Troubleshooting

### Error: "Missing required field: asset_name"

**Cause**: One or more rows have empty required fields

**Solution**: 
- Open your CSV file
- Check the error report to see which row number
- Fill in all required fields marked with (*)
- Re-upload

---

### Error: "Invalid category: Computer"

**Cause**: Category value doesn't match system categories

**Solution**:
- Use exact category names: `IT Equipment` not `Computer` or `IT`
- Check capitalization and spelling
- Refer to the Category Options list above

---

### Error: "Invalid date format"

**Cause**: Date is not in YYYY-MM-DD format

**Solution**:
- Convert all dates to YYYY-MM-DD
- In Excel: Format cells as Text first, then enter date
- Do not use regional date formats (DD/MM/YYYY or MM/DD/YYYY)

---

### Error: "Depreciation start date must equal acquisition date"

**Cause**: IPSAS 17 compliance check failed

**Solution**:
- Set `depreciation_start_date` to the same value as `acquisition_date`
- Example: If acquired on 2024-01-15, depreciation must also start 2024-01-15

---

### Error: "Location not found: [location name]"

**Cause**: The location doesn't exist in the system hierarchy

**Solution**:
- Check the spelling of division/premises names
- Verify the location exists in the system (Admin → Location Management)
- Ask your system administrator to create the location if needed

---

### Error: "Invalid number format in acquisition_cost"

**Cause**: Non-numeric characters in a number field

**Solution**:
- Remove currency symbols: `150000` not `₦150,000`
- Remove commas: `150000` not `150,000`
- Remove decimals: `150000` not `150000.00`

---

### Error: "Category mismatch: expected Vehicles but found IT Equipment"

**Cause**: Assets in your file don't match the selected category

**Solution**:
- Ensure all rows have the same category
- Select the correct category in the upload modal
- Don't mix asset types in one upload file

---

### Error: "Missing required category field: chassis_number"

**Cause**: Category-specific required field is empty

**Solution**:
- Check which category fields are required for your asset type
- Refer to the [Category-Specific Guide](./CATEGORY_SPECIFIC_BULK_UPLOAD_GUIDE.md)
- Fill in all required fields for that category

---

### File Won't Upload

**Possible causes & solutions:**

1. **Wrong file format**
   - Ensure file is .csv, not .xlsx or .xls
   - Save As → CSV (Comma delimited)

2. **File too large**
   - Maximum 1000 assets per upload
   - Split into smaller files if needed

3. **Special characters in data**
   - Remove emojis, symbols, or unusual characters
   - Use only alphanumeric characters

4. **Encoding issues**
   - Save CSV with UTF-8 encoding
   - In Excel: Save As → CSV UTF-8

---

## Examples

### Example 1: IT Equipment Laptop

```csv
asset_name,category,acquisition_cost,acquisition_date,acquisition_basis,useful_life_years,depreciation_start_date,depreciation_basis,context_node,premises,custodian_name,status,condition
"Dell Latitude 7420 Laptop","IT Equipment","150000","2024-01-15","Invoice","5","2024-01-15","Straight Line","Court of Appeal Lagos","Main Court Building","John Adebayo","Active","Excellent"
```

### Example 2: Office Furniture with Location Details

```csv
asset_name,category,acquisition_cost,acquisition_date,acquisition_basis,useful_life_years,residual_value,depreciation_start_date,depreciation_basis,context_node,premises,building,floor,room,custodian_name,status,condition,serial_number
"Executive Office Desk","Furniture","85000","2023-06-10","Invoice","10","5000","2023-06-10","Straight Line","Federal High Court Abuja","Main Courthouse","Administrative Block","3rd Floor","Room 305","Sarah Okonkwo","Active","Good","DESK-2023-001"
```

### Example 3: Vehicle with Full Details

```csv
asset_name,category,sub_category,description,acquisition_cost,acquisition_date,acquisition_basis,useful_life_years,residual_value,depreciation_start_date,depreciation_basis,context_node,premises,custodian_name,custodian_email,status,condition,serial_number,model,manufacturer,warranty_expiry,chassis_number,registration_number,engine_type,fuel_type
"Toyota Hilux Pickup Truck","Vehicles","Pickup Trucks","4x4 Double Cabin, White","12500000","2024-03-20","Invoice","8","2500000","2024-03-20","Straight Line","Supreme Court Abuja","Supreme Court Complex","Transport Officer","transport@supremecourt.gov.ng","Active","Excellent","CHASSIS12345XYZ","Hilux 2024","Toyota","2027-03-20","VIN123456789","REG123456","V6","Diesel"
```

---

## Tips for Success

### Before Upload
1. **Test with small batch first**: Upload 5-10 assets to verify your format
2. **Keep a backup**: Save a copy of your original data
3. **Use the examples**: Refer to pre-filled rows in the template
4. **Validate locations**: Ensure divisions/premises exist in the system

### During Upload
1. **Don't close the window**: Wait for validation to complete
2. **Read error messages carefully**: They tell you exactly what's wrong
3. **Download error reports**: Keep them for troubleshooting
4. **Fix and retry**: Correct errors and re-upload immediately

### After Upload
1. **Verify in Asset Register**: Check that assets appear correctly
2. **Print QR codes**: Generate and print asset tags immediately
3. **Distribute to custodians**: Inform custodians of their assigned assets
4. **Keep CSV file**: Archive for future reference

---

## Frequently Asked Questions

**Q: Can I upload assets without serial numbers?**
A: Yes, serial numbers are optional. The system will generate unique asset IDs automatically.

**Q: What if I don't know the residual value?**
A: You can leave it blank or enter "0". The system will default to 0.

**Q: Can I update existing assets via bulk upload?**
A: No, bulk upload is for creating new assets only. Use individual asset editing for updates.

**Q: How many assets can I upload at once?**
A: The recommended maximum is 1000 assets per file for optimal performance.

**Q: What happens if my upload fails midway?**
A: No assets are created until validation passes completely. It's an all-or-nothing process.

**Q: Can I use this template for physical verification?**
A: No, physical verification uses a separate process. This template is for initial asset registration only.

---

## Getting Help

If you encounter issues not covered in this guide:

1. **Check System Status**: Ensure the application is online
2. **Contact System Administrator**: Email support@judiciary.gov.ng
3. **Provide Details**: Include the error message and your CSV file
4. **Check Documentation**: Refer to the main user manual

---

## Summary Checklist

Before uploading, ensure:

- [ ] Downloaded the latest **category-specific** template
- [ ] All assets in file are the **same category**
- [ ] Filled all **common** required fields (marked with *)
- [ ] Filled all **category-specific** required fields
- [ ] Used correct date format (YYYY-MM-DD)
- [ ] Removed currency symbols and commas from numbers
- [ ] Matched categories and statuses to system values
- [ ] Set depreciation start date = acquisition date
- [ ] Verified location names exist in the system
- [ ] Saved file as CSV format
- [ ] Tested with a small batch first

**You're now ready to perform bulk asset uploads successfully!**

---

## Additional Resources

- **[Category-Specific Bulk Upload Guide](./CATEGORY_SPECIFIC_BULK_UPLOAD_GUIDE.md)** - Detailed requirements for each category
- **[Bulk Upload System Overview](./BULK_UPLOAD_SYSTEM_OVERVIEW.md)** - Technical architecture and API details
- **[Quick Reference Card](./BULK_UPLOAD_QUICK_REFERENCE.md)** - One-page cheat sheet

---

*Document Version: 2.0*  
*Last Updated: January 2025*  
*System: Federal Asset Management System (FAMS)*
