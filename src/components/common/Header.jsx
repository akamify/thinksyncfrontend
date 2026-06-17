"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Icon from "@/components/ui/AppIcon";
import MobileMenu from "./MobileMenu";
import { useAuth } from "@/context/AuthContext";
import { fetchSpaces, getCities } from "@/lib/api";
import { getGuestCartCount, subscribeGuestCart } from "@/lib/guestCart";
import { useCartBundles } from "@/hooks/useCartBundles";
import { buildSpaceDetailHref } from "@/utils/breadcrumbs";
import {
  getDisplaySpaceTypeLabel,
  getLocationLabel,
  humanizeLabel,
  slugifyText,
} from "@/utils/workspaceExperience";

const HOVER_CLOSE_DELAY = 180;
const MARKETPLACE_SEARCH_PREF_KEY = "marketplaceSearchPreference";

const MARKETPLACE_ROUTES = {
  shortTerm: (city) => `/${city}/flexi/coworking-space-in-${city}`,
  meetingRooms: (city) => `/${city}/flexi/coworking-space-in-${city}`,
  eventSpaces: (city) => `/${city}/event-space/event-space-in-${city}`,
  coworking: (city) => `/${city}/dedicated/coworking-space-in-${city}`,
  privateOffice: (city) => `/${city}/office-commercial/privat                                    e-office-in-${city}`,
  managedOffice: (city) => `/${city}/managed-office/managed-office-in-${city}`,
  virtualOffice: (city) => `/${city}/virtual-office/virtual-office-in-${city}`,
};

const ON_DEMAND_SOLUTIONS = [
  {
    label: "Day Pass",
    description: "Flexi desks and day-use workspace access",
    icon: "ClockIcon",
    routeKey: "shortTerm",
  },
  {
    label: "Meeting Rooms",
    description: "Book conference, training, and team rooms",
    icon: "CalendarDaysIcon",
    routeKey: "meetingRooms",
  },
  {
    label: "Event Spaces",
    description: "Venues for workshops, launches, and gatherings",
    icon: "PresentationChartLineIcon",
    routeKey: "eventSpaces",
  },
  {
    label: "Custom Plan",
    description: "Tailored workspace programs for growing teams",
    icon: "AdjustmentsHorizontalIcon",
    href: "/custom-plan",
  },
];

const LONG_TERM_SOLUTIONS = [
  {
    label: "Coworking Space",
    description: "Dedicated seats and shared offices",
    icon: "UsersIcon",
    routeKey: "coworking",
  },
  {
    label: "Private Office",
    description: "Secure offices for focused teams",
    icon: "BuildingOfficeIcon",
    routeKey: "privateOffice",
  },
  {
    label: "Managed Office",
    description: "Custom offices managed by operators",
    icon: "BriefcaseIcon",
    routeKey: "managedOffice",
  },
  {
    label: "Virtual Office",
    description: "Business address, GST, and mail support",
    icon: "EnvelopeIcon",
    routeKey: "virtualOffice",
  },
];

const FEATURED_SERVICES = [
  {
    title: "Interior Design",
    description:
      "Workspace planning, office interiors, fit-outs, branding, and turnkey execution.",
    href: "/interior-design",
    cta: "Explore Service",
    image:
      "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Real Estate Consulting",
    description:
      "Office leasing, investment advisory, expansion planning, and commercial property consulting.",
    href: "/real-estate",
    cta: "Explore Service",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
  },
];

