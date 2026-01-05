# AS-BUILT FUNCTIONAL REQUIREMENTS DOCUMENT (FRD)
# Federal Assets Management System (FAMS)

## STEP 8: BACKGROUND PROCESSES & API INTEGRATION

**Document Version**: 1.0  
**Last Updated**: December 17, 2024  
**Status**: AS-BUILT (Documenting Current Implementation)

---

## Table of Contents

1. [Overview](#1-overview)
2. [API Architecture](#2-api-architecture)
3. [API Endpoint Specifications](#3-api-endpoint-specifications)
4. [Request/Response Handling](#4-requestresponse-handling)
5. [Error Handling & Validation](#5-error-handling--validation)
6. [Database Connection Management](#6-database-connection-management)
7. [Background Processes](#7-background-processes)
8. [Realtime Communication](#8-realtime-communication)
9. [Notification System](#9-notification-system)
10. [File Upload Handling](#10-file-upload-handling)
11. [Integration Patterns](#11-integration-patterns)
12. [Performance & Optimization](#12-performance--optimization)

---

## 1. Overview

### 1.1 Purpose

This document specifies the technical implementation of all API endpoints, background processes, realtime communication, and external integrations in FAMS.

### 1.2 Scope

**Covered**:
- Complete API endpoint specifications with business logic
- Request validation and error handling patterns
- Database connection pooling and management
- Background job definitions and schedules
- WebSocket realtime communication
- Notification and email systems
- File upload and processing workflows
- Integration patterns and data flows

**Not Covered**:
- Frontend UI components (covered in PRD)
- Business rules (covered in FRD Steps 2-6)
- Database schema definitions (covered in FRD Step 1)

### 1.3 Implementation Status

**IMPORTANT**: Most background processes are NOT implemented. This document describes:
- ✅ What IS currently implemented (API routes, validation)
- ⚠️ What is PARTIALLY implemented (realtime, notifications)
- ❌ What is NOT implemented (scheduled jobs, email service)

---

## 2. API Architecture

### 2.1 Technology Stack

**Framework**: Next.js 16 App Router  
**Runtime**: Node.js 20+  
**API Style**: RESTful HTTP/JSON  
**Database**: MariaDB 10.11+ via connection pooling  
**Realtime**: Socket.IO WebSockets  
**File Storage**: Local filesystem (production would use cloud storage)

### 2.2 API Route Structure

**Business Rule BR-API-001: Route Organization**
```
FAMS API routes follow Next.js App Router conventions:

app/api/
├── assets/                  # Asset management
│   ├── route.ts            # GET (list), POST (create)
│   ├── [id]/
│   │   ├── route.ts        # GET (single), DELETE
│   │   ├── approve/route.ts
│   │   ├── qr-code/
│   │   │   ├── route.ts
│   │   │   ├── print/route.ts
│   │   │   └── reprint/route.ts
│   │   ├── report-issue/route.ts
│   │   └── scan-history/route.ts
│   └── migration-report/route.ts
├── auth/                    # Authentication
│   ├── login/route.ts
│   ├── logout/route.ts
│   ├── me/route.ts
│   └── refresh/route.ts
├── depreciation/
│   └── run/route.ts
├── disposals/
│   └── route.ts            # GET (list), POST (create)
├── transfers/
│   └── route.ts            # GET (list), POST (create)
├── revaluations/
│   └── route.ts            # GET (list), POST (create)
├── verification/
│   ├── [exerciseId]/
│   │   └── scan/route.ts
│   └── submit/route.ts
├── location-nodes/
│   ├── route.ts
│   └── [id]/
│       ├── context/route.ts
│       └── path/route.ts
├── location-templates/
│   ├── route.ts
│   └── [id]/route.ts
├── location-rules/
│   ├── route.ts
│   └── [id]/route.ts
├── location-history/
│   ├── recent/route.ts
│   ├── frequent/route.ts
│   ├── record/route.ts
│   └── session-lock/route.ts
├── admin/
│   ├── ab-tests/route.ts
│   ├── env-vars/route.ts
│   ├── feature-flags/route.ts
│   └── location-context-defaults/route.ts
└── realtime/
    └── emit/route.ts

TOTAL: 42 API route files
```

### 2.3 HTTP Methods & Semantics

**Business Rule BR-API-002: HTTP Method Usage**
```
METHOD SEMANTICS:

GET:
  - Purpose: Retrieve resources
  - Idempotent: YES
  - Cacheable: YES
  - Request Body: NO (use query params)
  - Success Status: 200 OK
  - Examples: GET /api/assets, GET /api/assets/123

POST:
  - Purpose: Create new resources, trigger actions
  - Idempotent: NO
  - Cacheable: NO
  - Request Body: YES (JSON or multipart/form-data)
  - Success Status: 201 Created (resource) or 200 OK (action)
  - Examples: POST /api/assets, POST /api/depreciation/run

PUT:
  - Purpose: Full resource replacement
  - Idempotent: YES
  - Cacheable: NO
  - Request Body: YES (complete resource)
  - Success Status: 200 OK
  - Examples: PUT /api/location-templates/5

PATCH:
  - Purpose: Partial resource update
  - Idempotent: YES
  - Cacheable: NO
  - Request Body: YES (changed fields only)
  - Success Status: 200 OK
  - Examples: PATCH /api/assets/123

DELETE:
  - Purpose: Remove resources
  - Idempotent: YES
  - Cacheable: NO
  - Request Body: NO
  - Success Status: 204 No Content or 200 OK
  - Examples: DELETE /api/assets/123

IMPLEMENTATION STATUS: ✅ Fully implemented per REST conventions
```

### 2.4 URL Naming Conventions

**Business Rule BR-API-003: URL Structure**
```
URL PATTERN RULES:

1. Use plural nouns for collections:
   ✅ /api/assets
   ❌ /api/asset

2. Use resource IDs in path (not query):
   ✅ /api/assets/123
   ❌ /api/assets?id=123

3. Use kebab-case for multi-word resources:
   ✅ /api/location-nodes
   ❌ /api/locationNodes or /api/location_nodes

4. Use sub-resources for related actions:
   ✅ /api/assets/123/qr-code/print
   ❌ /api/print-qr-code?assetId=123

5. Use verbs only for non-CRUD actions:
   ✅ /api/depreciation/run
   ✅ /api/verification/submit
   ❌ /api/get-assets (use GET /api/assets)

6. Keep URLs under 3 levels deep:
   ✅ /api/assets/123/qr-code
   ⚠️ /api/assets/123/history/items/5/details (too deep)
```

---

## 3. API Endpoint Specifications

### 3.1 Assets API

#### GET /api/assets

**Purpose**: Retrieve paginated list of assets with filtering

**Query Parameters**:
```typescript
interface QueryParams {
  page?: number          // Default: 1
  pageSize?: number      // Default: 50, max: 100
  search?: string        // Search by name or Asset ID
  category?: string      // Filter by category
  location?: string      // Filter by location path
  status?: string        // Filter by status
  custodian?: string     // Filter by custodian name
  sortBy?: string        // Sort field (default: "created_at")
  sortOrder?: "asc" | "desc"  // Default: "desc"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "ASSET-00001",
      "assetId": "FHC-ABJ01-ITA-2025-000134",
      "name": "HP EliteBook 840",
      "category": "IT Equipment",
      "acquisitionCost": 450000,
      "acquisitionDate": "2024-05-15",
      "netBookValue": 375000,
      "location": {
        "contextNodeId": 5,
        "contextNodeName": "FHC Abuja",
        "premisesNodeId": 10,
        "premisesNodeName": "Main Court Building",
        "locationNodeId": 25,
        "locationNodeName": "Room 201",
        "fullPath": "Nigeria > FCT > Abuja > FHC HQ > Block A > Floor 2 > Room 201"
      },
      "custodian": "Mr. Olawale Johnson",
      "status": "ACTIVE",
      "condition": "Good",
      "qrCode": "https://api.qrserver.com/...",
      "createdAt": "2024-05-15T10:30:00Z",
      "updatedAt": "2024-12-17T08:15:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 50,
    "totalCount": 342,
    "totalPages": 7
  },
  "timestamp": "2024-12-17T14:30:00Z"
}
```

**Errors**:
- 400: Invalid query parameters
- 500: Database query failed

**Implementation**:
```typescript
// File: app/api/assets/route.ts
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  
  // Parse and validate query params
  const page = Number.parseInt(searchParams.get("page") || "1")
  const pageSize = Math.min(Number.parseInt(searchParams.get("pageSize") || "50"), 100)
  const search = searchParams.get("search") || undefined
  const category = searchParams.get("category") || undefined
  
  // Build SQL query with joins
  let query = `
    SELECT 
      a.*,
      ln_context.name as context_node_name,
      ln_premises.name as premises_node_name,
      ln_location.name as location_node_name
    FROM assets a
    LEFT JOIN location_node ln_context ON a.context_node_id = ln_context.id
    LEFT JOIN location_node ln_premises ON a.premises_node_id = ln_premises.id
    LEFT JOIN location_node ln_location ON a.location_node_id = ln_location.id
    WHERE 1=1
  `
  
  const params: any[] = []
  
  // Apply filters
  if (search) {
    query += ` AND (a.name LIKE ? OR a.asset_id LIKE ?)`
    params.push(`%${search}%`, `%${search}%`)
  }
  
  if (category) {
    query += ` AND a.category = ?`
    params.push(category)
  }
  
  // Count total
  const countQuery = query.replace("SELECT a.*", "SELECT COUNT(*) as total")
  const [countResult] = await db.query(countQuery, params)
  const totalCount = countResult.total
  
  // Add pagination
  const offset = (page - 1) * pageSize
  query += ` ORDER BY a.created_at DESC LIMIT ? OFFSET ?`
  params.push(pageSize, offset)
  
  // Execute query
  const assets = await db.query(query, params)
  
  return NextResponse.json({
    success: true,
    data: assets,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize)
    },
    timestamp: new Date().toISOString()
  })
}
```

**Business Logic**:
1. Parse query parameters with defaults
2. Validate page size (max 100)
3. Build dynamic SQL with joins for location data
4. Apply search filters (OR condition across name/ID)
5. Apply category filter (AND condition)
6. Execute count query for pagination
7. Execute data query with LIMIT/OFFSET
8. Transform database results to API format
9. Return paginated response

**Performance**:
- Uses indexes on: asset_id, category, status, created_at
- Joins limited to 3 location_node lookups
- Query typically executes in <50ms for 50 results

---

#### POST /api/assets

**Purpose**: Create new asset with QR code generation

**Content-Type**: `multipart/form-data` (for file uploads)

**Request Body**:
```typescript
interface CreateAssetRequest {
  name: string
  category: string
  acquisitionCost: number
  acquisitionCostBasis: string  // ENUM value
  acquisitionDate: string       // YYYY-MM-DD
  acquisitionDateBasis: string  // ENUM value
  depreciationStartDate: string // Must equal acquisitionDate
  divisionCode: string          // e.g., "ABJ01"
  context_node_id: number
  premises_node_id: number
  location_node_id?: number     // Optional if not required by asset class
  custodian: string
  status: string                // Default: "REGISTERED"
  condition: string
  attributes?: string           // JSON string of category-specific attributes
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "asset": {
      "id": "ASSET-00001",
      "assetId": "FHC-ABJ01-ITA-2025-000134",
      "name": "HP EliteBook 840",
      // ... full asset object
    },
    "qrCode": "data:image/png;base64,iVBORw0KGgo..."
  },
  "message": "Asset registered successfully",
  "timestamp": "2024-12-17T14:30:00Z"
}
```

**Errors**:
- 400: Validation error (missing field, invalid enum, date mismatch, location depth not met)
- 409: Duplicate asset name
- 500: Asset ID generation failed, QR code generation failed, database insert failed

**Implementation**:
```typescript
// File: app/api/assets/route.ts
export async function POST(request: NextRequest) {
  const body = await request.json()
  
  // 1. Validate required fields
  if (!body.name || !body.category || !body.acquisitionCost) {
    return NextResponse.json({
      success: false,
      error: { code: "MISSING_FIELD", message: "Required field missing" }
    }, { status: 400 })
  }
  
  // 2. Validate acquisition date basis logic
  if (body.acquisitionDateBasis === "DATE_OF_RECOGNITION") {
    const today = new Date().toISOString().split('T')[0]
    if (body.acquisitionDate !== today) {
      return NextResponse.json({
        success: false,
        error: { 
          code: "DATE_MISMATCH", 
          message: "When date basis is DATE_OF_RECOGNITION, acquisition date must be today" 
        }
      }, { status: 400 })
    }
  }
  
  // 3. Validate depreciation start date equals acquisition date
  if (body.depreciationStartDate !== body.acquisitionDate) {
    return NextResponse.json({
      success: false,
      error: { 
        code: "DEPRECIATION_DATE_MISMATCH", 
        message: "Depreciation start date must equal acquisition date per IPSAS 17" 
        }
    }, { status: 400 })
  }
  
  // 4. Validate location depth requirements
  const assetClassCode = getAssetClassCodeFromCategory(body.category)
  const depthValid = await validateLocationDepth(
    assetClassCode, 
    body.location_node_id, 
    body.premises_node_id, 
    body.context_node_id
  )
  
  if (!depthValid.valid) {
    return NextResponse.json({
      success: false,
      error: { code: "LOCATION_DEPTH_ERROR", message: depthValid.error }
    }, { status: 400 })
  }
  
  // 5. Generate Asset ID
  const generatedId = await generateAssetId(body.divisionCode, assetClassCode)
  const assetId = generatedId.assetId
  
  // 6. Generate QR Code
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&qzone=2&data=${encodeURIComponent(
    `${process.env.NEXT_PUBLIC_APP_URL}/asset-details?id=${assetId}`
  )}`
  
  // 7. Insert into database
  const query = `
    INSERT INTO assets (
      asset_id, name, category, acquisition_cost, acquisition_cost_basis,
      acquisition_date, acquisition_date_basis, depreciation_start_date,
      context_node_id, premises_node_id, location_node_id,
      custodian, status, condition, attributes, qr_code,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
  `
  
  const result = await db.query(query, [
    assetId, body.name, body.category, body.acquisitionCost, body.acquisitionCostBasis,
    body.acquisitionDate, body.acquisitionDateBasis, body.depreciationStartDate,
    body.context_node_id, body.premises_node_id, body.location_node_id || null,
    body.custodian, body.status || "REGISTERED", body.condition,
    body.attributes ? JSON.stringify(body.attributes) : null,
    qrCodeUrl
  ])
  
  // 8. Fetch created asset
  const createdAsset = await db.query(`SELECT * FROM assets WHERE id = ?`, [result.insertId])
  
  // 9. Broadcast realtime event
  await realtimeEmitter.assetCreated(createdAsset[0])
  
  // 10. Record audit log
  await auditRepository.create({
    user_id: request.headers.get("x-user-id"),
    action: "CREATE",
    module: "Assets",
    object_id: assetId,
    object_type: "Asset",
    after_values: createdAsset[0]
  })
  
  return NextResponse.json({
    success: true,
    data: {
      asset: createdAsset[0],
      qrCode: qrCodeUrl
    },
    message: "Asset registered successfully",
    timestamp: new Date().toISOString()
  }, { status: 201 })
}
```

**Business Logic Flow**:
1. Parse request body (JSON)
2. Validate required fields present
3. Validate enum values (basis codes)
4. Validate date logic (DATE_OF_RECOGNITION check)
5. Validate depreciation start date = acquisition date
6. Validate location depth meets asset class requirements
7. Generate unique Asset ID (FHC-{DIV}-{CLASS}-{YEAR}-{SEQ})
8. Generate QR code URL
9. Insert asset into database
10. Broadcast realtime event to connected clients
11. Record audit log entry
12. Return created asset with 201 status

**Transaction Management**: Currently single INSERT (no transaction). Should wrap in transaction for production.

**Error Recovery**: If QR code generation fails, asset creation fails (rolls back).

---

### 3.2 Depreciation API

#### POST /api/depreciation/run

**Purpose**: Execute depreciation calculation for a period

**Request Body**:
```json
{
  "period": "2024-12",
  "frequency": "monthly",
  "dryRun": false
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "period": "2024-12",
    "processedAssets": 342,
    "totalDepreciationExpense": 2450000,
    "affectedCategories": [
      {
        "category": "IT Equipment",
        "assetCount": 150,
        "depreciationExpense": 1200000
      }
    ]
  },
  "message": "Depreciation run completed successfully",
  "timestamp": "2024-12-17T14:30:00Z"
}
```

**Implementation Status**: ⚠️ STUB - Returns mock data. Actual depreciation calculation NOT implemented.

**Expected Implementation**:
```typescript
export async function POST(request: NextRequest) {
  const { period, frequency, dryRun } = await request.json()
  
  // 1. Validate period format
  if (!isValidPeriod(period, frequency)) {
    return NextResponse.json({ success: false, error: "Invalid period format" }, { status: 400 })
  }
  
  // 2. Check if period already processed
  const existing = await db.query(
    `SELECT * FROM depreciation_postings WHERE period = ? AND status = 'POSTED'`,
    [period]
  )
  if (existing.length > 0) {
    return NextResponse.json({ 
      success: false, 
      error: "Depreciation already posted for this period" 
    }, { status: 409 })
  }
  
  // 3. Fetch all depreciable assets
  const assets = await db.query(`
    SELECT * FROM assets 
    WHERE status = 'ACTIVE' 
    AND depreciation_start_date <= ?
  `, [getEndOfPeriod(period)])
  
  // 4. Calculate depreciation for each asset
  const postings = []
  for (const asset of assets) {
    const depreciation = calculateDepreciation(asset, period, frequency)
    postings.push({
      assetId: asset.id,
      period,
      openingCost: asset.acquisition_cost,
      depreciationExpense: depreciation.expense,
      accumulatedDepreciation: asset.accumulated_depreciation + depreciation.expense,
      netBookValue: asset.net_book_value - depreciation.expense
    })
  }
  
  // 5. If dryRun, return preview
  if (dryRun) {
    return NextResponse.json({
      success: true,
      data: { postings, dryRun: true }
    })
  }
  
  // 6. Begin transaction
  const conn = await db.getConnection()
  await conn.beginTransaction()
  
  try {
    // 7. Insert depreciation postings
    for (const posting of postings) {
      await conn.query(`
        INSERT INTO depreciation_postings (
          asset_id, period, opening_cost, depreciation_expense, 
          accumulated_depreciation, net_book_value, status
        ) VALUES (?, ?, ?, ?, ?, ?, 'POSTED')
      `, [
        posting.assetId, posting.period, posting.openingCost,
        posting.depreciationExpense, posting.accumulatedDepreciation,
        posting.netBookValue
      ])
      
      // 8. Update asset table
      await conn.query(`
        UPDATE assets 
        SET accumulated_depreciation = ?, 
            net_book_value = ?,
            updated_at = NOW()
        WHERE id = ?
      `, [posting.accumulatedDepreciation, posting.netBookValue, posting.assetId])
    }
    
    // 9. Commit transaction
    await conn.commit()
    
    // 10. Broadcast realtime event
    await realtimeEmitter.depreciationCompleted({ period, assetCount: postings.length })
    
    return NextResponse.json({
      success: true,
      data: {
        period,
        processedAssets: postings.length,
        totalDepreciationExpense: postings.reduce((sum, p) => sum + p.depreciationExpense, 0)
      },
      message: "Depreciation run completed successfully"
    })
    
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
}
```

**Business Logic**:
1. Validate period format (YYYY-MM for monthly, YYYY-QN for quarterly, YYYY for yearly)
2. Check for duplicate posting (prevent re-running same period)
3. Fetch all ACTIVE assets with depreciation_start_date <= period end
4. For each asset:
   - Calculate prorated depreciation based on frequency
   - Use straight-line or declining balance method per asset settings
   - Update accumulated_depreciation and net_book_value
5. If dryRun=true, return preview without saving
6. Begin database transaction
7. Insert batch records into depreciation_postings table
8. Update assets table with new NBV values
9. Commit transaction (rollback on any error)
10. Broadcast realtime event to notify users
11. Record audit log entry

**Performance**: Should process 500 assets in <5 seconds. Uses batch inserts.

**Scheduling**: Should be triggered by cron job at end of each period (NOT currently implemented).

---

### 3.3 Verification API

#### POST /api/verification/[exerciseId]/scan

**Purpose**: Record asset scan during verification exercise

**Request Body**:
```json
{
  "assetId": "FHC-ABJ01-ITA-2025-000134",
  "scannedLocation": "Room 201, Floor 2, Block A",
  "condition": "Good",
  "notes": "Asset found in expected location",
  "scannedBy": "user@example.com",
  "photos": ["base64..."]
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "scanId": "SCAN-00123",
    "assetId": "FHC-ABJ01-ITA-2025-000134",
    "status": "VERIFIED",
    "expectedLocation": "Room 201, Floor 2, Block A",
    "actualLocation": "Room 201, Floor 2, Block A",
    "match": true,
    "scannedAt": "2024-12-17T14:30:00Z"
  },
  "message": "Asset verified successfully",
  "timestamp": "2024-12-17T14:30:00Z"
}
```

**Errors**:
- 400: Invalid exercise ID or asset ID
- 404: Asset not in exercise scope
- 409: Asset already scanned in this exercise
- 500: Database insert failed

**Implementation**:
```typescript
export async function POST(
  request: NextRequest, 
  { params }: { params: { exerciseId: string } }
) {
  const { assetId, scannedLocation, condition, notes, scannedBy, photos } = await request.json()
  
  // 1. Verify exercise exists and is active
  const [exercise] = await db.query(
    `SELECT * FROM verification_exercises WHERE id = ? AND status = 'ACTIVE'`,
    [params.exerciseId]
  )
  if (!exercise) {
    return NextResponse.json({ 
      success: false, 
      error: "Exercise not found or not active" 
    }, { status: 404 })
  }
  
  // 2. Verify asset exists and is in scope
  const [asset] = await db.query(`SELECT * FROM assets WHERE asset_id = ?`, [assetId])
  if (!asset) {
    return NextResponse.json({ 
      success: false, 
      error: "Asset not found" 
    }, { status: 404 })
  }
  
  // 3. Check if asset is in exercise scope
  const inScope = await checkAssetInScope(exercise, asset)
  if (!inScope) {
    return NextResponse.json({ 
      success: false, 
      error: "Asset not in exercise scope" 
    }, { status: 400 })
  }
  
  // 4. Check for duplicate scan
  const [existing] = await db.query(
    `SELECT * FROM verification_scans 
     WHERE exercise_id = ? AND asset_id = ?`,
    [params.exerciseId, asset.id]
  )
  if (existing) {
    return NextResponse.json({ 
      success: false, 
      error: "Asset already scanned in this exercise" 
    }, { status: 409 })
  }
  
  // 5. Determine verification status
  const expectedLocation = getLocationPath(asset.context_node_id, asset.premises_node_id, asset.location_node_id)
  const match = scannedLocation === expectedLocation
  const status = match ? "VERIFIED" : "MISPLACED"
  
  // 6. Insert scan record
  const result = await db.query(`
    INSERT INTO verification_scans (
      exercise_id, asset_id, expected_location, actual_location,
      status, condition, notes, scanned_by, scanned_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `, [
    params.exerciseId, asset.id, expectedLocation, scannedLocation,
    status, condition, notes, scannedBy
  ])
  
  // 7. Update exercise progress
  await db.query(`
    UPDATE verification_exercises
    SET verified_count = verified_count + 1,
        updated_at = NOW()
    WHERE id = ?
  `, [params.exerciseId])
  
  // 8. Broadcast realtime update
  await realtimeEmitter.assetScanned({
    exerciseId: params.exerciseId,
    assetId,
    status,
    scannedBy
  })
  
  return NextResponse.json({
    success: true,
    data: {
      scanId: result.insertId,
      assetId,
      status,
      expectedLocation,
      actualLocation: scannedLocation,
      match,
      scannedAt: new Date().toISOString()
    },
    message: "Asset verified successfully"
  })
}
```

**Business Logic**:
1. Validate exercise ID exists and status = ACTIVE
2. Validate asset ID exists
3. Check asset is within exercise scope (category/location filters)
4. Check for duplicate scan (prevent re-scanning same asset)
5. Compare scanned location to expected location
6. Determine status: VERIFIED (match), MISPLACED (wrong location), MISSING (not found)
7. Insert scan record into verification_scans table
8. Update exercise progress counters (verified_count++)
9. Broadcast realtime update to command center
10. Return scan result with match status

**Realtime Integration**: Uses WebSocket to push updates to verification command center in realtime.

---

## 4. Request/Response Handling

### 4.1 Standard Response Format

**Business Rule BR-API-004: Response Envelope**
```
ALL API responses MUST use standard envelope:

SUCCESS RESPONSE:
{
  "success": true,
  "data": T,                    // Response payload
  "message"?: string,           // Optional success message
  "timestamp": "ISO 8601 string"
}

ERROR RESPONSE:
{
  "success": false,
  "error": {
    "code": string,             // Error code (e.g., "VALIDATION_ERROR")
    "message": string,          // Human-readable error
    "details"?: object          // Optional error details
  },
  "timestamp": "ISO 8601 string"
}

PAGINATED RESPONSE:
{
  "success": true,
  "data": T[],
  "pagination": {
    "page": number,
    "pageSize": number,
    "totalCount": number,
    "totalPages": number
  },
  "timestamp": "ISO 8601 string"
}

IMPLEMENTATION: Enforced via TypeScript interfaces in api-contracts.ts
```

### 4.2 Content Negotiation

**Business Rule BR-API-005: Content Types**
```
SUPPORTED CONTENT TYPES:

REQUEST:
  - application/json         (default for most endpoints)
  - multipart/form-data     (for file uploads)

RESPONSE:
  - application/json         (always)

HEADERS:
  - Content-Type: application/json
  - Accept: application/json

FILE UPLOADS:
  - Content-Type: multipart/form-data
  - Max file size: 10 MB per file
  - Max files per request: 10
  - Supported formats: PDF, PNG, JPG, JPEG, CSV, XLSX

IMPLEMENTATION: Next.js handles content-type parsing automatically
```

### 4.3 Request Validation

**Business Rule BR-API-006: Input Validation**
```
VALIDATION LAYERS:

1. Schema Validation (Zod):
   - Run on all POST/PUT/PATCH endpoints
   - Validates data types, required fields, formats
   - Location: lib/validation.ts

2. Business Rule Validation:
   - Run after schema validation
   - Checks date logic, location depth, etc.
   - Location: Individual route handlers

3. Database Constraints:
   - Final validation layer
   - Foreign key checks, unique constraints
   - Location: Database schema

VALIDATION ORDER:
  1. Parse request body
  2. Run Zod schema validation
  3. Check business rules
  4. Execute database operation
  5. Handle constraint violations

ERROR MAPPING:
  - Zod errors → 400 Bad Request
  - Business rule violations → 400 Bad Request or 409 Conflict
  - Database constraint violations → 500 Internal Server Error (should be caught earlier)
```

---

## 5. Error Handling & Validation

### 5.1 Error Code Taxonomy

**Business Rule BR-API-007: Error Codes**
```
ERROR CODE FORMAT: {CATEGORY}_{NUMBER}

CATEGORIES:

AUTH (Authentication/Authorization):
  AUTH_001: Unauthorized (no token)
  AUTH_002: Forbidden (insufficient permissions)
  AUTH_003: Invalid credentials
  AUTH_004: Session expired
  AUTH_005: Token invalid

VAL (Validation):
  VAL_001: Generic validation error
  VAL_002: Missing required field
  VAL_003: Invalid format
  VAL_004: Invalid date range
  VAL_005: Enum value invalid
  VAL_006: Location depth not met

RES (Resource):
  RES_001: Resource not found
  RES_002: Resource already exists
  RES_003: Resource conflict

BUS (Business Logic):
  BUS_001: Asset already disposed
  BUS_002: Asset already transferred
  BUS_003: Invalid status transition
  BUS_004: Insufficient permissions
  BUS_005: Approval already processed
  BUS_006: Exercise not active
  BUS_007: Asset already scanned

SRV (Server):
  SRV_001: Internal server error
  SRV_002: Database error
  SRV_003: File upload error
  SRV_004: Email service error
  SRV_005: External API error

IMPLEMENTATION: Defined in docs/api-contracts.ts
```

### 5.2 Error Response Structure

**Business Rule BR-API-008: Error Details**
```
ERROR RESPONSE STRUCTURE:

MINIMAL ERROR:
{
  "success": false,
  "error": {
    "code": "VAL_002",
    "message": "Missing required field: acquisitionCostBasis"
  },
  "timestamp": "2024-12-17T14:30:00Z"
}

DETAILED ERROR (with field-level details):
{
  "success": false,
  "error": {
    "code": "VAL_001",
    "message": "Validation failed",
    "details": {
      "fields": [
        {
          "field": "acquisitionCost",
          "message": "Must be a positive number",
          "value": -100
        },
        {
          "field": "acquisitionDate",
          "message": "Cannot be a future date",
          "value": "2025-01-01"
        }
      ]
    }
  },
  "timestamp": "2024-12-17T14:30:00Z"
}

USAGE:
  - Use minimal errors for simple failures
  - Use detailed errors for validation failures with multiple field errors
  - Include "value" only if it aids debugging (omit sensitive data)
```

### 5.3 HTTP Status Code Mapping

**Business Rule BR-API-009: Status Codes**
```
STATUS CODE USAGE:

2xx SUCCESS:
  200 OK               - Successful GET, PUT, PATCH, POST (action)
  201 Created          - Successful POST (resource creation)
  204 No Content       - Successful DELETE

4xx CLIENT ERRORS:
  400 Bad Request      - Validation error, malformed request
  401 Unauthorized     - Missing or invalid authentication
  403 Forbidden        - Authenticated but insufficient permissions
  404 Not Found        - Resource does not exist
  409 Conflict         - Resource already exists, duplicate operation
  422 Unprocessable    - Validation error (alternative to 400)

5xx SERVER ERRORS:
  500 Internal Error   - Unexpected server error
  502 Bad Gateway      - External service error
  503 Service Unavailable - Temporary outage

IMPLEMENTATION: Explicitly set in NextResponse.json({}, { status: N })
```

---

## 6. Database Connection Management

### 6.1 Connection Pooling

**Business Rule BR-DB-001: Connection Pool Configuration**
```
POOL SETTINGS:

Configuration:
  - Provider: MariaDB connection pool
  - Library: mariadb npm package
  - Pattern: Singleton pool instance
  - File: lib/database.ts

Pool Parameters:
  - connectionLimit: 10 (max concurrent connections)
  - acquireTimeout: 30000ms (30 seconds)
  - connectTimeout: 10000ms (10 seconds)
  - idleTimeout: 600000ms (10 minutes)
  - minimumIdle: 2 (keep 2 connections always ready)

Environment Variables:
  DB_HOST: Database hostname
  DB_PORT: Database port (default 3306)
  DB_USER: Database username
  DB_PASSWORD: Database password
  DB_NAME: Database name
  DB_CONNECTION_LIMIT: Max connections (default 10)

RATIONALE:
  - 10 connections sufficient for <100 concurrent requests
  - Idle timeout prevents stale connections
  - Minimum idle ensures fast response on first request
```

**Implementation**:
```typescript
// File: lib/database.ts
import { createPool, type Pool, type PoolConfig } from "mariadb"
import { EnvConfigManager } from "./env-config"

class DatabaseManager {
  private static instance: DatabaseManager
  private pool: Pool | null = null

  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager()
    }
    return DatabaseManager.instance
  }

  async initialize(): Promise<Pool> {
    if (this.pool) {
      return this.pool
    }

    const config: PoolConfig = {
      host: EnvConfigManager.get("DB_HOST", "localhost"),
      port: Number.parseInt(EnvConfigManager.get("DB_PORT", "3306")),
      user: EnvConfigManager.get("DB_USER", "fams_user"),
      password: EnvConfigManager.get("DB_PASSWORD"),
      database: EnvConfigManager.get("DB_NAME", "fams_db"),
      connectionLimit: Number.parseInt(EnvConfigManager.get("DB_CONNECTION_LIMIT", "10")),
      acquireTimeout: 30000,
      connectTimeout: 10000,
      idleTimeout: 600000,
      minimumIdle: 2,
      allowPublicKeyRetrieval: true,
    }

    try {
      this.pool = createPool(config)
      console.log("[Database] Connection pool initialized")

      // Test connection
      const conn = await this.pool.getConnection()
      await conn.query("SELECT 1")
      conn.release()

      return this.pool
    } catch (error) {
      console.error("[Database] Failed to initialize:", error)
      throw error
    }
  }

  getPool(): Pool {
    if (!this.pool) {
      throw new Error("Database pool not initialized. Call initialize() first.")
    }
    return this.pool
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end()
      this.pool = null
      console.log("[Database] Connection pool closed")
    }
  }

  getStats() {
    if (!this.pool) return null
    return {
      totalConnections: this.pool.totalConnections(),
      activeConnections: this.pool.activeConnections(),
      idleConnections: this.pool.idleConnections(),
    }
  }
}

export const db = DatabaseManager.getInstance()
export function getPool(): Pool {
  return db.getPool()
}
export async function initializeDatabase(): Promise<Pool> {
  return db.initialize()
}
```

### 6.2 Query Execution Patterns

**Business Rule BR-DB-002: Query Execution**
```
QUERY EXECUTION MODES:

1. Simple Query (auto-release):
   const results = await pool.query(sql, params)
   // Connection auto-released

2. Transaction (manual release):
   const conn = await pool.getConnection()
   try {
     await conn.beginTransaction()
     await conn.query(sql1, params1)
     await conn.query(sql2, params2)
     await conn.commit()
   } catch (error) {
     await conn.rollback()
     throw error
   } finally {
     conn.release()
   }

3. Batch Operations:
   const conn = await pool.getConnection()
   try {
     await conn.batch(sql, arrayOfParams)
   } finally {
     conn.release()
   }

RULES:
  - Use simple queries for single SELECT/INSERT/UPDATE
  - Use transactions for multi-step operations
  - Always release connections in finally block
  - Use prepared statements (parameterized queries) to prevent SQL injection
```

### 6.3 Error Handling

**Business Rule BR-DB-003: Database Error Handling**
```
ERROR TYPES:

Connection Errors:
  - Code: ECONNREFUSED
  - Cause: Database not reachable
  - Action: Return 503 Service Unavailable
  
Timeout Errors:
  - Code: ETIMEDOUT
  - Cause: Query exceeded timeout
  - Action: Return 500 Internal Server Error, log for investigation

Constraint Violations:
  - Code: ER_DUP_ENTRY (duplicate key)
  - Cause: Unique constraint violated
  - Action: Return 409 Conflict

  - Code: ER_NO_REFERENCED_ROW (foreign key)
  - Cause: Referenced record does not exist
  - Action: Return 400 Bad Request

Deadlocks:
  - Code: ER_LOCK_DEADLOCK
  - Cause: Concurrent transaction conflict
  - Action: Retry transaction up to 3 times

IMPLEMENTATION:
try {
  const result = await db.query(sql, params)
  return result
} catch (error: any) {
  if (error.code === "ER_DUP_ENTRY") {
    throw new ApiError("RES_002", "Resource already exists", 409)
  } else if (error.code === "ER_NO_REFERENCED_ROW") {
    throw new ApiError("VAL_001", "Referenced record not found", 400)
  } else if (error.code === "ER_LOCK_DEADLOCK") {
    // Retry logic
    return retryTransaction(sql, params, 3)
  } else {
    console.error("[Database] Query error:", error)
    throw new ApiError("SRV_002", "Database error", 500)
  }
}
```

---

## 7. Background Processes

### 7.1 Overview

**IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED

FAMS requires several background processes for automated tasks. Currently, NONE of these are implemented. This section describes the intended design.

### 7.2 Scheduled Jobs

**Business Rule BR-BG-001: Background Job Schedule**
```
REQUIRED BACKGROUND JOBS:

1. Monthly Depreciation Run
   - Schedule: Last day of month, 11:59 PM
   - Frequency: Monthly
   - Duration: ~5-10 minutes for 1000 assets
   - Action: POST /api/depreciation/run
   - Parameters: { period: "YYYY-MM", frequency: "monthly", dryRun: false }

2. Database Backup
   - Schedule: Daily, 2:00 AM
   - Frequency: Daily
   - Duration: ~1 minute
   - Action: Execute mysqldump command
   - Retention: Keep 30 days of backups

3. Audit Log Archival
   - Schedule: Weekly, Sunday 3:00 AM
   - Frequency: Weekly
   - Duration: ~5 minutes
   - Action: Move audit logs older than 2 years to archive table

4. Notification Cleanup
   - Schedule: Daily, 4:00 AM
   - Frequency: Daily
   - Duration: ~1 minute
   - Action: Delete read notifications older than 90 days

5. Session Cleanup
   - Schedule: Hourly
   - Frequency: Hourly
   - Duration: <1 minute
   - Action: Delete expired sessions from sessions table

IMPLEMENTATION OPTIONS:
  - Vercel Cron Jobs (serverless functions)
  - Node-cron (if self-hosted)
  - External scheduler (crontab, Kubernetes CronJob)

CURRENT STATUS: ❌ None implemented. Depreciation must be run manually.
```

### 7.3 Depreciation Batch Process

**Business Rule BR-BG-002: Depreciation Execution**
```
DEPRECIATION BATCH PROCESS:

Trigger:
  - Scheduled: Last day of each month, 11:59 PM
  - Manual: Admin → Depreciation → "Run Depreciation"

Steps:
  1. Validate period not already processed
  2. Fetch all ACTIVE assets with depreciation_start_date <= period end
  3. For each asset:
     a. Calculate monthly depreciation:
        - Straight-line: (Cost - Residual) / Useful Life / 12
        - Declining Balance: NBV * Rate / 12
     b. Handle prorated first month if asset acquired mid-month
     c. Update accumulated_depreciation += monthly_depreciation
     d. Update net_book_value = cost - accumulated_depreciation
  4. Insert batch records into depreciation_postings table
  5. Update assets table with new NBV values
  6. Commit transaction
  7. Generate depreciation register report
  8. Send email notification to Finance Officers

Error Handling:
  - If any asset fails, rollback entire batch
  - Log errors to audit_log table
  - Send error notification to system admin
  - Retry failed batch once after 1 hour

Performance:
  - Process assets in batches of 100
  - Use batch INSERT for depreciation_postings
  - Expected duration: <10 minutes for 1000 assets

IMPLEMENTATION STATUS: ❌ NOT IMPLEMENTED
  - API route exists but returns stub data
  - Actual calculation logic missing
  - No scheduling configured
```

### 7.4 Email Notification Queue

**Business Rule BR-BG-003: Email Processing**
```
EMAIL NOTIFICATION SYSTEM:

Queue Structure:
  - Table: notification_queue
  - Fields: id, recipient_email, subject, body, status, retry_count, created_at, sent_at

Triggers:
  - Disposal approved/rejected
  - Transfer approved/rejected
  - Revaluation approved/rejected
  - Verification exercise started/completed
  - Asset reported missing
  - Depreciation run completed

Processing:
  1. Trigger event inserts record into notification_queue
  2. Background worker polls queue every 30 seconds
  3. For each pending notification:
     a. Send via email service (SendGrid, AWS SES, Resend)
     b. Update status to 'SENT' on success
     c. Increment retry_count and retry on failure (max 3 attempts)
     d. Update status to 'FAILED' after 3 failures
  4. Delete sent notifications after 7 days

Email Service Integration:
  - Provider: TBD (SendGrid, AWS SES, Resend, or custom SMTP)
  - API Key: Stored in environment variable
  - Rate Limit: 100 emails/hour (adjust per provider)

IMPLEMENTATION STATUS: ⚠️ PARTIALLY IMPLEMENTED
  - Email templates exist (lib/email-service.tsx)
  - Sends to console.log only (mock)
  - No actual email service integrated
  - No queue table exists
```

### 7.5 Realtime Event Broadcast

**Business Rule BR-BG-004: Event Broadcasting**
```
REALTIME EVENT SYSTEM:

Purpose: Push updates to connected clients without polling

Events:
  - Asset created/updated/deleted
  - Verification scan recorded
  - Disposal approved/rejected
  - Transfer approved/rejected
  - Depreciation run completed
  - User online/offline status

Implementation:
  - Protocol: WebSocket (Socket.IO)
  - Server: lib/realtime-server.ts
  - Channels:
    - GLOBAL: System-wide events
    - VERIFICATION: Verification exercise updates
    - NOTIFICATIONS: User notifications
    - APPROVALS: Approval workflow updates

Connection Flow:
  1. Client connects with authentication token
  2. Server validates token and extracts userId
  3. Client subscribes to relevant channels
  4. Server broadcasts events to channel subscribers
  5. Client receives events and updates UI

Broadcast Timing:
  - Immediately after database commit
  - Before returning API response
  - No delay or buffering

IMPLEMENTATION STATUS: ⚠️ PARTIALLY IMPLEMENTED
  - WebSocket server exists (lib/realtime-server.ts)
  - Client-side hook exists (hooks/use-realtime.ts)
  - Broadcasting works in verification module
  - NOT integrated into other modules (disposals, transfers)
```

---

## 8. Realtime Communication

### 8.1 WebSocket Architecture

**Business Rule BR-RT-001: WebSocket Server**
```
WEBSOCKET CONFIGURATION:

Library: Socket.IO 4.x
Protocol: WebSocket with polling fallback
Port: Same as HTTP server (upgrade connection)

Server Setup:
  - File: lib/realtime-server.ts
  - Singleton instance attached to HTTP server
  - CORS: Allow NEXT_PUBLIC_APP_URL origin

Client Setup:
  - Hook: hooks/use-realtime.ts
  - Auto-reconnect on disconnect
  - Exponential backoff: 1s, 2s, 4s, 8s, max 30s

Connection States:
  - CONNECTING: Initial handshake
  - CONNECTED: Active connection
  - DISCONNECTED: Connection lost, attempting reconnect
  - ERROR: Connection failed, exceeded retry limit

IMPLEMENTATION STATUS: ✅ IMPLEMENTED
```

**Implementation**:
```typescript
// File: lib/realtime-server.ts
import { Server as SocketIOServer } from "socket.io"

export class RealtimeServer {
  private io: SocketIOServer
  private userConnections: Map<string, Set<string>> = new Map()

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        credentials: true,
      },
      transports: ["websocket", "polling"],
    })

    this.setupMiddleware()
    this.setupConnectionHandlers()
  }

  private setupMiddleware() {
    this.io.use(async (socket, next) => {
      const token = socket.handshake.auth.token
      if (!token) {
        return next(new Error("Authentication required"))
      }

      const user = await verifyAuthToken(token)
      socket.userId = user.id
      socket.userRole = user.role
      next()
    })
  }

  private setupConnectionHandlers() {
    this.io.on("connection", (socket) => {
      console.log(`[v0] Client connected: ${socket.id} (User: ${socket.userId})`)

      // Track user connections
      if (socket.userId) {
        if (!this.userConnections.has(socket.userId)) {
          this.userConnections.set(socket.userId, new Set())
        }
        this.userConnections.get(socket.userId)!.add(socket.id)
      }

      // Subscribe to channels
      socket.on("subscribe", (channel: string) => {
        socket.join(channel)
      })

      // Unsubscribe from channels
      socket.on("unsubscribe", (channel: string) => {
        socket.leave(channel)
      })

      // Handle disconnect
      socket.on("disconnect", () => {
        if (socket.userId) {
          const userSockets = this.userConnections.get(socket.userId)
          userSockets?.delete(socket.id)
          if (userSockets?.size === 0) {
            this.userConnections.delete(socket.userId)
          }
        }
      })
    })
  }

  broadcast(channel: string, event: string, data: any) {
    this.io.to(channel).emit(event, {
      timestamp: new Date(),
      data,
    })
  }

  sendToUser(userId: string, event: string, data: any) {
    const socketIds = this.userConnections.get(userId)
    if (socketIds) {
      socketIds.forEach((socketId) => {
        this.io.to(socketId).emit(event, {
          timestamp: new Date(),
          data,
        })
      })
    }
  }
}
```

### 8.2 Event Types

**Business Rule BR-RT-002: Event Definitions**
```
REALTIME EVENTS:

Event Naming: {module}:{action}

Asset Events:
  - asset:created
  - asset:updated
  - asset:deleted
  - asset:approved
  - asset:qr_printed

Verification Events:
  - verification:scan_recorded
  - verification:exercise_created
  - verification:exercise_completed
  - verification:exception_resolved

Approval Events:
  - disposal:submitted
  - disposal:approved
  - disposal:rejected
  - transfer:submitted
  - transfer:approved
  - revaluation:approved

System Events:
  - user:online
  - user:offline
  - notification:new
  - notification:read

Payload Structure:
{
  "event": "verification:scan_recorded",
  "timestamp": "2024-12-17T14:30:00Z",
  "data": {
    "exerciseId": "VER-2024-001",
    "assetId": "FHC-ABJ01-ITA-2025-000134",
    "status": "VERIFIED",
    "scannedBy": "user@example.com"
  }
}
```

### 8.3 Channel Subscriptions

**Business Rule BR-RT-003: Channel Structure**
```
CHANNEL HIERARCHY:

Global Channel:
  - Name: "GLOBAL"
  - Subscribers: All authenticated users
  - Events: System-wide announcements, maintenance notices

Module Channels:
  - verification:{exerciseId}
  - disposal:{requestId}
  - transfer:{requestId}
  - revaluation:{requestId}

User Channels:
  - user:{userId}
  - Subscribers: Single user only
  - Events: Personal notifications, task assignments

SUBSCRIPTION RULES:
  1. User auto-subscribes to "GLOBAL" on connect
  2. User explicitly subscribes to module channels
  3. User auto-subscribes to own user:{userId} channel
  4. Unsubscribe when leaving page/unmounting component

CLIENT-SIDE USAGE:
const { emit, subscribe, unsubscribe } = useRealtime()

useEffect(() => {
  subscribe(`verification:${exerciseId}`)
  
  return () => {
    unsubscribe(`verification:${exerciseId}`)
  }
}, [exerciseId])
```

---

## 9. Notification System

### 9.1 Notification Types

**Business Rule BR-NOTIF-001: Notification Categories**
```
NOTIFICATION TYPES:

In-App Notifications:
  - Type: "info" | "warning" | "error" | "success"
  - Storage: notifications table in database
  - Display: Bell icon in header with unread count
  - Persistence: 90 days

Email Notifications:
  - Type: Email HTML template
  - Storage: notification_queue table (pending) or email service logs (sent)
  - Delivery: External email service (SendGrid/AWS SES/Resend)
  - Persistence: Queue cleared after 7 days

Push Notifications:
  - Type: Browser push notifications
  - Storage: Web Push API subscriptions
  - Delivery: Service worker
  - IMPLEMENTATION STATUS: ❌ NOT IMPLEMENTED

TRIGGER CONDITIONS:

Disposal Workflow:
  - Officer submits disposal → Notify approver
  - Approver approves → Notify officer
  - Approver rejects → Notify officer with remarks

Transfer Workflow:
  - Officer submits transfer → Notify department head
  - Department head approves → Notify officer
  - Department head rejects → Notify officer

Revaluation Workflow:
  - Officer submits revaluation → Notify finance approver
  - Finance approver approves → Notify officer
  - Finance approver rejects → Notify officer

Verification Workflow:
  - Exercise created → Notify assigned team members
  - Exercise completed → Notify coordinator
  - Asset reported missing → Notify custodian and admin

IMPLEMENTATION STATUS: ⚠️ PARTIALLY IMPLEMENTED
  - In-app notifications: Table exists, UI shows dummy data
  - Email notifications: Templates exist, sends to console.log only
  - Push notifications: Not implemented
```

### 9.2 Notification Repository

**Business Rule BR-NOTIF-002: Notification Storage**
```
NOTIFICATION REPOSITORY:

File: lib/repositories/notification-repository.ts

Methods:
  - create(notification): Insert new notification
  - getAll(filters, pagination): Fetch user notifications
  - markAsRead(id): Mark single notification as read
  - markAllAsRead(userId): Mark all user notifications as read
  - getUnreadCount(userId): Count unread notifications
  - deleteOld(days): Delete notifications older than N days

Database Table: notifications
  - id: Primary key
  - user_id: Recipient user ID
  - title: Short notification title
  - message: Full notification message
  - notification_type: 'info' | 'warning' | 'error' | 'success'
  - related_module: 'Assets' | 'Disposals' | 'Transfers' | etc.
  - related_record_id: ID of related record (e.g., disposal ID)
  - is_read: Boolean
  - read_at: Timestamp when marked as read
  - created_at: Timestamp when created

USAGE EXAMPLE:
await notificationRepository.create({
  user_id: approverId,
  title: "New Disposal Request",
  message: `Disposal request #${disposalId} requires your approval`,
  notification_type: "info",
  related_module: "Disposals",
  related_record_id: disposalId
})

IMPLEMENTATION STATUS: ✅ Repository implemented, ❌ NOT integrated into workflows
```

### 9.3 Email Templates

**Business Rule BR-NOTIF-003: Email Content**
```
EMAIL TEMPLATES:

Location: lib/email-service.tsx

Templates:
  1. Disposal Approval
  2. Disposal Rejection
  3. Disposal Submission
  4. Transfer Approval
  5. Transfer Rejection
  6. Revaluation Approval
  7. Revaluation Rejection
  8. Verification Exercise Started
  9. Asset Reported Missing

Template Structure:
  - HTML email with inline CSS
  - Federal High Court branding
  - Action buttons (View Details)
  - Summary table (Asset, ID, Requester, Date)
  - Footer with system signature

Example:
function generateApprovalTemplate(notification: DisposalNotification): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><style>...</style></head>
    <body>
      <h2>Disposal Request Approved</h2>
      <p>Dear ${notification.recipientName},</p>
      <p>Your disposal request has been approved.</p>
      <table>
        <tr><td>Asset:</td><td>${notification.assetName}</td></tr>
        <tr><td>Asset ID:</td><td>${notification.assetId}</td></tr>
        <tr><td>Request ID:</td><td>${notification.disposalId}</td></tr>
      </table>
      <a href="${appUrl}/disposal/details/${notification.disposalId}">View Details</a>
      <p>Federal Assets Management System</p>
    </body>
    </html>
  `
}

IMPLEMENTATION STATUS: ✅ Templates exist, ❌ Email sending NOT implemented
```

---

## 10. File Upload Handling

### 10.1 Upload Configuration

**Business Rule BR-FILE-001: Upload Constraints**
```
FILE UPLOAD LIMITS:

Per File:
  - Max size: 10 MB
  - Allowed types: PDF, PNG, JPG, JPEG, CSV, XLSX, XLS

Per Request:
  - Max files: 10
  - Max total size: 50 MB

Endpoints with File Upload:
  - POST /api/assets (photos)
  - POST /api/assets/bulk-upload (CSV/Excel)
  - POST /api/disposals (attachments)
  - POST /api/revaluations (valuation certificate)
  - POST /api/verification/[id]/scan (photos)

MIME Type Validation:
  - Checked on server side
  - Rejects files with mismatched extension/MIME

File Naming:
  - Original filename preserved in metadata
  - Stored with UUID: {uuid}-{original-name}
  - Prevents filename conflicts

IMPLEMENTATION STATUS: ⚠️ PARTIALLY IMPLEMENTED
  - File upload parsing works
  - NO file storage implemented (files discarded)
  - Should integrate with Vercel Blob or cloud storage
```

### 10.2 File Storage

**Business Rule BR-FILE-002: Storage Strategy**
```
STORAGE OPTIONS:

Current (Development):
  - Files NOT persisted
  - Parsed and validated only
  - Discarded after processing

Production (Planned):
  - Option 1: Vercel Blob Storage
  - Option 2: AWS S3
  - Option 3: Azure Blob Storage
  - Option 4: Local filesystem (self-hosted only)

Storage Structure:
  /uploads/
    /assets/
      /photos/
        /{asset-id}/
          {uuid}-{filename}.jpg
    /disposals/
      /attachments/
        /{disposal-id}/
          {uuid}-{filename}.pdf
    /revaluations/
      /certificates/
        /{revaluation-id}/
          {uuid}-{filename}.pdf
    /bulk-uploads/
      /{upload-id}/
        {uuid}-{filename}.csv

Access Control:
  - Private: Require authentication to download
  - Pre-signed URLs: Generate temporary download links
  - Expiration: URLs expire after 1 hour

IMPLEMENTATION STATUS: ❌ NOT IMPLEMENTED
```

### 10.3 CSV/Excel Processing

**Business Rule BR-FILE-003: Bulk Upload Processing**
```
BULK UPLOAD WORKFLOW:

1. File Upload:
   - Endpoint: POST /api/assets/bulk-upload
   - Content-Type: multipart/form-data
   - Field name: "file"

2. File Parsing:
   - CSV: Parse with papaparse library
   - Excel: Parse with xlsx library
   - Encoding: UTF-8
   - Max rows: 1000

3. Validation:
   - Check CSV headers match template
   - Validate each row:
     - Required fields present
     - Data types correct
     - Enum values valid
     - Location depth requirements met
   - Return array of errors with row numbers

4. Preview:
   - Return validation results to frontend
   - Show success count, error count, warnings
   - Display expandable error list

5. Import:
   - If validateOnly=true, stop here
   - If validateOnly=false, insert valid rows
   - Return created asset IDs

ERROR HANDLING:
  - Row-level errors: Return all errors, don't import any rows
  - Partial import: NOT SUPPORTED (all or nothing)
  - Duplicate detection: Check asset names before insert

IMPLEMENTATION STATUS: ⚠️ PARTIALLY IMPLEMENTED
  - CSV parsing works
  - Validation implemented
  - Preview works
  - Import NOT fully implemented (stub)
```

---

## 11. Integration Patterns

### 11.1 Repository Pattern

**Business Rule BR-PATTERN-001: Data Access Layer**
```
REPOSITORY PATTERN:

Purpose: Abstract database operations into reusable classes

Structure:
  lib/repositories/
    ├── base-repository.ts       # Base class with common methods
    ├── asset-repository.ts
    ├── disposal-repository.ts
    ├── transfer-repository.ts
    ├── revaluation-repository.ts
    ├── verification-repository.ts
    ├── audit-repository.ts
    ├── notification-repository.ts
    ├── user-repository.ts
    └── index.ts                  # Export all repositories

Base Repository Methods:
  - executeQuery<T>(sql, params): Promise<T[]>
  - executePaginated<T>(sql, countSql, params, pagination): Promise<QueryResult<T>>
  - executeInsert(sql, params): Promise<InsertResult>
  - executeUpdate(sql, params): Promise<UpdateResult>
  - executeDelete(sql, params): Promise<DeleteResult>

Repository Instance:
  import { Repositories } from "@/lib/repositories"
  
  const repos = Repositories.getInstance(dbPool)
  const assets = await repos.assets.getAll({ status: "ACTIVE" })

BENEFITS:
  - Centralized query logic
  - Type-safe database operations
  - Reusable pagination/filtering
  - Easier testing (mock repositories)

IMPLEMENTATION STATUS: ✅ FULLY IMPLEMENTED
```

### 11.2 Service Layer

**Business Rule BR-PATTERN-002: Business Logic Layer**
```
SERVICE PATTERN:

Purpose: Encapsulate complex business logic outside of API routes

Structure:
  lib/services/
    ├── asset-service.ts
    ├── disposal-service.ts
    ├── transfer-service.ts
    ├── revaluation-service.ts
    ├── depreciation-service.ts
    ├── location-context-service.ts
    └── audit-service.ts

Example Service:
  export class AssetService {
    constructor(private repos: Repositories) {}
    
    async createAsset(data: CreateAssetRequest): Promise<Asset> {
      // 1. Validate business rules
      await this.validateAssetCreation(data)
      
      // 2. Generate Asset ID
      const assetId = await this.generateAssetId(data.divisionCode, data.category)
      
      // 3. Generate QR code
      const qrCode = await this.generateQRCode(assetId)
      
      // 4. Insert into database
      const asset = await this.repos.assets.create({
        ...data,
        assetId,
        qrCode
      })
      
      // 5. Broadcast realtime event
      await realtimeEmitter.assetCreated(asset)
      
      // 6. Record audit log
      await this.repos.audit.create({
        action: "CREATE",
        module: "Assets",
        objectId: assetId
      })
      
      return asset
    }
    
    private async validateAssetCreation(data: CreateAssetRequest): Promise<void> {
      // Business rule validation logic
    }
  }

Usage in API Route:
  const assetService = new AssetService(repos)
  const asset = await assetService.createAsset(body)

BENEFITS:
  - Keeps API routes thin (delegation)
  - Reusable business logic
  - Easier unit testing
  - Transaction management in one place

IMPLEMENTATION STATUS: ⚠️ PARTIALLY IMPLEMENTED
  - location-context-service.ts exists
  - Most logic still in API routes (should be refactored)
```

### 11.3 API Client Pattern

**Business Rule BR-PATTERN-003: Frontend API Integration**
```
API CLIENT PATTERN:

Purpose: Centralized, type-safe API calls from frontend

Structure:
  lib/api-service.ts              # High-level API methods
  lib/api-client.ts               # Low-level HTTP client
  docs/api-contracts.ts           # TypeScript interfaces

API Service Methods:
  - ApiService.getAssets(params): Promise<GetAssetsResponse>
  - ApiService.createAsset(data): Promise<CreateAssetResponse>
  - ApiService.createDisposal(data): Promise<CreateDisposalResponse>
  - ... (one method per endpoint)

Benefits:
  - Type safety end-to-end
  - Centralized error handling
  - Consistent request/response format
  - Easy to mock for testing

Usage in Components:
  import { ApiService } from "@/lib/api-service"
  
  const assets = await ApiService.getAssets({ page: 1, pageSize: 50 })

Error Handling:
  try {
    const asset = await ApiService.createAsset(data)
  } catch (error) {
    if (error.code === "VAL_001") {
      // Show validation errors
    } else {
      // Show generic error
    }
  }

IMPLEMENTATION STATUS: ✅ FULLY IMPLEMENTED
```

---

## 12. Performance & Optimization

### 12.1 Query Optimization

**Business Rule BR-PERF-001: Database Indexes**
```
REQUIRED INDEXES:

assets table:
  - PRIMARY KEY (id)
  - UNIQUE INDEX (asset_id)
  - INDEX (category)
  - INDEX (status)
  - INDEX (context_node_id)
  - INDEX (premises_node_id)
  - INDEX (created_at)
  - FULLTEXT INDEX (name)

verification_scans table:
  - PRIMARY KEY (id)
  - INDEX (exercise_id)
  - INDEX (asset_id)
  - UNIQUE INDEX (exercise_id, asset_id)

depreciation_postings table:
  - PRIMARY KEY (id)
  - INDEX (asset_id, period)
  - INDEX (period)

audit_log table:
  - PRIMARY KEY (id)
  - INDEX (user_id)
  - INDEX (module, object_id)
  - INDEX (created_at)

QUERY PERFORMANCE TARGETS:
  - Simple SELECT by ID: <10ms
  - Paginated list query: <50ms
  - Complex JOIN query: <100ms
  - Bulk INSERT (100 rows): <500ms

IMPLEMENTATION STATUS: ⚠️ PARTIAL
  - Primary keys and unique constraints exist
  - Foreign key indexes exist
  - FULLTEXT indexes NOT created
  - Should add compound indexes for common filter combinations
```

### 12.2 Caching Strategy

**Business Rule BR-PERF-002: Response Caching**
```
CACHING STRATEGY:

Cache-Control Headers:
  - GET /api/assets: Cache-Control: no-cache (always fresh)
  - GET /api/location-nodes: Cache-Control: public, max-age=3600 (1 hour)
  - GET /api/admin/lookup-values: Cache-Control: public, max-age=86400 (24 hours)

In-Memory Caching:
  - Lookup values cached in memory for 1 hour
  - Location templates cached in memory for 1 hour
  - Asset class rules cached in memory for 1 hour

Redis Caching (Planned):
  - Session data
  - Frequently accessed assets
  - Verification exercise progress
  - TTL: 5-15 minutes

IMPLEMENTATION STATUS: ❌ NOT IMPLEMENTED
  - No caching headers set
  - No in-memory caching
  - No Redis integration
```

### 12.3 Rate Limiting

**Business Rule BR-PERF-003: Request Rate Limits**
```
RATE LIMITS:

Per IP Address:
  - Anonymous: 100 requests/hour
  - Authenticated: 1000 requests/hour
  - Admin: 5000 requests/hour

Per Endpoint:
  - POST /api/assets: 10 requests/minute
  - POST /api/assets/bulk-upload: 2 requests/minute
  - POST /api/depreciation/run: 1 request/hour
  - GET endpoints: No specific limit (use global limit)

Response Headers:
  - X-RateLimit-Limit: Maximum requests allowed
  - X-RateLimit-Remaining: Requests remaining
  - X-RateLimit-Reset: Timestamp when limit resets

Error Response (429 Too Many Requests):
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Try again in 60 seconds.",
    "retryAfter": 60
  }
}

IMPLEMENTATION STATUS: ❌ NOT IMPLEMENTED
  - No rate limiting middleware
  - Should use Vercel Edge Config or Redis
```

---

## Appendices

### A. API Route Inventory

Total API Routes: 42

**Assets (9 routes)**:
- GET /api/assets
- POST /api/assets
- GET /api/assets/[id]
- DELETE /api/assets/[id]
- POST /api/assets/[id]/approve
- GET /api/assets/[id]/qr-code
- POST /api/assets/[id]/qr-code/print
- POST /api/assets/[id]/qr-code/reprint
- POST /api/assets/[id]/report-issue
- GET /api/assets/[id]/scan-history
- POST /api/assets/[id]/verify
- GET /api/assets/migration-report

**Auth (4 routes)**:
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/refresh

**Financial (3 routes)**:
- POST /api/depreciation/run
- GET /api/disposals
- POST /api/disposals
- GET /api/revaluations
- POST /api/revaluations
- GET /api/transfers
- POST /api/transfers

**Verification (2 routes)**:
- POST /api/verification/[exerciseId]/scan
- POST /api/verification/submit

**Location (15 routes)**:
- GET /api/location-nodes
- GET /api/location-nodes/[id]/context
- GET /api/location-nodes/[id]/path
- GET /api/location-templates
- POST /api/location-templates
- GET /api/location-templates/[id]
- PUT /api/location-templates/[id]
- DELETE /api/location-templates/[id]
- GET /api/location-rules
- POST /api/location-rules
- PUT /api/location-rules/[id]
- DELETE /api/location-rules/[id]
- GET /api/location-history/recent
- GET /api/location-history/frequent
- POST /api/location-history/record
- GET /api/location-history/session-lock
- POST /api/location-history/session-lock
- DELETE /api/location-history/session-lock

**Admin (7 routes)**:
- GET /api/admin/ab-tests
- POST /api/admin/ab-tests
- GET /api/admin/env-vars
- POST /api/admin/env-vars
- DELETE /api/admin/env-vars/[id]
- GET /api/admin/feature-flags
- POST /api/admin/feature-flags
- GET /api/admin/location-context-defaults
- POST /api/admin/location-context-defaults
- PUT /api/admin/location-context-defaults/[id]

**Utilities (2 routes)**:
- POST /api/qr/batch-print
- POST /api/realtime/emit

### B. Environment Variables

Required:
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `DB_USER`: Database username
- `DB_PASSWORD`: Database password
- `DB_NAME`: Database name
- `NEXT_PUBLIC_APP_URL`: Full app URL for QR codes

Optional:
- `DB_CONNECTION_LIMIT`: Pool size (default: 10)
- `EMAIL_SERVICE_API_KEY`: For email notifications
- `REDIS_URL`: For caching/rate limiting
- `BLOB_STORAGE_URL`: For file uploads

### C. Technology Dependencies

**Runtime**:
- Node.js 20+
- Next.js 16
- React 19

**Database**:
- MariaDB 10.11+ or MySQL 8.0+
- mariadb npm package (connection pooling)

**Realtime**:
- Socket.IO 4.x (server and client)

**Validation**:
- Zod (schema validation)

**File Processing**:
- papaparse (CSV parsing)
- xlsx (Excel parsing)
- qrcode (QR code generation)

**Future**:
- SendGrid/AWS SES/Resend (email)
- Vercel Blob/AWS S3 (file storage)
- Redis (caching/sessions)

---

**End of FRD Step 8: Background Processes & API Integration**

---
