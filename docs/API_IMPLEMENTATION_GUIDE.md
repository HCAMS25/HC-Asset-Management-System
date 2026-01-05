# API Implementation Guide for FAMS

## Overview

This guide provides implementation details for backend developers to build the API endpoints required by the FAMS frontend application.

## Architecture

**Stack Recommendation:**
- **Framework**: Next.js App Router API Routes (`app/api/**/route.ts`)
- **Database**: PostgreSQL or MySQL with Prisma ORM
- **Authentication**: NextAuth.js or Clerk
- **File Storage**: Vercel Blob or AWS S3
- **Email**: Resend or SendGrid

## Priority Implementation Order

### Phase 1: Core Asset Management (Week 1-2)
1. `POST /api/auth/login` - User authentication
2. `GET /api/assets` - List assets with filters
3. `POST /api/assets` - Create asset
4. `GET /api/assets/:id` - Get asset details
5. `PATCH /api/assets/:id` - Update asset
6. `POST /api/assets/bulk-upload` - Bulk import

### Phase 2: Financial Operations (Week 3-4)
7. `POST /api/depreciation/run` - Run depreciation
8. `GET /api/depreciation/schedule` - Get schedule
9. `GET /api/depreciation/summary` - Get summary
10. `POST /api/reports/ipsas-ppe-schedule` - IPSAS report

### Phase 3: Workflow Approvals (Week 5-6)
11. `POST /api/disposals` - Initiate disposal
12. `POST /api/disposals/:id/approve` - Approve disposal
13. `POST /api/disposals/:id/reject` - Reject disposal
14. `POST /api/disposals/:id/complete` - Complete disposal
15. `POST /api/transfers` - Initiate transfer
16. `POST /api/transfers/:id/approve` - Approve transfer
17. `POST /api/revaluations` - Record revaluation
18. `POST /api/revaluations/:id/approve` - Approve revaluation

### Phase 4: Verification & Audit (Week 7-8)
19. `POST /api/verification/exercises` - Create exercise
20. `POST /api/verification/exercises/:id/assets/:assetId/verify` - Verify asset
21. `GET /api/audit-logs` - Get audit trail
22. `GET /api/admin/settings` - Get system settings
23. `PATCH /api/admin/settings` - Update settings

## Database Schema Requirements

### Core Tables

