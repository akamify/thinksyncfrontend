# Admin Authentication Flow - Production Level

## Overview
This document explains the new production-level admin authentication system that separates admin and user login flows completely.

## Flow Diagram

```
ADMIN LOGIN FLOW:
admin-login (check token) → /admin-verify (OTP) → /kyc (if pending_admin) → admin dashboard
         ↓
    useRedirectIfLoggedIn()
    (if token exists + admin role, redirect to admin dashboard)

USER LOGIN FLOW:
login (NO admin check) → /user-verification (OTP) → home page
```

## Key Changes

### 1. **Separate Verification Paths**
   - **`/admin-verify`**: Admin-only OTP verification
   - **`/user-verification`**: User-only OTP verification
   - **`/verify`**: DEPRECATED - no longer used

### 2. **Admin-Login Page** (`/src/app/admin-login/page.jsx`)
   - Uses `useRedirectIfLoggedIn()` hook
   - Redirects to `/admin-verify` after sending OTP
   - Only redirects if token + admin role exist

### 3. **Admin-Verify Page** (`/src/app/admin-verify/page.jsx`)
   - Verifies OTP sent to admin
   - Sets access token upon verification
   - Checks admin roles: `admin`, `super_admin`, `pending_admin`, or custom roles
   - Redirects to KYC if pending_admin with no approved KYC
   - Redirects to admin dashboard on success
   - **Does NOT** call `clearAccessToken()` - token is only set after verification

### 4. **User-Verification Page** (`/src/app/user-verification/page.jsx`)
   - Remains unchanged for user flow
   - Separate from admin flow entirely
   - Uses AuthContext for user roles

### 5. **Hooks** (`/src/hooks/useAdminRedirect.js`)
   - **`useRedirectIfLoggedIn()`**: Checks existing token and redirects if admin
   - **`useRequireIdentifier()`**: Ensures identifier present on verify pages
   - Better error handling with silent failures

### 6. **New Protection Hook** (`/src/hooks/useAdminProtection.js`)
   - **`useProtectAdminRoute()`**: Protects admin-only pages
   - **`useProtectUserRoute()`**: Prevents admins from accessing user areas

### 7. **Enhanced AuthContext** (`/src/context/AuthContext.jsx`)
   - Added `isAdmin` flag (true if admin/super_admin/has custom roles)
   - Added `isPendingAdmin` flag (pending admin status)
   - Better role detection and normalization

### 8. **Server-side Middleware** (`/src/middleware.ts`)
   - Protects admin routes at middleware level
   - Redirects unauthenticated users to `/admin-login`
   - Handles city selection logic

## Usage Examples

### Protect an Admin Page
```jsx
"use client";
import { useProtectAdminRoute } from "@/hooks/useAdminProtection";

export default function AdminDashboard() {
  useProtectAdminRoute(); // Redirect if not admin
  
  return (
    <div>
      <h1>Admin Dashboard</h1>
      {/* Admin content */}
    </div>
  );
}
```

### Check Admin Status in Component
```jsx
import { useAuth } from "@/context/AuthContext";

export default function MyComponent() {
  const { isAdmin, role, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  
  if (isAdmin) {
    return <div>Admin: {role}</div>;
  }
  
  return <div>Regular User</div>;
}
```

### Manual Admin Check
```jsx
import { getAccessToken, getKycConfigAndStatus } from "@/lib/api";

async function checkAdmin() {
  const token = getAccessToken();
  if (!token) return false;
  
  try {
    const { role, customRoles } = await getKycConfigAndStatus();
    return role === "admin" || role === "super_admin" || customRoles.length > 0;
  } catch {
    return false;
  }
}
```

## Role Hierarchy

```
super_admin (highest)
    ↓
admin
    ↓
pending_admin (requires KYC approval)
    ↓
user + custom_roles (employee, manager, etc.)
    ↓
user (lowest)
```

## Token Management

- **Set**: Only after successful OTP verification
- **Stored in**: localStorage as `accessToken`
- **Checked**: On component mount via hooks
- **Cleared**: On logout only, NOT on verification pages

## Security Considerations

1. **Token not cleared on verify page**: Token is only set AFTER verification, not before
2. **Separate flows**: Admin and user flows are completely isolated
3. **Middleware protection**: Server-side checks for protected routes
4. **Role validation**: Server validates admin roles on every request
5. **KYC enforcement**: Pending admins must complete KYC before dashboard access

## Troubleshooting

### Admin redirected to login
- Check if token is being set correctly in API response
- Verify `getKycConfigAndStatus()` returns correct role
- Check middleware is allowing the route

### User becomes regular user
- Ensure user verification uses `/user-verification` not `/admin-verify`
- Check AuthContext is properly initialized
- Verify `setAuthData()` is called with correct role

### Stuck on verify page
- Check if identifier parameter exists in URL
- Verify API is returning accessToken
- Check browser console for errors

## API Integration Checklist

- [ ] `verifyAdminOtp(identifier, otp)` returns `{ accessToken, token, user }`
- [ ] `verifyUserOtp(identifier, otp)` returns `{ accessToken, token, user }`
- [ ] `getKycConfigAndStatus()` returns `{ role, customRoles, status }`
- [ ] `getAdminProfile()` returns `{ kyc: { status } }`
- [ ] Token stored in localStorage with key `accessToken`
- [ ] All admin API endpoints check token validity

## Testing

```bash
# Test admin flow
1. Go to /admin-login
2. Enter admin email
3. Verify OTP sent
4. Go to /admin-verify with identifier param
5. Enter OTP
6. Should redirect to admin dashboard

# Test user flow
1. Go to /login
2. Enter user email
3. Verify OTP sent
4. Go to /user-verification with identifier param
5. Enter OTP
6. Should redirect to home page
```

## Migration Notes

If upgrading from old flow:
1. Delete `/verify` page (replaced by `/admin-verify`)
2. Update any links pointing to `/verify` to use `/admin-verify`
3. Test admin and user login flows separately
4. Check that tokens are being set correctly
5. Verify role-based redirects work as expected
