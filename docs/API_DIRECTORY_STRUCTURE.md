# FAMS Backend API Directory Structure

## Overview
All backend API routes are implemented in the `/app/api` directory following Next.js 13+ App Router conventions.

## Directory Structure

```
app/api/
├── admin/
│   ├── env-vars/
│   │   ├── route.ts                 # GET, POST environment variables
│   │   └── [id]/
│   │       └── route.ts             # PATCH, DELETE environment variable
│   ├── settings/
│   │   └── route.ts                 # GET, PATCH admin settings
│   └── lookup-values/
│       ├── route.ts                 # GET, POST lookup values
│       └── [id]/
│           └── route.ts             # PATCH, DELETE lookup value
├── assets/
│   ├── route.ts                     # GET, POST assets
│   ├── [id]/
│   │   └── route.ts                 # GET, PATCH, DELETE asset
│   └── bulk-upload/
│       └── route.ts                 # POST bulk upload
├── depreciation/
│   ├── run/
│   │   └── route.ts                 # POST run depreciation
│   ├── schedule/
│   │   └── route.ts                 # GET depreciation schedule
│   └── summary/
│       └── route.ts                 # GET depreciation summary
├── disposals/
│   ├── route.ts                     # GET, POST disposals
│   └── [id]/
│       ├── route.ts                 # GET disposal details
│       ├── approve/
│       │   └── route.ts             # POST approve disposal
│       ├── reject/
│       │   └── route.ts             # POST reject disposal
│       └── complete/
│           └── route.ts             # POST complete disposal
├── transfers/
│   ├── route.ts                     # GET, POST transfers
│   └── [id]/
│       ├── route.ts                 # GET transfer details
│       ├── approve/
│       │   └── route.ts             # POST approve transfer
│       └── reject/
│           └── route.ts             # POST reject transfer
├── revaluations/
│   ├── route.ts                     # GET, POST revaluations
│   └── [id]/
│       ├── route.ts                 # GET revaluation details
│       ├── approve/
│       │   └── route.ts             # POST approve revaluation
│       └── reject/
│           └── route.ts             # POST reject revaluation
├── verification/
│   └── exercises/
│       ├── route.ts                 # GET, POST verification exercises
│       └── [id]/
│           ├── route.ts             # GET exercise details
│           ├── assets/
│           │   └── [assetId]/
│           │       └── verify/
│           │           └── route.ts # POST verify asset
│           ├── exceptions/
│           │   └── [exceptionId]/
│           │       └── resolve/
│           │           └── route.ts # POST resolve exception
│           └── close/
│               └── route.ts         # POST close exercise
├── reports/
│   ├── generate/
│   │   └── route.ts                 # POST generate report
│   └── ipsas-ppe-schedule/
│       └── route.ts                 # GET IPSAS PPE schedule
├── audit-logs/
│   ├── route.ts                     # GET audit logs
│   └── [id]/
│       └── route.ts                 # GET audit log details
└── auth/
    ├── login/
    │   └── route.ts                 # POST login
    ├── logout/
    │   └── route.ts                 # POST logout
    └── me/
        └── route.ts                 # GET current user
```

## API Response Format

All APIs follow a consistent response format:

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "meta": { /* pagination or additional metadata */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": { /* optional error details */ }
  }
}
```

## Implementation Status

✅ Implemented:
- `/api/admin/env-vars` - Environment variables CRUD
- `/api/assets` - Asset management
- `/api/depreciation/run` - Depreciation processing
- `/api/disposals` - Disposal workflow
- `/api/transfers` - Transfer workflow
- `/api/revaluations` - Revaluation workflow

🔄 To be implemented (mock data ready):
- Verification exercises
- Reports generation
- Audit logs
- Authentication

## Next Steps

1. Replace mock data with actual database queries
2. Implement authentication middleware
3. Add input validation with Zod schemas
4. Implement rate limiting
5. Add API documentation with Swagger/OpenAPI
