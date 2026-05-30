const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

function buildUrl(path, params = {}) {
  const url = new URL(`${API_BASE}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
}

async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.message || `Request failed: ${res.status}`);
  }

  return res.json();
}

export async function getMarketplaceContent(type, params = {}) {
  const data = await requestJson(buildUrl(`/public/content/${type}`, params), {
    next: { revalidate: 60 },
  });

  return {
    items: data?.data || [],
    meta: data?.meta || {},
  };
}

export async function getMarketplaceContentItem(type, slug) {
  const data = await requestJson(buildUrl(`/public/content/${type}/${slug}`), {
    next: { revalidate: 60 },
  });

  return data?.data || null;
}

export async function getPublicConsultants(params = {}) {
  const data = await requestJson(buildUrl("/public/consultants", params), {
    next: { revalidate: 60 },
  });

  return {
    items: data?.data || [],
    context: data?.context || {},
  };
}

export async function getPublicConsultant(slug) {
  const data = await requestJson(buildUrl(`/public/consultants/${slug}`), {
    next: { revalidate: 60 },
  });

  return data?.data || null;
}

export function normalizeContentSlug(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
