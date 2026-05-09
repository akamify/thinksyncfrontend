"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Search, Sparkles } from "lucide-react";

const COOKIE_NAME = "selectedCity";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const popularCities = [
  { name: "Delhi", slug: "delhi" },
  { name: "Mumbai", slug: "mumbai" },
  { name: "Bangalore", slug: "bangalore" },
  { name: "Gurgaon", slug: "gurgaon" },
  { name: "Noida", slug: "noida" },
  { name: "Hyderabad", slug: "hyderabad" },
  { name: "Pune", slug: "pune" },
  { name: "Chennai", slug: "chennai" },
  { name: "Ahmedabad", slug: "ahmedabad" },
];

const otherCities = [
  { name: "Agra", slug: "agra" },
  { name: "Aluva", slug: "aluva" },
  { name: "Ambala", slug: "ambala" },
  { name: "Ambernath", slug: "ambernath" },
  { name: "Amritsar", slug: "amritsar" },
  { name: "Anand", slug: "anand" },
  { name: "Bareja", slug: "bareja" },
  { name: "Bhagalpur", slug: "bhagalpur" },
  { name: "Bhilai", slug: "bhilai" },
  { name: "Bhopal", slug: "bhopal" },
  { name: "Bhubaneswar", slug: "bhubaneswar" },
  { name: "Chandigarh", slug: "chandigarh" },
];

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

export default function HomeCitySelector() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [checkingStoredCity, setCheckingStoredCity] = useState(true);

  useEffect(() => {
    const cookieCity = readCookie(COOKIE_NAME);
    const localCity =
      typeof window !== "undefined"
        ? localStorage.getItem(COOKIE_NAME)
        : "";

    const savedCity = cookieCity || localCity;

    if (savedCity) {
      router.replace(`/${savedCity}`);
      return;
    }

    setCheckingStoredCity(false);
  }, [router]);

  const filteredPopular = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return popularCities;
    return popularCities.filter((city) =>
      city.name.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredOther = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return otherCities;
    return otherCities.filter((city) =>
      city.name.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSelect = (city) => {
    persistCity(city.slug);
    router.push(`/${city.slug}`);
  };

  if (checkingStoredCity) {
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
        </section>

        <section>
          <h2 className="mb-5 text-lg font-semibold tracking-wide text-emerald-700">
            OTHER CITIES
          </h2>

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
        </section>
      </div>
    </div>
  );
}