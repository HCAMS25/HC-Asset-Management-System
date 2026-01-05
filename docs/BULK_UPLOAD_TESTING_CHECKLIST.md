# Bulk Upload Testing Checklist

## Overview
This document provides a comprehensive checklist for testing the category-specific bulk upload functionality from start to finish.

---

## Pre-Testing Setup

### ✅ Environment Verification
- [ ] Application is running locally or on staging
- [ ] Asset register page loads successfully at `/asset-register`
- [ ] User has permissions to create assets

---

## Stage 1: Modal Opening

### ✅ Test Modal Access
1. Navigate to `/asset-register`
2. Click "Bulk Upload" button in the page header
3. **Expected:** Modal opens with title "Bulk Upload Assets"
4. **Expected:** Modal shows Step 1: "Select Asset Category"

### ✅ Test Category Selection
- [ ] Category dropdown displays all 7 categories:
  - Vehicle
  - Building
  - Land
  - IT Equipment
  - Furniture & Fixtures
  - Machinery
  - Office Equipment
- [ ] Selecting a category shows info alert with category name
- [ ] Can change category selection

---

## Stage 2: Template Download

### ✅ Test Template Download Button
1. Select "Vehicle" category
2. Click "Download Template" button
3. **Expected:** File downloads as `asset-upload-template-vehicle.csv`
4. Open downloaded file

### ✅ Verify Template Structure
Check the CSV contains:

**Common Fields (All Categories):**
- [ ] asset_name
- [ ] category
- [ ] description
- [ ] acquisition_cost
- [ ] acquisition_basis
- [ ] acquisition_date
- [ ] depreciation_start_date
- [ ] depreciation_basis
- [ ] useful_life_years
- [ ] residual_value
- [ ] context_node
- [ ] premises
- [ ] building
- [ ] floor
- [ ] room
- [ ] custodian
- [ ] condition
- [ ] status

**Vehicle-Specific Fields:**
- [ ] chassis_number
- [ ] engine_number
- [ ] registration_number
- [ ] make
- [ ] model
- [ ] year
- [ ] fuel_type
- [ ] seating_capacity

### ✅ Test Other Categories
Repeat template download for:
- [ ] Building (verify: land_area_sqm, built_up_area_sqm, number_of_floors, plot_number)
- [ ] IT Equipment (verify: processor, ram_gb, storage_gb, serial_number)
- [ ] Furniture & Fixtures (verify: material, dimensions, color)

---

## Stage 3: Template Completion

### ✅ Fill Template with Valid Data

Create test file: `test-vehicle-upload.csv`

```csv
asset_name,category,description,acquisition_cost,acquisition_basis,acquisition_date,depreciation_start_date,depreciation_basis,useful_life_years,residual_value,context_node,premises,building,floor,room,custodian,condition,status,chassis_number,engine_number,registration_number,make,model,year,fuel_type,seating_capacity
"Toyota Camry 2024","Vehicle","Executive vehicle for official use",15000000,ORIGINAL_COST,2024-01-15,2024-01-15,ORIGINAL_ACQUISITION_DATE,8,1500000,"Federal High Court","Lagos Main Court","Main Building","Ground Floor","G-01","John Doe - Fleet Manager",Excellent,Active,JTNBF46K703123456,2GR789012,LAG-123-XY,Toyota,Camry,2024,Petrol,5
"Honda Accord 2023","Vehicle","Pool vehicle for staff transport",12000000,ORIGINAL_COST,2023-06-10,2023-06-10,ORIGINAL_ACQUISITION_DATE,8,1200000,"Court of Appeal","Abuja Office","Admin Block","1st Floor","A-105","Jane Smith - Admin",Good,Active,1HGBH41JXMN109186,K24A123456,ABJ-456-ZZ,Honda,Accord,2023,Petrol,5
```

### ✅ Create Test Files for Different Scenarios

**Test Case 1: Valid Data**
- [ ] File with 2-5 valid records
- [ ] All required fields filled
- [ ] Dates in YYYY-MM-DD format
- [ ] Numbers formatted correctly

