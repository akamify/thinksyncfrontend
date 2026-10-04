"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Landmark,
  Mail,
  MapPin,
  Palette,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Enquiry from "@/app/space/components/Enquiry";

const AUTOPLAY_DELAY = 6500;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=80";

/* -------------------------------------------------------------------------- */
/*                                Service Data                                */
/* -------------------------------------------------------------------------- */

const SERVICE_SLIDES = [
  {
    id: "interior-design",
    number: "01",
    category: "Design & Build",
    title: "Interior Design",
    subtitle:
      "Transform your workspace into a premium environment built around your brand and team.",
    description:
      "From office planning and concept development to furniture, branding and turnkey execution, get complete interior support under one coordinated process.",
    href: "/interior-design",
    image:
      "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=1800&q=85",
    imagePosition: "center",
    icon: Palette,
    badge: "Turnkey workspace design",
    chips: [
      "Space planning",
      "Brand-led interiors",
      "Turnkey delivery",
    ],
    stats: [
      {
        label: "Service scope",
        value: "Complete fit-out",
      },
      {
        label: "Design style",
        value: "Premium modern",
      },
      {
        label: "Best suited for",
        value: "Offices & HQs",
      },
    ],
    theme: {
      badge:
        "border-violet-300/25 bg-violet-400/15 text-violet-100",
      icon:
        "bg-violet-400/15 text-violet-100 ring-violet-300/20",
      dot: "bg-violet-300",
    },
  },
  {
    id: "real-estate",
    number: "02",
    category: "Property Advisory",
    title: "Real Estate",
    subtitle:
      "Make smarter commercial property decisions with research-led leasing and advisory support.",
    description:
      "Get assistance with location discovery, property comparison, commercial leasing, negotiation and expansion planning for your growing business.",
    href: "/real-estate",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=85",
    imagePosition: "center",
    icon: Landmark,
    badge: "Commercial property advisory",
    chips: [
      "Office leasing",
      "Location advisory",
      "Property comparison",
    ],
    stats: [
      {
        label: "Service scope",
        value: "Commercial",
      },
      {
        label: "Approach",
        value: "Advisory-led",
      },
      {
        label: "Best suited for",
        value: "Search & lease",
      },
    ],
    theme: {
      badge:
        "border-sky-300/25 bg-sky-400/15 text-sky-100",
      icon:
        "bg-sky-400/15 text-sky-100 ring-sky-300/20",
      dot: "bg-sky-300",
    },
  },
  {
    id: "commercial-office",
    number: "03",
    category: "Private Workspaces",
    title: "Commercial Office",
    subtitle:
      "Discover private, managed and business-ready office spaces for teams of every size.",
    description:
      "Choose secure commercial offices with flexible layouts, premium locations and scalable options for startups, enterprises and established organizations.",
    mainTab: "long_term",
    subTab: "private_office",
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1800&q=85",
    imagePosition: "center",
    icon: Building2,
    badge: "Business-ready offices",
    chips: [
      "Secure offices",
      "Custom layouts",
      "Ready to move",
    ],
    stats: [
      {
        label: "Workspace type",
        value: "Business-ready",
      },
      {
        label: "Lease structure",
        value: "Flexible",
      },
      {
        label: "Best suited for",
        value: "Growing teams",
      },
    ],
    theme: {
      badge:
        "border-emerald-300/25 bg-emerald-400/15 text-emerald-100",
      icon:
        "bg-emerald-400/15 text-emerald-100 ring-emerald-300/20",
      dot: "bg-emerald-300",
    },
  },
  {
    id: "long-term-leasing",
    number: "04",
    category: "Workspace Leasing",
    title: "Long-Term Leasing",
    subtitle:
      "Build stability with scalable workspace solutions designed for long-term business growth.",
    description:
      "Get predictable occupancy, better cost control and flexible long-term workspace structures created for expanding teams and established companies.",
    mainTab: "long_term",
    subTab: "coworking",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85",
    imagePosition: "center",
    icon: BriefcaseBusiness,
    badge: "Stable workspace solutions",
    chips: [
      "Fixed occupancy",
      "Better cost control",
      "Scaling-friendly",
    ],
    stats: [
      {
        label: "Lease duration",
        value: "Long-term",
      },
      {
        label: "Workspace model",
        value: "Stable",
      },
      {
        label: "Best suited for",
        value: "Growing firms",
      },
    ],
    theme: {
      badge:
        "border-amber-300/25 bg-amber-400/15 text-amber-100",
      icon:
        "bg-amber-400/15 text-amber-100 ring-amber-300/20",
      dot: "bg-amber-300",
    },
  },
  {
    id: "virtual-office",
    number: "05",
    category: "Remote Business",
    title: "Virtual Office",
    subtitle:
      "Create a professional business presence without committing to a physical office.",
    description:
      "Access a premium business address, mail handling, GST documentation assistance and professional support for remote-first businesses.",
    mainTab: "virtual",
    subTab: "virtual_office",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=85",
    imagePosition: "center",
    icon: Mail,
    badge: "Remote-ready business setup",
    chips: [
      "Business address",
      "Mail handling",
      "Compliance support",
    ],
    stats: [
      {
        label: "Workspace type",
        value: "Remote-ready",
      },
      {
        label: "Business setup",
        value: "Professional",
      },
      {
        label: "Best suited for",
        value: "Founders",
      },
    ],
    theme: {
      badge:
        "border-cyan-300/25 bg-cyan-400/15 text-cyan-100",
      icon:
        "bg-cyan-400/15 text-cyan-100 ring-cyan-300/20",
      dot: "bg-cyan-300",
    },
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

function formatCityLabel(city = "") {
  if (!city) return "";

  return String(city)
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

function getRouteForSelection(
  citySlug,
  mainTab,
  subTab,
  query = ""
) {
  const base =
    normalizeCitySlug(citySlug) || "bangalore";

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
    const separator = path.includes("?") ? "&" : "?";

    path = `${path}${separator}q=${encodeURIComponent(
      query.trim()
    )}`;
  }

  return path;
}

/* -------------------------------------------------------------------------- */
/*                              Control Button                                */
/* -------------------------------------------------------------------------- */

function SliderControl({
  direction,
  onClick,
  variant = "light",
}) {
  const Icon =
    direction === "left"
      ? ChevronLeft
      : ChevronRight;

  const label =
    direction === "left"
      ? "Previous service"
      : "Next service";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={[
        "group inline-flex h-11 w-11 items-center justify-center",
        "rounded-2xl border transition-all duration-300",
        "focus:outline-none focus-visible:ring-4",
        variant === "dark"
          ? [
              "border-white/15 bg-white/10 text-white",
              "shadow-[0_10px_30px_rgba(2,6,23,0.22)]",
              "backdrop-blur-xl",
              "hover:-translate-y-0.5 hover:border-white/30",
              "hover:bg-white/20",
              "focus-visible:ring-white/20",
            ].join(" ")
          : [
              "border-slate-200 bg-white text-slate-700",
              "shadow-[0_8px_25px_rgba(15,23,42,0.07)]",
              "hover:-translate-y-0.5",
              "hover:border-indigo-200 hover:bg-indigo-50",
              "hover:text-indigo-700",
              "focus-visible:ring-indigo-100",
            ].join(" "),
      ].join(" ")}
    >
      <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                           Service Navigation Card                          */
/* -------------------------------------------------------------------------- */

function ServiceNavigationCard({
  slide,
  active,
  onClick,
}) {
  const Icon = slide.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${slide.title}`}
      aria-current={active ? "true" : undefined}
      className={[
        "group relative flex min-w-[220px] items-center gap-3",
        "overflow-hidden rounded-2xl border px-3.5 py-3",
        "text-left transition-all duration-300",
        "sm:min-w-[245px] lg:min-w-0",
        active
          ? [
              "border-slate-900 bg-slate-950 text-white",
              "shadow-[0_14px_35px_rgba(15,23,42,0.18)]",
            ].join(" ")
          : [
              "border-slate-200 bg-white text-slate-900",
              "shadow-[0_6px_20px_rgba(15,23,42,0.04)]",
              "hover:-translate-y-0.5 hover:border-indigo-200",
              "hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)]",
            ].join(" "),
      ].join(" ")}
    >
      {active && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.25),transparent_48%)]" />
      )}

      <div
        className={[
          "relative flex h-10 w-10 shrink-0 items-center justify-center",
          "rounded-xl ring-1 transition-all duration-300",
          active
            ? slide.theme.icon
            : "bg-slate-100 text-slate-600 ring-slate-200 group-hover:bg-indigo-50 group-hover:text-indigo-600",
        ].join(" ")}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>

      <div className="relative min-w-0 flex-1">
        <p
          className={[
            "text-[9px] font-extrabold uppercase tracking-[0.14em]",
            active
              ? "text-white/50"
              : "text-slate-400",
          ].join(" ")}
        >
          Service {slide.number}
        </p>

        <p
          className={[
            "mt-0.5 truncate text-sm font-extrabold",
            active
              ? "text-white"
              : "text-slate-900",
          ].join(" ")}
        >
          {slide.title}
        </p>
      </div>

      <span
        className={[
          "relative h-2 w-2 shrink-0 rounded-full",
          active
            ? slide.theme.dot
            : "bg-slate-200",
        ].join(" ")}
      />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Main Component                               */
/* -------------------------------------------------------------------------- */

export default function MarketplaceServiceShowcase({
  city = "bangalore",
  cityLabel = "",
}) {
  const shouldReduceMotion = useReducedMotion();

  const transitionTimerRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [interactionPaused, setInteractionPaused] =
    useState(false);
  const [manualPaused, setManualPaused] =
    useState(false);
  const [pageVisible, setPageVisible] =
    useState(true);
  const [enquiryOpen, setEnquiryOpen] =
    useState(false);

  const slidesCount = SERVICE_SLIDES.length;
  const activeSlide =
    SERVICE_SLIDES[activeIndex];

  const ActiveIcon = activeSlide.icon;

  const citySlug = useMemo(() => {
    return (
      normalizeCitySlug(city) ||
      normalizeCitySlug(cityLabel) ||
      "bangalore"
    );
  }, [city, cityLabel]);

  const displayCity = useMemo(() => {
    return (
      cityLabel ||
      formatCityLabel(city) ||
      formatCityLabel(citySlug)
    );
  }, [city, cityLabel, citySlug]);

  const activeHref = useMemo(() => {
    if (activeSlide.href) {
      return activeSlide.href;
    }

    return getRouteForSelection(
      citySlug,
      activeSlide.mainTab,
      activeSlide.subTab
    );
  }, [activeSlide, citySlug]);

  const autoplayPaused =
    Boolean(shouldReduceMotion) ||
    manualPaused ||
    interactionPaused ||
    enquiryOpen ||
    !pageVisible;

  const moveBy = useCallback(
    (amount) => {
      setDirection(amount > 0 ? 1 : -1);

      setActiveIndex((currentIndex) => {
        return (
          (currentIndex + amount + slidesCount) %
          slidesCount
        );
      });
    },
    [slidesCount]
  );

  const nextSlide = useCallback(() => {
    moveBy(1);
  }, [moveBy]);

  const previousSlide = useCallback(() => {
    moveBy(-1);
  }, [moveBy]);

  const goToSlide = useCallback(
    (nextIndex) => {
      if (nextIndex === activeIndex) {
        return;
      }

      const forwardDistance =
        (nextIndex - activeIndex + slidesCount) %
        slidesCount;

      const backwardDistance =
        (activeIndex - nextIndex + slidesCount) %
        slidesCount;

      setDirection(
        forwardDistance <= backwardDistance ? 1 : -1
      );

      setActiveIndex(nextIndex);
    },
    [activeIndex, slidesCount]
  );

  /*
   * Timeout autoplay interval ki jagah use kiya hai.
   * Isse har slide change ke baad timer cleanly reset hota hai.
   */
  useEffect(() => {
    if (autoplayPaused) {
      return undefined;
    }

    transitionTimerRef.current =
      window.setTimeout(() => {
        nextSlide();
      }, AUTOPLAY_DELAY);

    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(
          transitionTimerRef.current
        );
      }
    };
  }, [
    activeIndex,
    autoplayPaused,
    nextSlide,
  ]);

  /*
   * Browser tab hidden hone par autoplay pause hota hai.
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      setPageVisible(
        document.visibilityState === "visible"
      );
    };

    handleVisibilityChange();

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  /*
   * Previous aur next image preload hoti hain.
   * Isse slide transition ke beech white flash reduce hota hai.
   */
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const nextIndex =
      (activeIndex + 1) % slidesCount;

    const previousIndex =
      (activeIndex - 1 + slidesCount) %
      slidesCount;

    [
      SERVICE_SLIDES[nextIndex]?.image,
      SERVICE_SLIDES[previousIndex]?.image,
    ]
      .filter(Boolean)
      .forEach((source) => {
        const image = new window.Image();
        image.src = source;
      });
  }, [activeIndex, slidesCount]);

  const slideVariants = useMemo(
    () => ({
      enter: (slideDirection) => ({
        x:
          slideDirection > 0
            ? "5%"
            : "-5%",
        opacity: 0,
        scale: 1.015,
      }),

      center: {
        x: "0%",
        opacity: 1,
        scale: 1,
      },

      exit: (slideDirection) => ({
        x:
          slideDirection > 0
            ? "-4%"
            : "4%",
        opacity: 0,
        scale: 0.99,
      }),
    }),
    []
  );

  const handleKeyboardNavigation = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      previousSlide();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextSlide();
    }
  };

  const handleImageError = (event) => {
    const image = event.currentTarget;

    if (image.src === FALLBACK_IMAGE) {
      return;
    }

    image.onerror = null;
    image.src = FALLBACK_IMAGE;
  };

  return (
    <section
      id="marketplace-services"
      className={[
        "relative isolate w-full overflow-hidden",
        "bg-gradient-to-b from-white via-slate-50/80 to-white",
        "px-4 py-12 sm:px-6 sm:py-14",
        "lg:px-8 lg:py-16",
      ].join(" ")}
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-24 -z-10 h-96 w-96 rounded-full bg-indigo-100/70 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 -z-10 h-96 w-96 rounded-full bg-sky-100/70 blur-[120px]" />

      {/* Wide container maintained */}
      <div className="mx-auto w-full max-w-[95rem]">
        {/* Section heading */}
        <motion.div
          initial={
            shouldReduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 18,
                }
          }
          whileInView={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: 1,
                  y: 0,
                }
          }
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-4xl">
            <div
              className={[
                "inline-flex items-center gap-2 rounded-full",
                "border border-indigo-100 bg-indigo-50",
                "px-3 py-1.5 text-[10px] font-extrabold",
                "uppercase tracking-[0.16em] text-indigo-700",
                "shadow-sm sm:text-[11px]",
              ].join(" ")}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Marketplace services
            </div>

            <h2
              className={[
                "mt-4 max-w-4xl text-2xl font-extrabold",
                "leading-tight tracking-[-0.04em] text-slate-950",
                "sm:text-3xl lg:text-[42px] lg:leading-[1.14]",
              ].join(" ")}
            >
              Everything your business needs beyond
              workspace discovery
            </h2>

            <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              Explore workspace interiors, property
              advisory, commercial offices, long-term
              leasing and virtual office solutions across{" "}
              <span className="font-semibold text-slate-900">
                {displayCity}
              </span>
              .
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            <div
              className={[
                "rounded-2xl border border-slate-200 bg-white",
                "px-4 py-3",
                "shadow-[0_8px_25px_rgba(15,23,42,0.05)]",
              ].join(" ")}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                Available services
              </p>

              <p className="mt-1 text-sm font-extrabold text-slate-950">
                {slidesCount} business solutions
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-emerald-600">
                Expert assistance
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-emerald-800">
                <BadgeCheck className="h-4 w-4" />
                Verified support
              </p>
            </div>
          </div>
        </motion.div>

        {/* Service navigation */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-indigo-600">
              Explore our services
            </p>

            <h3 className="mt-1 text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">
              Choose a service to discover more
            </h3>
          </div>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <SliderControl
              direction="left"
              onClick={previousSlide}
            />

            <SliderControl
              direction="right"
              onClick={nextSlide}
            />
          </div>
        </div>

        <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible">
          {SERVICE_SLIDES.map(
            (slide, index) => (
              <div
                key={slide.id}
                className="snap-start"
              >
                <ServiceNavigationCard
                  slide={slide}
                  active={index === activeIndex}
                  onClick={() => goToSlide(index)}
                />
              </div>
            )
          )}
        </div>

        {/* Main showcase */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Marketplace service showcase"
          tabIndex={0}
          onKeyDown={handleKeyboardNavigation}
          onMouseEnter={() =>
            setInteractionPaused(true)
          }
          onMouseLeave={() =>
            setInteractionPaused(false)
          }
          onFocusCapture={() =>
            setInteractionPaused(true)
          }
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget
              )
            ) {
              setInteractionPaused(false);
            }
          }}
          className={[
            "relative mt-4 overflow-hidden rounded-[30px]",
            "border border-slate-800/80 bg-slate-950",
            "shadow-[0_30px_90px_rgba(15,23,42,0.22)]",
            "outline-none focus-visible:ring-4",
            "focus-visible:ring-indigo-100",
            "sm:rounded-[34px]",
          ].join(" ")}
        >
          {/* Persistent top controls */}
          <div className="absolute inset-x-0 top-0 z-40 flex items-center justify-between p-4 sm:p-5 lg:p-6">
            <div
              className={[
                "inline-flex items-center gap-2 rounded-full",
                "border border-white/15 bg-slate-950/35",
                "px-3 py-2 text-[10px] font-bold",
                "uppercase tracking-[0.13em] text-white/80",
                "shadow-lg backdrop-blur-xl sm:text-[11px]",
              ].join(" ")}
            >
              <span
                className={[
                  "h-2 w-2 rounded-full",
                  autoplayPaused
                    ? "bg-amber-300"
                    : "bg-emerald-400",
                ].join(" ")}
              />

              {autoplayPaused
                ? "Showcase paused"
                : "Auto showcase"}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setManualPaused(
                    (current) => !current
                  )
                }
                aria-label={
                  manualPaused
                    ? "Resume automatic slides"
                    : "Pause automatic slides"
                }
                className={[
                  "inline-flex h-11 w-11 items-center justify-center",
                  "rounded-2xl border border-white/15",
                  "bg-white/10 text-white shadow-lg",
                  "backdrop-blur-xl transition-all duration-300",
                  "hover:-translate-y-0.5 hover:bg-white/20",
                  "focus:outline-none focus-visible:ring-4",
                  "focus-visible:ring-white/20",
                ].join(" ")}
              >
                {manualPaused ? (
                  <Play className="h-4.5 w-4.5 fill-current" />
                ) : (
                  <Pause className="h-4.5 w-4.5 fill-current" />
                )}
              </button>

              <div className="hidden items-center gap-2 sm:flex">
                <SliderControl
                  direction="left"
                  onClick={previousSlide}
                  variant="dark"
                />

                <SliderControl
                  direction="right"
                  onClick={nextSlide}
                  variant="dark"
                />
              </div>
            </div>
          </div>

          <div className="relative min-h-[660px] sm:min-h-[680px] lg:min-h-[700px]">
            <AnimatePresence
              initial={false}
              mode="sync"
              custom={direction}
            >
              <motion.div
                key={activeSlide.id}
                custom={direction}
                variants={slideVariants}
                initial={
                  shouldReduceMotion
                    ? false
                    : "enter"
                }
                animate="center"
                exit={
                  shouldReduceMotion
                    ? undefined
                    : "exit"
                }
                transition={{
                  duration: shouldReduceMotion
                    ? 0
                    : 0.65,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute inset-0"
              >
                {/* Background image */}
                <motion.img
                  src={activeSlide.image}
                  alt={`${activeSlide.title} service`}
                  onError={handleImageError}
                  draggable={false}
                  loading="eager"
                  fetchPriority={
                    activeIndex === 0
                      ? "high"
                      : "auto"
                  }
                  style={{
                    objectPosition:
                      activeSlide.imagePosition ||
                      "center",
                  }}
                  initial={
                    shouldReduceMotion
                      ? false
                      : {
                          scale: 1.055,
                        }
                  }
                  animate={{
                    scale: 1,
                  }}
                  transition={{
                    duration: shouldReduceMotion
                      ? 0
                      : 7.5,
                    ease: "easeOut",
                  }}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {/* Premium overlays */}
                <div className="absolute inset-0 bg-slate-950/35" />

                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.94)_0%,rgba(2,6,23,0.78)_43%,rgba(2,6,23,0.28)_100%)]" />

                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(2,6,23,0.72)_0%,transparent_55%)]" />

                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_38%)]" />

                <div className="absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-indigo-500/20 blur-[100px]" />

                {/* Slide content */}
                <div className="relative z-10 grid min-h-[660px] w-full grid-cols-1 sm:min-h-[680px] lg:min-h-[700px] lg:grid-cols-[minmax(0,1.25fr)_420px]">
                  {/* Left content */}
                  <div className="flex items-end px-5 pb-20 pt-24 sm:px-8 sm:pb-24 sm:pt-28 lg:px-12 lg:pb-12 lg:pt-32 xl:px-14">
                    <div className="max-w-3xl">
                      <div
                        className={[
                          "inline-flex items-center gap-2 rounded-full",
                          "border px-3.5 py-2 text-[10px]",
                          "font-extrabold uppercase tracking-[0.15em]",
                          "shadow-lg backdrop-blur-xl sm:text-[11px]",
                          activeSlide.theme.badge,
                        ].join(" ")}
                      >
                        <ActiveIcon className="h-3.5 w-3.5" />
                        {activeSlide.badge}
                      </div>

                      <div className="mt-5 flex items-center gap-3 text-white/55">
                        <span className="text-xs font-extrabold uppercase tracking-[0.2em]">
                          {activeSlide.number}
                        </span>

                        <span className="h-px w-10 bg-white/25" />

                        <span className="text-xs font-bold uppercase tracking-[0.16em]">
                          {activeSlide.category}
                        </span>
                      </div>

                      <h3
                        aria-live="polite"
                        className={[
                          "mt-4 max-w-3xl text-4xl font-black",
                          "leading-[1.03] tracking-[-0.05em] text-white",
                          "sm:text-5xl lg:text-6xl xl:text-[68px]",
                        ].join(" ")}
                      >
                        {activeSlide.title}
                      </h3>

                      <p className="mt-5 max-w-2xl text-base font-medium leading-7 text-white/90 sm:text-lg sm:leading-8 lg:text-xl">
                        {activeSlide.subtitle}
                      </p>

                      <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
                        {activeSlide.description}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {activeSlide.chips.map(
                          (chip) => (
                            <span
                              key={chip}
                              className={[
                                "inline-flex items-center gap-2 rounded-full",
                                "border border-white/15 bg-white/10",
                                "px-3.5 py-2 text-xs font-semibold",
                                "text-white/90 backdrop-blur-xl",
                              ].join(" ")}
                            >
                              <Check className="h-3.5 w-3.5 text-emerald-300" />
                              {chip}
                            </span>
                          )
                        )}
                      </div>

                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Link
                          href={activeHref}
                          className={[
                            "group inline-flex min-h-[50px] items-center",
                            "justify-center gap-2 rounded-2xl",
                            "bg-white px-5 text-sm font-extrabold",
                            "text-slate-950 shadow-xl",
                            "transition-all duration-300",
                            "hover:-translate-y-0.5 hover:bg-indigo-50",
                            "focus:outline-none focus-visible:ring-4",
                            "focus-visible:ring-white/30",
                          ].join(" ")}
                        >
                          Explore service

                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            setEnquiryOpen(true)
                          }
                          className={[
                            "inline-flex min-h-[50px] items-center",
                            "justify-center gap-2 rounded-2xl",
                            "border border-white/20 bg-white/10",
                            "px-5 text-sm font-bold text-white",
                            "shadow-lg backdrop-blur-xl",
                            "transition-all duration-300",
                            "hover:-translate-y-0.5 hover:bg-white/20",
                            "focus:outline-none focus-visible:ring-4",
                            "focus-visible:ring-white/20",
                          ].join(" ")}
                        >
                          <Users className="h-4 w-4" />
                          Enquire now
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right information panel */}
                  <div className="hidden items-end justify-end p-7 lg:flex xl:p-10">
                    <div
                      className={[
                        "w-full overflow-hidden rounded-[28px]",
                        "border border-white/15 bg-slate-950/35",
                        "p-2 shadow-[0_24px_80px_rgba(2,6,23,0.35)]",
                        "backdrop-blur-2xl",
                      ].join(" ")}
                    >
                      <div className="rounded-[22px] border border-white/10 bg-white/10 p-5 text-white">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/50">
                              Service highlights
                            </p>

                            <p className="mt-2 text-lg font-extrabold text-white">
                              Built around your business
                            </p>
                          </div>

                          <div
                            className={[
                              "flex h-11 w-11 shrink-0 items-center",
                              "justify-center rounded-xl ring-1",
                              activeSlide.theme.icon,
                            ].join(" ")}
                          >
                            <ActiveIcon className="h-5 w-5" />
                          </div>
                        </div>

                        <div className="mt-5 space-y-2.5">
                          {activeSlide.stats.map(
                            (stat) => (
                              <div
                                key={stat.label}
                                className={[
                                  "flex items-center justify-between gap-4",
                                  "rounded-2xl border border-white/10",
                                  "bg-black/15 px-4 py-3.5",
                                ].join(" ")}
                              >
                                <span className="text-xs font-medium text-white/55">
                                  {stat.label}
                                </span>

                                <span className="text-right text-sm font-extrabold text-white">
                                  {stat.value}
                                </span>
                              </div>
                            )
                          )}
                        </div>

                        <div className="mt-4 rounded-2xl border border-emerald-300/15 bg-emerald-400/10 p-4">
                          <div className="flex items-start gap-3">
                            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />

                            <div>
                              <p className="text-sm font-bold text-white">
                                Expert-guided assistance
                              </p>

                              <p className="mt-1 text-xs leading-5 text-white/60">
                                Share your requirement and
                                receive tailored support for
                                your business.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                          <div className="flex items-center gap-2 text-xs font-semibold text-white/60">
                            <MapPin className="h-3.5 w-3.5 text-sky-300" />
                            {displayCity}
                          </div>

                          <div className="flex items-center gap-2 text-xs font-semibold text-white/60">
                            <Clock3 className="h-3.5 w-3.5 text-sky-300" />
                            Quick response
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Mobile navigation buttons */}
            <div className="absolute bottom-5 right-5 z-40 flex items-center gap-2 sm:hidden">
              <SliderControl
                direction="left"
                onClick={previousSlide}
                variant="dark"
              />

              <SliderControl
                direction="right"
                onClick={nextSlide}
                variant="dark"
              />
            </div>
          </div>

          {/* Bottom status bar */}
          <div
            className={[
              "relative z-50 flex items-center justify-between gap-4",
              "border-t border-white/10 bg-slate-950/85",
              "px-5 py-4 backdrop-blur-xl",
              "sm:px-6",
            ].join(" ")}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="text-xs font-extrabold text-white">
                {String(activeIndex + 1).padStart(
                  2,
                  "0"
                )}
              </span>

              <div className="hidden h-1 w-28 overflow-hidden rounded-full bg-white/10 sm:block">
                <motion.div
                  animate={{
                    width: `${
                      ((activeIndex + 1) /
                        slidesCount) *
                      100
                    }%`,
                  }}
                  transition={{
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-300"
                />
              </div>

              <span className="truncate text-xs font-semibold text-white/50">
                {activeSlide.title}
              </span>
            </div>

            <div
              className="flex items-center gap-1.5"
              aria-label={`Service ${
                activeIndex + 1
              } of ${slidesCount}`}
            >
              {SERVICE_SLIDES.map(
                (slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() =>
                      goToSlide(index)
                    }
                    aria-label={`View ${slide.title}`}
                    aria-current={
                      index === activeIndex
                        ? "true"
                        : undefined
                    }
                    className={[
                      "h-1.5 rounded-full transition-all duration-300",
                      index === activeIndex
                        ? "w-7 bg-white"
                        : "w-1.5 bg-white/25 hover:bg-white/50",
                    ].join(" ")}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <Enquiry
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        context={{
          city: cityLabel || displayCity,
          product: activeSlide.id,
          productType: activeSlide.id,
          spaceType:
            activeSlide.subTab ||
            activeSlide.id,
          listingName: activeSlide.title,
          pageType:
            "marketplace_service_showcase",
        }}
        pageType="marketplace_service_showcase"
      />

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}