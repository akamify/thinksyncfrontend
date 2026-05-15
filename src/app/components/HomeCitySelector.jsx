"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Search, Sparkles } from "lucide-react";
import { getCities } from "@/lib/api";

const COOKIE_NAME = "selectedCity";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function readCookie(name) {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1")}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : "";
}

function persistCity(slug) {
  if (typeof window === "undefined") return;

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
}

function clearCityPreference() {
  if (typeof window === "undefined") return;

  document.cookie = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "Max-Age=0",
    "SameSite=Lax",
    window.location.protocol === "https:" ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");

  localStorage.removeItem(COOKIE_NAME);
}

function normalizeCitySlug(city = "") {
  return String(city || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function HomeCitySelector() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [checkingStoredCity, setCheckingStoredCity] = useState(true);
  const [cityGroups, setCityGroups] = useState({
    popular: [],
    others: [],
  });
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchCityGroups = async () => {
      try {
        setLoadingCities(true);
        const data = await getCities();

        if (!mounted) return;

        setCityGroups({
          popular: data?.popular || [],
          others: data?.others || [],
        });
      } catch (error) {
        if (!mounted) return;

        setCityGroups({
          popular: [],
          others: [],
        });
      } finally {
        if (mounted) {
          setLoadingCities(false);
        }
      }
    };

    fetchCityGroups();

    return () => {
      mounted = false;
    };
  }, []);

  const cityLookup = useMemo(() => {
    const map = new Map();

    [...cityGroups.popular, ...cityGroups.others].forEach((city) => {
      const slug = normalizeCitySlug(city?.slug || city?.name);

      if (!slug || city?.isActive === false || map.has(slug)) {
        return;
      }

      map.set(slug, {
        ...city,
        slug,
        name: city?.name || slug,
      });
    });

    return map;
  }, [cityGroups]);

  useEffect(() => {
    if (loadingCities) {
      return;
    }

    const cookieCity = normalizeCitySlug(readCookie(COOKIE_NAME));
    const localCity =
      typeof window !== "undefined"
        ? normalizeCitySlug(localStorage.getItem(COOKIE_NAME))
        : "";

    const savedCity = cookieCity || localCity;

    if (savedCity && cityLookup.has(savedCity)) {
      router.replace(`/${savedCity}`);
      return;
    }

    if (savedCity) {
      clearCityPreference();
    }

    setCheckingStoredCity(false);
  }, [cityLookup, loadingCities, router]);

  const filteredPopular = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cityGroups.popular;
    return cityGroups.popular.filter((city) =>
      city.name.toLowerCase().includes(q),
    );
  }, [cityGroups.popular, query]);

  const filteredOther = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cityGroups.others;
    return cityGroups.others.filter((city) =>
      city.name.toLowerCase().includes(q),
    );
  }, [cityGroups.others, query]);

  const handleSelect = (city) => {
    persistCity(city.slug);
    router.push(`/${city.slug}`);
  };

  if (checkingStoredCity || loadingCities) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-slate-600">
        Loading your city...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8fafc_0%,_#ffffff_45%,_#f8fafc_100%)] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-[28px] border border-slate-200 bg-white/80 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-semibold tracking-wide text-orange-700">
                <Sparkles className="h-3.5 w-3.5" />
                NEXT-GEN COWORKING MARKETPLACE
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Select your city
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Find premium coworking spaces, private offices, and flexible workspace solutions in your preferred city.
              </p>
            </div>

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <Search className="h-4 w-4" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city"
                  className="w-full bg-transparent outline-none placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>
        </div>

        <section className="mb-10">
          <h2 className="mb-5 text-lg font-semibold tracking-wide text-emerald-700">
            POPULAR CITIES
          </h2>

          {filteredPopular.length ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredPopular.map((city) => (
                <button
                  key={city.slug}
                  onClick={() => handleSelect(city)}
                  className="group flex min-h-[140px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg"
                >
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-700 transition group-hover:bg-blue-50 group-hover:text-blue-700">
                    <Building2 className="h-7 w-7" />
                  </div>
                  <span className="text-base font-medium text-slate-900">
                    {city.name}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No popular cities found.</p>
          )}
        </section>

        <section>
          <h2 className="mb-5 text-lg font-semibold tracking-wide text-emerald-700">
            OTHER CITIES
          </h2>

          {filteredOther.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {filteredOther.map((city) => (
                <button
                  key={city.slug}
                  onClick={() => handleSelect(city)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-medium text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
                >
                  {city.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No other cities found.</p>
          )}
        </section>
      </div>
    </div>
  );
}
