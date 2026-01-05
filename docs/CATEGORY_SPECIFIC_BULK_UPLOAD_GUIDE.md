# Category-Specific Asset Bulk Upload Guide

## Overview

The Federal High Court Asset Management System now supports category-specific bulk upload templates. Each asset category has its own dedicated Excel template that includes both common asset fields and category-specific attributes.

## Available Categories

1. **Vehicle** - Motor vehicles, trucks, motorcycles
2. **Building** - Court buildings, residential quarters, office structures
3. **Land** - Plots, estates, undeveloped land
4. **Furniture** - Office furniture, courtroom fixtures
5. **IT Equipment** - Computers, servers, networking equipment
6. **Machinery** - Industrial equipment, generators, HVAC systems
7. **Office Equipment** - Printers, scanners, photocopiers

## How to Use Category-Specific Templates

### Step 1: Select Your Category

1. Navigate to **Asset Register** page
2. Click **Bulk Upload** button
3. **Select the asset category** from the dropdown menu
4. Click **Download Template** to get the category-specific Excel file

### Step 2: Fill in the Template

Each template contains:
- **Common Fields** (required for all categories)
- **Category-Specific Fields** (unique to that category)
- **Example Rows** showing proper data format

### Step 3: Upload and Validate

1. Fill in all required fields
2. Click **Choose File** and select your completed template
3. System validates data and shows preview
4. Review errors (if any) and correct them
5. Click **Confirm & Upload** to import

---

## Category-Specific Field Requirements

### 1. VEHICLE Category

**Additional Required Fields:**
- `chassis_number` - Vehicle chassis/VIN number
- `engine_number` - Engine identification number
- `registration_number` - License plate number
- `make` - Manufacturer (e.g., Toyota, Mercedes)
- `model` - Model name (e.g., Camry, E-Class)

**Optional Fields:**
- `year_of_manufacture` - Manufacturing year
- `fuel_type` - Petrol, Diesel, Electric
- `color` - Vehicle color

**Example:**
```
asset_name,category,chassis_number,engine_number,registration_number,make,model,acquisition_cost,...
Official Court Vehicle,Vehicle,JTDBU4EE7CJ012345,1NZ98765432,ABC-123-XY,Toyota,Camry,12500000,...
```

---

### 2. BUILDING Category

**Additional Required Fields:**
- `land_area_sqm` - Total plot area in square meters
- `built_up_area_sqm` - Covered area in square meters
- `number_of_floors` - Total floors including ground
- `plot_number` - Land registry plot number

**Optional Fields:**
- `year_of_construction` - Building completion year
- `roof_type` - Aluminum, Concrete, etc.
- `wall_type` - Block, Brick, etc.

**Example:**
```
asset_name,category,land_area_sqm,built_up_area_sqm,number_of_floors,plot_number,acquisition_cost,...
Court Complex Building,Building,5000,3500,4,LA/1234/2020,250000000,...
```

---

### 3. LAND Category

**Additional Required Fields:**
- `land_area_sqm` - Total area in square meters
- `plot_number` - Survey/registry plot number
- `land_title_type` - C of O, R of O, Lease, etc.

**Optional Fields:**
- `survey_number` - Official survey reference
- `land_use` - Residential, Commercial, Mixed
- `topography` - Flat, Sloped, Hilly

**Example:**
```
asset_name,category,land_area_sqm,plot_number,land_title_type,acquisition_cost,...
Court Premises Land,Land,10000,LA/5678/2019,Certificate of Occupancy,50000000,...
```

---

### 4. IT EQUIPMENT Category

**Additional Required Fields:**
- `processor` - CPU specification (e.g., Intel Core i7)
- `ram_gb` - RAM capacity in GB
- `storage_gb` - Hard drive/SSD capacity in GB
- `serial_number` - Device serial number
- `manufacturer` - Brand name (e.g., HP, Dell, Lenovo)

**Optional Fields:**
- `operating_system` - Windows, macOS, Linux
- `warranty_expiry_date` - Warranty end date
- `ip_address` - Network IP (if applicable)

**Example:**
```
asset_name,category,processor,ram_gb,storage_gb,serial_number,manufacturer,acquisition_cost,...
Desktop Computer,IT Equipment,Intel Core i7-10700,16,512,SN123456789,HP,450000,...
```

---

### 5. FURNITURE Category

**Additional Required Fields:**
- `material` - Wood, Metal, Plastic, Fabric
- `dimensions` - Length x Width x Height (e.g., 180x90x75cm)

**Optional Fields:**
- `color` - Furniture color
- `upholstery_type` - Leather, Fabric, etc.

**Example:**
```
asset_name,category,material,dimensions,acquisition_cost,...
Judge's Desk,Furniture,Mahogany Wood,180x90x75cm,350000,...
```

