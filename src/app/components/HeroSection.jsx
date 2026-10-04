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
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  LayoutGrid,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Poppins } from "next/font/google";
import { getCities } from "@/lib/api";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const MAIN_TABS = [
  {
    key: "long_term",
    label: "Long-term Leasing",
    icon: Building2,
    subtitle: "Flexible offices for growing teams",
  },
  {
    key: "on_demand",
    label: "Short-term Leasing",
    icon: BriefcaseBusiness,
    subtitle: "Book workspaces within minutes",
  },
  {
    key: "virtual",
    label: "Virtual Office",
    icon: LayoutGrid,
    subtitle: "Business address and GST support",
  },
];

const SUB_TABS = {
  long_term: [
    {
      key: "coworking",
      label: "Coworking Space",
    },
    {
      key: "private_office",
      label: "Private Office",
    },
    {
      key: "managed_office",
      label: "Managed Office",
    },
  ],

  on_demand: [
    {
      key: "day_pass",
      label: "Day Pass",
    },
    {
      key: "meeting_room",
      label: "Meeting Room",
    },
    {
      key: "event_space",
      label: "Event Space",
    },
  ],

  virtual: [
    {
      key: "virtual_office",
      label: "Virtual Office",
    },
  ],
};

const TAB_CONTENT = {
  long_term: {
    eyebrow: "Long-term workspace",
    title: "Find an office designed for your team.",
    description:
      "Compare dedicated desks, private cabins and managed offices with flexible monthly plans.",
    placeholder: "Search micro-markets, buildings, or workspaces...",
  },

  on_demand: {
    eyebrow: "Book on demand",
    title: "Reserve professional spaces when you need them.",
    description:
      "Book day passes, meeting rooms and event spaces without long-term commitments.",
    placeholder: "Search venues, meeting rooms, or locations...",
  },

  virtual: {
    eyebrow: "Virtual office solutions",
    title: "Build your business presence in a premium location.",
    description:
      "Get a professional business address with GST registration and mail-handling support.",
    placeholder: "Search city or preferred business location...",
  },
};



// const TRUST_ITEMS = [
//   {
//     icon: Building2,
//     label: "500+ verified spaces",
//   },
//   {
//     icon: Clock3,
//     label: "Fast booking & enquiry",
//   },
//   {
//     icon: ShieldCheck,
//     label: "Trusted workspace partners",
//   },
// ];

const MARKETPLACE_SEARCH_PREF_KEY = "marketplaceSearchPreference";
const MARKETPLACE_SELECTED_CITY_KEY = "marketplaceSelectedCity";