function normalizeCitySlug(city = "") {
  return String(city || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getCookieValue(name) {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : "";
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
    space.description ||
    space.shortDescription ||
    space.about ||
    space.overview ||
    space.brandName ||
    space.brand?.name ||
    ""
  );
}

function getCityLabelFromSlug(city = "") {
  return humanizeLabel(String(city || "").replace(/-/g, " "));
}

function getRoutePartsFromPreference(preference = {}) {
  const mainTab = preference?.mainTab;
  const subTab = preference?.subTab;

  if (mainTab === "on_demand") {
    if (subTab === "event_space") return { category: "event-space", typePrefix: "event-space" };
    return { category: "flexi", typePrefix: "coworking-space" };
  }

  if (mainTab === "virtual" || subTab === "virtual_office") {
    return { category: "virtual-office", typePrefix: "virtual-office" };
  }

  if (subTab === "private_office") {
    return { category: "office-commercial", typePrefix: "private-office" };
  }

  if (subTab === "managed_office") {
    return { category: "managed-office", typePrefix: "managed-office" };
  }

  return { category: "dedicated", typePrefix: "coworking-space" };
}

function getRoutePartsFromPath(pathname = "", preference = {}) {
  const segments = String(pathname || "").split("/").filter(Boolean);
  const category = segments[1] || "";
  const currentType = segments[2] || "";

  if (!category) return getRoutePartsFromPreference(preference);

  if (category === "managed-office" || currentType.includes("managed-office")) {
    return { category: "managed-office", typePrefix: "managed-office" };
  }

  if (category === "office-commercial" || currentType.includes("private-office")) {
    return { category: "office-commercial", typePrefix: "private-office" };
  }

  if (category === "virtual-office" || currentType.includes("virtual-office")) {
    return { category: "virtual-office", typePrefix: "virtual-office" };
  }

  if (category === "event-space" || currentType.includes("event-space")) {
    return { category: "event-space", typePrefix: "event-space" };
  }

  if (category === "flexi") {
    return { category: "flexi", typePrefix: "coworking-space" };
  }

  return { category: "dedicated", typePrefix: "coworking-space" };
}

function buildContextualListingHref(pathname = "", city, query = "", preference = {}) {
  const citySlug = normalizeCitySlug(city || "bangalore") || "bangalore";
  const routeParts = getRoutePartsFromPath(pathname, preference);

  const base = `/${citySlug}/${routeParts.category}/${routeParts.typePrefix}-in-${citySlug}`;
  const q = query?.trim();
  return q ? `${base}?q=${encodeURIComponent(q)}` : base;
}

function readMarketplaceSearchPreference() {
  if (typeof window === "undefined") return { mainTab: "long_term", subTab: "coworking" };

  try {
    const parsed = JSON.parse(window.localStorage.getItem(MARKETPLACE_SEARCH_PREF_KEY) || "{}");
    return parsed?.mainTab && parsed?.subTab
      ? parsed
      : { mainTab: "long_term", subTab: "coworking" };
  } catch (error) {
    return { mainTab: "long_term", subTab: "coworking" };
  }
}

function getCityFromPathname(pathname = "") {
  const firstSegment = String(pathname || "").split("/").filter(Boolean)[0] || "";
  const nonCityRoutes = new Set([
    "admin",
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

  if (!firstSegment || nonCityRoutes.has(firstSegment)) return "";
  return normalizeCitySlug(firstSegment);
}

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isSolutionsOpen, setIsSolutionsOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState("bangalore");
  const [guestCartCount, setGuestCartCount] = useState(0);
  const [marketplacePreference, setMarketplacePreference] = useState({
    mainTab: "long_term",
    subTab: "coworking",
  });

  const pathname = usePathname();
  const router = useRouter();
  const accountRef = useRef(null);
  const accountMenuRef = useRef(null);
  const solutionsRef = useRef(null);
  const solutionsMenuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const solutionsCloseTimerRef = useRef(null);

  const { role, logout, user, workspaceHome, isEmployee, company } = useAuth();
  const isLoggedIn = Boolean(role || user);
  const hasWorkspaceEntry = Boolean(isEmployee && workspaceHome);
  const { bundleCount } = useCartBundles({ enabled: isLoggedIn });
  const cartBadgeCount = isLoggedIn ? bundleCount : guestCartCount;

  const navigationItems = [
    { label: "Home", href: "/", icon: "HomeIcon" },
    { label: "Browse", href: "/spaces", icon: "BuildingOfficeIcon" },
    { label: "Consultants", href: "/consultants", icon: "UserGroupIcon" },
    { label: "Blogs", href: "/blogs", icon: "BookOpenIcon" },
    { label: "Support", href: "/support", icon: "QuestionMarkCircleIcon" },
  ];

  const getSolutionHref = useCallback(
    (item) => {
      if (item.href) return item.href;
      const city = normalizeCitySlug(selectedCity) || "bangalore";
      return MARKETPLACE_ROUTES[item.routeKey]?.(city) || "/spaces";
    },
    [selectedCity]
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearSolutionsCloseTimer = useCallback(() => {
    if (solutionsCloseTimerRef.current) {
      clearTimeout(solutionsCloseTimerRef.current);
      solutionsCloseTimerRef.current = null;
    }
  }, []);

  const openAccountMenu = useCallback(() => {
    clearCloseTimer();
    setIsAccountOpen(true);
  }, [clearCloseTimer]);

  const closeAccountMenu = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setIsAccountOpen(false);
    }, HOVER_CLOSE_DELAY);
  }, [clearCloseTimer]);

  const openSolutionsMenu = useCallback(() => {
    clearSolutionsCloseTimer();
    setIsSolutionsOpen(true);
  }, [clearSolutionsCloseTimer]);

  const closeSolutionsMenu = useCallback(() => {
    clearSolutionsCloseTimer();
    solutionsCloseTimerRef.current = setTimeout(() => {
      setIsSolutionsOpen(false);
    }, HOVER_CLOSE_DELAY);
  }, [clearSolutionsCloseTimer]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const cookieCity = getCookieValue("selectedCity");
    const storedCity =
      typeof window !== "undefined"
        ? window.localStorage.getItem("selectedCity") || window.localStorage.getItem("city")
        : "";
    setSelectedCity(normalizeCitySlug(cookieCity || storedCity || "bangalore"));
  }, []);

  useEffect(() => {
    setMarketplacePreference(readMarketplaceSearchPreference());

    const syncPreference = (event) => {
      setMarketplacePreference(event?.detail || readMarketplaceSearchPreference());
    };

    window.addEventListener("marketplace-search-preference", syncPreference);
    window.addEventListener("storage", syncPreference);

    return () => {
      window.removeEventListener("marketplace-search-preference", syncPreference);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);

  useEffect(() => {
    const routeCity = getCityFromPathname(pathname);
    if (routeCity) setSelectedCity(routeCity);
  }, [pathname]);

  useEffect(() => {
    const handler = (e) => {
      const clickedAccount =
        accountRef.current?.contains(e.target) ||
        accountMenuRef.current?.contains(e.target);
      if (!clickedAccount) {
        setIsAccountOpen(false);
        clearCloseTimer();
      }

      const clickedSolutions =
        solutionsRef.current?.contains(e.target) ||
        solutionsMenuRef.current?.contains(e.target);
      if (!clickedSolutions) {
        setIsSolutionsOpen(false);
        clearSolutionsCloseTimer();
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [clearCloseTimer, clearSolutionsCloseTimer]);

  useEffect(() => {
    setIsAccountOpen(false);
    setIsSolutionsOpen(false);
    setIsMobileMenuOpen(false);
    clearCloseTimer();
    clearSolutionsCloseTimer();
  }, [pathname, clearCloseTimer, clearSolutionsCloseTimer]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearSolutionsCloseTimer();
    };
  }, [clearCloseTimer, clearSolutionsCloseTimer]);

  useEffect(() => {
    setGuestCartCount(getGuestCartCount());
    return subscribeGuestCart((bundles) => {
      setGuestCartCount(Array.isArray(bundles) ? bundles.length : 0);
    });
  }, []);

  const getAccountLabel = () => (!isLoggedIn ? "Login" : "Dashboard");

  const handleLogout = () => {
    try {
      if (typeof logout === "function") {
        logout();
      } else {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    } catch (e) {
      // ignore storage issues
    }

    setIsAccountOpen(false);
    router.replace("/");
  };

  const handleAccountAction = () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    setIsAccountOpen((prev) => !prev);
  };

  const renderDropdown = () => {
    if (!isLoggedIn) {
      return (
        <div className="grid gap-1">
          <DropdownItem href="/login" icon="ArrowRightOnRectangleIcon" label="Login" />
          <DropdownItem href="/signup" icon="UserPlusIcon" label="Create Account" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <DropdownItem href="/spaces" icon="BuildingOfficeIcon" label="Browse Spaces" />
          <DropdownItem href="/schedule-visit" icon="CalendarDaysIcon" label="Book a Visit" />
        </div>
      );
    }

    return (
      <div className="grid gap-1">
        {hasWorkspaceEntry ? (
          <DropdownItem
            href={workspaceHome}
            icon="BuildingOfficeIcon"
            label={company?.displayName ? `${company.displayName} Workspace` : "Workspace"}
          />
        ) : null}
        <DropdownItem href="/dashboard" icon="HomeIcon" label="Dashboard" />
        <DropdownItem href="/dashboard/profile" icon="UserCircleIcon" label="My Profile" />
        <DropdownItem href="/dashboard/bookings" icon="CalendarDaysIcon" label="Bookings" />
        <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
        <MenuButton onClick={handleLogout} icon="ArrowLeftOnRectangleIcon" label="Logout" />
      </div>
    );
  };

  const renderSolutionColumn = (title, items) => (
    <div>
      <p className="px-2 text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
        {title}
      </p>
      <div className="mt-4 grid gap-1.5">
        {items.map((item) => (
          <Link
            key={item.label}
            href={getSolutionHref(item)}
            className="group flex items-start gap-3 rounded-2xl px-3 py-3 transition-all hover:bg-slate-50 hover:shadow-sm"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 ring-1 ring-slate-200 transition group-hover:bg-primary/10 group-hover:text-primary group-hover:ring-primary/20">
              <Icon name={item.icon} size={19} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-5 text-slate-900 group-hover:text-primary">
                {item.label}
              </span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">
                {item.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );

  const renderSolutionsMegaMenu = () => {
    if (typeof document === "undefined") return null;

    return createPortal(
    <div
      ref={solutionsMenuRef}
      className="fixed left-1/2 top-[76px] z-[20000] max-h-[calc(100vh-6rem)] w-[min(calc(100vw-2rem),1100px)] -translate-x-1/2 overflow-y-auto rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_24px_80px_rgba(15,23,42,0.22)]"
      onMouseEnter={openSolutionsMenu}
      onMouseLeave={closeSolutionsMenu}
      role="menu"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr_1.25fr]">
        {renderSolutionColumn("Book On Demand", ON_DEMAND_SOLUTIONS)}
        {renderSolutionColumn("Long-Term Leasing", LONG_TERM_SOLUTIONS)}

        <div className="rounded-[22px] bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-3 px-1">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
                Featured Services
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                Expert-led support beyond workspace booking
              </p>
            </div>
            <Icon name="SparklesIcon" size={22} className="text-primary" />
          </div>

          <div className="mt-4 grid gap-3">
            {FEATURED_SERVICES.map((service) => (
              <Link
                key={service.title}
                href={service.href}
                className="group grid gap-4 rounded-[20px] border border-slate-200 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-xl hover:shadow-slate-900/10 sm:grid-cols-[112px_1fr]"
              >
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-24 w-full rounded-2xl object-cover sm:h-full"
                  loading="lazy"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="text-base font-black leading-6 text-slate-950 group-hover:text-primary">
                    {service.title}
                  </span>
                  <span className="mt-1 text-xs leading-5 text-slate-500">
                    {service.description}
                  </span>
                  <span className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-slate-950 px-3 py-1.5 text-xs font-bold text-white transition group-hover:bg-primary">
                    {service.cta}
                    <Icon name="ArrowRightIcon" size={13} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>,
      document.body,
    );
  };

  const renderAccountMenu = () => {
    if (typeof document === "undefined") return null;

    return createPortal(
      <div
        ref={accountMenuRef}
        className="fixed right-6 top-[76px] z-[20000] w-56 rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-slate-900 md:right-8"
        onMouseEnter={openAccountMenu}
        onMouseLeave={closeAccountMenu}
        role="menu"
      >
        {renderDropdown()}
      </div>,
      document.body,
    );
  };

  const mobileSolutionGroups = {
    onDemand: ON_DEMAND_SOLUTIONS.map((item) => ({ ...item, href: getSolutionHref(item) })),
    longTerm: LONG_TERM_SOLUTIONS.map((item) => ({ ...item, href: getSolutionHref(item) })),
    services: FEATURED_SERVICES,
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-500 ${isScrolled
            ? "py-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] border-b border-white/20"
            : "py-5 bg-transparent"
          }`}
      >
        <div className="max-w-8xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-2">
              <div className="relative overflow-hidden rounded-lg transition-transform duration-300 group-hover:scale-105">
                <Image
                  src="/thinkSyncLogo.png"
                  width={isScrolled ? 110 : 130}
                  height={40}
                  alt="Logo"
                  className="transition-all duration-300"
                  priority
                />
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <nav className="hidden items-center gap-1 lg:flex">
                <HeaderSearch
                  selectedCity={selectedCity}
                  pathname={pathname}
                  variant="desktop"
                  marketplacePreference={marketplacePreference}
                  onNavigate={() => {
                    setIsSolutionsOpen(false);
                    setIsAccountOpen(false);
                  }}
                />

                <div
                  ref={solutionsRef}
                  className="relative"
                  onMouseEnter={openSolutionsMenu}
                  onMouseLeave={closeSolutionsMenu}
                  onFocus={openSolutionsMenu}
                  onBlur={(e) => {
                    if (!solutionsRef.current?.contains(e.relatedTarget)) {
                      closeSolutionsMenu();
                    }
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIsSolutionsOpen((prev) => !prev)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${isSolutionsOpen
                        ? "bg-white text-primary shadow-sm"
                        : "text-slate-700 hover:bg-white hover:text-primary hover:shadow-sm"
                      }`}
                    aria-haspopup="menu"
                    aria-expanded={isSolutionsOpen}
                  >
                    All Solutions
                    <Icon
                      name="ChevronDownIcon"
                      size={14}
                      className={`transition-transform duration-300 ${isSolutionsOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isSolutionsOpen && renderSolutionsMegaMenu()}
                </div>

                {!isLoggedIn && (
                  <>
                    <span className="mx-2 h-6 w-px bg-slate-200" />
                    <Link
                      href="https://admin.thinksyncspace.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-white hover:text-primary hover:shadow-sm"
                    >
                      List Your Space
                    </Link>
                  </>
                )}
              </nav>

              <div
                ref={accountRef}
                className="relative hidden md:block"
                onMouseEnter={openAccountMenu}
                onMouseLeave={closeAccountMenu}
                onFocus={openAccountMenu}
                onBlur={(e) => {
                  if (!accountRef.current?.contains(e.relatedTarget)) {
                    closeAccountMenu();
                  }
                }}
              >
                <button
                  type="button"
                  onClick={handleAccountAction}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full border font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95 ${
                    isLoggedIn
                      ? isAccountOpen
                        ? "border-primary/40 bg-primary text-white shadow-lg shadow-primary/20"
                        : "border-primary/20 bg-primary/10 text-slate-900 hover:border-primary/40 hover:bg-primary hover:text-white"
                      : isAccountOpen
                        ? "border-primary/30 bg-primary/10 text-slate-900"
                        : "border-gray-200 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-800"
                  }`}
                  aria-expanded={isAccountOpen}
                  aria-haspopup="menu"
                >
                  <Icon
                    name="UserCircleIcon"
                    size={18}
                    className={isLoggedIn && isAccountOpen ? "text-white" : "text-primary"}
                  />
                  <span>{getAccountLabel()}</span>
                  {isLoggedIn && (
                    <Icon
                      name="ChevronDownIcon"
                      size={14}
                      className={`transition-transform duration-300 ${isAccountOpen ? "rotate-180" : ""}`}
                    />
                  )}
                </button>

                {isAccountOpen && (
                  renderAccountMenu()
                )}
              </div>

              <button
                type="button"
                onClick={() => router.push("/cart")}
                className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 md:inline-flex"
                aria-label="Open cart"
              >
                <Icon name="ShoppingBagIcon" size={18} />
                {cartBadgeCount > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] font-bold text-white">
                    {cartBadgeCount > 99 ? "99+" : cartBadgeCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => router.push("/cart")}
                className="relative md:hidden p-2.5 bg-white text-slate-700 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                aria-label="Open cart"
              >
                <Icon name="ShoppingBagIcon" size={22} />
                {cartBadgeCount > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                    {cartBadgeCount > 99 ? "99+" : cartBadgeCount}
                  </span>
                ) : null}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors"
                type="button"
              >
                <Icon name="Bars3Icon" size={24} />
              </button>
            </div>
          </div>

          <div className="mt-3 lg:hidden">
            <HeaderSearch
              selectedCity={selectedCity}
              pathname={pathname}
              variant="mobile"
              marketplacePreference={marketplacePreference}
              onNavigate={() => {
                setIsSolutionsOpen(false);
                setIsAccountOpen(false);
              }}
            />
          </div>
        </div>
      </header>

      <div className="h-32 lg:h-20" />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navigationItems={navigationItems}
        currentPath={pathname}
        solutionGroups={mobileSolutionGroups}
      />
    </>
  );
};

const DropdownItem = ({ href, icon, label }) => (
  <Link
    href={href}
    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-primary/5 hover:text-primary rounded-xl transition-all"
  >
    <Icon name={icon} size={18} />
    {label}
  </Link>
);

const MenuButton = ({ onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-primary/5 hover:text-primary rounded-xl transition-all w-full text-left"
  >
    <Icon name={icon} size={18} />
    {label}
  </button>
);

const HeaderSearch = ({
  selectedCity = "bangalore",
  pathname = "",
  onNavigate,
  variant = "desktop",
  marketplacePreference = { mainTab: "long_term", subTab: "coworking" },
}) => {
  const router = useRouter();
  const searchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cityGroups, setCityGroups] = useState({ popular: [], others: [] });
  const [suggestions, setSuggestions] = useState([]);
  const [popularSpaces, setPopularSpaces] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const citySlug = normalizeCitySlug(selectedCity || "bangalore") || "bangalore";
  const activeQuery = query.trim();

  const popularCities = useMemo(() => {
    const seen = new Set();
    return (cityGroups.popular || [])
      .filter((city) => city?.slug || city?.name)
      .map((city) => ({
        slug: normalizeCitySlug(city.slug || slugifyText(city.name)),
        name: city.name || getCityLabelFromSlug(city.slug),
      }))
      .filter((city) => {
        if (!city.slug || seen.has(city.slug)) return false;
        seen.add(city.slug);
        return true;
      })
      .slice(0, 8);
  }, [cityGroups.popular]);

  const popularLocations = useMemo(() => {
    const seen = new Set();
    return popularSpaces
      .map((space) => {
        const location = getLocationLabel(space);
        const label =
          space?.location?.locality ||
          space?.location?.area ||
          space?.location?.street ||
          location?.split(",")?.[0] ||
          "";
        return String(label || "").trim();
      })
      .filter((label) => {
        const key = label.toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 8);
  }, [popularSpaces]);

  useEffect(() => {
    const handler = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    let mounted = true;

    const loadDefaults = async () => {
      try {
        setLoadingCities(true);
        const [cities, spaces] = await Promise.all([
          getCities(),
          fetchSpaces({
            queryKey: [
              "header-popular-spaces",
              { city: citySlug, sort: "popularity" },
            ],
          }).catch(() => []),
        ]);

        if (!mounted) return;

        setCityGroups({
          popular: cities?.popular || [],
          others: cities?.others || [],
        });
        setPopularSpaces(Array.isArray(spaces) ? spaces.slice(0, 10) : []);
      } catch (error) {
        if (!mounted) return;
        setCityGroups({ popular: [], others: [] });
        setPopularSpaces([]);
      } finally {
        if (mounted) setLoadingCities(false);
      }
    };

    loadDefaults();

    return () => {
      mounted = false;
    };
  }, [open, citySlug]);

  useEffect(() => {
    if (!open || activeQuery.length < 2) {
      setSuggestions([]);
      setLoadingSuggestions(false);
      return undefined;
    }

    let mounted = true;
    const timer = window.setTimeout(async () => {
      try {
        setLoadingSuggestions(true);
        const spaces = await fetchSpaces({
          queryKey: [
            "header-search",
            {
              search: activeQuery,
              sort: "popularity",
            },
          ],
        });

        if (!mounted) return;

        const needle = activeQuery.toLowerCase();
        const filtered = (Array.isArray(spaces) ? spaces : [])
          .filter((space) => {
            const haystack = [
              getSpaceTitle(space),
              getSpaceDescription(space),
              space.brandName,
              space.brand?.name,
              getLocationLabel(space),
              getDisplaySpaceTypeLabel(space),
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();

            return haystack.includes(needle);
          })
          .slice(0, 8);

        setSuggestions(filtered);
      } catch (error) {
        if (mounted) setSuggestions([]);
      } finally {
        if (mounted) setLoadingSuggestions(false);
      }
    }, 260);

    return () => {
      mounted = false;
      window.clearTimeout(timer);
    };
  }, [open, activeQuery]);

  const saveRecentSearch = (value) => {
    if (typeof window === "undefined") return;
    const clean = String(value || "").trim();
    if (!clean) return;

    try {
      const current = JSON.parse(window.localStorage.getItem("workspaceRecentSearches") || "[]");
      const next = [clean, ...current.filter((item) => item !== clean)].slice(0, 4);
      window.localStorage.setItem("workspaceRecentSearches", JSON.stringify(next));
    } catch (error) {
      // ignore recent-search storage issues
    }
  };

  const navigateTo = (href) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  const openSpace = (space) => {
    if (!space?.slug) return;
    saveRecentSearch(getSpaceTitle(space));
    navigateTo(buildSpaceDetailHref(space.slug, pathname));
  };

  const submitSearch = () => {
    if (suggestions[0]?.slug) {
      openSpace(suggestions[0]);
      return;
    }

    saveRecentSearch(activeQuery);
    navigateTo(buildContextualListingHref(pathname, citySlug, activeQuery, marketplacePreference));
  };

  const handleCityClick = (city) => {
    saveRecentSearch(city.name);
    navigateTo(buildContextualListingHref(pathname, city.slug, "", marketplacePreference));
  };

  const handleLocationClick = (location) => {
    saveRecentSearch(location);
    navigateTo(buildContextualListingHref(pathname, citySlug, location, marketplacePreference));
  };

  return (
    <div
      ref={searchRef}
      className={variant === "mobile" ? "relative w-full" : "relative w-[320px] xl:w-[420px]"}
    >
      <div
        className={[
          "flex items-center border bg-white px-4 shadow-sm transition-all",
          variant === "mobile" ? "h-12 rounded-2xl" : "h-11 rounded-2xl",
          open
            ? "border-primary/40 ring-4 ring-primary/10"
            : "border-slate-200 hover:border-slate-300 hover:shadow-md",
        ].join(" ")}
      >
        <Icon name="MagnifyingGlassIcon" size={20} className="shrink-0 text-slate-400" />
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") submitSearch();
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="Search location or workspace"
          className="ml-3 min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>

      {open ? (
        <div
          className={[
            "absolute top-full z-[1300] mt-3 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]",
            variant === "mobile"
              ? "left-0 right-0 max-h-[70vh] overflow-y-auto"
              : "left-0 w-[min(92vw,620px)]",
          ].join(" ")}
        >
          {activeQuery.length >= 2 ? (
            <div className="p-3">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
                  Search suggestions
                </p>
                {loadingSuggestions ? (
                  <span className="text-xs font-semibold text-slate-400">Searching...</span>
                ) : null}
              </div>

              {suggestions.length > 0 ? (
                <div className="grid gap-1">
                  {suggestions.map((space) => (
                    <button
                      key={space._id || space.id || space.slug}
                      type="button"
                      onClick={() => openSpace(space)}
                      className="flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-slate-50"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon name="BuildingOffice2Icon" size={19} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-black text-slate-950">
                          {getSpaceTitle(space)}
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold text-slate-500">
                          {getDisplaySpaceTypeLabel(space)} - {getLocationLabel(space) || "Workspace"}
                        </span>
                        {getSpaceDescription(space) ? (
                          <span className="mt-1 line-clamp-1 block text-xs text-slate-500">
                            {getSpaceDescription(space)}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 px-4 py-5 text-sm font-semibold text-slate-500">
                  No matching workspace found. Press Enter to search listings.
                </div>
              )}
            </div>
          ) : (
            <div className="p-5">
              <button
                type="button"
                onClick={() => navigateTo(buildContextualListingHref(pathname, citySlug, "near me", marketplacePreference))}
                className="inline-flex items-center gap-2 text-sm font-black text-primary"
              >
                <Icon name="MapPinIcon" size={18} />
                Show coworking spaces near me
              </button>

              <div className="mt-6">
                <p className="text-sm font-black text-slate-900">
                  Popular cities
                </p>
                {loadingCities && popularCities.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">Loading popular cities...</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {popularCities.map((city) => (
                      <button
                        key={city.slug}
                        type="button"
                        onClick={() => handleCityClick(city)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {popularLocations.length > 0 ? (
                <div className="mt-6">
                  <p className="text-sm font-black text-slate-900">
                    Popular locations in {getCityLabelFromSlug(citySlug)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {popularLocations.map((location) => (
                      <button
                        key={location}
                        type="button"
                        onClick={() => handleLocationClick(location)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                      >
                        {location}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default Header;
