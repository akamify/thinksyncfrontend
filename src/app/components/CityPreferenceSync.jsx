"use client";

import { useEffect } from "react";

const COOKIE_NAME = "selectedCity";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export default function CityPreferenceSync({ city }) {
  useEffect(() => {
    if (!city) return;

    const slug = String(city).toLowerCase().trim();

    const cookie = [
      `${COOKIE_NAME}=${encodeURIComponent(slug)}`,
      "Path=/",
      `Max-Age=${COOKIE_MAX_AGE}`,
      "SameSite=Lax",
      window.location.protocol === "https:" ? "Secure" : "",
    ]
      .filter(Boolean)
      .join("; ");

    document.cookie = cookie;
    localStorage.setItem(COOKIE_NAME, slug);
  }, [city]);

  return null;
}