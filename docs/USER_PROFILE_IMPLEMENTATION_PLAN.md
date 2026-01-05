# User Profile Implementation - Step-by-Step Process

## Executive Summary
This document outlines the complete implementation plan to make user profile functionality operational across the application, including clickable profile icons, profile menus, and user settings.

## Current State Analysis

### What Exists
- Authentication context with user session data (`lib/auth-context.tsx`)
- Dashboard header component with non-clickable user icon (`components/dashboard-header.tsx`)
- Test user accounts with different roles (Admin, Asset Manager, Custodian, Auditor, Viewer)
- Dropdown menu UI component ready for use (`components/ui/dropdown-menu.tsx`)

### What's Missing
- Clickable profile dropdown menu
- Profile settings page
- User avatar/profile display with user info
- Profile menu items (View Profile, Settings, Logout)
- Notifications functionality
- User preferences management

---

## Implementation Steps

### Phase 1: Create User Profile Dropdown Component (Priority: HIGH)

#### Step 1.1: Create UserProfileDropdown Component
**File**: `components/user-profile-dropdown.tsx`

**Purpose**: Reusable dropdown menu showing user info and actions

**Features**:
- Display user avatar (initials or image)
- Show user name, role, and email
- Menu items:
  - View Profile
  - Settings
  - Help & Support
  - Divider
  - Logout

**Dependencies**:
- `@/components/ui/dropdown-menu`
- `@/components/ui/avatar`
- `@/lib/auth-context` (useAuth hook)
- `next/navigation` (useRouter)
- `lucide-react` icons

**Estimated Time**: 2 hours

---

#### Step 1.2: Update Dashboard Header
**File**: `components/dashboard-header.tsx`

**Changes**:
- Import and use `UserProfileDropdown` component
- Replace static User icon button with dropdown
- Connect to auth context to get current user
- Add notification dropdown (future enhancement)

**Estimated Time**: 1 hour

---

### Phase 2: Create User Profile Page (Priority: MEDIUM)

#### Step 2.1: Create Profile Page Route
**File**: `app/profile/page.tsx`

**Purpose**: Dedicated page for viewing/editing user profile

**Sections**:
1. **Profile Header**
   - Large avatar
   - User name and role badge
   - Last login timestamp
   
2. **Personal Information**
   - Full Name (editable)
   - Email (read-only)
   - Phone Number (editable)
   - Department (read-only from session)
   
3. **Account Details**
   - Role (read-only)
   - User ID
   - Account created date
   - Permissions list (read-only)

4. **Change Password Section**
   - Current password
   - New password
   - Confirm new password
   - Submit button

**Estimated Time**: 4 hours

---

#### Step 2.2: Create Profile API Endpoints
**Files**: 
- `app/api/users/me/route.ts` (GET current user)
- `app/api/users/me/route.ts` (PATCH update profile)
- `app/api/users/me/password/route.ts` (POST change password)

**GET /api/users/me**:
- Returns current user profile data
- Includes permissions, role, department info

**PATCH /api/users/me**:
- Updates editable fields (fullName, phoneNumber)
- Validates input
- Returns updated user data

**POST /api/users/me/password**:
- Validates current password
- Validates new password strength
- Updates password in mock data
- Returns success/error

**Estimated Time**: 3 hours

---

### Phase 3: Create Settings Page (Priority: MEDIUM)

#### Step 3.1: Create Settings Page Route
**File**: `app/settings/page.tsx`

**Purpose**: User preferences and application settings

**Tabs**:
1. **Appearance**
   - Theme selector (Light/Dark/System)
   - Font size preferences
   - Compact/Comfortable view mode
   
2. **Notifications**
   - Email notifications toggle
   - Push notifications toggle
   - Notification preferences by type:
     - Asset approvals
     - Verification reminders
     - System updates
   
3. **Privacy**
   - Activity visibility
   - Profile visibility
   - Data export option
   
4. **Language & Region**
   - Language selector
   - Date format
   - Time zone
   - Currency format

**Estimated Time**: 5 hours

---

#### Step 3.2: Create Settings API Endpoints
**Files**:
- `app/api/users/me/settings/route.ts` (GET/PATCH user settings)

**Estimated Time**: 2 hours

---

### Phase 4: Implement Notifications System (Priority: LOW)

#### Step 4.1: Create Notifications Dropdown
**File**: `components/notifications-dropdown.tsx`

**Features**:
- Bell icon with unread count badge
- Dropdown showing recent notifications
- Mark as read functionality
- "View all" link to notifications page
- Empty state when no notifications

**Estimated Time**: 3 hours

---

#### Step 4.2: Create Notifications Page
**File**: `app/notifications/page.tsx`

**Features**:
- List all notifications with pagination
- Filter by type (Info, Warning, Success, Error)
- Filter by status (Read/Unread)
- Mark all as read button
- Delete notification option

**Estimated Time**: 4 hours

---

#### Step 4.3: Create Notifications API
**Files**:
- `app/api/notifications/route.ts` (GET all notifications)
- `app/api/notifications/[id]/read/route.ts` (PATCH mark as read)
- `app/api/notifications/mark-all-read/route.ts` (POST mark all as read)

**Estimated Time**: 3 hours

