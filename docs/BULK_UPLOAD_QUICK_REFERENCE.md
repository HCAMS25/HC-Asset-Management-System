# Bulk Upload Quick Reference Card

## Required Fields Quick List

✅ **Must have these fields:**
- `asset_name`
- `category` 
- `acquisition_cost`
- `acquisition_date`
- `acquisition_basis`
- `useful_life_years`
- `depreciation_start_date`
- `depreciation_basis`
- `context_node`
- `premises`
- `custodian_name`
- `status`

## Valid Category Values
```
IT Equipment
Furniture
Vehicles
Buildings
Land
Equipment
Other
```

## Valid Status Values
```
Active
In Storage
Under Repair
Disposed
Missing
```

## Date Format
✅ **Correct**: 2024-01-15  
❌ **Wrong**: 15/01/2024, Jan 15 2024

## Number Format
✅ **Correct**: 150000  
❌ **Wrong**: ₦150,000.00, 150,000

## Critical Rule
**Depreciation start date MUST equal acquisition date**

## Common Errors

| Error | Fix |
|-------|-----|
| Missing required field | Fill all (*) columns |
| Invalid category | Use exact names from list |
| Invalid date format | Use YYYY-MM-DD |
| Date mismatch | Set depreciation date = acquisition date |
| Location not found | Check spelling, verify exists in system |
| Invalid number | Remove ₦, commas, decimals |

## Upload Process
1. Asset Register → Bulk Upload
2. Choose CSV file
3. Wait for validation
4. Review preview
5. Upload Assets

## File Requirements
- Format: CSV (not .xlsx)
- Encoding: UTF-8
- Max rows: 1000 assets
- Template: Download from system

---
*Print this card for quick reference while preparing your upload file*
