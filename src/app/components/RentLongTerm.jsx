"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  BriefcaseBusiness,
  LayoutGrid,
  Users,
  CheckCircle2,
} from "lucide-react";

function normalizeCitySlug(city = "") {
  return String(city || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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

const CARDS = [
  {
    key: "coworking",
    title: "Coworking Space",
    subtitle: "Full-time offices for teams of all sizes",
    icon: Users,
    bullets: [
      "Dedicated seats & private cabins",
      "Fully-equipped coworking spaces",
      "Ideal for individual or small teams",
    ],
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80",
    routeKey: "coworking",
  },
  {
    key: "managedOffice",
    title: "Managed Office",
    subtitle: "Dedicated office space managed by a provider",
    icon: BriefcaseBusiness,
    bullets: [
      "Fully furnished customized office",
      "Fully managed operations & housekeeping",
      "Ideal for 50+ team size",
    ],
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    routeKey: "managedOffice",
  },
  {
    key: "privateOffice",
    title: "Office/Commercial Spaces",
    subtitle: "Rent/Lease office space for your company",
    icon: Building2,
    bullets: [
      "Long term contracts (3 or more years)",
      "Full customizations with self managed amenities",
      "Ideal for 100+ team size",
    ],
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    routeKey: "privateOffice",
  },
  {
    key: "virtualOffice",
    title: "Virtual Office",
    subtitle: "Professional address & business services",
    icon: LayoutGrid,
    bullets: [
      "Professional address",
      "Business services",
      "GST support & mail handling",
    ],
    image:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    routeKey: "virtualOffice",
  },
];

function CardIcon({ Icon }) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50/80 text-indigo-600 ring-1 ring-indigo-100/50 transition-transform duration-500 group-hover:scale-110 group-hover:bg-indigo-100">
      <Icon className="h-5 w-5 stroke-[1.75]" />
    </div>
  );
}

function RentCard({ card, href, index }) {
  const Icon = card.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-slate-200/80 bg-white shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/10"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <img
            src={card.image}
            alt={card.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start gap-3">
            <CardIcon Icon={Icon} />

            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600">
                {card.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 line-clamp-2">
                {card.subtitle}
              </p>
            </div>
          </div>

          <div className="mb-4 mt-4 flex-1 space-y-2 border-t border-slate-100 pt-4">
            {card.bullets.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-[2px] h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span className="text-[13px] leading-relaxed text-slate-600">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-50 px-3.5 py-1.5 text-[13px] font-semibold text-slate-700 transition-all duration-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:ring-1 group-hover:ring-indigo-100">
            Explore {card.title}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function RentLongTerm({ city = "", cityLabel = "" }) {
  const citySlug = useMemo(
    () => normalizeCitySlug(city || cityLabel),
    [city, cityLabel]
  );

  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScrollLeft = scrollWidth - clientWidth;

    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft < maxScrollLeft - 6);
  };

  useEffect(() => {
    updateScrollButtons();

    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => updateScrollButtons();
    const onResize = () => updateScrollButtons();

    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const scrollByAmount = (direction) => {
    const el = scrollRef.current;
    if (!el) return;

    const cardWidth = el.clientWidth / 3; // lg par 3 visible
    const amount = Math.max(cardWidth, 320) * direction;

    el.scrollBy({
      left: amount,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full bg-slate-50/50 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-[85rem]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-8 max-w-3xl"
        >
          <div className="mb-3 inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 ring-1 ring-inset ring-indigo-500/20">
            Premium Workspaces
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Premium locations for your office space requirement
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Whatever may be your need, we have a solution that&apos;s right for
            you. Find yourself the most suitable coworking or managed office
            solution.
          </p>
        </motion.div>

        <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="relative">
            <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
              Rent longer-term
            </h3>
            <div className="absolute -bottom-[13px] left-0 h-1 w-12 rounded-t-full bg-indigo-600" />
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              disabled={!canScrollRight}
              aria-label="Scroll right"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <div
            ref={scrollRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2"
          >
            {CARDS.map((card, index) => (
              <div
                key={card.key}
                className="w-full shrink-0 snap-start px-0.5 sm:w-1/2 lg:w-1/3"
              >
                <RentCard
                  card={card}
                  href={buildRoute(citySlug, card.routeKey)}
                  index={index}
                />
              </div>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 " />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-16 lg:block" />

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Next cards"
              className="absolute right-1 top-1/2 z-10 inline-flex -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 p-2.5 text-slate-700 shadow-lg backdrop-blur transition hover:border-indigo-200 hover:text-indigo-600 lg:hidden"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Previous cards"
              className="absolute left-1 top-1/2 z-10 inline-flex -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 p-2.5 text-slate-700 shadow-lg backdrop-blur transition hover:border-indigo-200 hover:text-indigo-600 lg:hidden"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Mobile shows one card per view. On large screens, three cards are
          visible and you can scroll to the fourth card with arrows.
        </p>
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