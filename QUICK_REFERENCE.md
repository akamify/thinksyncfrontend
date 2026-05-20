# Quick Reference - Admin Authentication

## 🔐 Login Flows at a Glance

### Admin Login
```
/admin-login 
  ↓ [Email/Phone + OTP]
/admin-verify 
  ↓ [Enter OTP]
/kyc (if pending_admin) 
  ↓
Admin Dashboard
```

### User Login
```
/login 
  ↓ [Email/Phone + OTP]
/user-verification 
  ↓ [Enter OTP]
Home Page
```

---

## 📦 Key Components

| File | Purpose | Type |
|------|---------|------|
| `/admin-verify` | Admin OTP verification page | Page |
| `/admin-login` | Admin email/phone entry | Page |
| `/user-verification` | User OTP verification | Page |
| `useRedirectIfLoggedIn()` | Redirect logged-in admins | Hook |
| `useAdminProtection.js` | Protect admin-only routes | Hooks |
| `AuthContext.jsx` | Global auth state | Context |
| `middleware.ts` | Server-side route protection | Middleware |

---

## 🎯 Usage Examples

### Use in Admin Page
```jsx
import { useProtectAdminRoute } from "@/hooks/useAdminProtection";

export default function AdminDashboard() {
  useProtectAdminRoute(); // Auto-redirects if not admin
  return <div>Admin content</div>;
}
```

### Check Admin Status
```jsx
import { useAuth } from "@/context/AuthContext";

export default function Component() {
  const { isAdmin, role } = useAuth();
  
  if (isAdmin) {
    return <AdminUI />;
  }
  return <UserUI />;
}
```

### Check Admin with Manual Verification
```jsx
import { getAccessToken, getKycConfigAndStatus } from "@/lib/api";

async function isUserAdmin() {
  const token = getAccessToken();
  if (!token) return false;
  
  const { role, customRoles } = await getKycConfigAndStatus();
  return ["admin", "super_admin"].includes(role) || customRoles.length > 0;
}
```

---

## 🚀 Deploy Checklist

- [ ] Verify `/admin-verify` page loads
- [ ] Test admin login flow end-to-end
- [ ] Test user login flow still works
- [ ] Check API returns correct role in OTP response
- [ ] Verify pending_admin redirects to KYC
- [ ] Check admin dashboard redirect works
- [ ] Test token validation on protected routes
- [ ] Verify logout clears token properly
- [ ] Check middleware protects admin routes
- [ ] Test error handling and messages

---

## 🔧 Configuration

**API Base URL** (in `/lib/api.js` or env):
```javascript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
```

**Admin Dashboard URL**:
```javascript
// External redirect URL - update as needed
"http://localhost:3000/admin"
```

**Token Storage**:
```javascript
// Uses localStorage with key "accessToken"
getAccessToken() → localStorage.getItem("accessToken")
```

---

## ⚠️ Common Mistakes

1. ❌ Clearing token in verification page → ✅ Only clear on logout
2. ❌ Using `/verify` for both admin/user → ✅ Use `/admin-verify` and `/user-verification`
3. ❌ Redirecting on API error → ✅ Fail silently and let user retry
4. ❌ Not checking role in user endpoints → ✅ Always verify admin role
5. ❌ Forgetting to set token after OTP → ✅ Call `setAccessToken()` immediately

---

## 📊 Role Hierarchy

```
super_admin ━━━━━━━━━┓
                      ├─→ Full admin access
admin ━━━━━━━━━━━━━┛
                      ├─→ Requires KYC approval
pending_admin ━━━━━┛

custom_roles ━━━━━━→ Additional permissions (employee, manager)
user ━━━━━━━━━━━━→ Regular user access
```

---

## 🐛 Debug Mode

Add to browser console:
```javascript
// Check current token
console.log(localStorage.getItem("accessToken"));

// Check auth context
console.log(useAuth()); // In component: const auth = useAuth();

// Check if admin
const { getKycConfigAndStatus } = await import("./lib/api");
getKycConfigAndStatus().then(r => console.log(r.role));

// Check identifier in URL
console.log(new URLSearchParams(window.location.search).get("identifier"));
```

---

## 📱 Mobile Considerations

- OTP input automatically focuses
- Numeric keyboard for OTP (type="text" with regex filtering)
- Large touch targets (56px+ height)
- Clear error messages
- Resend OTP with cooldown timer

---

## 🔒 Security Notes

- ✅ Token stored in localStorage (accessible to JS)
- ✅ Sensitive operations require API-side validation
- ✅ Token expiry checked on each request
- ✅ User roles verified on server
- ✅ OTP is time-limited (set server-side)
- ⚠️ Never store passwords
- ⚠️ Always use HTTPS in production
- ⚠️ Validate roles server-side, not client-side

---

## 📞 Support

Refer to: [ADMIN_AUTH_GUIDE.md](ADMIN_AUTH_GUIDE.md) for detailed documentation
