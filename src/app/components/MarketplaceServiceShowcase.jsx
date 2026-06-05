"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Enquiry from "@/app/space/components/Enquiry";

const SERVICE_SLIDES = [
  {
    id: "interior-design",
    badge: "01 - Interior Design",
    title: "Interior Design",
    subtitle:
      "Workspace planning, fit-outs, branding, and turnkey execution for premium offices.",
    description:
      "Office interiors, space planning, and full execution support for modern teams that want a strong brand presence and smart layout.",
    href: "/interior-design",
    image:
      "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=1800&q=80",
    chips: ["Office planning", "Brand-led interiors", "Turnkey delivery"],
    stats: [
      { label: "Scope", value: "Full fit-out" },
      { label: "Style", value: "Premium modern" },
      { label: "Best for", value: "Offices & HQs" },
    ],
  },
  {
    id: "real-estate",
    badge: "02 - Real Estate",
    title: "Real Estate",
    subtitle:
      "Leasing, advisory, and commercial property guidance for growing businesses.",
    description:
      "Commercial real estate support for expansion, location search, office leasing, and decision-making with a market-first approach.",
    href: "/real-estate",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=80",
    chips: ["Office leasing", "Location advisory", "Investment support"],
    stats: [
      { label: "Scope", value: "Commercial" },
      { label: "Style", value: "Advisory-led" },
      { label: "Best for", value: "Search & lease" },
    ],
  },
  {
    id: "commercial-office",
    badge: "03 - Commercial Office",
    title: "Commercial Office",
    subtitle:
      "Private offices, managed offices, and business-ready space for teams of every size.",
    description:
      "Flexible commercial office solutions built for startups, scaling teams, and enterprises that need a strong operational setup.",
    mainTab: "long_term",
    subTab: "private_office",
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1800&q=80",
    chips: ["Secure offices", "Custom layouts", "Ready to move in"],
    stats: [
      { label: "Scope", value: "Business-ready" },
      { label: "Style", value: "Flexible" },
      { label: "Best for", value: "Teams" },
    ],
  },
  {
    id: "long-term-leasing",
    badge: "04 - Long-Term Leasing",
    title: "Long-Term Leasing",
    subtitle:
      "Stable long-term workspace solutions for companies that want control and predictability.",
    description:
      "Ideal for teams that need predictable occupancy, better cost control, and a scalable lease structure with long-term value.",
    mainTab: "long_term",
    subTab: "coworking",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=80",
    chips: ["Fixed occupancy", "Better cost control", "Scaling-friendly"],
    stats: [
      { label: "Scope", value: "Long-term" },
      { label: "Style", value: "Stable" },
      { label: "Best for", value: "Growing firms" },
    ],
  },
  {
    id: "virtual-office",
    badge: "05 - Virtual Office",
    title: "Virtual Office",
    subtitle:
      "Business address, mail handling, and GST support for remote-first businesses.",
    description:
      "Perfect for founders, remote teams, and businesses that want a professional presence without a physical office commitment.",
    mainTab: "virtual",
    subTab: "virtual_office",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=80",
    chips: ["Business address", "Mail handling", "Compliance support"],
    stats: [
      { label: "Scope", value: "Remote-ready" },
      { label: "Style", value: "Professional" },
      { label: "Best for", value: "Founders" },
    ],
  },
];

