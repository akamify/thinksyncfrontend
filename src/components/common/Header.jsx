"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import Icon from "@/components/ui/AppIcon";
import MobileMenu from "./MobileMenu";
import { useAuth } from "@/context/AuthContext";
import {
  fetchSpaceSuggestions,
  getCities,
} from "@/lib/api";
import {
  getGuestCartCount,
  subscribeGuestCart,
} from "@/lib/guestCart";
import { useCartBundles } from "@/hooks/useCartBundles";
import { buildSpaceDetailHref } from "@/utils/breadcrumbs";
import {
  getDisplaySpaceTypeLabel,
  getLocationLabel,
  humanizeLabel,
  slugifyText,
} from "@/utils/workspaceExperience";
import { navigateToLoginWithIntent } from "@/lib/auth";

const HOVER_CLOSE_DELAY = 180;

const MARKETPLACE_SEARCH_PREF_KEY =
  "marketplaceSearchPreference";

const MARKETPLACE_SELECTED_CITY_KEY =
  "marketplaceSelectedCity";

const ADMIN_URL =
  "https://admin.thinksyncspace.com";

const DEFAULT_PREFERENCE = {
  mainTab: "long_term",
  subTab: "coworking",
};

const DEFAULT_CITIES = [
  {
    name: "Bangalore",
    slug: "bangalore",
  },
  {
    name: "Mumbai",
    slug: "mumbai",
  },
  {
    name: "Delhi",
    slug: "delhi",
  },
  {
    name: "Gurgaon",
    slug: "gurgaon",
  },
  {
    name: "Noida",
    slug: "noida",
  },
  {
    name: "Hyderabad",
    slug: "hyderabad",
  },
  {
    name: "Pune",
    slug: "pune",
  },
  {
    name: "Chennai",
    slug: "chennai",
  },
];

const NON_CITY_ROUTES = new Set([
  "admin",
  "about",
  "blogs",
  "bookings",
  "cart",
  "checkout",
  "compare",
  "consultants",
  "cookies",
  "custom-plan",
  "dashboard",
  "docs",
  "interior-design",
  "list-space",
  "listing-details",
  "login",
  "pages",
  "privacy",
  "real-estate",
  "refunds",
  "schedule-visit",
  "signup",
  "space",
  "spaces",
  "support",
  "terms",
  "user-kyc",
  "user-verification",
]);

const MARKETPLACE_ROUTES = {
  shortTerm: (city) =>
    `/${city}/flexi/coworking-space-in-${city}`,

  meetingRooms: (city) =>
    `/${city}/flexi/coworking-space-in-${city}`,

  eventSpaces: (city) =>
    `/${city}/event-space/event-space-in-${city}`,

  coworking: (city) =>
    `/${city}/dedicated/coworking-space-in-${city}`,

  privateOffice: (city) =>
    `/${city}/office-commercial/private-office-in-${city}`,

  managedOffice: (city) =>
    `/${city}/managed-office/managed-office-in-${city}`,

  virtualOffice: (city) =>
    `/${city}/virtual-office/virtual-office-in-${city}`,
};

const ON_DEMAND_SOLUTIONS = [
  {
    label: "Day Pass",
    description:
      "Flexible desk access for a day",
    icon: "ClockIcon",
    routeKey: "shortTerm",
  },
  {
    label: "Meeting Rooms",
    description:
      "Hourly meeting and conference rooms",
    icon: "CalendarDaysIcon",
    routeKey: "meetingRooms",
  },
  {
    label: "Event Spaces",
    description:
      "Spaces for events and workshops",
    icon: "PresentationChartLineIcon",
    routeKey: "eventSpaces",
  },
  {
    label: "Custom Plan",
    description:
      "Flexible plans for growing teams",
    icon: "AdjustmentsHorizontalIcon",
    href: "/custom-plan",
  },
];

const LONG_TERM_SOLUTIONS = [
  {
    label: "Coworking Space",
    description:
      "Dedicated desks and shared offices",
    icon: "UsersIcon",
    routeKey: "coworking",
  },
  {
    label: "Private Office",
    description:
      "Secure private offices for teams",
    icon: "BuildingOfficeIcon",
    routeKey: "privateOffice",
  },
  {
    label: "Managed Office",
    description:
      "Customized operator-managed offices",
    icon: "BriefcaseIcon",
    routeKey: "managedOffice",
  },
  {
    label: "Virtual Office",
    description:
      "Business address and compliance support",
    icon: "EnvelopeIcon",
    routeKey: "virtualOffice",
  },
];

const FEATURED_SERVICES = [
  {
    title: "Interior Design",
    description:
      "Office planning, fit-outs and turnkey execution.",
    href: "/interior-design",
    image:
      "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=900&q=82",
  },
  {
    title: "Real Estate Consulting",
    description:
      "Commercial leasing and property advisory.",
    href: "/real-estate",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=82",
  },
];

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

