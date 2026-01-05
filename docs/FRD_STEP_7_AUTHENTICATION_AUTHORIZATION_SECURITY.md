# FRD Step 7: Authentication, Authorization & Security Business Rules

**Document Type:** Functional Requirements Document (AS-BUILT)  
**System:** Federal Assets Management System (FAMS)  
**Module:** Authentication, Authorization & Security  
**Version:** 1.0  
**Date:** December 2024  
**Status:** AS-BUILT (Documents Current Implementation)

---

## Table of Contents

1. [Overview](#1-overview)
2. [User Authentication Business Rules](#2-user-authentication-business-rules)
3. [Role-Based Access Control (RBAC)](#3-role-based-access-control-rbac)
4. [Permission Matrix](#4-permission-matrix)
5. [Session Management](#5-session-management)
6. [Password Security](#6-password-security)
7. [Audit Trail & Activity Logging](#7-audit-trail--activity-logging)
8. [Security Controls](#8-security-controls)
9. [API Authentication](#9-api-authentication)
10. [Implementation Status & Gaps](#10-implementation-status--gaps)

---

## 1. Overview

### 1.1 Purpose

This document specifies the complete authentication, authorization, and security business rules for FAMS as currently implemented in the codebase. It documents user authentication flows, role-based permissions, audit logging mechanisms, and security controls.

### 1.2 Current Implementation Status

**CRITICAL IMPLEMENTATION GAP**: The authentication system is currently in **DEV BYPASS MODE** where authentication is effectively disabled for development purposes.

**Current State**:
- Authentication Context exists but always returns authenticated = true
- User session is hardcoded to "Super Admin"
- No actual password validation occurs
- No session expiry enforcement
- Token management is stubbed out
- Protected route middleware is disabled

**Database Schema**: Fully designed and ready
**Frontend Components**: Login page exists
**API Endpoints**: `/api/auth/login` endpoint exists but not integrated

### 1.3 Data Model

**Primary Tables**:
- `users` - User accounts and profile information
- `audit_logs` - Complete system activity audit trail
- `organizations` - Organizational hierarchy (referenced)

---

## 2. User Authentication Business Rules

### 2.1 User Schema

**Business Rule BR-AUTH-001: User Account Structure**

```sql
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('Super Admin', 'Admin', 'Asset Officer', 'Finance Officer', 
              'Senior Approver', 'Department Head', 'Field Officer', 'Viewer') NOT NULL,
    organization_id CHAR(36),
    department VARCHAR(100),
    phone_number VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)
```

**Field Validation Rules**:

```
FIELD: email
  - MUST be unique across all users
  - MUST be valid email format (RFC 5322)
  - MUST be lowercase
  - Cannot be changed after creation
  - Example: "john.doe@fhc.gov.ng"

FIELD: password_hash
  - MUST be bcrypt hash (NOT plaintext)
  - bcrypt rounds: 10 (planned, not enforced)
  - Never returned in API responses
  - Never logged in audit trail

FIELD: full_name
  - MUST be between 2-255 characters
  - Cannot be empty
  - May contain spaces, hyphens, apostrophes
  - Example: "Olawale O'Brien Johnson-Smith"

FIELD: role
  - MUST be one of 8 predefined roles
  - Cannot be NULL
  - Super Admin role assignment requires existing Super Admin approval
  - Role changes are audited

FIELD: is_active
  - DEFAULT: TRUE
  - When FALSE, user cannot login
  - Soft delete mechanism (preferred over hard delete)
  - Deactivation requires audit justification

FIELD: last_login
  - Automatically updated on successful login
  - Used for inactive account detection
  - NULL for never-logged-in users

FIELD: email_verified
  - DEFAULT: FALSE
  - Set to TRUE after email verification
  - NOT currently enforced (implementation gap)
```

### 2.2 Login Workflow

**Business Rule BR-AUTH-002: User Login Process**

```
STEP 1: User submits credentials
  INPUT:
    - email: string (required)
    - password: string (required)
  
  VALIDATION:
    - Email format valid
    - Password not empty
    - Fields not missing

STEP 2: Database lookup
  QUERY:
    SELECT id, email, password_hash, full_name, role, department, is_active
    FROM users
    WHERE email = ? AND is_active = TRUE
  
  IF no rows returned:
    RETURN error: "Invalid credentials"
    LOG failed login attempt
    INCREMENT failed_login_count
    IF failed_login_count >= 5:
      LOCK account for 15 minutes

STEP 3: Password verification
  VERIFY:
    bcrypt.compare(submitted_password, stored_password_hash)
  
  IF verification fails:
    RETURN error: "Invalid credentials"
    LOG failed login attempt
    Do NOT reveal whether email or password was wrong (security)

STEP 4: Generate session token
  GENERATE:
    session_token = UUID v4
    expires_at = current_time + 8 hours
  
  STORE:
    INSERT INTO sessions (user_id, token, expires_at)
    VALUES (user.id, session_token, expires_at)

STEP 5: Update user record
  UPDATE users
  SET last_login = NOW()
  WHERE id = user.id

STEP 6: Create audit log entry
  INSERT INTO audit_logs (
    user_id, action, module, ip_address, user_agent
  ) VALUES (
    user.id, 'Login', 'Auth', request.ip, request.userAgent
  )

STEP 7: Return session data
  RESPONSE:
    {
      "success": true,
      "data": {
        "userId": user.id,
        "email": user.email,
        "fullName": user.full_name,
        "role": user.role,
        "department": user.department,
        "permissions": [...], // Derived from role
        "sessionToken": session_token,
        "expiresAt": expires_at.toISOString()
      }
    }
  
  SET COOKIE:
    - Name: "fams_session_token"
    - Value: session_token
    - HttpOnly: true
    - Secure: true (production only)
    - SameSite: "Strict"
    - Max-Age: 28800 (8 hours)
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- Login API route exists but always returns mock Super Admin user
- No password hashing occurs
- No session management
- No failed login tracking
- No account lockout mechanism

### 2.3 Logout Workflow

**Business Rule BR-AUTH-003: User Logout Process**

```
STEP 1: Extract session token
  FROM: Authorization header or cookie
  FORMAT: "Bearer {token}" or cookie value

STEP 2: Invalidate session
  UPDATE sessions
  SET is_active = FALSE, logged_out_at = NOW()
  WHERE token = ? AND is_active = TRUE

STEP 3: Create audit log entry
  INSERT INTO audit_logs (
    user_id, action, module
  ) VALUES (
    user.id, 'Logout', 'Auth'
  )

STEP 4: Clear client-side storage
  CLEAR:
    - localStorage.removeItem('fams_session_token')
    - localStorage.removeItem('fams_user_data')
    - DELETE session cookie

STEP 5: Redirect to login page
  REDIRECT: /login
```

**CURRENT IMPLEMENTATION STATUS**: ⚠️ PARTIALLY IMPLEMENTED
- Logout function exists in AuthContext
- Clears local storage
- Does NOT invalidate server-side session (no session table)
- Redirects to login page

### 2.4 Session Validation

**Business Rule BR-AUTH-004: Session Token Validation**

```
ON EVERY API REQUEST:

STEP 1: Extract token
  FROM: Authorization header OR cookie
  FORMAT: "Bearer {token}"

STEP 2: Validate token format
  IF token missing:
    RETURN 401 Unauthorized
  IF token format invalid:
    RETURN 401 Unauthorized

STEP 3: Lookup session
  QUERY:
    SELECT s.id, s.user_id, s.expires_at, u.is_active, u.role
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ? AND s.is_active = TRUE

  IF no rows:
    RETURN 401 Unauthorized "Invalid session"

STEP 4: Check expiration
  IF NOW() > expires_at:
    UPDATE sessions SET is_active = FALSE WHERE id = session.id
    RETURN 401 Unauthorized "Session expired"

STEP 5: Check user account status
  IF user.is_active = FALSE:
    RETURN 403 Forbidden "Account deactivated"

STEP 6: Attach user to request context
  request.user = {
    id: user.id,
    role: user.role,
    ...
  }

STEP 7: Proceed to route handler
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No session validation occurs
- All requests proceed without authentication
- Request context does not include authenticated user

---

## 3. Role-Based Access Control (RBAC)

### 3.1 Role Definitions

**Business Rule BR-RBAC-001: System Roles**

```
ENUM: user_role

VALUES:
  1. 'Super Admin'
     - Full system access
     - User management
     - System configuration
     - Cannot be restricted

  2. 'Admin'
     - Asset management
     - Approval authority
     - Limited system configuration
     - Cannot manage users

  3. 'Asset Officer'
     - Create and edit assets
     - Initiate transfers/disposals
     - View assets in their MDA
     - Cannot approve

  4. 'Finance Officer'
     - Run depreciation
     - Approve disposals
     - View financial reports
     - Cannot create assets

  5. 'Senior Approver'
     - Approve disposals
     - Approve revaluations
     - View all assets
     - Cannot create/edit

  6. 'Department Head'
     - Approve transfers
     - View department assets
     - Cannot create/edit

  7. 'Field Officer'
     - Execute verifications
     - Scan QR codes
     - Report issues
     - Cannot access financial data

  8. 'Viewer'
     - Read-only access
     - View assets
     - Generate reports
     - Cannot modify anything
```

### 3.2 Permission System

**Business Rule BR-RBAC-002: Permission Mapping**

```
PERMISSION STRING FORMAT:
  {module}.{action}

EXAMPLES:
  - "assets.create"
  - "assets.update"
  - "assets.delete"
  - "assets.approve"
  - "disposals.approve"
  - "transfers.approve"
  - "depreciation.run"
  - "users.manage"
  - "system.configure"

SUPER ADMIN SPECIAL CASE:
  permissions: ["all"]
  - Bypasses all permission checks
  - hasPermission() always returns true
```

**Role to Permissions Mapping**:

```typescript
const ROLE_PERMISSIONS = {
  'Super Admin': ['all'],
  
  'Admin': [
    'assets.create',
    'assets.update',
    'assets.view',
    'assets.approve',
    'transfers.view',
    'disposals.view',
    'reports.view',
    'system.configure.limited'
  ],
  
  'Asset Officer': [
    'assets.create',
    'assets.update',
    'assets.view',
    'assets.bulk_upload',
    'transfers.initiate',
    'disposals.initiate',
    'qr_codes.print',
    'reports.view.limited'
  ],
  
  'Finance Officer': [
    'assets.view',
    'depreciation.run',
    'depreciation.view',
    'disposals.approve',
    'disposals.view',
    'reports.view',
    'reports.financial',
    'revaluations.view'
  ],
  
  'Senior Approver': [
    'assets.view',
    'disposals.approve',
    'revaluations.approve',
    'reports.view'
  ],
  
  'Department Head': [
    'assets.view.department',
    'transfers.approve',
    'reports.view.department'
  ],
  
  'Field Officer': [
    'assets.view',
    'verification.create',
    'verification.execute',
    'qr_codes.scan',
    'issues.report'
  ],
  
  'Viewer': [
    'assets.view',
    'reports.view'
  ]
}
```

### 3.3 Permission Checking Logic

**Business Rule BR-RBAC-003: Permission Validation**

```typescript
function hasPermission(user: UserSession, permission: string): boolean {
  // Super Admin bypass
  IF user.permissions.includes('all'):
    RETURN true
  
  // Exact permission match
  IF user.permissions.includes(permission):
    RETURN true
  
  // Wildcard permission match (e.g., "assets.*" matches "assets.create")
  FOR EACH userPerm IN user.permissions:
    IF userPerm.endsWith('.*'):
      const prefix = userPerm.slice(0, -2)
      IF permission.startsWith(prefix + '.'):
        RETURN true
  
  // No permission found
  RETURN false
}
```

**Usage in API Routes**:

```typescript
// API route handler
export async function POST(request: Request) {
  const user = await validateSession(request)
  
  IF !hasPermission(user, 'assets.create'):
    RETURN 403 Forbidden "Insufficient permissions"
  
  // Proceed with asset creation
}
```

**CURRENT IMPLEMENTATION STATUS**: ⚠️ PARTIALLY IMPLEMENTED
- `hasPermission()` function exists in AuthContext
- Always returns `true` (bypassed in dev mode)
- Permission strings are documented but not enforced
- No actual permission checking occurs in API routes

### 3.4 Route Protection

**Business Rule BR-RBAC-004: Protected Routes**

```typescript
PROTECTED_ROUTES = [
  "/asset-register",   // Requires: assets.view
  "/disposal",         // Requires: disposals.view OR disposals.initiate
  "/transfer",         // Requires: transfers.view OR transfers.initiate
  "/revaluation",      // Requires: revaluations.view
  "/verification",     // Requires: verification.view OR verification.execute
  "/reports",          // Requires: reports.view
  "/admin",            // Requires: system.configure OR users.manage
  "/depreciation"      // Requires: depreciation.view OR depreciation.run
]

PUBLIC_ROUTES = [
  "/login",
  "/forgot-password",
  "/reset-password"
]

MIDDLEWARE LOGIC:
  IF route is PUBLIC:
    ALLOW access
  
  IF route is PROTECTED:
    IF user not authenticated:
      REDIRECT to /login
    
    IF user lacks required permission:
      REDIRECT to / (dashboard)
      SHOW toast: "You don't have permission to access this page"
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- Route protection middleware exists but is commented out
- All routes are accessible without authentication
- No permission-based redirects occur

---

## 4. Permission Matrix

### 4.1 Feature Access by Role

| Feature | Super Admin | Admin | Asset Officer | Finance Officer | Senior Approver | Dept Head | Field Officer | Viewer |
|---------|-------------|-------|---------------|-----------------|-----------------|-----------|---------------|--------|
| **Assets** |
| Create Asset | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Edit Draft Asset | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Edit Registered Asset | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Delete Asset | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve Asset | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View All Assets | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| View MDA Assets | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| View Dept Assets | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bulk Upload | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Transfers** |
| Initiate Transfer | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve Transfer | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| View Transfers | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| **Disposals** |
| Initiate Disposal | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve Disposal | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Complete Disposal | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Disposals | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Financial** |
| Run Depreciation | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Depreciation | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| Initiate Revaluation | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Approve Revaluation | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Verification** |
| Create Exercise | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Execute Verification | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Scan QR Codes | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| View Verification Reports | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Reports** |
| View Asset Register | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| View Financial Reports | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Export Reports | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| **Administration** |
| Manage Users | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Assign Roles | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| System Configuration | ✅ | ⚠️ Limited | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View Audit Logs | ✅ Full | ✅ Own | ✅ Own | ✅ Own | ✅ Own | ✅ Own | ✅ Own | ✅ Own |
| Manage Lookup Values | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **QR Codes** |
| Print Labels | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Request Reprint | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |

**Legend**:
- ✅ Full Access
- ⚠️ Limited Access
- ❌ No Access

---

## 5. Session Management

### 5.1 Session Schema

**Business Rule BR-SESSION-001: Session Storage**

```sql
CREATE TABLE sessions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    logged_out_at TIMESTAMP NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_token (token),
    INDEX idx_session_user (user_id),
    INDEX idx_session_expires (expires_at)
)
```

**CURRENT IMPLEMENTATION STATUS**: ❌ TABLE DOES NOT EXIST
- No sessions table in schema
- Session management not implemented

### 5.2 Session Lifecycle

**Business Rule BR-SESSION-002: Session Creation**

```
ON successful login:
  1. Generate UUID v4 token
  2. Set expiration = current_time + 8 hours
  3. INSERT session record with user_id, token, expires_at
  4. Store IP address and User-Agent for audit
  5. Return token to client
```

**Business Rule BR-SESSION-003: Session Expiration**

```
SESSION TIMEOUT: 8 hours from creation

EXPIRATION BEHAVIOR:
  - After 8 hours, token becomes invalid
  - API returns 401 Unauthorized
  - Client redirected to /login
  - User must re-authenticate

REFRESH MECHANISM (Planned):
  - If activity within last 15 minutes of session
  - Extend expiration by 2 hours
  - Maximum session duration: 12 hours
```

**Business Rule BR-SESSION-004: Multiple Sessions**

```
POLICY: Allow multiple concurrent sessions

RULES:
  - User can login from multiple devices
  - Each device gets unique session token
  - No limit on concurrent sessions
  - Admin can force logout all sessions for a user
  - User can view active sessions and revoke specific ones
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- Token stored in localStorage only
- No server-side session tracking
- No expiration enforcement
- No multiple session management

### 5.3 "Remember Me" Functionality

**Business Rule BR-SESSION-005: Remember Me**

```
IF user checks "Remember Me" checkbox:
  session_duration = 30 days
ELSE:
  session_duration = 8 hours

STORAGE:
  - Token stored in localStorage (always)
  - Also set as HttpOnly cookie if Remember Me enabled
  - Cookie Max-Age = session_duration
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No "Remember Me" checkbox on login form
- All storage is localStorage (not secure)

---

## 6. Password Security

### 6.1 Password Requirements

**Business Rule BR-PWD-001: Password Complexity**

```
MINIMUM REQUIREMENTS:
  - Length: 8 characters minimum
  - Must contain: At least 1 uppercase letter
  - Must contain: At least 1 lowercase letter
  - Must contain: At least 1 digit
  - Must contain: At least 1 special character (!@#$%^&*()_+-=[]{}|;:,.<>?)
  
MAXIMUM LENGTH: 128 characters

FORBIDDEN:
  - Common passwords (password, 123456, etc.)
  - User's email address
  - User's name
  - Sequential characters (abc, 123, qwerty)
```

**Validation Function**:

```typescript
function validatePassword(password: string): ValidationResult {
  const errors: string[] = []
  
  IF password.length < 8:
    errors.push("Password must be at least 8 characters")
  
  IF !/[A-Z]/.test(password):
    errors.push("Password must contain at least 1 uppercase letter")
  
  IF !/[a-z]/.test(password):
    errors.push("Password must contain at least 1 lowercase letter")
  
  IF !/[0-9]/.test(password):
    errors.push("Password must contain at least 1 digit")
  
  IF !/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password):
    errors.push("Password must contain at least 1 special character")
  
  IF commonPasswords.includes(password.toLowerCase()):
    errors.push("This password is too common")
  
  RETURN {
    valid: errors.length === 0,
    errors: errors
  }
}
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No password complexity validation
- No common password checking
- Passwords stored as plaintext in seed data (development)

### 6.2 Password Hashing

**Business Rule BR-PWD-002: Password Storage**

```
HASHING ALGORITHM: bcrypt

PARAMETERS:
  - Salt rounds: 10
  - Automatically generates salt per password
  - Hash format: $2b$10$... (60 characters)

PROCESS:
  const bcrypt = require('bcryptjs')
  const hash = await bcrypt.hash(plainPassword, 10)
  
  STORE hash in users.password_hash
  NEVER store plaintext password
  NEVER log password or hash in audit trail
```

**Verification**:

```typescript
async function verifyPassword(plainPassword: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(plainPassword, hash)
}
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- bcrypt not integrated
- Passwords in seed data are plaintext
- No hashing occurs during user creation

### 6.3 Password Reset

**Business Rule BR-PWD-003: Forgot Password Flow**

```
STEP 1: User requests reset
  INPUT: email address
  
  VALIDATE:
    IF user not found:
      RETURN success (don't reveal if email exists)
    IF user inactive:
      RETURN success (don't reveal if email exists)
  
  GENERATE:
    reset_token = crypto.randomBytes(32).toString('hex')
    reset_expires = current_time + 1 hour
  
  UPDATE users
  SET password_reset_token = reset_token,
      password_reset_expires = reset_expires
  WHERE email = ?
  
  SEND EMAIL:
    Subject: "Password Reset Request"
    Link: https://fams.gov.ng/reset-password?token={reset_token}
  
  AUDIT LOG:
    action: "Password Reset Requested"

STEP 2: User clicks email link
  VALIDATE token:
    QUERY users WHERE password_reset_token = token
    IF not found: RETURN "Invalid token"
    IF reset_expires < NOW(): RETURN "Token expired"
  
  DISPLAY password reset form

STEP 3: User submits new password
  INPUT:
    - token
    - new_password
    - confirm_password
  
  VALIDATE:
    IF new_password != confirm_password:
      RETURN "Passwords don't match"
    IF !validatePassword(new_password):
      RETURN validation errors
  
  HASH new password
  
  UPDATE users
  SET password_hash = new_hash,
      password_reset_token = NULL,
      password_reset_expires = NULL
  WHERE password_reset_token = token
  
  INVALIDATE all sessions for this user
  
  AUDIT LOG:
    action: "Password Reset Completed"
  
  SEND EMAIL:
    Subject: "Password Changed"
    Message: "Your password was successfully changed"
  
  REDIRECT to /login
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- `/forgot-password` route exists but not functional
- No email service integration
- No password reset token generation

### 6.4 Password Change

**Business Rule BR-PWD-004: Change Password (Logged In)**

```
REQUIREMENT: User must be authenticated

STEP 1: Verify current password
  INPUT:
    - current_password
    - new_password
    - confirm_password
  
  VERIFY:
    IF !verifyPassword(current_password, user.password_hash):
      RETURN "Current password is incorrect"

STEP 2: Validate new password
  IF new_password == current_password:
    RETURN "New password must be different from current password"
  
  IF !validatePassword(new_password):
    RETURN validation errors

STEP 3: Update password
  HASH new password
  
  UPDATE users
  SET password_hash = new_hash
  WHERE id = user.id
  
  AUDIT LOG:
    action: "Password Changed"
  
  SEND EMAIL:
    Subject: "Password Changed"
    Message: "Your password was successfully changed"
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No change password functionality
- No user profile/settings page

### 6.5 Password Expiry

**Business Rule BR-PWD-005: Password Expiration Policy**

```
POLICY (Configurable by Super Admin):
  - Default: Passwords expire after 90 days
  - Range: 30-365 days OR never expire
  
ENFORCEMENT:
  ON login:
    IF user.last_password_change < (NOW() - expiry_days):
      REDIRECT to /change-password
      SHOW message: "Your password has expired"
      FORCE password change before access
  
  WARNING (7 days before expiry):
    SHOW banner: "Your password will expire in X days"
    PROVIDE link to change password

PASSWORD HISTORY:
  - Store last 5 password hashes
  - New password cannot match any of last 5
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No password expiry tracking
- No password history tracking
- No expiry warnings

---

## 7. Audit Trail & Activity Logging

### 7.1 Audit Log Schema

**Business Rule BR-AUDIT-001: Audit Log Structure**

```sql
CREATE TABLE audit_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    
    -- Transaction Details
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- User Details
    user_id CHAR(36),
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_role VARCHAR(50),
    
    -- Action Details
    action ENUM('Created', 'Updated', 'Deleted', 'Approved', 'Rejected', 
                'Transferred', 'Disposed', 'Revalued', 'Verified', 
                'Login', 'Logout', 'Config Changed') NOT NULL,
    module ENUM('Assets', 'Disposals', 'Transfers', 'Revaluations', 
                'Verification', 'Admin', 'Depreciation', 'Auth', 'System') NOT NULL,
    
    -- Object Details
    object_id VARCHAR(100),
    object_type VARCHAR(50),
    
    -- Change Details
    before_values JSON,
    after_values JSON,
    
    -- Session Details
    ip_address VARCHAR(45),
    user_agent TEXT,
    session_id VARCHAR(255),
    
    -- Additional Context
    notes TEXT
)
```

### 7.2 Audit Logging Rules

**Business Rule BR-AUDIT-002: What to Log**

```
ALWAYS LOG:
  1. User authentication events
     - Login (success and failure)
     - Logout
     - Password reset requests
     - Password changes
     - Account lockouts
  
  2. Asset lifecycle events
     - Asset created
     - Asset updated (with before/after values)
     - Asset deleted
     - Asset approved/rejected
  
  3. Financial transactions
     - Depreciation run
     - Revaluation initiated
     - Revaluation approved
     - Disposal approved
     - Disposal completed
  
  4. Transfer events
     - Transfer initiated
     - Transfer approved/rejected
     - Transfer completed
  
  5. Verification events
     - Verification exercise created
     - Asset scanned
     - Exception reported
     - Verification closed
  
  6. Administrative actions
     - User created/edited/deleted
     - Role assigned/changed
     - System configuration changed
     - Lookup value added/edited
  
  7. Security events
     - Failed login attempts
     - Account locked/unlocked
     - Permission denied
     - Suspicious activity

NEVER LOG:
  - Passwords (plaintext or hashed)
  - Session tokens (full value)
  - Sensitive personal data (beyond what's needed for audit)
```

### 7.3 Audit Log Access Rules

**Business Rule BR-AUDIT-003: Audit Log Viewing Permissions**

```
SUPER ADMIN:
  - View all audit logs for all users
  - Filter by date, user, action, module
  - Export audit logs
  - No delete permission (audit logs are immutable)

ALL OTHER USERS:
  - View only their own audit logs
  - Cannot see other users' actions
  - Cannot filter by other users
  - Cannot export (limited to Super Admin)
```

### 7.4 Audit Log Retention

**Business Rule BR-AUDIT-004: Data Retention Policy**

```
RETENTION PERIOD:
  - Default: 7 years (financial compliance)
  - Configurable by Super Admin (1-10 years)
  
ARCHIVAL:
  - Logs older than retention period are archived (not deleted)
  - Archived logs moved to long-term storage
  - Still accessible by Super Admin with justification
  
DELETION:
  - Audit logs are NEVER permanently deleted
  - Only archival status changes
```

**CURRENT IMPLEMENTATION STATUS**: ⚠️ PARTIALLY IMPLEMENTED
- audit_logs table exists in schema
- Audit repository exists with query methods
- No actual logging occurs in API routes
- No retention policy enforcement
- No archival mechanism

### 7.5 Audit Log API

**Business Rule BR-AUDIT-005: Audit Log Query API**

```
GET /api/audit-logs

QUERY PARAMETERS:
  - page: number (default: 1)
  - limit: number (default: 50, max: 200)
  - user_id: string (Super Admin only)
  - action: enum
  - module: enum
  - start_date: ISO 8601 date
  - end_date: ISO 8601 date
  - object_id: string

RESPONSE:
  {
    "success": true,
    "data": [
      {
        "id": "uuid",
        "timestamp": "2024-12-17T10:30:00Z",
        "user_name": "John Doe",
        "user_email": "john.doe@fhc.gov.ng",
        "user_role": "Asset Officer",
        "action": "Created",
        "module": "Assets",
        "object_id": "FHC-ABJ01-ITA-2025-000134",
        "object_type": "Asset",
        "ip_address": "10.0.1.45",
        "notes": "Asset created via bulk upload"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 50,
      "total": 1234,
      "totalPages": 25
    }
  }

PERMISSION CHECK:
  IF user.role != 'Super Admin':
    FILTER WHERE user_id = current_user.id
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- API route does not exist
- No audit log viewing UI (except admin page concept)

---

## 8. Security Controls

### 8.1 Account Lockout

**Business Rule BR-SEC-001: Failed Login Protection**

```
POLICY:
  - After 5 failed login attempts
  - Lock account for 15 minutes
  - Send email notification to user
  
IMPLEMENTATION:
  ON failed login:
    INCREMENT failed_login_count in database
    
    IF failed_login_count >= 5:
      SET account_locked_until = NOW() + 15 minutes
      SEND EMAIL:
        Subject: "Account Locked"
        Message: "Too many failed login attempts"
      
      AUDIT LOG:
        action: "Account Locked"
        notes: "5 failed login attempts"
  
  ON successful login:
    RESET failed_login_count = 0
    CLEAR account_locked_until
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No failed login tracking
- No account lockout mechanism

### 8.2 IP Whitelisting

**Business Rule BR-SEC-002: IP Address Restrictions**

```
CONFIGURATION (Super Admin only):
  - Define allowed IP ranges
  - Format: Single IP (10.0.1.45) or CIDR (10.0.0.0/24)
  
ENFORCEMENT:
  ON every request:
    IF IP whitelisting enabled:
      IF request.ip NOT IN allowed_ips:
        RETURN 403 Forbidden
        AUDIT LOG:
          action: "Access Denied"
          notes: "IP not whitelisted: {ip}"
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No IP whitelisting configuration
- No IP-based access control

### 8.3 Rate Limiting

**Business Rule BR-SEC-003: API Rate Limiting**

```
LIMITS (per IP address):
  - Login endpoint: 10 requests per minute
  - Password reset: 3 requests per hour
  - General API: 1000 requests per hour
  
ENFORCEMENT:
  ON request:
    key = "{endpoint}:{ip_address}"
    count = redis.get(key) OR 0
    
    IF count >= limit:
      RETURN 429 Too Many Requests
      Headers:
        Retry-After: {seconds_until_reset}
    
    redis.incr(key)
    redis.expire(key, {window_seconds})
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No rate limiting middleware
- No Redis integration

### 8.4 CSRF Protection

**Business Rule BR-SEC-004: Cross-Site Request Forgery Protection**

```
MECHANISM: CSRF Token

ON page load (GET):
  1. Generate CSRF token (UUID v4)
  2. Store in session
  3. Include in form as hidden field
  4. Include in meta tag for JavaScript

ON form submit (POST/PUT/DELETE):
  1. Extract token from request body OR header
  2. Compare with session token
  3. IF mismatch: RETURN 403 Forbidden
  4. IF match: Proceed with request
  5. Regenerate token after use

HEADER NAME: X-CSRF-Token
FORM FIELD NAME: csrf_token
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No CSRF token generation
- No CSRF validation middleware

### 8.5 Content Security Policy

**Business Rule BR-SEC-005: CSP Headers**

```
POLICY:
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self' data:;
  connect-src 'self' https://api.qrserver.com;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';

ENFORCEMENT:
  ON every response:
    SET header: Content-Security-Policy: {policy}
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No CSP headers configured

### 8.6 HTTPS Enforcement

**Business Rule BR-SEC-006: TLS/SSL Requirements**

```
PRODUCTION ENVIRONMENT:
  - All traffic MUST use HTTPS
  - HTTP requests redirected to HTTPS
  - HSTS header enabled:
      Strict-Transport-Security: max-age=31536000; includeSubDomains
  
DEVELOPMENT ENVIRONMENT:
  - HTTP allowed (localhost only)
  - No HSTS header
```

**CURRENT IMPLEMENTATION STATUS**: ✅ IMPLEMENTED (Vercel Platform)
- Vercel automatically enforces HTTPS
- HSTS headers set by platform

---

## 9. API Authentication

### 9.1 Authentication Methods

**Business Rule BR-API-001: API Authentication**

```
METHOD 1: Session Cookie (Web UI)
  - Cookie name: fams_session_token
  - HttpOnly: true
  - Secure: true (production)
  - SameSite: Strict
  - Automatically sent with requests

METHOD 2: Bearer Token (API clients)
  - Header: Authorization: Bearer {token}
  - Token obtained from /api/auth/login
  - Same token format as session cookie
  - Manually included in requests

METHOD 3: API Key (External integrations)
  - Header: X-API-Key: {key}
  - Generated by Super Admin
  - Scoped to specific permissions
  - Cannot be used for user actions (system-level only)
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- Session cookies not implemented
- Bearer token auth not enforced
- No API key mechanism

### 9.2 Token Expiration Headers

**Business Rule BR-API-002: Token Expiry Communication**

```
ON API response:
  Headers:
    X-Token-Expires-At: "2024-12-17T18:30:00Z"
    X-Token-Expires-In: 28800 (seconds)

CLIENT BEHAVIOR:
  - Read expiration from headers
  - Show warning when < 5 minutes remaining
  - Offer "Extend Session" button
  - Auto-refresh if activity detected
```

**CURRENT IMPLEMENTATION STATUS**: ❌ NOT IMPLEMENTED
- No expiration headers sent
- No client-side expiry warnings

---

## 10. Implementation Status & Gaps

### 10.1 Critical Security Gaps

**GAP-SEC-001: Development Bypass Mode Active**
- **Severity:** CRITICAL
- **Impact:** Authentication completely disabled
- **Status:** All users have Super Admin access
- **Mitigation:** Remove dev bypass before production
- **Affected Files:**
  - `lib/auth-context.tsx` (hardcoded user, always authenticated)
  - API routes (no auth validation)

**GAP-SEC-002: No Password Hashing**
- **Severity:** CRITICAL
- **Impact:** Passwords stored as plaintext
- **Status:** bcrypt not integrated
- **Mitigation:** Implement bcrypt hashing before any real user data
- **Affected Files:**
  - `database/seed-data.sql` (plaintext passwords)
  - User creation endpoints (no hashing logic)

**GAP-SEC-003: No Session Management**
- **Severity:** CRITICAL
- **Impact:** Tokens stored client-side only, no server validation
- **Status:** sessions table does not exist
- **Mitigation:** Create sessions table, implement validation middleware
- **Affected Files:**
  - `database/schema.sql` (missing sessions table)
  - All API routes (no session validation)

**GAP-SEC-004: No Permission Enforcement**
- **Severity:** CRITICAL
- **Impact:** All users can access all features
- **Status:** hasPermission() always returns true
- **Mitigation:** Implement middleware to check permissions per route
- **Affected Files:**
  - All API routes (no permission checks)
  - `lib/auth-context.tsx` (bypassed logic)

**GAP-SEC-005: No Audit Logging**
- **Severity:** HIGH
- **Impact:** No tracking of user actions
- **Status:** Audit repository exists but not used
- **Mitigation:** Add audit log calls to all sensitive operations
- **Affected Files:**
  - All API routes (no audit calls)
  - Asset creation, disposal, transfer endpoints

### 10.2 Medium Priority Gaps

**GAP-SEC-006: No Rate Limiting**
- **Severity:** MEDIUM
- **Impact:** Vulnerable to brute force attacks
- **Status:** No rate limiting middleware
- **Mitigation:** Implement Redis-based rate limiting

**GAP-SEC-007: No CSRF Protection**
- **Severity:** MEDIUM
- **Impact:** Vulnerable to CSRF attacks
- **Status:** No CSRF token generation/validation
- **Mitigation:** Add CSRF middleware

**GAP-SEC-008: No Account Lockout**
- **Severity:** MEDIUM
- **Impact:** Unlimited login attempts allowed
- **Status:** No failed login tracking
- **Mitigation:** Track failed attempts, lock after 5 failures

**GAP-SEC-009: No Email Verification**
- **Severity:** MEDIUM
- **Impact:** Email addresses not validated
- **Status:** email_verified field exists but not enforced
- **Mitigation:** Implement email verification flow

**GAP-SEC-010: No Password Reset**
- **Severity:** MEDIUM
- **Impact:** Users cannot recover forgotten passwords
- **Status:** UI exists but not functional
- **Mitigation:** Implement reset token generation and email flow

### 10.3 Low Priority Gaps

**GAP-SEC-011: No Multi-Factor Authentication**
- **Severity:** LOW
- **Impact:** Single-factor authentication only
- **Status:** Not planned in current phase
- **Mitigation:** Add TOTP or SMS-based MFA

**GAP-SEC-012: No Session History**
- **Severity:** LOW
- **Impact:** Users cannot view active sessions
- **Status:** No UI or API for session management
- **Mitigation:** Add "Active Sessions" page

**GAP-SEC-013: No IP Whitelisting**
- **Severity:** LOW
- **Impact:** Cannot restrict access by IP
- **Status:** No configuration or enforcement
- **Mitigation:** Add IP whitelist admin interface

### 10.4 Implementation Roadmap

**Phase 1: Core Security (Before Production)**
1. Remove dev bypass mode
2. Implement password hashing with bcrypt
3. Create sessions table and implement session management
4. Add permission checks to all API routes
5. Implement audit logging for all sensitive operations

**Phase 2: Enhanced Security**
1. Add rate limiting middleware
2. Implement CSRF protection
3. Add account lockout after failed logins
4. Implement password reset flow
5. Add email verification

**Phase 3: Advanced Security**
1. Add multi-factor authentication
2. Implement session history/management
3. Add IP whitelisting
4. Implement API key management
5. Add security audit reports

### 10.5 File Locations

**Core Authentication Files**:
- `lib/auth-context.tsx` - Authentication context (needs implementation)
- `app/login/page.tsx` - Login UI (functional)
- `app/api/auth/login/route.ts` - Login endpoint (needs implementation)
- `app/api/auth/logout/route.ts` - Logout endpoint (needs implementation)
- `database/schema.sql` - User and audit tables (complete)

**Permission & Authorization**:
- `docs/ADMIN_FEATURES_BY_ROLE.md` - Role definitions (complete)
- `lib/auth-context.tsx` - hasPermission function (bypassed)
- `components/sidebar.tsx` - Navigation (no permission filtering)

**Audit & Security**:
- `lib/repositories/audit-repository.ts` - Audit queries (not used)
- `app/admin/page.tsx` - Audit log viewer UI (conceptual)

---

**End of FRD Step 7: Authentication, Authorization & Security Business Rules**

---