---

### 6. MACHINERY Category

**Additional Required Fields:**
- `capacity` - Machine capacity with unit (e.g., 100KVA, 5 Tons)
- `power_rating` - Electrical power rating (e.g., 15KW)
- `serial_number` - Manufacturer serial number
- `manufacturer` - Brand/maker name

**Optional Fields:**
- `voltage` - Operating voltage (e.g., 240V)
- `frequency` - Power frequency (e.g., 50Hz)
- `fuel_type` - Diesel, Petrol, Electric

**Example:**
```
asset_name,category,capacity,power_rating,serial_number,manufacturer,acquisition_cost,...
Backup Generator,Machinery,100KVA,80KW,GEN2024-456,Mikano,8500000,...
```

---

### 7. OFFICE EQUIPMENT Category

**Additional Required Fields:**
- `serial_number` - Device serial number
- `manufacturer` - Brand name

**Optional Fields:**
- `model` - Model number
- `warranty_expiry_date` - Warranty end date

**Example:**
```
asset_name,category,serial_number,manufacturer,acquisition_cost,...
Multifunction Printer,Office Equipment,PR123456789,Canon,180000,...
```

---

## Common Fields (Required for All Categories)

| Field Name | Description | Format | Example |
|------------|-------------|--------|---------|
| `asset_name` | Descriptive asset name | Text | Official Court Vehicle |
| `category` | Asset category | Dropdown value | Vehicle |
| `acquisition_date` | Purchase/acquisition date | YYYY-MM-DD | 2024-01-15 |
| `acquisition_basis` | How cost was determined | Dropdown | ORIGINAL_COST |
| `acquisition_cost` | Purchase price | Number | 12500000 |
| `depreciation_start_date` | When depreciation begins | YYYY-MM-DD | 2024-01-15 |
| `depreciation_basis` | Depreciation method basis | Dropdown | ORIGINAL_ACQUISITION_DATE |
| `useful_life_years` | Expected useful life | Number | 5 |
| `residual_value` | Salvage value | Number | 1250000 |
| `context_node` | Division/Department | Text | CAD (Court of Appeal Lagos) |
| `premises` | Court location | Text | Court of Appeal Building |
| `custodian` | Responsible officer | Text | John Doe |
| `condition` | Physical condition | Dropdown | Good |
| `status` | Operational status | Dropdown | Active |

---

## Validation Rules

### All Categories

1. **IPSAS 17 Compliance**: `depreciation_start_date` MUST equal `acquisition_date`
2. **Residual Value**: Must be less than `acquisition_cost`
3. **Useful Life**: Must be greater than 0 years
4. **Required Fields**: All common fields must be filled
5. **Category Match**: All rows must match the selected template category

### Category-Specific

- **Vehicle**: `chassis_number`, `engine_number`, and `registration_number` must be unique
- **Building/Land**: `plot_number` must be unique within location
- **IT Equipment/Machinery**: `serial_number` must be unique
- **Numeric Fields**: Area, capacity, RAM, storage must be valid numbers

---

## Best Practices

### 1. Data Preparation

- Gather all category-specific information before starting
- For vehicles, have registration documents ready
- For buildings, have survey plans and title documents
- For IT equipment, collect serial numbers and specifications

### 2. Validation Before Upload

- Use Excel's data validation to prevent errors
- Cross-check serial numbers for duplicates
- Verify all required fields are filled
- Ensure dates are in correct format (YYYY-MM-DD)

### 3. Incremental Uploads

- Start with a small batch (5-10 assets) to test
- Review validation errors carefully
- Upload in category batches for easier error resolution

### 4. Error Resolution

- Download error report if validation fails
- Fix errors in the original Excel file
- Re-upload corrected file
- Don't mix categories in a single file

---

## Common Errors and Solutions

| Error Message | Cause | Solution |
|---------------|-------|----------|
| "Category mismatch" | Row has wrong category | Ensure all rows match selected template category |
| "Missing required field: chassis_number" | Vehicle field missing | Fill in all vehicle-specific fields |
| "Invalid date format" | Wrong date format | Use YYYY-MM-DD format (e.g., 2024-01-15) |
| "Depreciation date must equal acquisition date" | IPSAS 17 violation | Set both dates to same value |
| "Duplicate serial number" | Serial number exists | Check for duplicates, use unique serial |

---

## Support

For assistance with bulk upload:
- Review the **Quick Reference Card** for field formats
- Check **example rows** in the template
- Contact IT Support for technical issues
- Consult Asset Management team for policy questions

---

## Version Control

- **Template Version**: 2.0
- **Last Updated**: December 2024
- **Compatible With**: FAMS v1.0+
