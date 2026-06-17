"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  MapPin,
  Search,
  Building2,
  BriefcaseBusiness,
  LayoutGrid,
} from "lucide-react";
import { Poppins } from "next/font/google";
import { getCities } from "@/lib/api";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const MAIN_TABS = [
  {
    key: "long_term",
    label: "Long-term Leasing",
    icon: <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />,
    subtitle: "Workspaces for teams",
  },
  {
    key: "on_demand",
    label: "Short-term Leasing",
    icon: <BriefcaseBusiness className="h-5 w-5 sm:h-6 sm:w-6" />,
    subtitle: "Book in minutes",
  },
  {
    key: "virtual",
    label: "Virtual Office",
    icon: <LayoutGrid className="h-5 w-5 sm:h-6 sm:w-6" />,
    subtitle: "GST & address support",
  },
];

const SUB_TABS = {
  long_term: [
    { key: "coworking", label: "Coworking Space" },
    { key: "private_office", label: "Private Office" },
    { key: "managed_office", label: "Managed Office" },
  ],
  on_demand: [
    { key: "day_pass", label: "Day Pass" },
    { key: "meeting_room", label: "Meeting Room" },
    { key: "event_space", label: "Event Space" },
  ],
  virtual: [{ key: "virtual_office", label: "Virtual Office" }],
};

const TAB_HELPER_TEXT = {
  long_term: "Dedicated seats, private cabins, and managed offices.",
  on_demand: "Day pass, meeting rooms, and event spaces.",
  virtual: "Business address, GST support, and mail handling.",
};

