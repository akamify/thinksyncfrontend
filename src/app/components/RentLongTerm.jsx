"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LayoutGrid,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";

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
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function buildRoute(citySlug, type) {
  const base = normalizeCitySlug(citySlug);

  if (!base) return "/";

  const routes = {
    coworking: `/${base}/dedicated/coworking-space-in-${base}`,
    managedOffice: `/${base}/managed-office/managed-office-in-${base}`,
    privateOffice: `/${base}/office-commercial/private-office-in-${base}`,
    virtualOffice: `/${base}/virtual-office/virtual-office-in-${base}`,
  };

  return routes[type] || `/${base}`;
}

/* -------------------------------------------------------------------------- */
/*                                 Card Data                                  */
/* -------------------------------------------------------------------------- */

const CARDS = [
  {
    key: "coworking",
    title: "Coworking Space",
    subtitle: "Flexible full-time workspaces for individuals and growing teams.",
    icon: Users,
    badge: "Most Flexible",
    teamSize: "1–20 seats",
    planType: "Monthly plans",
    bullets: [
      "Dedicated seats and private cabins",
      "Fully equipped shared workspaces",
      "Ideal for individuals and small teams",
    ],
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85",
    routeKey: "coworking",
  },
  {
    key: "managedOffice",
    title: "Managed Office",
    subtitle: "A dedicated office completely managed by a professional provider.",
    icon: BriefcaseBusiness,
    badge: "Enterprise Ready",
    teamSize: "20–500 seats",
    planType: "Custom setup",
    bullets: [
      "Fully furnished customized office",
      "Managed operations and housekeeping",
      "Ideal for medium and large teams",
    ],
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
    routeKey: "managedOffice",
  },
  {
    key: "privateOffice",
    title: "Office / Commercial Space",
    subtitle: "Lease a private commercial workspace for your organization.",
    icon: Building2,
    badge: "Private & Secure",
    teamSize: "50–500+ seats",
    planType: "Long-term lease",
    bullets: [
      "Long-term office lease options",
      "Complete layout and brand customization",
      "Ideal for established organizations",
    ],
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85",
    routeKey: "privateOffice",
  },
  {
    key: "virtualOffice",
    title: "Virtual Office",
    subtitle: "Create a professional business presence without renting an office.",
    icon: LayoutGrid,
    badge: "Business Address",
    teamSize: "Remote teams",
    planType: "Quick activation",
    bullets: [
      "Professional business address",
      "GST registration documentation support",
      "Mail handling and business services",
    ],
    image:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=85",
    routeKey: "virtualOffice",
  },
];

/* -------------------------------------------------------------------------- */
/*                            Navigation Button                               */
/* -------------------------------------------------------------------------- */

function NavigationButton({
  direction,
  disabled,
  onClick,
  ariaLabel,
}) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={[
        "group inline-flex h-10 w-10 items-center justify-center",
        "rounded-xl border border-slate-200 bg-white text-slate-700",
        "shadow-[0_7px_20px_rgba(15,23,42,0.06)]",
        "transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-indigo-200",
        "hover:bg-indigo-50 hover:text-indigo-700",
        "hover:shadow-[0_10px_25px_rgba(79,70,229,0.12)]",
        "focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100",
        "disabled:cursor-not-allowed disabled:opacity-30",
        "disabled:hover:translate-y-0 disabled:hover:border-slate-200",
        "disabled:hover:bg-white disabled:hover:text-slate-700",
      ].join(" ")}
    >
      <Icon className="h-4.5 w-4.5 transition-transform duration-300 group-enabled:group-hover:scale-110" />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Card                                      */
/* -------------------------------------------------------------------------- */