function normalizeCitySlug(city = "") {
  return String(city || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getCookieValue(name) {
  if (typeof document === "undefined") {
    return "";
  }

  const match = document.cookie
    .split("; ")
    .find((item) =>
      item.startsWith(`${name}=`)
    );

  if (!match) return "";

  return decodeURIComponent(
    match.split("=").slice(1).join("=")
  );
}

function getStoredCity() {
  if (typeof window === "undefined") {
    return "";
  }

  const keys = [
    MARKETPLACE_SELECTED_CITY_KEY,
    "selectedCity",
    "city",
  ];

  for (const key of keys) {
    try {
      const value =
        window.localStorage.getItem(key);

      if (!value) continue;

      try {
        const parsed = JSON.parse(value);

        const slug = normalizeCitySlug(
          parsed?.slug ||
            parsed?.name ||
            parsed?.label
        );

        if (slug) return slug;
      } catch {
        const slug =
          normalizeCitySlug(value);

        if (slug) return slug;
      }
    } catch {
      // Ignore unavailable storage.
    }
  }

  return "";
}

function getCityFromPathname(pathname = "") {
  const firstSegment =
    String(pathname || "")
      .split("/")
      .filter(Boolean)[0] || "";

  const slug =
    normalizeCitySlug(firstSegment);

  if (
    !slug ||
    NON_CITY_ROUTES.has(slug)
  ) {
    return "";
  }

  return slug;
}

function getSpaceTitle(space = {}) {
  return (
    space.name ||
    space.title ||
    space.listingName ||
    space.brandName ||
    space.brand?.name ||
    "Workspace"
  );
}

function getSpaceDescription(space = {}) {
  return (
    space.shortDescription ||
    space.description ||
    space.about ||
    space.overview ||
    ""
  );
}

function getCityLabelFromSlug(city = "") {
  return humanizeLabel(
    String(city || "").replace(/-/g, " ")
  );
}

function getRoutePartsFromPreference(
  preference = {}
) {
  const mainTab = preference?.mainTab;
  const subTab = preference?.subTab;

  if (mainTab === "on_demand") {
    if (subTab === "event_space") {
      return {
        category: "event-space",
        typePrefix: "event-space",
      };
    }

    return {
      category: "flexi",
      typePrefix: "coworking-space",
    };
  }

  if (
    mainTab === "virtual" ||
    subTab === "virtual_office"
  ) {
    return {
      category: "virtual-office",
      typePrefix: "virtual-office",
    };
  }

  if (subTab === "private_office") {
    return {
      category: "office-commercial",
      typePrefix: "private-office",
    };
  }

  if (subTab === "managed_office") {
    return {
      category: "managed-office",
      typePrefix: "managed-office",
    };
  }

  return {
    category: "dedicated",
    typePrefix: "coworking-space",
  };
}

function getRoutePartsFromPath(
  pathname = "",
  preference = {}
) {
  const segments = String(pathname || "")
    .split("/")
    .filter(Boolean);

  const category = segments[1] || "";
  const currentType = segments[2] || "";

  if (!category) {
    return getRoutePartsFromPreference(
      preference
    );
  }

  if (
    category === "managed-office" ||
    currentType.includes("managed-office")
  ) {
    return {
      category: "managed-office",
      typePrefix: "managed-office",
    };
  }

  if (
    category === "office-commercial" ||
    currentType.includes("private-office")
  ) {
    return {
      category: "office-commercial",
      typePrefix: "private-office",
    };
  }

  if (
    category === "virtual-office" ||
    currentType.includes("virtual-office")
  ) {
    return {
      category: "virtual-office",
      typePrefix: "virtual-office",
    };
  }

  if (
    category === "event-space" ||
    currentType.includes("event-space")
  ) {
    return {
      category: "event-space",
      typePrefix: "event-space",
    };
  }

  if (category === "flexi") {
    return {
      category: "flexi",
      typePrefix: "coworking-space",
    };
  }

  return {
    category: "dedicated",
    typePrefix: "coworking-space",
  };
}

function buildContextualListingHref(
  pathname = "",
  city,
  query = "",
  preference = {}
) {
  const citySlug =
    normalizeCitySlug(city) || "bangalore";

  const routeParts =
    getRoutePartsFromPath(
      pathname,
      preference
    );

  const base = `/${citySlug}/${routeParts.category}/${routeParts.typePrefix}-in-${citySlug}`;

  const cleanQuery = query.trim();

  if (!cleanQuery) {
    return base;
  }

  return `${base}?q=${encodeURIComponent(
    cleanQuery
  )}`;
}

function buildNearMeListingHref(
  pathname = "",
  city,
  coords = {},
  preference = {}
) {
  const base =
    buildContextualListingHref(
      pathname,
      city,
      "",
      preference
    );

  const params = new URLSearchParams();

  params.set("near_me", "1");
  params.set("sort", "distance");
  params.set(
    "lat",
    String(coords?.lat ?? "")
  );
  params.set(
    "lng",
    String(coords?.lng ?? "")
  );
  params.set("radius", "20000");

  return `${base}?${params.toString()}`;
}

function readMarketplaceSearchPreference() {
  if (typeof window === "undefined") {
    return DEFAULT_PREFERENCE;
  }

  try {
    const value =
      window.localStorage.getItem(
        MARKETPLACE_SEARCH_PREF_KEY
      );

    const parsed = JSON.parse(
      value || "{}"
    );

    if (
      parsed?.mainTab &&
      parsed?.subTab
    ) {
      return parsed;
    }

    return DEFAULT_PREFERENCE;
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

/* -------------------------------------------------------------------------- */
/*                            Dropdown components                             */
/* -------------------------------------------------------------------------- */

function DropdownItem({
  href,
  icon,
  label,
  external = false,
}) {
  const className = [
    "group flex w-full items-center gap-3",
    "rounded-xl px-3 py-2.5",
    "text-left text-sm font-semibold",
    "text-slate-600 transition-all duration-200",
    "hover:bg-indigo-50 hover:text-indigo-700",
    "dark:text-slate-300",
    "dark:hover:bg-white/[0.06]",
    "dark:hover:text-white",
  ].join(" ");

  const content = (
    <>
      <span
        className={[
          "flex h-8 w-8 shrink-0 items-center",
          "justify-center rounded-lg",
          "bg-slate-100 text-slate-500",
          "transition-all",
          "group-hover:bg-white",
          "group-hover:text-indigo-600",
          "dark:bg-white/[0.06]",
        ].join(" ")}
      >
        <Icon name={icon} size={16} />
      </span>

      <span className="min-w-0 flex-1 truncate">
        {label}
      </span>

      {external ? (
        <Icon
          name="ArrowTopRightOnSquareIcon"
          size={13}
          className="text-slate-400"
        />
      ) : null}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={className}
    >
      {content}
    </Link>
  );
}

function MenuButton({
  onClick,
  icon,
  label,
  danger = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group flex w-full items-center gap-3",
        "rounded-xl px-3 py-2.5",
        "text-left text-sm font-semibold",
        "transition-all duration-200",
        danger
          ? [
              "text-rose-600",
              "hover:bg-rose-50",
              "dark:text-rose-400",
              "dark:hover:bg-rose-500/10",
            ].join(" ")
          : [
              "text-slate-600",
              "hover:bg-indigo-50",
              "hover:text-indigo-700",
              "dark:text-slate-300",
              "dark:hover:bg-white/[0.06]",
              "dark:hover:text-white",
            ].join(" "),
      ].join(" ")}
    >
      <span
        className={[
          "flex h-8 w-8 shrink-0 items-center",
          "justify-center rounded-lg",
          danger
            ? [
                "bg-rose-50 text-rose-500",
                "dark:bg-rose-500/10",
              ].join(" ")
            : [
                "bg-slate-100 text-slate-500",
                "group-hover:bg-white",
                "group-hover:text-indigo-600",
                "dark:bg-white/[0.06]",
              ].join(" "),
        ].join(" ")}
      >
        <Icon name={icon} size={16} />
      </span>

      <span>{label}</span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Header search                                */
/* -------------------------------------------------------------------------- */

function HeaderSearch({
  selectedCity = "bangalore",
  pathname = "",
  onNavigate,
  variant = "desktop",
  marketplacePreference = DEFAULT_PREFERENCE,
}) {
  const router = useRouter();
  const searchRef = useRef(null);
  const requestIdRef = useRef(0);

  const [open, setOpen] =
    useState(false);

  const [query, setQuery] =
    useState("");

  const [cityGroups, setCityGroups] =
    useState({
      popular: DEFAULT_CITIES,
      others: [],
    });

  const [suggestions, setSuggestions] =
    useState([]);

  const [
    loadingSuggestions,
    setLoadingSuggestions,
  ] = useState(false);

  const [
    loadingCities,
    setLoadingCities,
  ] = useState(false);

  const [
    locatingNearMe,
    setLocatingNearMe,
  ] = useState(false);

  const [notice, setNotice] =
    useState("");

  const citySlug =
    normalizeCitySlug(selectedCity) ||
    "bangalore";

  const activeQuery = query.trim();

  const popularCities = useMemo(() => {
    const source =
      cityGroups.popular?.length > 0
        ? cityGroups.popular
        : DEFAULT_CITIES;

    const seen = new Set();

    return source
      .filter(
        (city) =>
          city?.slug || city?.name
      )
      .map((city) => ({
        slug: normalizeCitySlug(
          city.slug ||
            slugifyText(city.name)
        ),
        name:
          city.name ||
          getCityLabelFromSlug(city.slug),
      }))
      .filter((city) => {
        if (
          !city.slug ||
          seen.has(city.slug)
        ) {
          return false;
        }

        seen.add(city.slug);
        return true;
      })
      .slice(0, 8);
  }, [cityGroups.popular]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    let mounted = true;

    const loadCities = async () => {
      setLoadingCities(true);

      try {
        const response =
          await getCities();

        if (!mounted) return;

        setCityGroups({
          popular:
            response?.popular?.length > 0
              ? response.popular
              : DEFAULT_CITIES,
          others:
            response?.others || [],
        });
      } catch {
        if (!mounted) return;

        setCityGroups({
          popular: DEFAULT_CITIES,
          others: [],
        });
      } finally {
        if (mounted) {
          setLoadingCities(false);
        }
      }
    };

    loadCities();

    return () => {
      mounted = false;
    };
  }, [open]);

  useEffect(() => {
    if (
      !open ||
      activeQuery.length < 2
    ) {
      requestIdRef.current += 1;
      setSuggestions([]);
      setLoadingSuggestions(false);
      return undefined;
    }

    const currentRequest =
      requestIdRef.current + 1;

    requestIdRef.current =
      currentRequest;

    const timer = window.setTimeout(
      async () => {
        setLoadingSuggestions(true);

        try {
          const spaces =
            await fetchSpaceSuggestions(
              activeQuery,
              8
            );

          if (
            requestIdRef.current !==
            currentRequest
          ) {
            return;
          }

          setSuggestions(
            Array.isArray(spaces)
              ? spaces.slice(0, 8)
              : []
          );
        } catch {
          if (
            requestIdRef.current ===
            currentRequest
          ) {
            setSuggestions([]);
          }
        } finally {
          if (
            requestIdRef.current ===
            currentRequest
          ) {
            setLoadingSuggestions(false);
          }
        }
      },
      280
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeQuery, open]);

  const saveRecentSearch = useCallback(
    (value) => {
      if (
        typeof window === "undefined"
      ) {
        return;
      }

      const clean =
        String(value || "").trim();

      if (!clean) return;

      try {
        const stored =
          window.localStorage.getItem(
            "workspaceRecentSearches"
          );

        const current = JSON.parse(
          stored || "[]"
        );

        const next = [
          clean,
          ...current.filter(
            (item) => item !== clean
          ),
        ].slice(0, 4);

        window.localStorage.setItem(
          "workspaceRecentSearches",
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors.
      }
    },
    []
  );

  const navigateTo = useCallback(
    (href) => {
      setOpen(false);
      setNotice("");
      onNavigate?.();
      router.push(href);
    },
    [onNavigate, router]
  );

  const openSpace = useCallback(
    (space) => {
      if (!space?.slug) return;

      saveRecentSearch(
        getSpaceTitle(space)
      );

      navigateTo(
        buildSpaceDetailHref(
          space.slug,
          pathname
        )
      );
    },
    [
      navigateTo,
      pathname,
      saveRecentSearch,
    ]
  );

  const submitSearch = useCallback(() => {
    if (suggestions[0]?.slug) {
      openSpace(suggestions[0]);
      return;
    }

    saveRecentSearch(activeQuery);

    navigateTo(
      buildContextualListingHref(
        pathname,
        citySlug,
        activeQuery,
        marketplacePreference
      )
    );
  }, [
    activeQuery,
    citySlug,
    marketplacePreference,
    navigateTo,
    openSpace,
    pathname,
    saveRecentSearch,
    suggestions,
  ]);

  const handleCityClick = useCallback(
    (city) => {
      saveRecentSearch(city.name);

      navigateTo(
        buildContextualListingHref(
          pathname,
          city.slug,
          "",
          marketplacePreference
        )
      );
    },
    [
      marketplacePreference,
      navigateTo,
      pathname,
      saveRecentSearch,
    ]
  );

  const handleNearMeClick =
    useCallback(async () => {
      setNotice("");

      if (
        typeof window === "undefined" ||
        !navigator.geolocation
      ) {
        setNotice(
          "Location access is not supported by this browser."
        );
        return;
      }

      setLocatingNearMe(true);

      try {
        const position =
          await new Promise(
            (resolve, reject) => {
              navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                  enableHighAccuracy: true,
                  timeout: 12000,
                  maximumAge: 300000,
                }
              );
            }
          );

        const lat = Number(
          position?.coords?.latitude
        );

        const lng = Number(
          position?.coords?.longitude
        );

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng)
        ) {
          throw new Error(
            "Could not detect your current location."
          );
        }

        saveRecentSearch("Near me");

        navigateTo(
          buildNearMeListingHref(
            pathname,
            citySlug,
            {
              lat,
              lng,
            },
            marketplacePreference
          )
        );
      } catch (error) {
        setNotice(
          error?.message ||
            "Please allow location access to find nearby workspaces."
        );
      } finally {
        setLocatingNearMe(false);
      }
    }, [
      citySlug,
      marketplacePreference,
      navigateTo,
      pathname,
      saveRecentSearch,
    ]);

  return (
    <div
      ref={searchRef}
      className={
        variant === "mobile"
          ? "relative w-full"
          : [
              "relative w-[290px]",
              "xl:w-[360px]",
              "2xl:w-[420px]",
            ].join(" ")
      }
    >
      <div
        className={[
          "group flex items-center border",
          "bg-white px-3 shadow-sm",
          "transition-all duration-300",
          "dark:bg-slate-900",
          variant === "mobile"
            ? "h-11 rounded-xl"
            : "h-10 rounded-xl",
          open
            ? [
                "border-indigo-400",
                "ring-4 ring-indigo-100",
                "dark:border-indigo-500",
                "dark:ring-indigo-500/10",
              ].join(" ")
            : [
                "border-slate-200",
                "hover:border-slate-300",
                "hover:shadow-md",
                "dark:border-slate-700",
              ].join(" "),
        ].join(" ")}
      >
        <Icon
          name="MagnifyingGlassIcon"
          size={18}
          className="shrink-0 text-slate-400"
        />

        <input
          value={query}
          aria-label="Search workspaces"
          aria-expanded={open}
          onFocus={() => {
            setOpen(true);
            setNotice("");
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setNotice("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submitSearch();
            }

            if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder="Search location or workspace"
          className={[
            "ml-2.5 min-w-0 flex-1",
            "bg-transparent text-sm font-semibold",
            "text-slate-900 outline-none",
            "placeholder:text-slate-400",
            "dark:text-white",
          ].join(" ")}
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              setNotice("");
            }}
            aria-label="Clear search"
            className={[
              "flex h-7 w-7 shrink-0",
              "items-center justify-center",
              "rounded-lg text-slate-400",
              "transition",
              "hover:bg-slate-100",
              "hover:text-slate-700",
              "dark:hover:bg-white/10",
              "dark:hover:text-white",
            ].join(" ")}
          >
            <Icon
              name="XMarkIcon"
              size={15}
            />
          </button>
        ) : (
          <span
            className={[
              "hidden shrink-0 rounded-lg",
              "border border-slate-200",
              "bg-slate-50 px-2 py-1",
              "text-[9px] font-bold",
              "text-slate-400 xl:block",
              "dark:border-slate-700",
              "dark:bg-slate-800",
            ].join(" ")}
          >
            Search
          </span>
        )}
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{
              opacity: 0,
              y: 8,
              scale: 0.985,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 6,
              scale: 0.985,
            }}
            transition={{
              duration: 0.18,
              ease: "easeOut",
            }}
            className={[
              "absolute top-full z-[1600]",
              "mt-2.5 overflow-hidden",
              "rounded-[22px] border",
              "border-slate-200 bg-white",
              "shadow-[0_24px_75px_rgba(15,23,42,0.18)]",
              "dark:border-slate-700",
              "dark:bg-slate-900",
              variant === "mobile"
                ? [
                    "left-0 right-0",
                    "max-h-[68vh]",
                    "overflow-y-auto",
                  ].join(" ")
                : [
                    "left-0",
                    "w-[min(92vw,590px)]",
                  ].join(" "),
            ].join(" ")}
          >
            {activeQuery.length >= 2 ? (
              <div className="p-3">
                <div className="flex items-center justify-between px-2 pb-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                    Workspace suggestions
                  </p>

                  {loadingSuggestions ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                      <Icon
                        name="ArrowPathIcon"
                        size={13}
                        className="animate-spin"
                      />
                      Searching
                    </span>
                  ) : null}
                </div>

                {suggestions.length > 0 ? (
                  <div className="grid gap-1">
                    {suggestions.map(
                      (space) => (
                        <button
                          key={
                            space._id ||
                            space.id ||
                            space.slug
                          }
                          type="button"
                          onClick={() =>
                            openSpace(space)
                          }
                          className={[
                            "group flex w-full",
                            "items-start gap-3",
                            "rounded-2xl px-3 py-3",
                            "text-left transition",
                            "hover:bg-slate-50",
                            "dark:hover:bg-white/[0.05]",
                          ].join(" ")}
                        >
                          <span
                            className={[
                              "flex h-10 w-10",
                              "shrink-0 items-center",
                              "justify-center rounded-xl",
                              "bg-indigo-50",
                              "text-indigo-600",
                              "dark:bg-indigo-500/10",
                              "dark:text-indigo-300",
                            ].join(" ")}
                          >
                            <Icon
                              name="BuildingOffice2Icon"
                              size={18}
                            />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-black text-slate-950 dark:text-white">
                              {getSpaceTitle(
                                space
                              )}
                            </span>

                            <span className="mt-0.5 block truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {getDisplaySpaceTypeLabel(
                                space
                              )}{" "}
                              ·{" "}
                              {getLocationLabel(
                                space
                              ) || "Workspace"}
                            </span>

                            {getSpaceDescription(
                              space
                            ) ? (
                              <span className="mt-1 line-clamp-1 block text-xs text-slate-500 dark:text-slate-400">
                                {getSpaceDescription(
                                  space
                                )}
                              </span>
                            ) : null}
                          </span>

                          <Icon
                            name="ArrowRightIcon"
                            size={15}
                            className={[
                              "mt-1 shrink-0",
                              "text-slate-300",
                              "transition-transform",
                              "group-hover:translate-x-0.5",
                              "group-hover:text-indigo-600",
                            ].join(" ")}
                          />
                        </button>
                      )
                    )}
                  </div>
                ) : !loadingSuggestions ? (
                  <button
                    type="button"
                    onClick={submitSearch}
                    className={[
                      "flex w-full items-center",
                      "gap-3 rounded-2xl",
                      "bg-slate-50 px-4 py-4",
                      "text-left transition",
                      "hover:bg-indigo-50",
                      "dark:bg-white/[0.05]",
                      "dark:hover:bg-indigo-500/10",
                    ].join(" ")}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm dark:bg-slate-800">
                      <Icon
                        name="MagnifyingGlassIcon"
                        size={17}
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-slate-800 dark:text-white">
                        Search all listings
                      </span>

                      <span className="mt-0.5 block truncate text-xs text-slate-500">
                        Search for “
                        {activeQuery}”
                      </span>
                    </span>
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="p-4">
                <button
                  type="button"
                  onClick={
                    handleNearMeClick
                  }
                  disabled={locatingNearMe}
                  className={[
                    "group flex w-full",
                    "items-center gap-3",
                    "rounded-2xl border",
                    "border-indigo-100",
                    "bg-indigo-50 px-4 py-3",
                    "text-left transition",
                    "hover:bg-indigo-100",
                    "disabled:cursor-not-allowed",
                    "disabled:opacity-70",
                    "dark:border-indigo-400/10",
                    "dark:bg-indigo-500/10",
                  ].join(" ")}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300">
                    <Icon
                      name={
                        locatingNearMe
                          ? "ArrowPathIcon"
                          : "MapPinIcon"
                      }
                      size={18}
                      className={
                        locatingNearMe
                          ? "animate-spin"
                          : ""
                      }
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-black text-indigo-950 dark:text-indigo-100">
                      {locatingNearMe
                        ? "Detecting your location"
                        : "Find spaces near me"}
                    </span>

                    <span className="mt-0.5 block text-xs text-indigo-700/70 dark:text-indigo-200/60">
                      Show nearby workspaces
                      by distance
                    </span>
                  </span>
                </button>

                {notice ? (
                  <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                    {notice}
                  </p>
                ) : null}

                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-slate-900 dark:text-white">
                      Popular cities
                    </p>

                    {loadingCities ? (
                      <Icon
                        name="ArrowPathIcon"
                        size={14}
                        className="animate-spin text-slate-400"
                      />
                    ) : null}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {popularCities.map(
                      (city) => (
                        <button
                          key={city.slug}
                          type="button"
                          onClick={() =>
                            handleCityClick(
                              city
                            )
                          }
                          className={[
                            "rounded-xl border",
                            "border-slate-200",
                            "bg-white px-3 py-2",
                            "text-xs font-bold",
                            "text-slate-600",
                            "transition-all",
                            "hover:border-indigo-200",
                            "hover:bg-indigo-50",
                            "hover:text-indigo-700",
                            "dark:border-slate-700",
                            "dark:bg-slate-800",
                            "dark:text-slate-300",
                          ].join(" ")}
                        >
                          {city.name}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Main Header                                 */
/* -------------------------------------------------------------------------- */

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion =
    useReducedMotion();

  const accountRef = useRef(null);
  const accountMenuRef = useRef(null);
  const solutionsRef = useRef(null);
  const solutionsMenuRef = useRef(null);

  const accountCloseTimerRef =
    useRef(null);

  const solutionsCloseTimerRef =
    useRef(null);

  const scrollFrameRef =
    useRef(null);

  const [portalReady, setPortalReady] =
    useState(false);

  const [
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  ] = useState(false);

  const [isScrolled, setIsScrolled] =
    useState(false);

  const [
    isAccountOpen,
    setIsAccountOpen,
  ] = useState(false);

  const [
    isSolutionsOpen,
    setIsSolutionsOpen,
  ] = useState(false);

  const [
    selectedCity,
    setSelectedCity,
  ] = useState("bangalore");

  const [
    guestCartCount,
    setGuestCartCount,
  ] = useState(0);

  const [
    marketplacePreference,
    setMarketplacePreference,
  ] = useState(DEFAULT_PREFERENCE);

  const [
    accountMenuPosition,
    setAccountMenuPosition,
  ] = useState({
    top: 80,
    left: 12,
  });

  const [
    solutionsMenuPosition,
    setSolutionsMenuPosition,
  ] = useState({
    top: 80,
    left: 12,
    width: 1040,
  });

  const {
    role,
    logout,
    user,
    workspaceHome,
    isEmployee,
    company,
  } = useAuth();

  const isLoggedIn =
    Boolean(role || user);

  const hasWorkspaceEntry =
    Boolean(
      isEmployee && workspaceHome
    );

  const { bundleCount } =
    useCartBundles({
      enabled: isLoggedIn,
    });

  const cartBadgeCount =
    isLoggedIn
      ? bundleCount
      : guestCartCount;

  const navigationItems = useMemo(
    () => [
      {
        label: "Home",
        href: "/",
        icon: "HomeIcon",
      },
      {
        label: "Browse Spaces",
        href: "/spaces",
        icon: "BuildingOfficeIcon",
      },
      {
        label: "Consultants",
        href: "/consultants",
        icon: "UserGroupIcon",
      },
      {
        label: "Blogs",
        href: "/blogs",
        icon: "BookOpenIcon",
      },
      {
        label: "Support",
        href: "/support",
        icon: "QuestionMarkCircleIcon",
      },
    ],
    []
  );

  const getSolutionHref = useCallback(
    (item) => {
      if (item.href) {
        return item.href;
      }

      const city =
        normalizeCitySlug(
          selectedCity
        ) || "bangalore";

      return (
        MARKETPLACE_ROUTES[
          item.routeKey
        ]?.(city) || "/spaces"
      );
    },
    [selectedCity]
  );

  const clearAccountTimer =
    useCallback(() => {
      if (
        accountCloseTimerRef.current
      ) {
        window.clearTimeout(
          accountCloseTimerRef.current
        );

        accountCloseTimerRef.current =
          null;
      }
    }, []);

  const clearSolutionsTimer =
    useCallback(() => {
      if (
        solutionsCloseTimerRef.current
      ) {
        window.clearTimeout(
          solutionsCloseTimerRef.current
        );

        solutionsCloseTimerRef.current =
          null;
      }
    }, []);

  const updateAccountMenuPosition =
    useCallback(() => {
      const rect =
        accountRef.current?.getBoundingClientRect();

      if (
        !rect ||
        typeof window === "undefined"
      ) {
        return;
      }

      const menuWidth = 248;
      const viewportPadding = 12;

      const left = Math.min(
        window.innerWidth -
          menuWidth -
          viewportPadding,
        Math.max(
          viewportPadding,
          rect.right - menuWidth
        )
      );

      setAccountMenuPosition({
        top: rect.bottom + 8,
        left,
      });
    }, []);

  /*
   * Menu ka left edge Solutions button ke
   * exact left edge se start hota hai.
   *
   * Menu viewport ke right side se bahar
   * na jaye isliye width shrink hoti hai,
   * lekin left position change nahi hoti.
   */
  const updateSolutionsMenuPosition =
    useCallback(() => {
      const rect =
        solutionsRef.current?.getBoundingClientRect();

      if (
        !rect ||
        typeof window === "undefined"
      ) {
        return;
      }

      const viewportPadding = 12;
      const preferredWidth = 1040;

      const left = Math.max(
        viewportPadding,
        Math.round(rect.left)
      );

      const availableWidth = Math.max(
        320,
        window.innerWidth -
          left -
          viewportPadding
      );

      const width = Math.min(
        preferredWidth,
        availableWidth
      );

      setSolutionsMenuPosition({
        top: Math.round(
          rect.bottom + 8
        ),
        left,
        width,
      });
    }, []);

  const openAccountMenu =
    useCallback(() => {
      clearAccountTimer();
      clearSolutionsTimer();

      setIsSolutionsOpen(false);

      updateAccountMenuPosition();
      setIsAccountOpen(true);
    }, [
      clearAccountTimer,
      clearSolutionsTimer,
      updateAccountMenuPosition,
    ]);

  const closeAccountMenu =
    useCallback(() => {
      clearAccountTimer();

      accountCloseTimerRef.current =
        window.setTimeout(() => {
          setIsAccountOpen(false);
        }, HOVER_CLOSE_DELAY);
    }, [clearAccountTimer]);

  const openSolutionsMenu =
    useCallback(() => {
      clearSolutionsTimer();
      clearAccountTimer();

      setIsAccountOpen(false);

      updateSolutionsMenuPosition();
      setIsSolutionsOpen(true);
    }, [
      clearAccountTimer,
      clearSolutionsTimer,
      updateSolutionsMenuPosition,
    ]);

  const closeSolutionsMenu =
    useCallback(() => {
      clearSolutionsTimer();

      solutionsCloseTimerRef.current =
        window.setTimeout(() => {
          setIsSolutionsOpen(false);
        }, HOVER_CLOSE_DELAY);
    }, [clearSolutionsTimer]);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    const handleViewportChange = () => {
      if (scrollFrameRef.current) {
        window.cancelAnimationFrame(
          scrollFrameRef.current
        );
      }

      scrollFrameRef.current =
        window.requestAnimationFrame(
          () => {
            setIsScrolled(
              window.scrollY > 18
            );

            if (isAccountOpen) {
              updateAccountMenuPosition();
            }

            if (isSolutionsOpen) {
              updateSolutionsMenuPosition();
            }
          }
        );
    };

    handleViewportChange();

    window.addEventListener(
      "scroll",
      handleViewportChange,
      {
        passive: true,
      }
    );

    window.addEventListener(
      "resize",
      handleViewportChange
    );

    return () => {
      if (scrollFrameRef.current) {
        window.cancelAnimationFrame(
          scrollFrameRef.current
        );
      }

      window.removeEventListener(
        "scroll",
        handleViewportChange
      );

      window.removeEventListener(
        "resize",
        handleViewportChange
      );
    };
  }, [
    isAccountOpen,
    isSolutionsOpen,
    updateAccountMenuPosition,
    updateSolutionsMenuPosition,
  ]);

  useEffect(() => {
    const syncSelectedCity = () => {
      const pathCity =
        getCityFromPathname(pathname);

      const cookieCity =
        normalizeCitySlug(
          getCookieValue(
            "selectedCity"
          )
        );

      const storedCity =
        getStoredCity();

      setSelectedCity(
        pathCity ||
          cookieCity ||
          storedCity ||
          "bangalore"
      );
    };

    syncSelectedCity();

    window.addEventListener(
      "marketplace-selected-city",
      syncSelectedCity
    );

    window.addEventListener(
      "storage",
      syncSelectedCity
    );

    return () => {
      window.removeEventListener(
        "marketplace-selected-city",
        syncSelectedCity
      );

      window.removeEventListener(
        "storage",
        syncSelectedCity
      );
    };
  }, [pathname]);

  useEffect(() => {
    const syncPreference = (event) => {
      if (
        event?.detail?.mainTab &&
        event?.detail?.subTab
      ) {
        setMarketplacePreference(
          event.detail
        );
        return;
      }

      setMarketplacePreference(
        readMarketplaceSearchPreference()
      );
    };

    syncPreference();

    window.addEventListener(
      "marketplace-search-preference",
      syncPreference
    );

    window.addEventListener(
      "storage",
      syncPreference
    );

    return () => {
      window.removeEventListener(
        "marketplace-search-preference",
        syncPreference
      );

      window.removeEventListener(
        "storage",
        syncPreference
      );
    };
  }, []);

  useEffect(() => {
    const handlePointerDown = (
      event
    ) => {
      const clickedAccount =
        accountRef.current?.contains(
          event.target
        ) ||
        accountMenuRef.current?.contains(
          event.target
        );

      if (!clickedAccount) {
        setIsAccountOpen(false);
        clearAccountTimer();
      }

      const clickedSolutions =
        solutionsRef.current?.contains(
          event.target
        ) ||
        solutionsMenuRef.current?.contains(
          event.target
        );

      if (!clickedSolutions) {
        setIsSolutionsOpen(false);
        clearSolutionsTimer();
      }
    };

    const handleEscape = (event) => {
      if (event.key !== "Escape") {
        return;
      }

      setIsAccountOpen(false);
      setIsSolutionsOpen(false);
      setIsMobileMenuOpen(false);

      clearAccountTimer();
      clearSolutionsTimer();
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    clearAccountTimer,
    clearSolutionsTimer,
  ]);

  useEffect(() => {
    setIsAccountOpen(false);
    setIsSolutionsOpen(false);
    setIsMobileMenuOpen(false);

    clearAccountTimer();
    clearSolutionsTimer();
  }, [
    pathname,
    clearAccountTimer,
    clearSolutionsTimer,
  ]);

  useEffect(() => {
    setGuestCartCount(
      getGuestCartCount()
    );

    return subscribeGuestCart(
      (bundles) => {
        setGuestCartCount(
          Array.isArray(bundles)
            ? bundles.length
            : 0
        );
      }
    );
  }, []);

  useEffect(() => {
    return () => {
      clearAccountTimer();
      clearSolutionsTimer();
    };
  }, [
    clearAccountTimer,
    clearSolutionsTimer,
  ]);

  const handleLogout = useCallback(() => {
    try {
      if (typeof logout === "function") {
        logout();
      } else {
        window.localStorage.removeItem(
          "accessToken"
        );

        window.localStorage.removeItem(
          "refreshToken"
        );
      }
    } catch {
      // Ignore storage errors.
    }

    setIsAccountOpen(false);
    router.replace("/");
  }, [logout, router]);

  const handleLoginClick =
    useCallback(() => {
      setIsAccountOpen(false);
      navigateToLoginWithIntent(router);
    }, [router]);

  const handleAccountAction =
    useCallback(() => {
      if (!isLoggedIn) {
        handleLoginClick();
        return;
      }

      clearAccountTimer();

      setIsAccountOpen((current) => {
        if (!current) {
          updateAccountMenuPosition();
          setIsSolutionsOpen(false);
        }

        return !current;
      });
    }, [
      clearAccountTimer,
      handleLoginClick,
      isLoggedIn,
      updateAccountMenuPosition,
    ]);

  const renderAccountContent = () => {
    if (!isLoggedIn) {
      return (
        <div className="grid gap-1">
          <MenuButton
            onClick={handleLoginClick}
            icon="ArrowRightOnRectangleIcon"
            label="Login"
          />

          <DropdownItem
            href="/signup"
            icon="UserPlusIcon"
            label="Create Account"
          />

          <div className="my-1 h-px bg-slate-100 dark:bg-white/[0.06]" />

          <DropdownItem
            href="/spaces"
            icon="BuildingOfficeIcon"
            label="Browse Spaces"
          />

          <DropdownItem
            href="/schedule-visit"
            icon="CalendarDaysIcon"
            label="Book a Visit"
          />
        </div>
      );
    }

    return (
      <div className="grid gap-1">
        {hasWorkspaceEntry ? (
          <DropdownItem
            href={workspaceHome}
            icon="BuildingOfficeIcon"
            label={
              company?.displayName
                ? `${company.displayName} Workspace`
                : "Company Workspace"
            }
          />
        ) : null}

        <DropdownItem
          href="/dashboard"
          icon="HomeIcon"
          label="Dashboard"
        />

        <DropdownItem
          href="/dashboard/profile"
          icon="UserCircleIcon"
          label="My Profile"
        />

        <DropdownItem
          href="/dashboard/bookings"
          icon="CalendarDaysIcon"
          label="My Bookings"
        />

        <div className="my-1 h-px bg-slate-100 dark:bg-white/[0.06]" />

        <MenuButton
          onClick={handleLogout}
          icon="ArrowLeftOnRectangleIcon"
          label="Logout"
          danger
        />
      </div>
    );
  };

  const renderSolutionColumn = (
    title,
    items
  ) => (
    <div>
      <p className="px-2 text-[10px] font-black uppercase tracking-[0.17em] text-slate-400">
        {title}
      </p>

      <div className="mt-3 grid gap-1">
        {items.map((item) => (
          <Link
            key={item.label}
            href={getSolutionHref(item)}
            className={[
              "group flex items-start gap-3",
              "rounded-2xl px-2.5 py-2.5",
              "transition-all duration-200",
              "hover:bg-slate-50",
              "dark:hover:bg-white/[0.05]",
            ].join(" ")}
          >
            <span
              className={[
                "flex h-9 w-9 shrink-0",
                "items-center justify-center",
                "rounded-xl border",
                "border-slate-200 bg-slate-50",
                "text-slate-600 transition-all",
                "group-hover:border-indigo-100",
                "group-hover:bg-indigo-50",
                "group-hover:text-indigo-600",
                "dark:border-slate-700",
                "dark:bg-slate-800",
                "dark:text-slate-300",
              ].join(" ")}
            >
              <Icon
                name={item.icon}
                size={17}
              />
            </span>

            <span className="min-w-0">
              <span className="block text-sm font-extrabold leading-5 text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-white">
                {item.label}
              </span>

              <span className="mt-0.5 block text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                {item.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );

  const renderSolutionsMegaMenu = () => {
    if (!portalReady) return null;

    const compactLayout =
      solutionsMenuPosition.width < 840;

    return createPortal(
      <AnimatePresence>
        {isSolutionsOpen ? (
          <motion.div
            ref={solutionsMenuRef}
            initial={{
              opacity: 0,
              y: 8,
              scale: 0.985,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 6,
              scale: 0.985,
            }}
            transition={{
              duration: reduceMotion
                ? 0
                : 0.18,
              ease: "easeOut",
            }}
            style={{
              top:
                solutionsMenuPosition.top,
              left:
                solutionsMenuPosition.left,
              width:
                solutionsMenuPosition.width,
              transformOrigin: "top left",
            }}
            onMouseEnter={
              openSolutionsMenu
            }
            onMouseLeave={
              closeSolutionsMenu
            }
            onFocusCapture={
              openSolutionsMenu
            }
            onBlurCapture={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget
                )
              ) {
                closeSolutionsMenu();
              }
            }}
            role="menu"
            className={[
              "fixed z-[20000]",
              "max-h-[calc(100dvh-96px)]",
              "overflow-y-auto overflow-x-hidden",
              "rounded-[26px] border",
              "border-slate-200 bg-white",
              "p-4",
              "shadow-[0_28px_90px_rgba(15,23,42,0.22)]",
              "dark:border-slate-700",
              "dark:bg-slate-900",
            ].join(" ")}
          >
            <div
              className="grid gap-5"
              style={{
                gridTemplateColumns:
                  compactLayout
                    ? "repeat(2, minmax(0, 1fr))"
                    : "minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.15fr)",
              }}
            >
              {renderSolutionColumn(
                "Book on demand",
                ON_DEMAND_SOLUTIONS
              )}

              {renderSolutionColumn(
                "Long-term workspace",
                LONG_TERM_SOLUTIONS
              )}

              <div
                className={[
                  compactLayout
                    ? "col-span-2"
                    : "",
                  "rounded-[22px] border",
                  "border-slate-200",
                  "bg-slate-50 p-3",
                  "dark:border-slate-700",
                  "dark:bg-slate-800/70",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-3 px-1">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.17em] text-slate-400">
                      Business services
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Support beyond workspace
                      booking
                    </p>
                  </div>

                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <Icon
                      name="SparklesIcon"
                      size={18}
                    />
                  </span>
                </div>

                <div
                  className={[
                    "mt-3 grid gap-2",
                    compactLayout
                      ? "sm:grid-cols-2"
                      : "",
                  ].join(" ")}
                >
                  {FEATURED_SERVICES.map(
                    (service) => (
                      <Link
                        key={service.title}
                        href={service.href}
                        className={[
                          "group grid",
                          "grid-cols-[76px_1fr]",
                          "gap-3 rounded-2xl",
                          "border border-slate-200",
                          "bg-white p-2",
                          "transition-all",
                          "duration-300",
                          "hover:-translate-y-0.5",
                          "hover:border-indigo-200",
                          "hover:shadow-lg",
                          "dark:border-slate-700",
                          "dark:bg-slate-900",
                        ].join(" ")}
                      >
                        <img
                          src={service.image}
                          alt={service.title}
                          loading="lazy"
                          className="h-[68px] w-full rounded-xl object-cover"
                        />

                        <span className="flex min-w-0 flex-col justify-center">
                          <span className="text-sm font-black text-slate-950 transition-colors group-hover:text-indigo-700 dark:text-white">
                            {service.title}
                          </span>

                          <span className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                            {
                              service.description
                            }
                          </span>

                          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                            Explore

                            <Icon
                              name="ArrowRightIcon"
                              size={12}
                              className="transition-transform group-hover:translate-x-0.5"
                            />
                          </span>
                        </span>
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>,
      document.body
    );
  };

  const renderAccountMenu = () => {
    if (!portalReady) return null;

    return createPortal(
      <AnimatePresence>
        {isAccountOpen ? (
          <motion.div
            ref={accountMenuRef}
            initial={{
              opacity: 0,
              y: 8,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 6,
              scale: 0.97,
            }}
            transition={{
              duration: reduceMotion
                ? 0
                : 0.16,
              ease: "easeOut",
            }}
            style={{
              top:
                accountMenuPosition.top,
              left:
                accountMenuPosition.left,
              transformOrigin: "top right",
            }}
            onMouseEnter={
              openAccountMenu
            }
            onMouseLeave={
              closeAccountMenu
            }
            onFocusCapture={
              openAccountMenu
            }
            onBlurCapture={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget
                )
              ) {
                closeAccountMenu();
              }
            }}
            role="menu"
            className={[
              "fixed z-[20000]",
              "w-[248px] rounded-[20px]",
              "border border-slate-200",
              "bg-white p-2",
              "shadow-[0_24px_70px_rgba(15,23,42,0.2)]",
              "dark:border-slate-700",
              "dark:bg-slate-900",
            ].join(" ")}
          >
            {isLoggedIn ? (
              <div className="mb-2 rounded-2xl bg-slate-50 px-3 py-3 dark:bg-white/[0.05]">
                <p className="truncate text-sm font-black text-slate-950 dark:text-white">
                  {user?.name ||
                    user?.fullName ||
                    "My account"}
                </p>

                {user?.email ? (
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {user.email}
                  </p>
                ) : null}
              </div>
            ) : null}

            {renderAccountContent()}
          </motion.div>
        ) : null}
      </AnimatePresence>,
      document.body
    );
  };

  const mobileSolutionGroups =
    useMemo(
      () => ({
        onDemand:
          ON_DEMAND_SOLUTIONS.map(
            (item) => ({
              ...item,
              href:
                getSolutionHref(item),
            })
          ),

        longTerm:
          LONG_TERM_SOLUTIONS.map(
            (item) => ({
              ...item,
              href:
                getSolutionHref(item),
            })
          ),

        services:
          FEATURED_SERVICES,
      }),
      [getSolutionHref]
    );

  return (
    <>
      <header
        className={[
          "fixed inset-x-0 top-0",
          "z-[1000] px-3",
          "transition-all duration-300",
          "sm:px-4",
          isScrolled
            ? "pt-1.5"
            : "pt-2.5",
        ].join(" ")}
      >
        <div
          className={[
            "mx-auto w-full",
            "max-w-[95rem] rounded-[20px]",
            "border transition-all",
            "duration-300",
            isScrolled
              ? [
                  "border-slate-200/90",
                  "bg-white/95",
                  "shadow-[0_14px_45px_rgba(15,23,42,0.11)]",
                  "backdrop-blur-2xl",
                  "dark:border-slate-700/80",
                  "dark:bg-slate-950/92",
                ].join(" ")
              : [
                  "border-white/70",
                  "bg-white/88",
                  "shadow-[0_10px_35px_rgba(15,23,42,0.07)]",
                  "backdrop-blur-2xl",
                  "dark:border-slate-700/60",
                  "dark:bg-slate-950/85",
                ].join(" "),
          ].join(" ")}
        >
          <div className="flex min-h-[64px] items-center gap-3 px-3 sm:px-4 lg:px-5">
            <Link
              href="/"
              aria-label="ThinkSync home"
              className="group shrink-0"
            >
              <Image
                src="/thinkSyncLogo.png"
                width={138}
                height={42}
                alt="ThinkSync"
                priority
                className={[
                  "h-auto w-[112px]",
                  "object-contain",
                  "transition-transform",
                  "duration-300",
                  "group-hover:scale-[1.03]",
                  "sm:w-[124px]",
                  "dark:brightness-0",
                  "dark:invert",
                ].join(" ")}
              />
            </Link>

            <div className="hidden h-7 w-px bg-slate-200 dark:bg-slate-700 xl:block" />

            <nav className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
              <HeaderSearch
                selectedCity={
                  selectedCity
                }
                pathname={pathname}
                variant="desktop"
                marketplacePreference={
                  marketplacePreference
                }
                onNavigate={() => {
                  setIsSolutionsOpen(
                    false
                  );
                  setIsAccountOpen(
                    false
                  );
                }}
              />

              <div
                ref={solutionsRef}
                className="relative ml-1"
                onMouseEnter={
                  openSolutionsMenu
                }
                onMouseLeave={
                  closeSolutionsMenu
                }
                onFocus={
                  openSolutionsMenu
                }
                onBlur={(event) => {
                  if (
                    !solutionsRef.current?.contains(
                      event.relatedTarget
                    )
                  ) {
                    closeSolutionsMenu();
                  }
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    clearSolutionsTimer();

                    setIsSolutionsOpen(
                      (current) => {
                        if (!current) {
                          updateSolutionsMenuPosition();
                          setIsAccountOpen(
                            false
                          );
                        }

                        return !current;
                      }
                    );
                  }}
                  aria-haspopup="menu"
                  aria-expanded={
                    isSolutionsOpen
                  }
                  className={[
                    "group inline-flex h-10",
                    "items-center gap-2",
                    "rounded-xl px-3",
                    "text-sm font-bold",
                    "transition-all duration-200",
                    isSolutionsOpen
                      ? [
                          "bg-slate-950",
                          "text-white",
                          "shadow-md",
                          "dark:bg-white",
                          "dark:text-slate-950",
                        ].join(" ")
                      : [
                          "text-slate-700",
                          "hover:bg-slate-100",
                          "hover:text-indigo-700",
                          "dark:text-slate-300",
                          "dark:hover:bg-white/[0.07]",
                          "dark:hover:text-white",
                        ].join(" "),
                  ].join(" ")}
                >
                  Solutions

                  <Icon
                    name="ChevronDownIcon"
                    size={14}
                    className={[
                      "transition-transform",
                      "duration-300",
                      isSolutionsOpen
                        ? "rotate-180"
                        : "",
                    ].join(" ")}
                  />
                </button>
              </div>

              <Link
                href="/spaces"
                className={[
                  "hidden h-10 items-center",
                  "rounded-xl px-3",
                  "text-sm font-bold",
                  "text-slate-700 transition",
                  "hover:bg-slate-100",
                  "hover:text-indigo-700",
                  "dark:text-slate-300",
                  "dark:hover:bg-white/[0.07]",
                  "dark:hover:text-white",
                  "xl:inline-flex",
                ].join(" ")}
              >
                Browse
              </Link>

              <Link
                href="/consultants"
                className={[
                  "hidden h-10 items-center",
                  "rounded-xl px-3",
                  "text-sm font-bold",
                  "text-slate-700 transition",
                  "hover:bg-slate-100",
                  "hover:text-indigo-700",
                  "dark:text-slate-300",
                  "dark:hover:bg-white/[0.07]",
                  "dark:hover:text-white",
                  "2xl:inline-flex",
                ].join(" ")}
              >
                Consultants
              </Link>
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              {!isLoggedIn ? (
                <a
                  href={ADMIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={[
                    "hidden h-10 items-center",
                    "gap-2 rounded-xl",
                    "border border-slate-200",
                    "bg-white px-3.5",
                    "text-sm font-bold",
                    "text-slate-700",
                    "transition-all",
                    "hover:-translate-y-0.5",
                    "hover:border-indigo-200",
                    "hover:text-indigo-700",
                    "hover:shadow-md",
                    "dark:border-slate-700",
                    "dark:bg-slate-900",
                    "dark:text-slate-300",
                    "xl:inline-flex",
                  ].join(" ")}
                >
                  List Your Space

                  <Icon
                    name="ArrowTopRightOnSquareIcon"
                    size={14}
                  />
                </a>
              ) : null}

              <div
                ref={accountRef}
                className="relative hidden md:block"
                onMouseEnter={
                  openAccountMenu
                }
                onMouseLeave={
                  closeAccountMenu
                }
                onFocus={
                  openAccountMenu
                }
                onBlur={(event) => {
                  if (
                    !accountRef.current?.contains(
                      event.relatedTarget
                    )
                  ) {
                    closeAccountMenu();
                  }
                }}
              >
                <button
                  type="button"
                  onClick={
                    handleAccountAction
                  }
                  aria-haspopup="menu"
                  aria-expanded={
                    isAccountOpen
                  }
                  className={[
                    "group inline-flex h-10",
                    "items-center gap-2",
                    "rounded-xl border",
                    "px-3.5 text-sm",
                    "font-extrabold",
                    "transition-all duration-300",
                    "hover:-translate-y-0.5",
                    isLoggedIn
                      ? [
                          "border-indigo-200",
                          "bg-indigo-50",
                          "text-indigo-800",
                          "hover:bg-indigo-600",
                          "hover:text-white",
                          "dark:border-indigo-400/20",
                          "dark:bg-indigo-500/10",
                          "dark:text-indigo-200",
                        ].join(" ")
                      : [
                          "border-slate-900",
                          "bg-slate-950",
                          "text-white",
                          "shadow-[0_8px_20px_rgba(15,23,42,0.16)]",
                          "hover:bg-indigo-600",
                          "dark:border-white",
                          "dark:bg-white",
                          "dark:text-slate-950",
                        ].join(" "),
                  ].join(" ")}
                >
                  <Icon
                    name="UserCircleIcon"
                    size={17}
                  />

                  <span>
                    {isLoggedIn
                      ? "Dashboard"
                      : "Login"}
                  </span>

                  {isLoggedIn ? (
                    <Icon
                      name="ChevronDownIcon"
                      size={13}
                      className={[
                        "transition-transform",
                        "duration-300",
                        isAccountOpen
                          ? "rotate-180"
                          : "",
                      ].join(" ")}
                    />
                  ) : null}
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push("/cart")
                }
                aria-label="Open cart"
                className={[
                  "relative inline-flex",
                  "h-10 w-10 items-center",
                  "justify-center rounded-xl",
                  "border border-slate-200",
                  "bg-white text-slate-700",
                  "transition-all duration-300",
                  "hover:-translate-y-0.5",
                  "hover:border-indigo-200",
                  "hover:bg-indigo-50",
                  "hover:text-indigo-700",
                  "dark:border-slate-700",
                  "dark:bg-slate-900",
                  "dark:text-slate-300",
                ].join(" ")}
              >
                <Icon
                  name="ShoppingBagIcon"
                  size={18}
                />

                {cartBadgeCount > 0 ? (
                  <span
                    className={[
                      "absolute -right-1.5",
                      "-top-1.5 inline-flex",
                      "min-h-[19px]",
                      "min-w-[19px]",
                      "items-center",
                      "justify-center",
                      "rounded-full",
                      "bg-orange-500 px-1",
                      "text-[9px] font-black",
                      "text-white ring-2",
                      "ring-white",
                      "dark:ring-slate-950",
                    ].join(" ")}
                  >
                    {cartBadgeCount > 99
                      ? "99+"
                      : cartBadgeCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() =>
                  setIsMobileMenuOpen(
                    true
                  )
                }
                aria-label="Open navigation menu"
                className={[
                  "inline-flex h-10 w-10",
                  "items-center justify-center",
                  "rounded-xl bg-indigo-600",
                  "text-white",
                  "shadow-[0_8px_20px_rgba(79,70,229,0.22)]",
                  "transition-all duration-300",
                  "hover:bg-indigo-700",
                  "active:scale-95",
                  "lg:hidden",
                ].join(" ")}
              >
                <Icon
                  name="Bars3Icon"
                  size={21}
                />
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 px-3 pb-3 pt-2.5 dark:border-slate-800 sm:px-4 lg:hidden">
            <HeaderSearch
              selectedCity={selectedCity}
              pathname={pathname}
              variant="mobile"
              marketplacePreference={
                marketplacePreference
              }
              onNavigate={() => {
                setIsSolutionsOpen(false);
                setIsAccountOpen(false);
              }}
            />
          </div>
        </div>
      </header>

      <div className="h-[134px] lg:h-[82px]" />

      {renderSolutionsMegaMenu()}
      {renderAccountMenu()}

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() =>
          setIsMobileMenuOpen(false)
        }
        navigationItems={
          navigationItems
        }
        currentPath={pathname}
        solutionGroups={
          mobileSolutionGroups
        }
      />
    </>
  );
}