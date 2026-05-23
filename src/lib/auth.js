"use client";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^\+?[1-9]\d{9,14}$/;
export const OTP_REGEX = /^\d{6}$/;

export const AUTH_STORAGE_KEYS = ["accessToken", "refreshToken", "user"];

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

export function getAdminDestination() {
  const configured = process.env.NEXT_PUBLIC_ADMIN_APP_URL?.trim();
  if (configured) {
    return configured;
  }

  return "http://localhost:3000/admin";
}

export function getPostLoginDestination({
  role,
  status = null,
  customRoles = [],
} = {}) {
  if (isPendingAdminRole(role, status)) {
    return "/kyc";
  }

  if (isAdminRole(role, customRoles)) {
    return getAdminDestination();
  }

  return "/dashboard";
}

export function getLoginRouteForPath(pathname = "") {
  return pathname.startsWith("/admin") || pathname.startsWith("/kyc")
    ? "/admin-login"
    : "/login";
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
      email: result?.email || null,
      phoneNumber: result?.phoneNumber || null,
    },
  };
}