function RentCard({ card, href, index }) {
  const reduceMotion = useReducedMotion();
  const Icon = card.icon;

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
            opacity: 0,
            y: 20,
          }
      }
      whileInView={
        reduceMotion
          ? undefined
          : {
            opacity: 1,
            y: 0,
          }
      }
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.07, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="h-full w-full"
    >
      <Link
        href={href}
        aria-label={`Explore ${card.title}`}
        className={[
          "group relative flex h-full w-full flex-col overflow-hidden",
          "rounded-[26px] border border-slate-200/90 bg-white p-2",
          "shadow-[0_12px_40px_rgba(15,23,42,0.07)]",
          "transition-all duration-500 ease-out",
          "hover:-translate-y-1.5 hover:border-indigo-200",
          "hover:shadow-[0_24px_60px_rgba(15,23,42,0.13)]",
          "focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100",
        ].join(" ")}
      >
        {/* Subtle premium background */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/[0.025] via-transparent to-sky-400/[0.035] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* Image */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[20px] bg-slate-100">
          <img
            src={card.image}
            alt={`${card.title} workspace`}
            loading="lazy"
            draggable={false}
            className={[
              "h-full w-full object-cover",
              "transition-transform duration-700 ease-out",
              "group-hover:scale-[1.055]",
            ].join(" ")}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/5 to-slate-950/10" />

          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/10 via-transparent to-sky-950/10" />

          {/* Premium badge */}
          <div
            className={[
              "absolute left-3 top-3 inline-flex items-center gap-1.5",
              "rounded-full border border-white/20 bg-slate-950/55",
              "px-2.5 py-1.5 text-[9px] font-extrabold",
              "uppercase tracking-[0.1em] text-white",
              "shadow-lg backdrop-blur-md sm:text-[10px]",
            ].join(" ")}
          >
            <Sparkles className="h-3 w-3 text-sky-300" />
            {card.badge}
          </div>

          {/* Availability */}
          {/* <div
            className={[
              "absolute right-3 top-3 inline-flex items-center gap-1.5",
              "rounded-full border border-white/30 bg-white/90",
              "px-2.5 py-1.5 text-[9px] font-bold text-slate-800",
              "shadow-md backdrop-blur sm:text-[10px]",
            ].join(" ")}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />

              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>

            Available
          </div> */}

          {/* Image footer */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5">
            <div
              className={[
                "inline-flex min-w-0 items-center gap-2",
                "rounded-xl border border-white/15 bg-slate-950/45",
                "px-2.5 py-2 text-white backdrop-blur-md",
              ].join(" ")}
            >
              <Users className="h-3.5 w-3.5 shrink-0 text-sky-300" />

              <span className="truncate text-[10px] font-semibold sm:text-[11px]">
                {card.teamSize}
              </span>
            </div>

            <div
              className={[
                "flex h-10 w-10 shrink-0 items-center justify-center",
                "rounded-xl border border-white/30 bg-white/95",
                "text-indigo-600 shadow-lg backdrop-blur",
                "transition-all duration-500",
                "group-hover:rotate-3 group-hover:scale-110",
              ].join(" ")}
            >
              <Icon className="h-5 w-5 stroke-[1.8]" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative flex flex-1 flex-col px-3.5 pb-3.5 pt-4 sm:px-4 sm:pb-4">
          {/* Heading */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3
                className={[
                  "text-[17px] font-extrabold tracking-[-0.025em]",
                  "text-slate-950 transition-colors duration-300",
                  "group-hover:text-indigo-700 sm:text-lg",
                ].join(" ")}
              >
                {card.title}
              </h3>

              <p className="mt-1.5 line-clamp-2 min-h-[40px] text-[12px] leading-5 text-slate-500 sm:text-[13px]">
                {card.subtitle}
              </p>
            </div>

            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
          </div>

          {/* Meta details */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div
              className={[
                "flex min-w-0 items-center gap-2 rounded-xl",
                "border border-slate-100 bg-slate-50/90",
                "px-2.5 py-2.5",
              ].join(" ")}
            >
              <Clock3 className="h-3.5 w-3.5 shrink-0 text-indigo-500" />

              <span className="truncate text-[10px] font-semibold text-slate-600 sm:text-[11px]">
                {card.planType}
              </span>
            </div>

            <div
              className={[
                "flex min-w-0 items-center gap-2 rounded-xl",
                "border border-slate-100 bg-slate-50/90",
                "px-2.5 py-2.5",
              ].join(" ")}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />

              <span className="truncate text-[10px] font-semibold text-slate-600 sm:text-[11px]">
                Prime locations
              </span>
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-4 flex-1 border-t border-slate-100 pt-4">
            <p className="mb-3 text-[9px] font-extrabold uppercase tracking-[0.15em] text-slate-400 sm:text-[10px]">
              What&apos;s included
            </p>

            <div className="space-y-2.5">
              {card.bullets.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5"
                >
                  <span
                    className={[
                      "mt-0.5 flex h-[19px] w-[19px] shrink-0",
                      "items-center justify-center rounded-full",
                      "bg-emerald-50 text-emerald-600",
                      "ring-1 ring-emerald-100",
                    ].join(" ")}
                  >
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>

                  <span className="text-[12px] leading-5 text-slate-600 sm:text-[13px]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-5 border-t border-slate-100 pt-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12px] font-bold text-slate-900 transition-colors duration-300 group-hover:text-indigo-700 sm:text-[13px]">
                Explore {card.title}
              </span>

              <span
                className={[
                  "inline-flex h-9 w-9 shrink-0 items-center justify-center",
                  "rounded-xl bg-slate-950 text-white shadow-md",
                  "transition-all duration-300",
                  "group-hover:bg-indigo-600",
                  "group-hover:shadow-[0_8px_20px_rgba(79,70,229,0.28)]",
                ].join(" ")}
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Main Component                                */
/* -------------------------------------------------------------------------- */

export default function RentLongTerm({
  city = "",
  cityLabel = "",
}) {
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef(null);
  const animationFrameRef = useRef(null);

  const citySlug = useMemo(() => {
    return normalizeCitySlug(city || cityLabel);
  }, [city, cityLabel]);

  const displayCity = useMemo(() => {
    return (
      cityLabel ||
      formatCityLabel(city) ||
      "your preferred city"
    );
  }, [city, cityLabel]);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  /*
   * Card ki actual rendered width calculate hoti hai.
   * Original width classes change nahi ki gayi hain.
   */
  const getCardStep = useCallback(() => {
    const container = scrollRef.current;

    if (!container || typeof window === "undefined") {
      return 0;
    }

    const firstSlide = container.querySelector(
      "[data-rent-slide]"
    );

    if (!firstSlide) {
      return container.clientWidth;
    }

    const containerStyle = window.getComputedStyle(container);

    const rawGap =
      containerStyle.columnGap ||
      containerStyle.gap ||
      "0";

    const gap = Number.parseFloat(rawGap) || 0;
    const cardWidth =
      firstSlide.getBoundingClientRect().width;

    return cardWidth + gap;
  }, []);

  const updateScrollState = useCallback(() => {
    const container = scrollRef.current;

    if (!container) return;

    const {
      scrollLeft,
      scrollWidth,
      clientWidth,
    } = container;

    const maximumScroll = Math.max(
      scrollWidth - clientWidth,
      0
    );

    const tolerance = 5;

    setCanScrollLeft(scrollLeft > tolerance);

    setCanScrollRight(
      maximumScroll > tolerance &&
      scrollLeft < maximumScroll - tolerance
    );

    const cardStep = getCardStep();

    if (cardStep > 0) {
      const calculatedIndex = Math.round(
        scrollLeft / cardStep
      );

      setActiveIndex(
        Math.max(
          0,
          Math.min(
            calculatedIndex,
            CARDS.length - 1
          )
        )
      );
    }
  }, [getCardStep]);

  const scheduleScrollUpdate = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(
        animationFrameRef.current
      );
    }

    animationFrameRef.current =
      requestAnimationFrame(() => {
        updateScrollState();
      });
  }, [updateScrollState]);

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return undefined;

    scheduleScrollUpdate();

    container.addEventListener(
      "scroll",
      scheduleScrollUpdate,
      {
        passive: true,
      }
    );

    window.addEventListener(
      "resize",
      scheduleScrollUpdate
    );

    let resizeObserver;

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        scheduleScrollUpdate();
      });

      resizeObserver.observe(container);

      container
        .querySelectorAll("[data-rent-slide]")
        .forEach((slide) => {
          resizeObserver.observe(slide);
        });
    }

    const images = container.querySelectorAll("img");

    images.forEach((image) => {
      if (!image.complete) {
        image.addEventListener(
          "load",
          scheduleScrollUpdate
        );
      }
    });

    return () => {
      container.removeEventListener(
        "scroll",
        scheduleScrollUpdate
      );

      window.removeEventListener(
        "resize",
        scheduleScrollUpdate
      );

      images.forEach((image) => {
        image.removeEventListener(
          "load",
          scheduleScrollUpdate
        );
      });

      resizeObserver?.disconnect();

      if (animationFrameRef.current) {
        cancelAnimationFrame(
          animationFrameRef.current
        );
      }
    };
  }, [scheduleScrollUpdate]);

  const scrollByCard = useCallback(
    (direction) => {
      const container = scrollRef.current;

      if (!container) return;

      const cardStep = getCardStep();

      if (!cardStep) return;

      const maximumScroll = Math.max(
        container.scrollWidth -
        container.clientWidth,
        0
      );

      const targetPosition = Math.max(
        0,
        Math.min(
          container.scrollLeft +
          cardStep * direction,
          maximumScroll
        )
      );

      container.scrollTo({
        left: targetPosition,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [getCardStep, reduceMotion]
  );

  const scrollToCard = useCallback(
    (index) => {
      const container = scrollRef.current;

      if (!container) return;

      const cardStep = getCardStep();

      if (!cardStep) return;

      const maximumScroll = Math.max(
        container.scrollWidth -
        container.clientWidth,
        0
      );

      const targetPosition = Math.min(
        cardStep * index,
        maximumScroll
      );

      container.scrollTo({
        left: targetPosition,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [getCardStep, reduceMotion]
  );

  return (
    <section
      id="long-term-plans"
      className={[
        "relative isolate w-full overflow-hidden",
        "bg-gradient-to-b from-white via-slate-50/70 to-white",
        "px-4 py-12 sm:px-6 sm:py-14",
        "lg:px-8 lg:py-16",
      ].join(" ")}
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-32 top-20 -z-10 h-72 w-72 rounded-full bg-indigo-100/60 blur-[100px]" />

      <div className="pointer-events-none absolute -right-32 bottom-10 -z-10 h-80 w-80 rounded-full bg-sky-100/70 blur-[110px]" />

      {/* Original section width maintained */}
      <div className="mx-auto w-full max-w-[85rem]">
        {/* Section heading */}
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                opacity: 0,
                y: 16,
              }
          }
          whileInView={
            reduceMotion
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
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <div
              className={[
                "inline-flex items-center gap-2 rounded-full",
                "border border-indigo-100 bg-indigo-50",
                "px-3 py-1.5 text-[10px] font-extrabold",
                "uppercase tracking-[0.15em] text-indigo-700",
                "shadow-sm sm:text-[11px]",
              ].join(" ")}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Premium workspace solutions
            </div>

            <h2
              className={[
                "mt-4 max-w-3xl text-2xl font-extrabold",
                "leading-tight tracking-[-0.035em] text-slate-950",
                "sm:text-3xl lg:text-4xl",
              ].join(" ")}
            >
              Premium locations for every office space requirement
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              Explore coworking spaces, managed offices,
              commercial offices and virtual office solutions
              across{" "}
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
                Workspace types
              </p>

              <p className="mt-1 text-sm font-extrabold text-slate-950">
                {CARDS.length} flexible solutions
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-emerald-600">
                Verified listings
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-emerald-800">
                <BadgeCheck className="h-4 w-4" />
                Trusted spaces
              </p>
            </div>
          </div>
        </motion.div>

        {/* Slider heading */}
        <div className="mt-9 flex items-end justify-between gap-4 border-b border-slate-200 pb-4 sm:mt-10">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-indigo-600">
              Long-term leasing
            </p>

            <h3 className="mt-1 text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">
              Choose your workspace type
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <NavigationButton
              direction="left"
              disabled={!canScrollLeft}
              onClick={() => scrollByCard(-1)}
              ariaLabel="View previous workspace"
            />

            <NavigationButton
              direction="right"
              disabled={!canScrollRight}
              onClick={() => scrollByCard(1)}
              ariaLabel="View next workspace"
            />
          </div>
        </div>

        {/* Cards slider */}
        <div className="relative mt-5">
          <div
            ref={scrollRef}
            className={[
              "no-scrollbar flex items-stretch",
              "snap-x snap-mandatory gap-2",
              "overflow-x-auto overscroll-x-contain",
              "scroll-smooth pb-5 pt-1 touch-pan-x",
            ].join(" ")}
          >
            {CARDS.map((card, index) => (
              <div
                key={card.key}
                data-rent-slide
                className={[
                  "flex h-auto w-full shrink-0 snap-start px-0.5",
                  "sm:w-1/2 lg:w-1/3",
                ].join(" ")}
              >
                <RentCard
                  card={card}
                  href={buildRoute(
                    citySlug,
                    card.routeKey
                  )}
                  index={index}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Slider indicator */}
        <div className="mt-1 flex items-center justify-between gap-4">
          <p className="text-xs font-semibold text-slate-500 lg:hidden">
            Swipe to explore more
          </p>

          <div
            className="ml-auto flex items-center gap-1.5"
            aria-label={`Workspace ${activeIndex + 1} of ${CARDS.length
              }`}
          >
            {CARDS.map((card, index) => (
              <button
                key={card.key}
                type="button"
                onClick={() => scrollToCard(index)}
                aria-label={`View ${card.title}`}
                aria-current={
                  activeIndex === index
                    ? "true"
                    : undefined
                }
                className={[
                  "h-1.5 rounded-full transition-all duration-300",
                  activeIndex === index
                    ? "w-6 bg-indigo-600"
                    : [
                      "w-1.5 bg-slate-300",
                      "hover:bg-slate-400",
                    ].join(" "),
                ].join(" ")}
              />
            ))}
          </div>
        </div>
      </div>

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