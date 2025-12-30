# Mock Data System Documentation

## Overview

The Fixed Asset Management System uses a centralized mock data system for development and testing purposes. This system ensures consistency across all API endpoints and components.

## Architecture

### Centralized Data Source

All mock data is generated and managed through `lib/mock-data.ts`, which serves as the single source of truth for:

- Assets
- Disposals
- Revaluations
- Transfers

### Key Design Principles

1. **Single Source of Truth**: All mock data is generated from one central location
2. **Referential Integrity**: Disposals, revaluations, and transfers reference actual mock assets
3. **Consistency**: Data structures match the documented FRD specifications
4. **Realistic Data**: Mock data includes realistic field values and relationships

## Data Structures

### MockAsset

Complete asset record including:
- Core identification (id, assetId, name, category)
- Financial data (acquisitionCost, netBookValue, accumulatedDepreciation)
- Location context (hierarchical location data)
- Status and condition tracking
- Custodian information
- QR code data

### MockDisposal

Disposal transaction records including:
- Asset reference
- Disposal type and status
- Financial details (current NBV, disposal amount)
- Approval workflow dates
- Initiator and approver information

### MockRevaluation

Revaluation records including:
- Asset reference
- Current and proposed values
- Valuer information
- Status and approval dates
- Supporting documentation notes

### MockTransfer

Transfer transaction records including:
- Asset reference
- Transfer type (Location, Custodian, Department)
- Source and destination details
- Status and approval workflow
- Completion tracking

## Configuration

### MOCK_CONFIG

Central configuration object defining:

```typescript
COST_BASIS_OPTIONS: [
  "ORIGINAL_COST",
  "ESTIMATED_HISTORICAL_COST",
  "FAIR_VALUE_AT_RECOGNITION",
  "REPLACEMENT_COST",
  "DEEMED_COST"
]

DATE_BASIS_OPTIONS: [
  "ORIGINAL_ACQUISITION_DATE",
  "DATE_OF_RECOGNITION"
]

DIVISIONS: ["FHC", "CAD", "ABA", "LAG", "OYO", "KAN"]

CATEGORIES: [
  "Land",
  "Buildings",
  "Vehicles",
  "Furniture",
  "IT Equipment",
  "Machinery"
]

STATUSES: [
  "DRAFT",
  "REGISTERED",
  "ACTIVE",
  "UNDER_MAINTENANCE",
  "MISSING",
  "DISPOSED"
]
```

## Usage

### Importing Mock Data

```typescript
import { 
  getMockAssets,
  getMockDisposals,
  getMockRevaluations,
  getMockTransfers,
  findMockAssetById,
  filterMockAssets
} from "@/lib/mock-data"
```

### Getting All Assets

```typescript
const assets = getMockAssets()
```

### Finding Specific Asset

```typescript
const asset = findMockAssetById("ASSET-00001")
// or by assetId
const asset = findMockAssetById("FHC-FHC-LND-2020-0001")
```

### Filtering Assets

```typescript
const filteredAssets = filterMockAssets({
  search: "laptop",
  category: "IT Equipment",
  location: "FHC Division",
  status: "ACTIVE"
})
```

### Getting Related Data

```typescript
const disposals = getMockDisposals() // Auto-references mock assets
const revaluations = getMockRevaluations() // Auto-references mock assets
const transfers = getMockTransfers() // Auto-references mock assets
```

## API Integration

### Updated Routes

All API routes have been updated to use the centralized mock data:

1. **GET /api/assets** - Uses `getMockAssets()` and `filterMockAssets()`
2. **GET /api/assets/[id]** - Uses `findMockAssetById()`
3. **GET /api/a/[assetId]** - Uses `findMockAssetById()` for QR scans
4. **GET /api/disposals** - Uses `getMockDisposals()`
5. **GET /api/revaluations** - Uses `getMockRevaluations()`
6. **GET /api/transfers** - Uses `getMockTransfers()`

### Data Generation

Mock data is generated on first access and cached using singleton pattern:

```typescript
let _mockAssets: MockAsset[] | null = null

export function getMockAssets(): MockAsset[] {
  if (!_mockAssets) {
    _mockAssets = generateMockAssets(50)
  }
  return _mockAssets
}
```

### Resetting Data

For testing purposes, you can reset all mock data:

```typescript
import { resetMockData } from "@/lib/mock-data"

resetMockData() // Clears all cached data
```

## Data Relationships

### Asset-to-Transaction Mapping

- **Disposals**: First 10 assets have associated disposal records
- **Revaluations**: First 8 assets have associated revaluation records
- **Transfers**: First 12 assets have associated transfer records

### Status Distribution

Mock data includes realistic status distribution:
- 33% Registered
- 33% Active
- 33% Under Maintenance
- Small percentage Disposed (in disposal records)

### Location Context

Each asset includes complete hierarchical location data:
- Context Node (Division/Admin Unit)
- Premises Node (Building/Facility)
- Location Node (Room/Specific Location)
- Full Path (Complete hierarchy)

## Field Validation

All mock data complies with validation rules:

1. **Cost Basis**: Must be one of the 5 approved options
2. **Date Basis**: Must be one of the 2 approved options
3. **Depreciation Start Date**: Equals acquisition date (IPSAS 17)
4. **NBV Calculation**: acquisitionCost - accumulatedDepreciation
5. **Asset ID Format**: FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}

## Consistency with Documentation

Mock data aligns with:
- AS-BUILT FRD field definitions
- Lock Point specifications (LP-FIN-001, LP-LOC-001, etc.)
- IPSAS 17 compliance requirements
- Validation schemas in `lib/validation.ts`

## Testing Coverage

Mock data supports testing of:
- Asset listing and pagination
- Search and filtering
- Asset detail views
- QR code scanning
- Transaction workflows (disposals, revaluations, transfers)
- Status and condition tracking
- Location context queries

## Migration to Real Data

When migrating to database:

1. Replace `getMockAssets()` with database queries
2. Update API routes to use database connections
3. Maintain same data structure for compatibility
4. Keep mock data system for local development

## Best Practices

1. **Always use getter functions** - Don't access `_mockAssets` directly
2. **Import from central location** - Use `@/lib/mock-data` consistently
3. **Maintain referential integrity** - Ensure transactions reference valid assets
4. **Follow validation rules** - Keep mock data compliant with schemas
5. **Document changes** - Update this file when adding new data types

## Version History

- **v1.0** (2025-01-22): Initial centralized mock data system
  - Consolidated all mock data into single source
  - Implemented singleton pattern for data caching
  - Added comprehensive data relationships
  - Aligned with AS-BUILT documentation
