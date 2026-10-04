"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUp,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  Facebook,
  FileText,
  Globe2,
  Instagram,
  Linkedin,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Twitter,
} from "lucide-react";

const MARKETPLACE_SELECTED_CITY_KEY =
  "marketplaceSelectedCity";

const ADMIN_DOCS_URL =
  "https://admin.thinksyncspace.com/docs";

const ADMIN_LOGIN_URL =
  "https://admin.thinksyncspace.com/login";

const ADMIN_SPACE_URL =
  "https://admin.thinksyncspace.com/admin/spaces";

const NON_CITY_SEGMENTS = new Set([
  "about",
  "blogs",
  "compare",
  "consultants",
  "cookies",
  "custom-plan",
  "dashboard",
  "docs",
  "interior-design",
  "list-space",
  "login",
  "pages",
  "privacy",
  "real-estate",
  "refunds",
  "schedule-visit",
  "spaces",
  "support",
  "terms",
]);

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

type FooterGroup = {
  title: string;
  icon: React.ComponentType<{
    className?: string;
  }>;
  links: FooterLink[];
};

function normalizeCitySlug(city = "") {
  return String(city || "")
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
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1)
    )
    .join(" ");
}

function getCityFromPathname(pathname = "") {
  const [firstSegment] = pathname
    .split("/")
    .filter(Boolean);

  const normalized =
    normalizeCitySlug(firstSegment);

  if (
    !normalized ||
    NON_CITY_SEGMENTS.has(normalized)
  ) {
    return "";
  }

  return normalized;
}

function getMarketplaceRoute(
  citySlug: string,
  type:
    | "short_term"
    | "long_term"
    | "private_office"
    | "virtual_office"
) {
  const city =
    normalizeCitySlug(citySlug) || "mumbai";

  if (type === "long_term") {
    return `/${city}/dedicated/coworking-space-in-${city}`;
  }

  if (type === "private_office") {
    return `/${city}/office-commercial/private-office-in-${city}`;
  }

  if (type === "virtual_office") {
    return `/${city}/virtual-office/virtual-office-in-${city}`;
  }

  return `/${city}/flexi/coworking-space-in-${city}`;
}

