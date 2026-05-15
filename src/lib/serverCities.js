import "server-only";
import { cache } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE ||
  process.env.API_BASE_URL ||
  "http://localhost:5000/api"
).replace(/\/$/, "");

function normalizeCitySlug(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatCityLabel(city = "") {
  return String(city || "")
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const fetchCityGroups = cache(async () => {
  const response = await fetch(`${API_BASE_URL}/location/getCity`, {
    next: {
      revalidate: 60 * 30,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch cities: ${response.status}`);
  }

  const payload = await response.json();
  return payload?.data || { popular: [], others: [] };
});

export const getAllBackendCities = cache(async () => {
  const cityGroups = await fetchCityGroups();
  const rawCities = [...(cityGroups?.popular || []), ...(cityGroups?.others || [])];
  const seen = new Set();

  return rawCities
    .map((city) => {
      const slug = normalizeCitySlug(city?.slug || city?.name);

      if (!slug || city?.isActive === false || seen.has(slug)) {
        return null;
      }

      seen.add(slug);

      return {
        ...city,
        slug,
        name: city?.name || formatCityLabel(slug),
      };
    })
    .filter(Boolean);
});

export const getBackendCityBySlug = cache(async (citySlug) => {
  const normalizedSlug = normalizeCitySlug(citySlug);

  if (!normalizedSlug) {
    return null;
  }

  const cities = await getAllBackendCities();
  return cities.find((city) => city.slug === normalizedSlug) || null;
});

export { formatCityLabel, normalizeCitySlug };