**Test Case 2: Missing Required Fields**
- [ ] Remove asset_name from row 2
- [ ] Remove acquisition_cost from row 3
- [ ] Expected: Parser catches errors

**Test Case 3: Invalid Date Format**
- [ ] Use date format DD/MM/YYYY instead of YYYY-MM-DD
- [ ] Expected: Validation error

**Test Case 4: Invalid Category-Specific Data**
- [ ] Missing chassis_number for Vehicle
- [ ] Invalid seating_capacity (non-numeric)
- [ ] Expected: Validation warnings

---

## Stage 4: File Upload

### ✅ Test Drag & Drop Upload
1. Open bulk upload modal
2. Select "Vehicle" category
3. Drag test CSV file to upload zone
4. **Expected:** 
   - File processes
   - Preview screen appears
   - Shows "Processing..." message briefly

### ✅ Test Click to Browse Upload
1. Click "Click to browse" link
2. Select test CSV file
3. **Expected:** Same as drag & drop

### ✅ Test Invalid File Upload
- [ ] Try uploading .txt file - Expected: Error
- [ ] Try uploading .pdf file - Expected: Error
- [ ] Try uploading empty CSV - Expected: Error message

---

## Stage 5: Preview & Validation

### ✅ Verify Preview Display

**Summary Stats:**
- [ ] Shows correct count of "Valid Records"
- [ ] Shows correct count of "Errors"
- [ ] Shows correct "Total Rows"

**Preview Table:**
- [ ] Displays first 5 records
- [ ] Shows message "Showing 5 of X valid records" if more than 5
- [ ] Common columns visible:
  - Asset Name
  - Category
  - Location
  - Cost (₦)
  - Condition
  - Status
- [ ] Category-specific columns visible for Vehicle:
  - Chassis Number
  - Engine Number
  - Registration Number
  - Make
  - Model

**Errors Section:**
- [ ] Shows errors with row numbers
- [ ] Error messages are descriptive
- [ ] Can scroll through errors if more than 10

### ✅ Test Error Scenarios

**Upload file with errors:**
```csv
asset_name,category,description,acquisition_cost,...
"Missing Cost Vehicle","Vehicle","Test",,...  [missing cost]
"Bad Date","Vehicle","Test",5000000,...,2024/01/15,...  [wrong date format]
```

**Expected:**
- [ ] Preview shows 0 valid records
- [ ] Error section displays:
  - "Row 2: Missing required field: acquisition_cost"
  - "Row 3: Invalid date format for acquisition_date"
- [ ] "Import" button is disabled

---

## Stage 6: Asset Import

### ✅ Test Successful Import
1. Upload valid CSV with 3 vehicles
2. Verify preview shows all 3 records
3. Click "Import 3 Assets" button
4. **Expected:**
   - Loading state shows on button
   - Success toast notification appears
   - Modal closes automatically
   - Asset register page refreshes
   - New assets appear in the asset list

### ✅ Verify Imported Assets
After successful import, verify in asset register:
- [ ] New assets appear with correct names
- [ ] Category badge shows "Vehicle"
- [ ] Acquisition cost matches uploaded data
- [ ] Asset IDs are auto-generated (e.g., ASSET-00026, ASSET-00027)
- [ ] Location shows correct context node and premises
- [ ] Status and condition match uploaded data

### ✅ Test Asset Detail Pages
Click on each imported asset:
- [ ] Asset details page loads
- [ ] All common fields populated correctly
- [ ] Category-specific attributes section shows:
  - Chassis Number
  - Engine Number
  - Registration Number
  - Make, Model, Year
  - Fuel Type
  - Seating Capacity
- [ ] Financial data is accurate

---

## Stage 7: API Verification

### ✅ Console Logs
Check browser console for debug logs:
- [ ] `[v0] Bulk upload starting with X assets`
- [ ] `[v0] Category: Vehicle`
- [ ] `[v0] API Response:` (success message)
- [ ] `[v0] Successfully added X assets`