function FooterLinkItem({
  link,
}: {
  link: FooterLink;
}) {
  const className = [
    "group inline-flex items-center gap-1.5",
    "text-[13px] font-medium text-slate-500",
    "transition-colors duration-300",
    "hover:text-indigo-700",
    "dark:text-slate-400",
    "dark:hover:text-white",
  ].join(" ");

  const content = (
    <>
      <span>{link.label}</span>

      {link.external ? (
        <ExternalLink className="h-3 w-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
      ) : (
        <ChevronRight className="h-3 w-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
      )}
    </>
  );

  if (link.external) {
    return (
      <a
        href={link.href}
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
      href={link.href}
      className={className}
    >
      {content}
    </Link>
  );
}

export default function Footer() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [currentYear, setCurrentYear] =
    useState(2026);

  const [showBackToTop, setShowBackToTop] =
    useState(false);

  const [
    selectedCitySlug,
    setSelectedCitySlug,
  ] = useState("mumbai");

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let animationFrame = 0;

    const updateVisibility = () => {
      cancelAnimationFrame(animationFrame);

      animationFrame = requestAnimationFrame(() => {
        setShowBackToTop(window.scrollY > 500);
      });
    };

    updateVisibility();

    window.addEventListener(
      "scroll",
      updateVisibility,
      {
        passive: true,
      }
    );

    return () => {
      cancelAnimationFrame(animationFrame);

      window.removeEventListener(
        "scroll",
        updateVisibility
      );
    };
  }, []);

  useEffect(() => {
    const applySelectedCity = () => {
      const cityFromPath = getCityFromPathname(
        pathname || ""
      );

      let cityFromStorage = "";

      try {
        const storedCity =
          window.localStorage.getItem(
            MARKETPLACE_SELECTED_CITY_KEY
          );

        if (storedCity) {
          const parsed = JSON.parse(storedCity);

          cityFromStorage = normalizeCitySlug(
            parsed?.slug || parsed?.label
          );
        }
      } catch {
        cityFromStorage = "";
      }

      setSelectedCitySlug(
        cityFromPath ||
          cityFromStorage ||
          "mumbai"
      );
    };

    applySelectedCity();

    window.addEventListener(
      "marketplace-selected-city",
      applySelectedCity
    );

    window.addEventListener(
      "storage",
      applySelectedCity
    );

    return () => {
      window.removeEventListener(
        "marketplace-selected-city",
        applySelectedCity
      );

      window.removeEventListener(
        "storage",
        applySelectedCity
      );
    };
  }, [pathname]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion
        ? "auto"
        : "smooth",
    });
  }, [reduceMotion]);

  const cityLabel = useMemo(() => {
    return formatCityLabel(selectedCitySlug);
  }, [selectedCitySlug]);

  const footerGroups = useMemo<
    FooterGroup[]
  >(
    () => [
      {
        title: "Workspaces",
        icon: Building2,
        links: [
          {
            label: "Book on Demand",
            href: getMarketplaceRoute(
              selectedCitySlug,
              "short_term"
            ),
          },
          {
            label: "Long Term Leasing",
            href: getMarketplaceRoute(
              selectedCitySlug,
              "long_term"
            ),
          },
          {
            label: "Private Office",
            href: getMarketplaceRoute(
              selectedCitySlug,
              "private_office"
            ),
          },
          {
            label: "Virtual Office",
            href: getMarketplaceRoute(
              selectedCitySlug,
              "virtual_office"
            ),
          },
        ],
      },
      {
        title: "Legal",
        icon: ShieldCheck,
        links: [
          {
            label: "Privacy Policy",
            href: "/privacy",
          },
          {
            label: "Terms of Service",
            href: "/terms",
          },
          {
            label: "Cookie Policy",
            href: "/cookies",
          },
          {
            label: "Refund Policy",
            href: "/refunds",
          },
        ],
      },
      {
        title: "Access",
        icon: LockKeyhole,
        links: [
          {
            label: "Admin Login",
            href: ADMIN_LOGIN_URL,
            external: true,
          },
          {
            label: "Consultant Login",
            href: ADMIN_LOGIN_URL,
            external: true,
          },
          {
            label: "Company Login",
            href: ADMIN_LOGIN_URL,
            external: true,
          },
          {
            label: "List Your Space",
            href: ADMIN_SPACE_URL,
            external: true,
          },
        ],
      },
      {
        title: "Resources",
        icon: BookOpen,
        links: [
          {
            label: "Support",
            href: "/support",
          },
          {
            label: "Marketplace Docs",
            href: ADMIN_DOCS_URL,
            external: true,
          },
          {
            label: "Workspace Blogs",
            href: "/blogs",
          },
          {
            label: "About ThinkSync",
            href: "/about",
          },
        ],
      },
    ],
    [selectedCitySlug]
  );

  const socialLinks = [
    {
      name: "LinkedIn",
      icon: Linkedin,
      href: "#",
    },
    {
      name: "Instagram",
      icon: Instagram,
      href: "#",
    },
    {
      name: "Twitter",
      icon: Twitter,
      href: "#",
    },
    {
      name: "Facebook",
      icon: Facebook,
      href: "#",
    },
  ];

  return (
    <footer
      className={[
        "relative isolate overflow-hidden",
        "border-t border-slate-200",
        "bg-white text-slate-900",
        "dark:border-slate-800",
        "dark:bg-slate-950 dark:text-white",
      ].join(" ")}
    >
      <div className="pointer-events-none absolute -left-40 top-0 -z-10 h-96 w-96 rounded-full bg-indigo-100/60 blur-[120px] dark:bg-indigo-500/10" />

      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-sky-100/60 blur-[120px] dark:bg-sky-500/10" />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />

      <div className="mx-auto w-full max-w-[95rem] px-4 pb-7 pt-12 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2.65fr] lg:gap-14">
          {/* Brand section */}
          <div>
            <Link
              href="/"
              aria-label="ThinkSync home"
              className="inline-flex"
            >
              <Image
                src="/thinkSyncLogo.png"
                width={150}
                height={44}
                alt="ThinkSync"
                priority={false}
                className="h-auto w-[138px] object-contain dark:brightness-0 dark:invert"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
              Discover flexible workspaces, private
              offices, meeting rooms, and long-term
              leasing solutions across India.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span
                className={[
                  "inline-flex items-center gap-1.5",
                  "rounded-full border border-emerald-100",
                  "bg-emerald-50 px-3 py-1.5",
                  "text-[10px] font-extrabold",
                  "uppercase tracking-[0.1em]",
                  "text-emerald-700",
                  "dark:border-emerald-400/15",
                  "dark:bg-emerald-400/10",
                  "dark:text-emerald-300",
                ].join(" ")}
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified marketplace
              </span>

              <span
                className={[
                  "inline-flex items-center gap-1.5",
                  "rounded-full border border-indigo-100",
                  "bg-indigo-50 px-3 py-1.5",
                  "text-[10px] font-extrabold",
                  "uppercase tracking-[0.1em]",
                  "text-indigo-700",
                  "dark:border-indigo-400/15",
                  "dark:bg-indigo-400/10",
                  "dark:text-indigo-300",
                ].join(" ")}
              >
                <MapPin className="h-3.5 w-3.5" />
                {cityLabel || "India"}
              </span>
            </div>

            <div className="mt-7 flex items-center gap-2">
              {socialLinks.map((social) => {
                const SocialIcon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    aria-label={social.name}
                    className={[
                      "group inline-flex h-10 w-10",
                      "items-center justify-center",
                      "rounded-xl border border-slate-200",
                      "bg-white text-slate-500",
                      "shadow-[0_6px_18px_rgba(15,23,42,0.04)]",
                      "transition-all duration-300",
                      "hover:-translate-y-0.5",
                      "hover:border-indigo-200",
                      "hover:bg-indigo-600",
                      "hover:text-white",
                      "dark:border-slate-800",
                      "dark:bg-slate-900",
                      "dark:text-slate-400",
                      "dark:hover:border-indigo-500",
                      "dark:hover:bg-indigo-600",
                      "dark:hover:text-white",
                    ].join(" ")}
                  >
                    <SocialIcon className="h-[17px] w-[17px]" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
            {footerGroups.map((group) => {
              const GroupIcon = group.icon;

              return (
                <div key={group.title}>
                  <div className="flex items-center gap-2">
                    <div
                      className={[
                        "flex h-8 w-8 items-center justify-center",
                        "rounded-lg border border-indigo-100",
                        "bg-indigo-50 text-indigo-600",
                        "dark:border-indigo-400/15",
                        "dark:bg-indigo-400/10",
                        "dark:text-indigo-300",
                      ].join(" ")}
                    >
                      <GroupIcon className="h-4 w-4" />
                    </div>

                    <h3 className="text-xs font-black uppercase tracking-[0.15em] text-slate-900 dark:text-slate-200">
                      {group.title}
                    </h3>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <FooterLinkItem
                          link={link}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA strip */}
        <div
          className={[
            "mt-11 flex flex-col gap-5 overflow-hidden",
            "rounded-[24px] border border-slate-200",
            "bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950",
            "px-5 py-5 text-white",
            "shadow-[0_18px_50px_rgba(15,23,42,0.13)]",
            "sm:flex-row sm:items-center sm:justify-between",
            "sm:px-6",
            "dark:border-slate-800",
          ].join(" ")}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-indigo-200">
              <Sparkles className="h-[18px] w-[18px]" />
            </div>

            <div>
              <p className="text-sm font-extrabold">
                Looking for the right workspace?
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Explore flexible workspace options in{" "}
                {cityLabel || "your preferred city"}.
              </p>
            </div>
          </div>

          <Link
            href={getMarketplaceRoute(
              selectedCitySlug,
              "short_term"
            )}
            className={[
              "group inline-flex min-h-[44px]",
              "shrink-0 items-center justify-center",
              "gap-2 rounded-xl bg-white px-4",
              "text-xs font-extrabold text-slate-950",
              "transition-all duration-300",
              "hover:-translate-y-0.5",
              "hover:bg-indigo-50",
            ].join(" ")}
          >
            Explore workspaces

            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 border-t border-slate-200/80 pt-6 dark:border-slate-800">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                © {currentYear}{" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  PARTNERSPLACE VENTURES PRIVATE
                  LIMITED
                </span>
                . All rights reserved.
              </p>

              <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                Developed by{" "}
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Akamify
                </span>
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className={[
                  "inline-flex w-fit items-center gap-2",
                  "rounded-full border border-emerald-100",
                  "bg-emerald-50 px-3 py-1.5",
                  "text-[10px] font-extrabold",
                  "uppercase tracking-[0.1em]",
                  "text-emerald-700",
                  "dark:border-emerald-400/15",
                  "dark:bg-emerald-400/10",
                  "dark:text-emerald-300",
                ].join(" ")}
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>

                All systems operational
              </div>

              <div
                className={[
                  "inline-flex w-fit items-center gap-2",
                  "rounded-full border border-slate-200",
                  "bg-slate-50 p-1",
                  "dark:border-slate-800",
                  "dark:bg-slate-900",
                ].join(" ")}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  <Globe2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
                  India
                </span>

                <span className="h-4 w-px bg-slate-200 dark:bg-slate-700" />

                <span className="rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  English
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showBackToTop ? (
          <motion.button
            type="button"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 12,
                    scale: 0.9,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    y: 12,
                    scale: 0.9,
                  }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className={[
              "fixed bottom-5 right-5 z-50",
              "inline-flex h-11 w-11 items-center",
              "justify-center rounded-2xl",
              "bg-slate-950 text-white",
              "shadow-[0_16px_38px_rgba(15,23,42,0.3)]",
              "transition-all duration-300",
              "hover:-translate-y-1 hover:bg-indigo-600",
              "focus:outline-none focus-visible:ring-4",
              "focus-visible:ring-indigo-200",
              "sm:bottom-7 sm:right-7",
            ].join(" ")}
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </footer>
  );
}