---

### Phase 5: Testing & Integration (Priority: HIGH)

#### Step 5.1: Integration Testing
**Test Scenarios**:
1. Profile dropdown opens and closes correctly
2. Logout functionality works and redirects to login
3. Profile page loads with correct user data
4. Profile updates save successfully
5. Password change validates and works
6. Settings persist across sessions
7. Notifications display correctly
8. All links navigate to correct pages

**Estimated Time**: 3 hours

---

#### Step 5.2: Role-Based Access Testing
**Test Each Role**:
- Super Admin
- Admin
- Asset Manager
- Custodian
- Auditor
- Viewer

**Verify**:
- Correct permissions displayed
- Appropriate menu items shown
- Settings options match role capabilities

**Estimated Time**: 2 hours

---

## Implementation Timeline

| Phase | Tasks | Estimated Time | Priority |
|-------|-------|----------------|----------|
| Phase 1 | Profile Dropdown & Header Update | 3 hours | HIGH |
| Phase 2 | Profile Page & APIs | 7 hours | MEDIUM |
| Phase 3 | Settings Page & APIs | 7 hours | MEDIUM |
| Phase 4 | Notifications System | 10 hours | LOW |
| Phase 5 | Testing & Integration | 5 hours | HIGH |
| **TOTAL** | | **32 hours** | |

---

## Recommended Implementation Order

### Sprint 1 (HIGH Priority - 8 hours)
1. Create UserProfileDropdown component
2. Update Dashboard Header
3. Implement Logout functionality
4. Basic integration testing

### Sprint 2 (MEDIUM Priority - 14 hours)
5. Create Profile Page
6. Implement Profile APIs
7. Create Settings Page
8. Implement Settings APIs

### Sprint 3 (LOW Priority - 10 hours)
9. Create Notifications Dropdown
10. Create Notifications Page
11. Implement Notifications APIs
12. Comprehensive testing

---

## Technical Specifications

### User Profile Data Structure
```typescript
interface UserProfile {
  userId: number
  email: string
  fullName: string
  role: string
  department: string
  phoneNumber?: string
  avatar?: string
  createdAt: string
  lastLogin: string
  permissions: string[]
}
```

### User Settings Data Structure
```typescript
interface UserSettings {
  userId: number
  theme: 'light' | 'dark' | 'system'
  fontSize: 'small' | 'medium' | 'large'
  viewMode: 'compact' | 'comfortable'
  notifications: {
    email: boolean
    push: boolean
    assetApprovals: boolean
    verificationReminders: boolean
    systemUpdates: boolean
  }
  privacy: {
    activityVisible: boolean
    profileVisible: boolean
  }
  locale: {
    language: string
    dateFormat: string
    timeZone: string
    currency: string
  }
}
```

### Notification Data Structure
```typescript
interface Notification {
  id: string
  userId: number
  type: 'info' | 'warning' | 'success' | 'error'
  title: string
  message: string
  link?: string
  read: boolean
  createdAt: string
}
```

---

## Files to Create/Modify

### New Files (16 files)
1. `components/user-profile-dropdown.tsx`
2. `components/notifications-dropdown.tsx`
3. `app/profile/page.tsx`
4. `app/settings/page.tsx`
5. `app/notifications/page.tsx`
6. `app/api/users/me/route.ts`
7. `app/api/users/me/password/route.ts`
8. `app/api/users/me/settings/route.ts`
9. `app/api/notifications/route.ts`
10. `app/api/notifications/[id]/read/route.ts`
11. `app/api/notifications/mark-all-read/route.ts`
12. `lib/mock-notifications.ts`
13. `lib/user-settings-utils.ts`
14. `components/profile/profile-form.tsx`
15. `components/profile/password-change-form.tsx`
16. `components/settings/settings-tabs.tsx`

### Files to Modify (2 files)
1. `components/dashboard-header.tsx`
2. `lib/mock-data.ts` (add user settings mock data)

---

## Success Criteria

✅ Profile dropdown is clickable and shows user information
✅ Logout functionality works correctly
✅ Profile page displays and allows editing user information
✅ Password change functionality works with validation
✅ Settings page allows customization of user preferences
✅ Notifications system displays and marks notifications as read
✅ All user roles have appropriate access to profile features
✅ Mobile responsive design for all new components
✅ All links and buttons are functional
✅ Comprehensive testing completed for all user flows

---

## Dependencies

- No new npm packages required
- Uses existing UI components (shadcn/ui)
- Integrates with existing auth system
- Uses current mock data patterns

---

## Risk Assessment

### Low Risk
- UI component creation (using existing patterns)
- Profile display functionality
- Basic CRUD operations

### Medium Risk
- Password change security validation
- Settings persistence across sessions
- Notification system real-time updates

### Mitigation Strategies
- Follow existing security patterns for password handling
- Use localStorage for settings persistence initially
- Implement polling for notifications until real-time system is ready

---

## Next Steps

1. Review and approve this implementation plan
2. Begin Sprint 1 (HIGH priority items)
3. Schedule code reviews after each sprint
4. Plan for production deployment after Sprint 1 completion

---

**Document Version**: 1.0
**Last Updated**: December 2024
**Status**: Ready for Implementation