### ✅ Network Tab
1. Open browser DevTools → Network tab
2. Upload CSV file
3. **Expected:** 
   - POST request to `/api/assets/bulk-upload`
   - Request payload contains FormData with category and file
   - Response status: 200
   - Response body: `{ success: true, created: X, failed: 0 }`

---

## Stage 8: Edge Cases

### ✅ Large File Upload
- [ ] Upload CSV with 100 assets
- [ ] Expected: Processes successfully
- [ ] Preview shows first 5, indicates "+95 more"
- [ ] Import completes within reasonable time

### ✅ Special Characters
- [ ] Asset names with special characters: "Vehicle (2024) - Admin"
- [ ] Descriptions with commas and quotes
- [ ] Expected: Properly parsed and imported

### ✅ Duplicate Prevention
- [ ] Upload same file twice
- [ ] Expected: System handles duplicates (or shows appropriate message)

### ✅ Category Mismatch
1. Download Vehicle template
2. Change category column to "Building"
3. Upload file
4. **Expected:** Validation error about category mismatch

---

## Stage 9: User Experience

### ✅ Loading States
- [ ] Modal shows "Processing..." during file parse
- [ ] Import button shows loading spinner during submission
- [ ] User cannot click submit multiple times

### ✅ Error Handling
- [ ] Clear error messages for validation failures
- [ ] Option to "Upload different file" after errors
- [ ] Can cancel and close modal at any stage

### ✅ Success Feedback
- [ ] Toast notification on successful import
- [ ] Modal closes automatically
- [ ] Asset list refreshes to show new assets

---

## Stage 10: Multi-Category Testing

### ✅ Test All 7 Categories
For each category, perform quick verification:

**Building:**
- [ ] Download template
- [ ] Verify building-specific fields (land_area_sqm, built_up_area_sqm, etc.)
- [ ] Upload 1-2 test assets
- [ ] Confirm import successful

**IT Equipment:**
- [ ] Download template
- [ ] Verify IT-specific fields (processor, ram_gb, storage_gb, etc.)
- [ ] Upload 1-2 test assets
- [ ] Confirm import successful

**Furniture & Fixtures:**
- [ ] Download template
- [ ] Verify furniture-specific fields (material, dimensions, color)
- [ ] Upload 1-2 test assets
- [ ] Confirm import successful

Repeat for:
- [ ] Land
- [ ] Machinery
- [ ] Office Equipment

---

## Regression Testing

### ✅ Existing Functionality Still Works
- [ ] Single asset creation still works
- [ ] Asset editing works
- [ ] Asset deletion works
- [ ] Asset search/filter works
- [ ] Pagination works

---

## Final Verification

### ✅ Database Integrity
- [ ] All uploaded assets have unique IDs
- [ ] No duplicate entries created
- [ ] All relationships (location, custodian) are valid
- [ ] Financial calculations are accurate

### ✅ Documentation
- [ ] User guide is accessible
- [ ] Template field descriptions are clear
- [ ] Error messages match documentation

---

## Test Results Template

```
Date: [Date]
Tester: [Name]
Environment: [Local/Staging/Production]

RESULTS SUMMARY:
✅ Passed: XX/XX
❌ Failed: XX/XX
⚠️ Warnings: XX/XX

FAILED TESTS:
1. [Test name] - [Description of failure]
2. [Test name] - [Description of failure]

NOTES:
[Any additional observations or recommendations]
```

---

## Known Issues / Limitations

Document any identified issues:
- [ ] Maximum file size limitations
- [ ] Browser compatibility issues
- [ ] Performance with very large files
- [ ] Specific validation edge cases

---

## Success Criteria

The bulk upload feature is considered fully functional when:
1. ✅ All 7 category templates can be downloaded
2. ✅ Valid CSV files are parsed correctly
3. ✅ Validation errors are clearly displayed
4. ✅ Assets are successfully imported to the database
5. ✅ Category-specific attributes are preserved
6. ✅ Imported assets appear in the asset register
7. ✅ Asset detail pages show all imported data
8. ✅ No existing functionality is broken
9. ✅ User experience is smooth with clear feedback
10. ✅ Error handling is comprehensive

---

**Last Updated:** December 2024
**Version:** 1.0
