"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  MapPin,
  Search,
  Sparkles,
  Building2,
  BriefcaseBusiness,
  LayoutGrid,
} from "lucide-react";
import { Poppins } from "next/font/google";
import { getCities } from "@/lib/api";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
});

const MAIN_TABS = [
  {
    key: "long_term",
    label: "Long-term Leasing",
    icon: <Building2 className="h-6 w-6" />,
    subtitle: "For enterprise teams",
  },
  {
    key: "on_demand",
    label: "Short Term Leasing",
    icon: <BriefcaseBusiness className="h-6 w-6" />,
    subtitle: "Book instantly",
  },
  {
    key: "virtual",
    label: "Virtual Office",
    icon: <LayoutGrid className="h-6 w-6" />,
    subtitle: "GST & address support",
  },
];

const SUB_TABS = {
  long_term: [
    { key: "coworking", label: "Coworking Space" },
    { key: "private_office", label: "Private / Office" },
    { key: "managed_office", label: "Managed Office" },
  ],
  on_demand: [
    { key: "day_pass", label: "Day Pass" },
    { key: "meeting_room", label: "Meeting Room" },
    { key: "event_space", label: "Event Spaces" },
  ],
  virtual: [{ key: "virtual_office", label: "Virtual Office" }],
};

const SHORT_TERM_POINTS = [
  "Meeting Rooms",
  "Desk",
  "Hot Desk",
  "Private Cabin",
  "Informal Area",
  "Lounge",
  "Open Area",
];

const VIRTUAL_POINTS = [
  "Professional Address",
  "Business Services",
  "GST Support",
  "Company Registration",
  "Mail Handling",
];