```sql
-- Assets table
CREATE TABLE assets (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  acquisition_date DATE NOT NULL,
  acquisition_cost DECIMAL(15, 2) NOT NULL,
  current_nbv DECIMAL(15, 2) NOT NULL,
  accumulated_depreciation DECIMAL(15, 2) DEFAULT 0,
  status VARCHAR(50) NOT NULL,
  condition VARCHAR(50),
  location_id VARCHAR(50),
  custodian_id VARCHAR(50),
  qr_code_url TEXT,
  attributes JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Locations table
CREATE TABLE locations (
  id VARCHAR(50) PRIMARY KEY,
  country VARCHAR(100),
  state VARCHAR(100),
  lga VARCHAR(100),
  facility VARCHAR(255),
  room VARCHAR(255),
  full_path TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

-- Custodians table
CREATE TABLE custodians (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  department VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE
);

-- Depreciation entries
CREATE TABLE depreciation_entries (
  id VARCHAR(50) PRIMARY KEY,
  asset_id VARCHAR(50) REFERENCES assets(id),
  period VARCHAR(20) NOT NULL,
  opening_cost DECIMAL(15, 2),
  depreciation_rate DECIMAL(5, 2),
  depreciation_expense DECIMAL(15, 2),
  accumulated_depreciation DECIMAL(15, 2),
  net_book_value DECIMAL(15, 2),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Disposal requests
CREATE TABLE disposal_requests (
  id VARCHAR(50) PRIMARY KEY,
  asset_id VARCHAR(50) REFERENCES assets(id),
  disposal_type VARCHAR(100) NOT NULL,
  reason TEXT NOT NULL,
  proposed_date DATE,
  actual_date DATE,
  proposed_proceeds DECIMAL(15, 2),
  actual_proceeds DECIMAL(15, 2),
  gain_loss DECIMAL(15, 2),
  status VARCHAR(50) NOT NULL,
  initiator_id VARCHAR(50),
  approver_id VARCHAR(50),
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Transfer requests
CREATE TABLE transfer_requests (
  id VARCHAR(50) PRIMARY KEY,
  asset_id VARCHAR(50) REFERENCES assets(id),
  transfer_type VARCHAR(100) NOT NULL,
  from_location_id VARCHAR(50),
  to_location_id VARCHAR(50),
  from_custodian_id VARCHAR(50),
  to_custodian_id VARCHAR(50),
  reason TEXT NOT NULL,
  request_date DATE,
  effective_date DATE,
  status VARCHAR(50) NOT NULL,
  initiator_id VARCHAR(50),
  approver_id VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Revaluation requests
CREATE TABLE revaluation_requests (
  id VARCHAR(50) PRIMARY KEY,
  asset_id VARCHAR(50) REFERENCES assets(id),
  valuation_date DATE NOT NULL,
  valuation_method VARCHAR(100),
  new_fair_value DECIMAL(15, 2),
  revaluation_surplus DECIMAL(15, 2),
  valuer_name VARCHAR(255),
  certificate_url TEXT,
  status VARCHAR(50) NOT NULL,
  initiator_id VARCHAR(50),
  approver_id VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Verification exercises
CREATE TABLE verification_exercises (
  id VARCHAR(50) PRIMARY KEY,
  exercise_name VARCHAR(255) NOT NULL,
  start_date DATE,
  end_date DATE,
  status VARCHAR(50) NOT NULL,
  scope JSONB,
  team_assignments JSONB,
  created_by VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Verification entries
CREATE TABLE verification_entries (
  id VARCHAR(50) PRIMARY KEY,
  exercise_id VARCHAR(50) REFERENCES verification_exercises(id),
  asset_id VARCHAR(50) REFERENCES assets(id),
  expected_location VARCHAR(255),
  actual_location VARCHAR(255),
  status VARCHAR(50) NOT NULL,
  condition VARCHAR(50),
  photos JSONB,
  notes TEXT,
  verified_by VARCHAR(50),
  verified_at TIMESTAMP
);

-- Audit logs
CREATE TABLE audit_logs (
  id VARCHAR(50) PRIMARY KEY,
  timestamp TIMESTAMP DEFAULT NOW(),
  user_id VARCHAR(50),
  user_name VARCHAR(255),
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  module VARCHAR(100) NOT NULL,
  object_id VARCHAR(50),
  object_type VARCHAR(100),
  before_values JSONB,
  after_values JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  session_id VARCHAR(255)
);
```

## Security Requirements

1. **Authentication**: All endpoints except `/api/auth/login` require valid session token
2. **Authorization**: Role-based access control (RBAC) for different user types
3. **Input Validation**: Validate all inputs using Zod or similar
4. **SQL Injection Prevention**: Use parameterized queries
5. **File Upload Security**: Validate file types, scan for malware, limit file sizes
6. **Rate Limiting**: Implement rate limiting on all endpoints
7. **Audit Logging**: Log all CREATE, UPDATE, DELETE operations

## Error Handling Standards

All error responses must follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VAL_001",
    "message": "Validation error",
    "details": {
      "field": "acquisitionCost",
      "message": "Must be a positive number"
    }
  },
  "timestamp": "2024-01-20T10:30:00Z"
}
```

## Testing Requirements

1. Unit tests for all business logic
2. Integration tests for all API endpoints
3. Load testing for high-traffic endpoints (asset list, reports)
4. Security testing (penetration testing)

## Performance Considerations

1. **Pagination**: All list endpoints must support pagination
2. **Caching**: Cache frequently accessed data (lookup values, settings)
3. **Database Indexing**: Index all foreign keys and commonly queried fields
4. **Query Optimization**: Use database query optimization tools
5. **Background Jobs**: Use queue system for long-running tasks (bulk import, report generation)

## Documentation

API documentation should be auto-generated using OpenAPI/Swagger based on these contracts.
