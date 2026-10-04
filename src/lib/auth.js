"use client";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\+?[1-9]\d{9,14}$/;
export const OTP_REGEX = /^\d{6}$/;
export const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9]|[._](?=[a-z0-9])){1,18}[a-z0-9]$/;

export const AUTH_STORAGE_KEYS = ["accessToken", "refreshToken", "user"];
export const AUTH_INTENT_STORAGE_PREFIX = "thinksync-auth-intent:";

function safeWindow() {
  return typeof window !== "undefined" ? window : null;
}

export function normalizeIdentifier(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";

  if (trimmed.includes("@")) {
    return trimmed.toLowerCase();
  }

  return trimmed.replace(/(?!^\+)[^\d]/g, "");
}

export function isValidIdentifier(value) {
  return EMAIL_REGEX.test(value) || PHONE_REGEX.test(value);
}

export function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

export function getUsernameError(value) {
  const username = String(value || "").trim();
  if (!username) return "Username is required.";
  if (username !== username.toLowerCase()) return "Use lowercase letters only.";
  if (!USERNAME_REGEX.test(username)) {
    return "Use 3-20 lowercase letters, numbers, periods, or underscores. Start and end with a letter or number.";
  }
  return "";
}

export function normalizeOtp(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 6);
}

export function isValidOtp(value) {
  return OTP_REGEX.test(String(value || ""));
}

export function normalizeRole(value) {
  return value ? String(value).trim().toLowerCase() : null;
}

export function hasCustomRoles(customRoles) {
  return Array.isArray(customRoles) && customRoles.length > 0;
}

export function isAdminRole(role, customRoles = []) {
  const normalizedRole = normalizeRole(role);
  return (
    normalizedRole === "admin" ||
    normalizedRole === "super_admin" ||
    hasCustomRoles(customRoles)
  );
}

export function isPendingAdminRole(role, status = null) {
  const normalizedRole = normalizeRole(role);
  const normalizedStatus = status ? String(status).trim().toLowerCase() : null;

  return normalizedRole === "pending_admin" || normalizedStatus === "pending";
}

export function getDefaultAuthState() {
  return {
    loading: false,
    role: null,
    accountType: null,
    companyId: null,
    company: null,
    workspaceAccess: null,
    workspaceHome: null,
    whiteLabel: null,
    branding: null,
    isEmployee: false,
    isCompanyAdmin: false,
    isAdmin: false,
    isPendingAdmin: false,
    status: null,
    customRoles: [],
    user: null,
  };
}

export function buildAuthState({
  role,
  accountType = null,
  companyId = null,
  company = null,
  workspaceAccess = null,
  workspaceHome = null,
  whiteLabel = null,
  branding = null,
  isEmployee = false,
  isCompanyAdmin = false,
  status = null,
  customRoles = [],
  user = null,
} = {}) {
  const normalizedRole = normalizeRole(role);

  return {
    loading: false,
    role: normalizedRole,
    accountType: accountType || null,
    companyId: companyId || null,
    company: company || null,
    workspaceAccess: workspaceAccess || null,
    workspaceHome: workspaceHome || null,
    whiteLabel: whiteLabel || null,
    branding: branding || null,
    isEmployee: Boolean(isEmployee),
    isCompanyAdmin: Boolean(isCompanyAdmin),
    isAdmin: isAdminRole(normalizedRole, customRoles),
    isPendingAdmin: isPendingAdminRole(normalizedRole, status),
    status: status || null,
    customRoles: Array.isArray(customRoles) ? customRoles : [],
    user: user || null,
  };
}

export function clearAuthStorage() {
  const win = safeWindow();
  if (!win) return;

  AUTH_STORAGE_KEYS.forEach((key) => {
    win.localStorage.removeItem(key);
  });
}

export function getPostLoginDestination() {
  return "/dashboard";
}

export function isSafeRelativePath(value) {
  const text = String(value || "").trim();
  return Boolean(text) && text.startsWith("/") && !text.startsWith("//");
}

export function getCurrentRelativeUrl() {
  const win = safeWindow();
  if (!win) return "/";

  return `${win.location.pathname || "/"}${win.location.search || ""}${win.location.hash || ""}`;
}

