const DEFAULT_API_BASE = "http://localhost:5000/api";

export function normalizeApiBaseUrl(value = DEFAULT_API_BASE) {
  const normalized = String(value || DEFAULT_API_BASE)
    .trim()
    .replace(/\/+$/, "");

  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

export function getApiBaseUrl() {
  return normalizeApiBaseUrl(
    process.env.NEXT_PUBLIC_API_BASE ||
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.API_BASE_URL ||
      DEFAULT_API_BASE,
  );
}