const MARKETPLACE_SEARCH_PREF_KEY = "marketplaceSearchPreference";
const MARKETPLACE_SELECTED_CITY_KEY = "marketplaceSelectedCity";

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
    if (subTab === "event_space") {
      path = `/${base}/event-space/event-space-in-${base}`;
    } else {
      path = `/${base}/flexi/coworking-space-in-${base}`;
    }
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
  triggerRef,
  dropdownRef,
  open,
  setOpen,
  dropdownStyle,
  placement,
  cityList,
  selectedCityLabel,
  handleCitySelect,
  query,
  setQuery,
  handleSearch,
  loadingCities,
  placeholder = "Search location or workspace",
}) {
  const menu = open && typeof window !== "undefined";

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-[220px_1fr_auto] sm:items-stretch">
        <div ref={triggerRef} className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="flex h-full w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-900 shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50">
                <MapPin className="h-4 w-4 text-indigo-600" />
              </div>
              <span className="truncate">{selectedCityLabel}</span>
            </div>

            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-indigo-300 focus-within:shadow-md sm:min-h-[56px]">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            placeholder={placeholder}
            className="ml-3 w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 sm:text-[15px]"
          />
        </div>

        <button
          type="button"
          onClick={handleSearch}
          className="inline-flex h-[56px] items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-indigo-600 hover:shadow-indigo-600/30"
        >
          <span>Search</span>
          <Search className="h-4 w-4" />
        </button>
      </div>

      {menu &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            style={dropdownStyle}
            className={[
              "fixed z-[9999] w-[min(100vw-2rem,380px)] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl",
              "backdrop-blur-md",
            ].join(" ")}
          >
            <div className="mb-2 flex items-center justify-between px-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Popular Cities
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                Close
              </button>
            </div>

            {loadingCities ? (
              <div className="px-2 py-3 text-sm text-slate-500">
                Loading cities...
              </div>
            ) : cityList.length === 0 ? (
              <div className="px-2 py-3 text-sm text-slate-500">
                No cities found
              </div>
            ) : (
              <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-auto pr-1">
                {cityList.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="option"
                    onClick={() => handleCitySelect(item)}
                    className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

export default function HeroSection({ city = "", cityLabel }) {
  const router = useRouter();

  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);

  const [query, setQuery] = useState("");
  const [selectedCitySlug, setSelectedCitySlug] = useState(
    normalizeCitySlug(city)
  );
  const [selectedCityLabel, setSelectedCityLabel] = useState(
    cityLabel || formatCityLabel(city)
  );
  const [open, setOpen] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState("long_term");
  const [activeSubTab, setActiveSubTab] = useState("coworking");
  const [cityGroups, setCityGroups] = useState({
    popular: [],
    others: [],
  });
  const [loadingCities, setLoadingCities] = useState(true);
  const [dropdownStyle, setDropdownStyle] = useState(null);

  const cityList = useMemo(() => {
    const combined = [...cityGroups.popular, ...cityGroups.others].filter(
      (item) => item && item.slug && item.name && item.isActive !== false
    );

    const seen = new Set();
    return combined.filter((item) => {
      if (seen.has(item.slug)) return false;
      seen.add(item.slug);
      return true;
    });
  }, [cityGroups]);

  const updateDropdownPosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl || typeof window === "undefined") return;

    const rect = triggerEl.getBoundingClientRect();
    const gap = 10;
    const viewportPadding = 12;
    const maxDropdownHeight = 320;

    const estimatedDropdownHeight =
      Math.min(maxDropdownHeight, Math.max(180, cityList.length * 44 + 70));

    const spaceBelow = window.innerHeight - rect.bottom - gap - viewportPadding;
    const spaceAbove = rect.top - gap - viewportPadding;

    const placeAbove =
      spaceBelow < estimatedDropdownHeight && spaceAbove > spaceBelow;

    const top = placeAbove
      ? Math.max(viewportPadding, rect.top - gap - estimatedDropdownHeight)
      : rect.bottom + gap;

    let left = rect.left;
    const width = Math.max(rect.width, 220);

    if (left + width > window.innerWidth - viewportPadding) {
      left = window.innerWidth - width - viewportPadding;
    }

    if (left < viewportPadding) {
      left = viewportPadding;
    }

    setDropdownStyle({
      top,
      left,
      width,
      maxHeight: maxDropdownHeight,
    });
  }, [cityList.length]);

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
        setCityGroups({ popular: [], others: [] });
      } finally {
        if (mounted) setLoadingCities(false);
      }
    };

    fetchCities();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onPointerDown = (e) => {
      const triggerEl = triggerRef.current;
      const dropdownEl = dropdownRef.current;

      if (!triggerEl && !dropdownEl) return;

      const target = e.target;
      const clickedTrigger = triggerEl?.contains(target);
      const clickedMenu = dropdownEl?.contains(target);

      if (!clickedTrigger && !clickedMenu) {
        setOpen(false);
      }
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      updateDropdownPosition();
    });

    const handleReposition = () => updateDropdownPosition();

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, updateDropdownPosition]);

  useEffect(() => {
    if (activeMainTab !== "long_term") return;

    const allowed = SUB_TABS[activeMainTab].map((x) => x.key);
    if (!allowed.includes(activeSubTab)) {
      setActiveSubTab(SUB_TABS[activeMainTab][0].key);
    }
  }, [activeMainTab, activeSubTab]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const preference = {
      mainTab: activeMainTab,
      subTab: activeSubTab,
    };

    window.localStorage.setItem(
      MARKETPLACE_SEARCH_PREF_KEY,
      JSON.stringify(preference)
    );
    window.dispatchEvent(
      new CustomEvent("marketplace-search-preference", { detail: preference })
    );
  }, [activeMainTab, activeSubTab]);

  useEffect(() => {
    if (typeof window === "undefined" || !selectedCitySlug) return;

    const selectedCity = {
      slug: selectedCitySlug,
      label: selectedCityLabel || formatCityLabel(selectedCitySlug),
    };

    window.localStorage.setItem(
      MARKETPLACE_SELECTED_CITY_KEY,
      JSON.stringify(selectedCity)
    );
    window.dispatchEvent(
      new CustomEvent("marketplace-selected-city", { detail: selectedCity })
    );
  }, [selectedCityLabel, selectedCitySlug]);

  const handleCitySelect = (item) => {
    setSelectedCitySlug(item.slug);
    setSelectedCityLabel(item.name);
    setOpen(false);
  };

  const handleSearch = () => {
    const activeCitySlug = selectedCitySlug || normalizeCitySlug(city);

    if (!activeCitySlug) return;

    const route = getRouteForSelection(
      activeCitySlug,
      activeMainTab,
      activeSubTab,
      query
    );

    router.push(route || `/${activeCitySlug}`);
  };

  const activeSubTabs = SUB_TABS[activeMainTab] || [];

  return (
    <section className="relative overflow-hidden bg-slate-950 px-4 py-2 text-white sm:px-6 sm:py-8 lg:px-8 lg:py-12">
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=80"
          alt=""
          className="h-full w-full scale-105 object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-900/55 to-slate-950/85" />
        <div className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <h1
            className={`${poppins.className} text-balance text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl xl:text-5xl`}
          >
            Premium workspaces in{" "}
            <span className="text-sky-200">
              {formatCityLabel(selectedCityLabel || cityLabel || city)}
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/90 sm:text-base lg:text-lg">
            Find the right workspace with a cleaner, faster, and more modern
            search experience.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-6xl">
          <div className="grid gap-3 sm:grid-cols-3">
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
                    "group relative rounded-[1.5rem] border p-4 text-left transition-all duration-300 sm:p-5",
                    active
                      ? "border-transparent bg-slate-900 text-white shadow-2xl shadow-black/20"
                      : "border-white/15 bg-white/10 text-white/95 backdrop-blur-xl hover:-translate-y-0.5 hover:bg-white/15 hover:shadow-lg",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={[
                        "flex h-11 w-11 items-center justify-center rounded-2xl transition",
                        active
                          ? "bg-indigo-500/20 text-indigo-300"
                          : "bg-white/10 text-white",
                      ].join(" ")}
                    >
                      {tab.icon}
                    </div>

                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold sm:text-[15px]">
                        {tab.label}
                      </div>
                      <div
                        className={[
                          "mt-1 text-xs",
                          active ? "text-slate-300" : "text-slate-200/75",
                        ].join(" ")}
                      >
                        {tab.subtitle}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-[2rem] border border-white/15 bg-white/10 p-3 shadow-2xl shadow-black/10 backdrop-blur-2xl sm:p-4">
            <div className="rounded-[1.6rem] border border-white/10 bg-white/95 p-4 text-slate-900 shadow-inner sm:p-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      {activeMainTab === "long_term"
                        ? "Long-term Leasing"
                        : activeMainTab === "on_demand"
                        ? "Short-term Leasing"
                        : "Virtual Office"}
                    </p>
                    <h2 className="mt-1 text-sm font-semibold text-slate-900 sm:text-base">
                      {TAB_HELPER_TEXT[activeMainTab]}
                    </h2>
                  </div>

                  <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Updated search
                  </div>
                </div>

                <div className="overflow-x-auto pb-1">
                  <div className="flex min-w-max items-center gap-2">
                    {activeSubTabs.map((tab) => {
                      const active = activeSubTab === tab.key;

                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveSubTab(tab.key)}
                          className={[
                            "rounded-full px-4 py-2 text-sm font-semibold transition-all",
                            active
                              ? "bg-slate-900 text-white shadow-md"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900",
                          ].join(" ")}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SearchControls
                  triggerRef={triggerRef}
                  dropdownRef={dropdownRef}
                  open={open}
                  setOpen={setOpen}
                  dropdownStyle={dropdownStyle}
                  placement="bottom"
                  cityList={cityList}
                  selectedCityLabel={selectedCityLabel || "Select City"}
                  handleCitySelect={handleCitySelect}
                  query={query}
                  setQuery={setQuery}
                  handleSearch={handleSearch}
                  loadingCities={loadingCities}
                  placeholder={
                    activeMainTab === "virtual"
                      ? "Search city or business location..."
                      : activeMainTab === "on_demand"
                      ? "Search micro-markets, buildings, or venues..."
                      : "Search location or workspace..."
                  }
                />

                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-[10px] font-medium text-slate-500">
                  <span>Popular:</span>
                  <span>Cyber Hub</span>
                  <span>Connaught Place</span>
                  <span>BKC Mumbai</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