export function storeAuthIntent({ returnTo, state = null } = {}) {
  const win = safeWindow();
  if (!win) return null;

  const nextReturnTo = isSafeRelativePath(returnTo) ? returnTo : getCurrentRelativeUrl();
  const intentId =
    typeof win.crypto?.randomUUID === "function"
      ? win.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  win.sessionStorage.setItem(
    `${AUTH_INTENT_STORAGE_PREFIX}${intentId}`,
    JSON.stringify({
      returnTo: nextReturnTo,
      state,
      createdAt: Date.now(),
    }),
  );

  return intentId;
}

export function readAuthIntent(intentId) {
  const win = safeWindow();
  if (!win || !intentId) return null;

  const raw = win.sessionStorage.getItem(`${AUTH_INTENT_STORAGE_PREFIX}${intentId}`);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    return parsed && isSafeRelativePath(parsed.returnTo) ? parsed : null;
  } catch {
    return null;
  }
}

export function consumeAuthIntent(intentId) {
  const win = safeWindow();
  if (!win || !intentId) return null;

  const parsed = readAuthIntent(intentId);
  win.sessionStorage.removeItem(`${AUTH_INTENT_STORAGE_PREFIX}${intentId}`);
  return parsed;
}

function resolveAuthIntentDestination(intentId, fallback = "/dashboard", { consume = true } = {}) {
  const intent = consume ? consumeAuthIntent(intentId) : readAuthIntent(intentId);
  return intent?.returnTo && isSafeRelativePath(intent.returnTo)
    ? intent.returnTo
    : fallback;
}

export function getAuthIntentDestination(intentId, fallback = "/dashboard") {
  return resolveAuthIntentDestination(intentId, fallback, { consume: true });
}

export function peekAuthIntentDestination(intentId, fallback = "/dashboard") {
  return resolveAuthIntentDestination(intentId, fallback, { consume: false });
}

export function getLoginRouteForPath(returnTo = null) {
  const nextReturnTo =
    isSafeRelativePath(returnTo) ? returnTo : getCurrentRelativeUrl();
  const intentId = storeAuthIntent({ returnTo: nextReturnTo });
  return intentId ? `/login?intent=${encodeURIComponent(intentId)}` : "/login";
}

export function navigateToLoginWithIntent(router, returnTo = null, { replace = false } = {}) {
  const nextPath = getLoginRouteForPath(returnTo);

  if (replace) {
    router?.replace?.(nextPath);
  } else {
    router?.push?.(nextPath);
  }

  return nextPath;
}

export function redirectToLoginWithIntent(router, returnTo = null) {
  return navigateToLoginWithIntent(router, returnTo, { replace: true });
}

export function isAbsoluteUrl(value) {
  return /^https?:\/\//i.test(String(value || ""));
}

export function redirectTo(url, router) {
  if (!url) return;

  if (isAbsoluteUrl(url) && typeof window !== "undefined") {
    window.location.replace(url);
    return;
  }

  router?.replace?.(url);
}

export function getAuthUserFromResponse(response) {
  const result = response?.user ?? response ?? {};

  return {
    role: normalizeRole(result?.role || "user"),
    status: result?.status || result?.kyc?.status || null,
    customRoles: Array.isArray(result?.customRoles) ? result.customRoles : [],
    user: {
      _id: result?._id || null,
      username: result?.username || null,
      displayName: result?.displayName || null,
      email: result?.email || null,
      phoneNumber: result?.phoneNumber || null,
      profileImage: result?.profileImage || null,
    },
  };
}

export function getResolvedAuthData(response, kycStatus = null) {
  const result = response?.user ?? response ?? {};
  const authUser = getAuthUserFromResponse(result);

  return {
    role: kycStatus?.role || authUser.role,
    accountType: kycStatus?.accountType || result?.accountType || null,
    companyId: kycStatus?.companyId || result?.companyId || null,
    company: kycStatus?.company || result?.company || null,
    workspaceAccess: kycStatus?.workspaceAccess || result?.workspaceAccess || null,
    workspaceHome: kycStatus?.workspaceHome || result?.workspaceHome || null,
    whiteLabel: kycStatus?.whiteLabel || result?.whiteLabel || null,
    branding: kycStatus?.branding || result?.branding || null,
    isEmployee: kycStatus?.isEmployee === true || result?.isEmployee === true,
    isCompanyAdmin:
      kycStatus?.isCompanyAdmin === true || result?.isCompanyAdmin === true,
    status: kycStatus?.status || authUser.status || result?.status || null,
    customRoles: Array.isArray(kycStatus?.customRoles)
      ? kycStatus.customRoles
      : authUser.customRoles,
    user: authUser.user,
  };
}