function normalizeCitySlug(city = "") {
  return String(city || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getRouteForSelection(citySlug, mainTab, subTab, query = "") {
  const base = normalizeCitySlug(citySlug || "bangalore");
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

  return path || `/${base}`;
}

function ArrowIcon({ direction = "left" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5"
    >
      {direction === "left" ? (
        <path
          d="M15 19l-7-7 7-7"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M9 5l7 7-7 7"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export default function MarketplaceServiceShowcase({ city = "bangalore", cityLabel = "" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const activeSlide = SERVICE_SLIDES[activeIndex];
  const slidesCount = SERVICE_SLIDES.length;
  const citySlug = normalizeCitySlug(city || cityLabel || "bangalore");
  const activeHref =
    activeSlide.href ||
    getRouteForSelection(citySlug, activeSlide.mainTab, activeSlide.subTab);

  const moveTo = useCallback(
    (nextIndex, nextDirection) => {
      setDirection(nextDirection);
      setActiveIndex((nextIndex + slidesCount) % slidesCount);
    },
    [slidesCount]
  );

  const nextSlide = useCallback(() => {
    moveTo(activeIndex + 1, 1);
  }, [activeIndex, moveTo]);

  const prevSlide = useCallback(() => {
    moveTo(activeIndex - 1, -1);
  }, [activeIndex, moveTo]);

  useEffect(() => {
    if (paused || shouldReduceMotion || enquiryOpen) return undefined;

    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((current) => (current + 1) % slidesCount);
    }, 5500);

    return () => window.clearInterval(id);
  }, [paused, shouldReduceMotion, slidesCount, enquiryOpen]);

  const slideVariants = useMemo(
    () => ({
      enter: (dir) => ({
        x: dir > 0 ? 120 : -120,
        opacity: 0,
        scale: 0.985,
      }),
      center: {
        x: 0,
        opacity: 1,
        scale: 1,
      },
      exit: (dir) => ({
        x: dir > 0 ? -120 : 120,
        opacity: 0,
        scale: 0.985,
      }),
    }),
    []
  );

  return (
    <section className="relative overflow-hidden bg-[#f6f8fc] py-4 sm:py-6 lg:py-8">
      <div className="mx-auto max-w-9xl">
        <div className="relative overflow-hidden rounded-[3px] border border-slate-200 bg-white">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-slate-900/10 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.92),_rgba(248,250,252,0.88))]" />
          </div>

          <div className="relative z-10 flex min-h-[calc(100svh-40px)] flex-col">
            <div className="px-5 pt-5 sm:px-7 sm:pt-7">
              <div className="max-w-2xl">
                <p className="text-[11px] font-black uppercase tracking-[0.34em] text-primary">
                  Marketplace Services
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-6xl">
                  Explore your services in one premium auto-scrolling banner
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base lg:text-lg">
                  Interior design, real estate, commercial office, long-term leasing,
                  and virtual office - presented in a modern full-screen showcase.
                </p>
              </div>
            </div>

            <div
              className="relative mt-5 flex-1 px-3 pb-3 sm:px-5 sm:pb-5"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <div className="mb-3 hidden justify-end gap-2 sm:flex">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous banner"
                  className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <ArrowIcon direction="left" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next banner"
                  className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <ArrowIcon direction="right" />
                </button>
              </div>

              <div className="relative h-[calc(100svh-220px)] min-h-[560px] overflow-hidden rounded-[28px] bg-slate-950">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={activeSlide.id}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <motion.img
                      src={activeSlide.image}
                      alt={activeSlide.title}
                      className="absolute inset-0 h-full w-full object-cover"
                      initial={{ scale: 1.04 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 7, ease: "easeOut" }}
                    />

                    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.82)_0%,rgba(2,6,23,0.58)_42%,rgba(2,6,23,0.20)_100%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_38%)]" />

                    <div className="absolute inset-0 flex items-stretch">
                      <div className="grid w-full grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
                        <div className="flex items-end px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
                          <div className="max-w-3xl">
                            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-white/90 backdrop-blur-xl">
                              {activeSlide.badge}
                            </div>

                            <h3 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-7xl">
                              {activeSlide.title}
                            </h3>

                            <p className="mt-4 max-w-2xl text-base leading-8 text-white/85 sm:text-lg lg:text-xl">
                              {activeSlide.subtitle}
                            </p>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
                              {activeSlide.description}
                            </p>

                            <div className="mt-6 flex flex-wrap gap-2">
                              {activeSlide.chips.map((chip) => (
                                <span
                                  key={chip}
                                  className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur-xl"
                                >
                                  {chip}
                                </span>
                              ))}
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                              <Link
                                href={activeHref}
                                className="inline-flex items-center rounded-full bg-white px-6 py-3.5 text-sm font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-slate-100"
                              >
                                Explore Service
                              </Link>

                              <button
                                type="button"
                                onClick={() => setEnquiryOpen(true)}
                                className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/15"
                              >
                                Enquiry Now
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="hidden items-end justify-end p-6 lg:flex lg:p-10">
                          <div className="w-full max-w-md rounded-[28px] border border-white/15 bg-white/10 p-5 text-white backdrop-blur-2xl shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
                            <p className="text-[11px] font-black uppercase tracking-[0.28em] text-white/65">
                              Quick Highlights
                            </p>

                            <div className="mt-5 grid gap-3">
                              {activeSlide.stats.map((stat) => (
                                <div
                                  key={stat.label}
                                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/10 px-4 py-3"
                                >
                                  <span className="text-sm text-white/70">
                                    {stat.label}
                                  </span>
                                  <span className="text-sm font-bold text-white">
                                    {stat.value}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-5 rounded-2xl border border-white/10 bg-black/10 px-4 py-4">
                              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
                                Navigation
                              </p>
                              <p className="mt-2 text-sm leading-6 text-white/80">
                                Explore opens the same marketplace flow used by the hero search.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="absolute right-4 top-4 z-20 flex items-center gap-2 sm:hidden">
                      <button
                        type="button"
                        onClick={prevSlide}
                        aria-label="Previous banner"
                        className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl"
                      >
                        <ArrowIcon direction="left" />
                      </button>
                      <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next banner"
                        className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl"
                      >
                        <ArrowIcon direction="right" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Enquiry
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        context={{
          city: cityLabel || citySlug,
          product: activeSlide.id,
          productType: activeSlide.id,
          spaceType: activeSlide.subTab || activeSlide.id,
          listingName: activeSlide.title,
          pageType: "marketplace_service_showcase",
        }}
        pageType="marketplace_service_showcase"
      />
    </section>
  );
}
