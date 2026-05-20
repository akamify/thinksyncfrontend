# Admin Authentication - API Requirements

## Required API Endpoints & Response Format

### 1. Send Admin OTP
**Endpoint**: `POST /api/admin/send-otp` (or your configured endpoint)

**Request**:
```json
{
  "identifier": "admin@example.com" // or phone number
}
```

**Response** (200 OK):
```json
{
  "message": "OTP sent successfully"
}
```

---

### 2. Verify Admin OTP ⭐ CRITICAL
**Endpoint**: `POST /api/admin/verify-otp` (or your configured endpoint)

**Request**:
```json
{
  "identifier": "admin@example.com",
  "otp": "123456"
}
```

**Response** (200 OK) - MUST include these fields:
```json
{
  "accessToken": "eyJhbGc...",  // JWT token
  "token": "eyJhbGc...",  // Alternative field name (fallback)
  "user": {
    "role": "admin",  // or "super_admin", "pending_admin"
    "customRoles": ["role1", "role2"],  // Optional custom roles
    "_id": "user123",
    "username": "admin_user",
    "email": "admin@example.com",
    "phoneNumber": "+1234567890"
  }
}
```

**Alternative Format** (if user is at root level):
```json
{
  "accessToken": "eyJhbGc...",
  "token": "eyJhbGc...",
  "role": "admin",
  "customRoles": [],
  "_id": "user123",
  "username": "admin_user",
  "email": "admin@example.com",
  "phoneNumber": "+1234567890"
}
```

---

### 3. Get KYC Config and Status
**Endpoint**: `GET /api/admin/kyc-status` (or your configured endpoint)

**Response** (200 OK):
```json
{
  "role": "admin",  // "admin", "super_admin", "pending_admin"
  "customRoles": ["role1"],  // Array of custom roles
  "status": "verified",  // "verified", "pending", etc
  "accountType": "individual",  // Optional
  "isEmployee": false,  // Optional
  "isCompanyAdmin": false  // Optional
}
```

---

### 4. Get Admin Profile
**Endpoint**: `GET /api/admin/profile` (or your configured endpoint)

**Response** (200 OK):
```json
{
  "kyc": {
    "status": "approved"  // "approved" or "pending"
  },
  // ... other profile fields
}
```

---

### 5. Verify User OTP (for user login flow)
**Endpoint**: `POST /api/user/verify-otp`

**Request**:
```json
{
  "identifier": "user@example.com",
  "otp": "123456"
}
```

**Response** (200 OK):
```json
{
  "accessToken": "eyJhbGc...",
  "token": "eyJhbGc...",
  "user": {
    "role": "user",  // or "pending_admin"
    "customRoles": [],
    "_id": "user123",
    "username": "user_name",
    "email": "user@example.com",
    "phoneNumber": "+1234567890"
  }
}
```

---

## Implementation Checklist

- [ ] `/api/admin/send-otp` endpoint exists
- [ ] `/api/admin/verify-otp` endpoint returns `accessToken` and `user` object with role
- [ ] User object includes: `role`, `customRoles`, `_id`, `username`, `email`, `phoneNumber`
- [ ] `/api/admin/kyc-status` endpoint returns role and customRoles
- [ ] `/api/admin/profile` endpoint returns KYC status
- [ ] `/api/user/verify-otp` endpoint implemented for user flow
- [ ] Token stored in localStorage with key `accessToken`
- [ ] All admin endpoints validate token on server
- [ ] Error responses include meaningful messages
- [ ] CORS configured for requests from frontend

---

## Token Validation

**Client-side** (`getAccessToken()` function):
```javascript
// Should retrieve from localStorage
const token = localStorage.getItem("accessToken");
return token;
```

**After Verification** (`setAccessToken()` function):
```javascript
// Should store in localStorage
localStorage.setItem("accessToken", token);
```

---

## Response Format Validation

The frontend expects either of these formats:

**Format A** (user nested):
```javascript
{
  accessToken: "token...",
  user: { role, customRoles, _id, username, email, phoneNumber }
}
```

**Format B** (flat):
```javascript
{
  accessToken: "token...",
  role,
  customRoles,
  _id,
  username,
  email,
  phoneNumber
}
```

The code handles both:
```javascript
const accessToken = res?.accessToken ?? res?.token;
const user = res?.user ?? res;
```

---

## Common Issues & Fixes

### Issue: "No access token received"
**Cause**: API not returning `accessToken` or `token` field
**Fix**: Add `accessToken` to response JSON

### Issue: Admin redirects to /login
**Cause**: `getKycConfigAndStatus()` failing or not returning role
**Fix**: Ensure endpoint returns `role` and `customRoles` fields

### Issue: Stuck on verification page
**Cause**: Identifier not in URL params
**Fix**: Check redirect from admin-login includes `?identifier=email`

### Issue: User becomes regular user
**Cause**: `/user-verification` using wrong endpoint or response format
**Fix**: Ensure `/api/user/verify-otp` returns correct role

---

## Testing with cURL

```bash
# Send OTP
curl -X POST http://localhost:3001/api/admin/send-otp \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com"}'

# Verify OTP
curl -X POST http://localhost:3001/api/admin/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@example.com","otp":"123456"}'

# Get KYC Status
curl -X GET http://localhost:3001/api/admin/kyc-status \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get Profile
curl -X GET http://localhost:3001/api/admin/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Production Deployment

1. Update API endpoints in environment variables
2. Ensure HTTPS is used for all endpoints
3. Set secure cookie flags for tokens
4. Implement rate limiting on OTP endpoints
5. Add CSRF protection
6. Test both admin and user flows
7. Monitor authentication errors in logs
8. Have rollback plan for authentication changes