function formatCityLabel(city = "") {
  if (!city) return "";
  return city
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function normalizeCitySlug(city = "") {
  return String(city || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getRouteForSelection(citySlug, mainTab, subTab, query) {
  const base = (citySlug || "").toLowerCase().trim().replace(/\s+/g, "-");
  let path = "";

  if (mainTab === "long_term") {
    if (subTab === "coworking") {
      path = `/${base}/dedicated/coworking-space-in-${base}`;
    } else if (subTab === "managed_office") {
      path = `/${base}/managed-office/managed-office-in-${base}`;
    } else if (subTab === "private_office") {
      path = `/${base}/office-commercial/private-office-in-${base}`;
    }
  }

  if (mainTab === "on_demand") {
    path = `/${base}/flexi/coworking-space-in-${base}`;
  }

  if (mainTab === "virtual") {
    path = `/${base}/virtual-office/virtual-office-in-${base}`;
  }

  if (query && query.trim()) {
    const separator = path.includes("?") ? "&" : "?";
    path = `${path}${separator}q=${encodeURIComponent(query.trim())}`;
  }

  return path;
}

function SearchControls({
  dropdownRef,
  open,
  setOpen,
  cityList,
  selectedCityLabel,
  handleCitySelect,
  query,
  setQuery,
  handleSearch,
  loadingCities,
}) {
  return (
    <div className="relative flex flex-col items-center gap-2 rounded-[1.5rem] border border-slate-100 bg-white p-2 shadow-inner sm:flex-row">
      <div ref={dropdownRef} className="relative w-full shrink-0 sm:w-[220px]">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
              <MapPin className="h-4 w-4 text-indigo-600" />
            </div>
            {selectedCityLabel}
          </div>

          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div className="absolute left-0 top-[calc(100%+8px)] z-[999] w-full rounded-2xl border border-slate-100 bg-white/95 p-3 shadow-2xl backdrop-blur-xl">
            <div className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Popular Cities
            </div>

            {loadingCities ? (
              <div className="px-2 py-3 text-sm text-slate-500">Loading cities...</div>
            ) : cityList.length === 0 ? (
              <div className="px-2 py-3 text-sm text-slate-500">No cities found</div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {cityList.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => handleCitySelect(item)}
                    className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-all hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="hidden h-10 w-px bg-slate-200 sm:block" />

      <div className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-4 py-3.5 transition-colors focus-within:bg-slate-50 sm:bg-transparent sm:py-0">
        <Search className="h-5 w-5 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          placeholder="Search for micro-markets or buildings..."
          className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-base"
        />
      </div>

      <button
        type="button"
        onClick={handleSearch}
        className="group flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-indigo-600 hover:shadow-indigo-600/30 sm:w-auto"
      >
        <span>Search</span>
        <Search className="h-4 w-4 transition-transform group-hover:scale-110" />
      </button>
    </div>
  );
}

export default function HeroSection({ city = "", cityLabel }) {
  const router = useRouter();
  const dropdownRef = useRef(null);

  const [query, setQuery] = useState("");
  const [selectedCitySlug, setSelectedCitySlug] = useState(normalizeCitySlug(city));
  const [selectedCityLabel, setSelectedCityLabel] = useState(
    cityLabel || formatCityLabel(city),
  );
  const [open, setOpen] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState("long_term");
  const [activeSubTab, setActiveSubTab] = useState("coworking");
  const [cityGroups, setCityGroups] = useState({
    popular: [],
    others: [],
  });
  const [loadingCities, setLoadingCities] = useState(true);

  const cityList = useMemo(() => {
    const combined = [...cityGroups.popular, ...cityGroups.others].filter(
      (item) => item && item.slug && item.name && item.isActive !== false,
    );

    const seen = new Set();
    return combined.filter((item) => {
      if (seen.has(item.slug)) return false;
      seen.add(item.slug);
      return true;
    });
  }, [cityGroups]);

  useEffect(() => {
    setSelectedCitySlug(normalizeCitySlug(city));
    setSelectedCityLabel(cityLabel || formatCityLabel(city));
  }, [city, cityLabel]);

  useEffect(() => {
    let mounted = true;

    const fetchCities = async () => {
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

    fetchCities();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (activeMainTab !== "long_term") return;

    const allowed = SUB_TABS[activeMainTab].map((x) => x.key);
    if (!allowed.includes(activeSubTab)) {
      setActiveSubTab(SUB_TABS[activeMainTab][0].key);
    }
  }, [activeMainTab, activeSubTab]);

  const handleCitySelect = (item) => {
    setSelectedCitySlug(item.slug);
    setSelectedCityLabel(item.name);
    setOpen(false);
  };

  const handleSearch = () => {
    const activeCitySlug = selectedCitySlug || normalizeCitySlug(city);

    if (!activeCitySlug) {
      return;
    }

    const route = getRouteForSelection(
      activeCitySlug,
      activeMainTab,
      activeSubTab,
      query,
    );

    router.push(route || `/${activeCitySlug}`);
  };

  const isShortTerm = activeMainTab === "on_demand";

  return (
    <section className="relative flex min-h-[85vh] flex-col justify-center overflow-visible bg-slate-50 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-28">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-[20%] left-[10%] h-[500px] w-[500px] rounded-full bg-indigo-400/20 blur-[100px]" />
        <div className="absolute right-[10%] top-[20%] h-[400px] w-[400px] rounded-full bg-orange-400/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[40%] h-[600px] w-[600px] rounded-full bg-blue-300/15 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/70 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-orange-700 shadow-sm backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            NEXT-GEN COWORKING MARKETPLACE
          </div>

          <h1
            className={`${poppins.className} mx-auto text-balance text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl`}
          >
            Flexible workspaces in <br className="hidden" />
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 bg-clip-text text-transparent">
              {formatCityLabel(selectedCityLabel || cityLabel || city)}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:text-xl">
            Discover premium coworking spaces, private offices, and managed
            workspaces tailored for your team.
          </p>

          <div className="mt-12 w-full max-w-5xl">
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {MAIN_TABS.map((tab) => {
                const active = activeMainTab === tab.key;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveMainTab(tab.key);
                      setActiveSubTab(SUB_TABS[tab.key][0].key);
                    }}
                    className={[
                      "group relative flex flex-col justify-center rounded-[1.5rem] border p-5 text-left transition-all duration-300 hover:-translate-y-1",
                      active
                        ? "border-transparent bg-slate-900 text-white shadow-xl shadow-slate-900/20"
                        : "border-white/60 bg-white/60 text-slate-900 backdrop-blur-md hover:bg-white hover:shadow-lg",
                    ].join(" ")}
                  >
                    {active && (
                      <div className="absolute inset-0 -z-10 rounded-[1.5rem] bg-gradient-to-b from-indigo-500/20 to-transparent blur-xl" />
                    )}

                    <div className="flex items-start gap-4">
                      <div
                        className={[
                          "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300",
                          active
                            ? "bg-indigo-500/20 text-indigo-300"
                            : "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100",
                        ].join(" ")}
                      >
                        {tab.icon}
                      </div>

                      <div className="flex flex-col justify-center py-1">
                        <p
                          className={[
                            "text-xs font-bold uppercase tracking-widest",
                            active ? "text-slate-400" : "text-slate-500",
                          ].join(" ")}
                        >
                          {tab.label}
                        </p>
                        <p
                          className={[
                            "mt-1 text-sm font-semibold",
                            active ? "text-white" : "text-slate-900",
                          ].join(" ")}
                        >
                          {tab.subtitle}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeMainTab === "long_term" ? (
              <div className="rounded-[2rem] border border-white/40 bg-white/75 p-2 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] backdrop-blur-2xl sm:p-4">
                <div className="flex flex-wrap items-center justify-center gap-2 pb-4 pt-2 sm:px-6">
                  {SUB_TABS[activeMainTab].map((tab) => {
                    const active = activeSubTab === tab.key;

                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveSubTab(tab.key)}
                        className={[
                          "rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300",
                          active
                            ? "scale-105 bg-slate-900 text-white shadow-md shadow-slate-900/20"
                            : "bg-transparent text-slate-600 hover:bg-slate-200/50 hover:text-slate-900",
                        ].join(" ")}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <SearchControls
                  dropdownRef={dropdownRef}
                  open={open}
                  setOpen={setOpen}
                  cityList={cityList}
                  selectedCityLabel={selectedCityLabel}
                  handleCitySelect={handleCitySelect}
                  query={query}
                  setQuery={setQuery}
                  handleSearch={handleSearch}
                  loadingCities={loadingCities}
                />

                <p className="mt-4 text-center text-xs font-medium text-slate-500">
                  Popular searches: Cyber Hub, Connaught Place, BKC Mumbai
                </p>
              </div>
            ) : (
              <div className="rounded-[2rem] border border-white/40 bg-white/75 p-2 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] backdrop-blur-2xl sm:p-4">
                <div className="rounded-[1.75rem] border border-slate-100 bg-white p-5 shadow-inner sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                      {isShortTerm ? (
                        <BriefcaseBusiness className="h-6 w-6" />
                      ) : (
                        <LayoutGrid className="h-6 w-6" />
                      )}
                    </div>

                    <div className="text-left">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        {isShortTerm ? "Short Term Leasing" : "Virtual Office"}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">
                        {isShortTerm
                          ? "What you can book"
                          : "Professional address & business services"}
                      </h3>
                     
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {(isShortTerm ? SHORT_TERM_POINTS : VIRTUAL_POINTS).map((point) => (
                      <span
                        key={point}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        {point}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <SearchControls
                    dropdownRef={dropdownRef}
                    open={open}
                    setOpen={setOpen}
                    cityList={cityList}
                    selectedCityLabel={selectedCityLabel}
                    handleCitySelect={handleCitySelect}
                    query={query}
                    setQuery={setQuery}
                    handleSearch={handleSearch}
                    loadingCities={loadingCities}
                  />
                </div>

                <p className="mt-4 text-center text-xs font-medium text-slate-500">
                  Popular searches: Cyber Hub, Connaught Place, BKC Mumbai
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