function formatCityLabel(city = "") {
  if (!city) return "";

  return String(city)
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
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
  const base = normalizeCitySlug(citySlug);

  if (!base) return "";

  let path = "";

  if (mainTab === "long_term") {
    if (subTab === "coworking") {
      path = `/${base}/dedicated/coworking-space-in-${base}`;
    }

    if (subTab === "managed_office") {
      path = `/${base}/managed-office/managed-office-in-${base}`;
    }

    if (subTab === "private_office") {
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

  if (!path) {
    path = `/${base}`;
  }

  if (query?.trim()) {
    path = `${path}?q=${encodeURIComponent(query.trim())}`;
  }

  return path;
}

function SearchControls({
  triggerRef,
  dropdownRef,
  open,
  setOpen,
  dropdownStyle,
  cityList,
  selectedCityLabel,
  handleCitySelect,
  query,
  setQuery,
  handleSearch,
  loadingCities,
  placeholder,
}) {
  const shouldRenderDropdown =
    open && typeof window !== "undefined" && dropdownStyle;

  return (
    <>
      <div className="grid gap-3 lg:grid-cols-[210px_minmax(0,1fr)_128px] lg:items-stretch">
        {/* City selector */}
        <div ref={triggerRef} className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((previous) => !previous)}
            className={[
              "group flex min-h-[56px] w-full items-center justify-between",
              "rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5",
              "text-left shadow-[0_8px_24px_rgba(15,23,42,0.05)]",
              "transition-all duration-300",
              "hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(15,23,42,0.09)]",
              "focus:outline-none focus:ring-4 focus:ring-indigo-100",
            ].join(" ")}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-100">
                <MapPin className="h-[18px] w-[18px]" />
              </div>

              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Location
                </span>

                <span className="mt-0.5 block truncate text-sm font-bold text-slate-900">
                  {selectedCityLabel || "Select City"}
                </span>
              </div>
            </div>

            <ChevronDown
              className={[
                "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300",
                open ? "rotate-180" : "",
              ].join(" ")}
            />
          </button>
        </div>

        {/* Search field */}
        <div
          className={[
            "group flex min-h-[56px] items-center rounded-2xl",
            "border border-slate-200 bg-white px-4",
            "shadow-[0_8px_24px_rgba(15,23,42,0.05)]",
            "transition-all duration-300",
            "focus-within:border-indigo-300",
            "focus-within:ring-4 focus-within:ring-indigo-100/80",
            "focus-within:shadow-[0_12px_30px_rgba(79,70,229,0.08)]",
          ].join(" ")}
        >
          <Search className="h-5 w-5 shrink-0 text-slate-400 transition group-focus-within:text-indigo-600" />

          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSearch();
              }
            }}
            placeholder={placeholder}
            className={[
              "ml-3 min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-900",
              "outline-none placeholder:text-slate-400 sm:text-[15px]",
            ].join(" ")}
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="ml-2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              Clear
            </button>
          )}
        </div>

        {/* Search button */}
        <button
          type="button"
          onClick={handleSearch}
          className={[
            "group inline-flex min-h-[56px] items-center justify-center gap-2",
            "rounded-2xl bg-slate-950 px-5 text-sm font-bold text-white",
            "shadow-[0_12px_30px_rgba(15,23,42,0.22)]",
            "transition-all duration-300",
            "hover:-translate-y-0.5 hover:bg-indigo-600",
            "hover:shadow-[0_16px_34px_rgba(79,70,229,0.28)]",
            "focus:outline-none focus:ring-4 focus:ring-indigo-200",
            "active:translate-y-0",
          ].join(" ")}
        >
          <span>Search</span>

          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </div>

      {shouldRenderDropdown &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            style={dropdownStyle}
            className={[
              "fixed z-[9999] overflow-hidden rounded-2xl",
              "border border-slate-200 bg-white/95 p-2.5",
              "shadow-[0_24px_70px_rgba(15,23,42,0.22)] backdrop-blur-xl",
            ].join(" ")}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-2.5 pt-1">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-indigo-600">
                  Select location
                </p>

                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Choose your preferred city
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            {loadingCities ? (
              <div className="flex items-center gap-2 px-3 py-5 text-sm font-medium text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                Loading cities...
              </div>
            ) : cityList.length === 0 ? (
              <div className="px-3 py-5 text-sm font-medium text-slate-500">
                No active cities found.
              </div>
            ) : (
              <div className="mt-2 grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                {cityList.map((item) => {
                  const selected = selectedCityLabel === item.name;

                  return (
                    <button
                      key={item.slug}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleCitySelect(item)}
                      className={[
                        "flex items-center justify-between rounded-xl px-3 py-2.5",
                        "text-left text-sm font-semibold transition-all",
                        selected
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
                      ].join(" ")}
                    >
                      <span className="truncate">{item.name}</span>

                      {selected && (
                        <CheckCircle2 className="ml-2 h-4 w-4 shrink-0 text-indigo-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

export default function HeroSection({ city = "", cityLabel = "" }) {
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
    const combined = [
      ...(cityGroups.popular || []),
      ...(cityGroups.others || []),
    ].filter(
      (item) =>
        item &&
        item.slug &&
        item.name &&
        item.isActive !== false
    );

    const seen = new Set();

    return combined.filter((item) => {
      const slug = normalizeCitySlug(item.slug);

      if (!slug || seen.has(slug)) {
        return false;
      }

      seen.add(slug);
      return true;
    });
  }, [cityGroups]);

  const currentContent =
    TAB_CONTENT[activeMainTab] || TAB_CONTENT.long_term;

  const activeSubTabs = SUB_TABS[activeMainTab] || [];

  const displayCity =
    selectedCityLabel ||
    cityLabel ||
    formatCityLabel(city) ||
    "Your City";

  const updateDropdownPosition = useCallback(() => {
    const triggerElement = triggerRef.current;

    if (!triggerElement || typeof window === "undefined") {
      return;
    }

    const rect = triggerElement.getBoundingClientRect();
    const viewportPadding = 12;
    const gap = 10;
    const maxDropdownHeight = 320;

    const availableWidth = window.innerWidth - viewportPadding * 2;
    const desiredWidth = Math.max(rect.width, 300);
    const width = Math.min(desiredWidth, availableWidth);

    const estimatedDropdownHeight = Math.min(
      maxDropdownHeight,
      Math.max(190, cityList.length * 42 + 84)
    );

    const spaceBelow =
      window.innerHeight - rect.bottom - gap - viewportPadding;

    const spaceAbove =
      rect.top - gap - viewportPadding;

    const shouldPlaceAbove =
      spaceBelow < estimatedDropdownHeight &&
      spaceAbove > spaceBelow;

    let top = shouldPlaceAbove
      ? rect.top - gap - estimatedDropdownHeight
      : rect.bottom + gap;

    top = Math.max(
      viewportPadding,
      Math.min(
        top,
        window.innerHeight - estimatedDropdownHeight - viewportPadding
      )
    );

    let left = rect.left;

    if (left + width > window.innerWidth - viewportPadding) {
      left = window.innerWidth - width - viewportPadding;
    }

    left = Math.max(viewportPadding, left);

    setDropdownStyle({
      top,
      left,
      width,
      maxHeight: maxDropdownHeight,
    });
  }, [cityList.length]);

  useEffect(() => {
    const normalizedCity = normalizeCitySlug(city);
    const formattedLabel = cityLabel || formatCityLabel(city);

    setSelectedCitySlug(normalizedCity);
    setSelectedCityLabel(formattedLabel);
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

        if (
          !selectedCitySlug &&
          data?.popular?.length > 0
        ) {
          const firstCity = data.popular[0];

          setSelectedCitySlug(firstCity.slug);
          setSelectedCityLabel(firstCity.name);
        }
      } catch (error) {
        if (!mounted) return;

        console.error("Unable to load cities:", error);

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
    const handlePointerDown = (event) => {
      const triggerElement = triggerRef.current;
      const dropdownElement = dropdownRef.current;
      const target = event.target;

      const clickedTrigger = triggerElement?.contains(target);
      const clickedDropdown = dropdownElement?.contains(target);

      if (!clickedTrigger && !clickedDropdown) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const animationFrame = requestAnimationFrame(() => {
      updateDropdownPosition();
    });

    const handleReposition = () => {
      updateDropdownPosition();
    };

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      cancelAnimationFrame(animationFrame);

      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, updateDropdownPosition]);

  useEffect(() => {
    const allowedSubTabs =
      SUB_TABS[activeMainTab]?.map((item) => item.key) || [];

    if (!allowedSubTabs.includes(activeSubTab)) {
      setActiveSubTab(SUB_TABS[activeMainTab]?.[0]?.key || "");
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
      new CustomEvent("marketplace-search-preference", {
        detail: preference,
      })
    );
  }, [activeMainTab, activeSubTab]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !selectedCitySlug
    ) {
      return;
    }

    const selectedCity = {
      slug: selectedCitySlug,
      label:
        selectedCityLabel ||
        formatCityLabel(selectedCitySlug),
    };

    window.localStorage.setItem(
      MARKETPLACE_SELECTED_CITY_KEY,
      JSON.stringify(selectedCity)
    );

    window.dispatchEvent(
      new CustomEvent("marketplace-selected-city", {
        detail: selectedCity,
      })
    );
  }, [selectedCityLabel, selectedCitySlug]);

  const handleMainTabChange = (tabKey) => {
    const firstSubTab = SUB_TABS[tabKey]?.[0]?.key || "";

    setActiveMainTab(tabKey);
    setActiveSubTab(firstSubTab);
  };

  const handleCitySelect = (item) => {
    setSelectedCitySlug(normalizeCitySlug(item.slug));
    setSelectedCityLabel(item.name);
    setOpen(false);
  };

  const handleSearch = () => {
    const activeCitySlug =
      selectedCitySlug || normalizeCitySlug(city);

    if (!activeCitySlug) {
      setOpen(true);
      return;
    }

    const route = getRouteForSelection(
      activeCitySlug,
      activeMainTab,
      activeSubTab,
      query
    );

    router.push(route || `/${activeCitySlug}`);
  };

  const handleQuickSearch = (value) => {
    setQuery(value);
  };

  return (
    <section
      className={[
        "relative isolate overflow-hidden bg-slate-950 text-white",
        "px-4 pb-7 pt-8 sm:px-6 sm:pb-10 sm:pt-10",
        "lg:px-8 lg:pb-12 lg:pt-12",
      ].join(" ")}
    >
      {/* Background */}
      <div className="absolute inset-0 -z-20">
        <img
          src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2000&q=85"
          alt=""
          className="h-full w-full scale-[1.03] object-cover object-center"
        />

        <div className="absolute inset-0 bg-slate-950/65" />

        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-900/55 to-slate-950/90" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.16),transparent_42%)]" />
      </div>

      {/* Decorative lights */}
      <div className="pointer-events-none absolute -left-24 top-14 -z-10 h-72 w-72 rounded-full bg-indigo-500/20 blur-[90px]" />

      <div className="pointer-events-none absolute -right-24 top-28 -z-10 h-80 w-80 rounded-full bg-sky-400/15 blur-[100px]" />

      <div className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-48 w-[70%] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[100px]" />

      <div className="relative mx-auto w-full max-w-7xl">
        {/* Hero heading */}
        <div className="mx-auto max-w-4xl text-center">
            {/* <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.13em] text-sky-100 shadow-lg backdrop-blur-xl sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              Trusted workspace search across {displayCity}
            </div> */}

          <h1
            className={[
              poppins.className,
              "mx-auto max-w-4xl text-balance",
              "text-3xl font-extrabold leading-[1.08] tracking-[-0.035em]",
              "sm:text-4xl lg:text-5xl xl:text-[56px]",
            ].join(" ")}
          >
            <span className="bg-gradient-to-r from-sky-200 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              premium workspace
            </span>{" "}
            in {displayCity}
          </h1>

          {/* <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-200/85 sm:text-base sm:leading-7">
            Search verified coworking spaces, private offices, meeting rooms
            and virtual office solutions from one simple platform.
          </p> */}

          {/* Trust chips */}
          {/* <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/30 px-3 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur-md sm:text-xs"
                >
                  <Icon className="h-3.5 w-3.5 text-emerald-300" />
                  {item.label}
                </div>
              );
            })}
          </div> */}
        </div>

        {/* Main category tabs */}
        <div className="mx-auto mt-7 max-w-5xl sm:mt-8">
          <div
            role="tablist"
            aria-label="Workspace categories"
            className="flex flex-wrap justify-center gap-3"
          >
            {MAIN_TABS.map((tab) => {
              const active = activeMainTab === tab.key;
              const Icon = tab.icon;

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleMainTabChange(tab.key)}
                  className={[
                    "group relative w-full overflow-hidden rounded-2xl border",
                    "px-4 py-3.5 text-left transition-all duration-300",
                    "sm:w-[245px] lg:w-[260px]",
                    active
                      ? [
                          "-translate-y-0.5 border-sky-300/40",
                          "bg-slate-950/90 text-white",
                          "shadow-[0_18px_45px_rgba(2,6,23,0.38)]",
                        ].join(" ")
                      : [
                          "border-white/15 bg-white/10 text-white",
                          "backdrop-blur-xl",
                          "hover:-translate-y-0.5 hover:border-white/25",
                          "hover:bg-white/15 hover:shadow-xl",
                        ].join(" "),
                  ].join(" ")}
                >
                  {active && (
                    <>
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_45%)]" />

                      <div className="absolute inset-x-8 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-sky-300 to-transparent" />
                    </>
                  )}

                  <div className="relative flex items-center gap-3">
                    <div
                      className={[
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        "transition-all duration-300",
                        active
                          ? "bg-sky-400/15 text-sky-200 ring-1 ring-sky-300/20"
                          : "bg-white/10 text-white group-hover:bg-white/15",
                      ].join(" ")}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-bold sm:text-[15px]">
                          {tab.label}
                        </span>

                        {active && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.12)]" />
                        )}
                      </div>

                      <p
                        className={[
                          "mt-1 truncate text-[11px] font-medium",
                          active
                            ? "text-slate-300"
                            : "text-slate-200/70",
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

          {/* Search panel */}
          <div className="relative mx-auto mt-4 max-w-6xl">
            <div className="absolute -inset-0.5 rounded-[30px] bg-gradient-to-r from-sky-400/20 via-white/15 to-indigo-400/20 blur-sm" />

            <div className="relative rounded-[28px] border border-white/15 bg-white/10 p-2.5 shadow-[0_28px_80px_rgba(2,6,23,0.32)] backdrop-blur-2xl sm:p-3">
              <div className="rounded-[22px] border border-white/70 bg-white px-4 py-4 text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.12)] sm:px-5 sm:py-5 lg:px-6">
                {/* Panel heading */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <Zap className="h-4 w-4" />
                      </span>

                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-600 sm:text-[11px]">
                        {currentContent.eyebrow}
                      </p>
                    </div>

                    <h2
                      className={[
                        poppins.className,
                        "mt-2 text-base font-bold leading-snug text-slate-950",
                        "sm:text-lg",
                      ].join(" ")}
                    >
                      {currentContent.title}
                    </h2>

                    <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500 sm:text-sm">
                      {currentContent.description}
                    </p>
                  </div>

                  <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 lg:flex">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>

                    Updated workspace search
                  </div>
                </div>

                {/* Sub tabs */}
                <div
                  role="tablist"
                  aria-label={`${activeMainTab} workspace types`}
                  className="mt-4 flex justify-center sm:justify-start"
                >
                  <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100/80 p-1">
                    {activeSubTabs.map((tab) => {
                      const active = activeSubTab === tab.key;

                      return (
                        <button
                          key={tab.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveSubTab(tab.key)}
                          className={[
                            "shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold",
                            "transition-all duration-250 sm:px-4 sm:text-sm",
                            active
                              ? [
                                  "bg-white text-slate-950",
                                  "shadow-[0_5px_15px_rgba(15,23,42,0.10)]",
                                  "ring-1 ring-slate-200/80",
                                ].join(" ")
                              : "text-slate-500 hover:bg-white/60 hover:text-slate-900",
                          ].join(" ")}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Search controls */}
                <div className="mt-4">
                  <SearchControls
                    triggerRef={triggerRef}
                    dropdownRef={dropdownRef}
                    open={open}
                    setOpen={setOpen}
                    dropdownStyle={dropdownStyle}
                    cityList={cityList}
                    selectedCityLabel={
                      selectedCityLabel || "Select City"
                    }
                    handleCitySelect={handleCitySelect}
                    query={query}
                    setQuery={setQuery}
                    handleSearch={handleSearch}
                    loadingCities={loadingCities}
                    placeholder={currentContent.placeholder}
                  />
                </div>

                {/* Popular searches */}
                {/* <div className="mt-3 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Popular searches
                  </span>

                  {QUICK_SEARCHES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleQuickSearch(item)}
                      className={[
                        "rounded-full border border-slate-200 bg-slate-50",
                        "px-2.5 py-1 text-[10px] font-semibold text-slate-500",
                        "transition hover:border-indigo-200 hover:bg-indigo-50",
                        "hover:text-indigo-700 sm:text-[11px]",
                      ].join(" ")}
                    >
                      {item}
                    </button>
                  ))}
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}