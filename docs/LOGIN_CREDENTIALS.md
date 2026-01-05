# FAMS Login Credentials

## Test Accounts

The following test accounts are available for development and testing:

### Super Administrator
- **Email:** `admin@fams.gov`
- **Password:** `Admin@123`
- **Permissions:** Full system access, can manage users, configure settings, view all modules

### Asset Officer
- **Email:** `officer@fams.gov`
- **Password:** `Officer@123`
- **Permissions:** Asset registration, transfers, disposal initiation, verification

### Finance Officer
- **Email:** `finance@fams.gov`
- **Password:** `Finance@123`
- **Permissions:** Depreciation management, revaluation approval, financial reports, IPSAS reports

### Department Head
- **Email:** `dept.head@fams.gov`
- **Password:** `DeptHead@123`
- **Permissions:** Transfer approvals, disposal approvals, departmental reports

### Verification Officer
- **Email:** `verify@fams.gov`
- **Password:** `Verify@123`
- **Permissions:** Physical verification, exception resolution, verification reporting

---

## Password Policy

All test passwords follow the format: `RoleName@123`

**Production Note:** These are development credentials only. In production:
- Force password change on first login
- Implement strong password requirements (min 12 characters, complexity rules)
- Enable two-factor authentication for admin accounts
- Set password expiry policies (90 days)
- Lock accounts after 5 failed login attempts

---

## Changing Passwords

To generate a new bcrypt hash for passwords, use:

```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('YourPassword123', 10);
console.log(hash);
```

Then update the `password_hash` field in the `users` table.

---

## First Login

1. Navigate to `/login`
2. Select a test account from the demo credentials shown
3. Copy and paste the email and password
4. Click "Sign In"
5. You'll be redirected to the dashboard based on your role

---

## Security Notes

- These credentials are displayed on the login page in development mode only
- Remove or disable test accounts before production deployment
- Implement proper user provisioning and onboarding for production
- Use environment-specific databases to prevent test data in production
