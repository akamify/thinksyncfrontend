"use client";

import React, { useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  Handshake,
  Headphones,
  HousePlus,
  LayoutGrid,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

const TABS = {
  customer: {
    label: "Customer",
    badge: "For workspace seekers",
    eyebrow: "Find your ideal workspace",
    description:
      "Discover verified workspaces, transparent options, and flexible booking plans through one simple marketplace.",
    highlights: [
      "Verified listings",
      "Flexible bookings",
      "Customer support",
    ],
    features: [
      {
        icon: ShieldCheck,
        title: "Verified spaces",
        description:
          "Explore trusted listings with clear workspace details, amenities, and transparent information.",
        label: "Trusted",
        iconClass:
          "border-emerald-100 bg-emerald-50 text-emerald-600",
        dotClass: "bg-emerald-500",
      },
      {
        icon: Sparkles,
        title: "Better offers",
        description:
          "Compare marketplace options and discover competitive workspace plans for your requirements.",
        label: "Value",
        iconClass:
          "border-violet-100 bg-violet-50 text-violet-600",
        dotClass: "bg-violet-500",
      },
      {
        icon: Clock3,
        title: "Fast booking",
        description:
          "Book available workspaces through a clean and simplified marketplace experience.",
        label: "Quick",
        iconClass:
          "border-sky-100 bg-sky-50 text-sky-600",
        dotClass: "bg-sky-500",
      },
      {
        icon: CalendarDays,
        title: "Flexible plans",
        description:
          "Choose hourly, daily, weekly, or monthly options based on your workspace needs.",
        label: "Flexible",
        iconClass:
          "border-amber-100 bg-amber-50 text-amber-600",
        dotClass: "bg-amber-500",
      },
      {
        icon: LayoutGrid,
        title: "Multiple workspace types",
        description:
          "Explore coworking spaces, private offices, managed offices, event spaces, and virtual offices.",
        label: "Choice",
        iconClass:
          "border-rose-100 bg-rose-50 text-rose-600",
        dotClass: "bg-rose-500",
      },
      {
        icon: Headphones,
        title: "Assisted support",
        description:
          "Get help with workspace discovery, bookings, visits, and general marketplace enquiries.",
        label: "Support",
        iconClass:
          "border-indigo-100 bg-indigo-50 text-indigo-600",
        dotClass: "bg-indigo-500",
      },
    ],
  },

  owner: {
    label: "Space Owner",
    badge: "For workspace partners",
    eyebrow: "Grow your workspace business",
    description:
      "Increase visibility, reach more customers, and manage workspace demand through a professional marketplace.",
    highlights: [
      "More visibility",
      "Qualified demand",
      "Simple onboarding",
    ],
    features: [
      {
        icon: Users,
        title: "More customer reach",
        description:
          "Present your workspace to people actively searching by city, location, and workspace type.",
        label: "Reach",
        iconClass:
          "border-emerald-100 bg-emerald-50 text-emerald-600",
        dotClass: "bg-emerald-500",
      },
      {
        icon: TrendingUp,
        title: "Better occupancy",
        description:
          "Improve the visibility of available desks, cabins, meeting rooms, and office inventory.",
        label: "Growth",
        iconClass:
          "border-violet-100 bg-violet-50 text-violet-600",
        dotClass: "bg-violet-500",
      },
      {
        icon: HousePlus,
        title: "Simple onboarding",
        description:
          "List coworking spaces, private offices, managed offices, and other workspace solutions.",
        label: "Simple",
        iconClass:
          "border-sky-100 bg-sky-50 text-sky-600",
        dotClass: "bg-sky-500",
      },
      {
        icon: Wallet,
        title: "Revenue opportunities",
        description:
          "Generate booking and enquiry opportunities from customers looking for workspace solutions.",
        label: "Revenue",
        iconClass:
          "border-amber-100 bg-amber-50 text-amber-600",
        dotClass: "bg-amber-500",
      },
      {
        icon: MapPin,
        title: "Location visibility",
        description:
          "Improve discovery across city, micro-market, locality, and workspace category searches.",
        label: "Local",
        iconClass:
          "border-rose-100 bg-rose-50 text-rose-600",
        dotClass: "bg-rose-500",
      },
      {
        icon: Handshake,
        title: "Marketplace partnership",
        description:
          "Build long-term marketplace visibility with a platform designed for workspace owners.",
        label: "Partner",
        iconClass:
          "border-indigo-100 bg-indigo-50 text-indigo-600",
        dotClass: "bg-indigo-500",
      },
    ],
  },
};

function TabButton({
  active,
  onClick,
  label,
  badge,
  icon: Icon,
  controls,
  id,
}) {
  return (
    <button
      type="button"
      role="tab"
      id={id}
      aria-selected={active}
      aria-controls={controls}
      tabIndex={active ? 0 : -1}
      onClick={onClick}
      className={[
        "group relative flex min-w-[245px] items-center gap-3 overflow-hidden",
        "rounded-2xl border px-3.5 py-3 text-left",
        "transition-all duration-300 sm:min-w-[270px]",
        "focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100",
        active
          ? [
              "border-slate-950 bg-slate-950 text-white",
              "shadow-[0_16px_38px_rgba(15,23,42,0.18)]",
            ].join(" ")
          : [
              "border-slate-200 bg-white text-slate-900",
              "shadow-[0_7px_22px_rgba(15,23,42,0.04)]",
              "hover:-translate-y-0.5 hover:border-indigo-200",
              "hover:shadow-[0_13px_30px_rgba(15,23,42,0.08)]",
            ].join(" "),
      ].join(" ")}
    >
      {active ? (
        <>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.27),transparent_52%)]" />
          <div className="absolute inset-x-8 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-indigo-300 to-transparent" />
        </>
      ) : null}

      <div
        className={[
          "relative flex h-11 w-11 shrink-0 items-center justify-center",
          "rounded-xl border transition-all duration-300",
          active
            ? "border-white/10 bg-white/10 text-white"
            : "border-slate-200 bg-slate-50 text-slate-600 group-hover:border-indigo-100 group-hover:bg-indigo-50 group-hover:text-indigo-600",
        ].join(" ")}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="relative min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p
            className={[
              "truncate text-sm font-extrabold sm:text-[15px]",
              active ? "text-white" : "text-slate-950",
            ].join(" ")}
          >
            {label}
          </p>

          <span
            className={[
              "h-2 w-2 shrink-0 rounded-full",
              active
                ? "bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.12)]"
                : "bg-slate-300",
            ].join(" ")}
          />
        </div>

        <p
          className={[
            "mt-1 truncate text-[11px] font-medium",
            active ? "text-slate-300" : "text-slate-500",
          ].join(" ")}
        >
          {badge}
        </p>
      </div>
    </button>
  );
}

function FeatureCard({
  item,
  index,
  reduceMotion,
}) {
  const Icon = item.icon;

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 16,
            }
      }
      animate={
        reduceMotion
          ? undefined
          : {
              opacity: 1,
              y: 0,
            }
      }
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.055, 0.22),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={[
        "group relative flex min-h-[220px] flex-col overflow-hidden",
        "rounded-[24px] border border-slate-200/90 bg-white",
        "p-5 shadow-[0_10px_35px_rgba(15,23,42,0.055)]",
        "transition-all duration-300",
        "hover:-translate-y-1 hover:border-indigo-200",
        "hover:shadow-[0_20px_48px_rgba(15,23,42,0.1)]",
        "sm:p-6",
      ].join(" ")}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-indigo-50 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-4">
        <div
          className={[
            "flex h-12 w-12 shrink-0 items-center justify-center",
            "rounded-2xl border transition-all duration-300",
            "group-hover:scale-105",
            item.iconClass,
          ].join(" ")}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div
          className={[
            "inline-flex items-center gap-1.5 rounded-full",
            "border border-slate-200 bg-slate-50",
            "px-2.5 py-1 text-[9px] font-extrabold",
            "uppercase tracking-[0.12em] text-slate-500",
          ].join(" ")}
        >
          <span
            className={[
              "h-1.5 w-1.5 rounded-full",
              item.dotClass,
            ].join(" ")}
          />

          {item.label}
        </div>
      </div>

      <div className="relative mt-5">
        <h3 className="text-lg font-extrabold tracking-[-0.02em] text-slate-950 transition-colors duration-300 group-hover:text-indigo-700">
          {item.title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          {item.description}
        </p>
      </div>

      <div className="relative mt-auto flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold text-slate-500">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <Check className="h-3 w-3 stroke-[2.5]" />
        </span>

        Included with the marketplace
      </div>
    </motion.article>
  );
}

export default function WhyChoose() {
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] =
    useState("customer");

  const activeData = useMemo(
    () => TABS[activeTab],
    [activeTab]
  );

  const changeTabWithKeyboard = (event) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight"
    ) {
      return;
    }

    event.preventDefault();

    setActiveTab((current) =>
      current === "customer" ? "owner" : "customer"
    );
  };

  return (
    <section
      id="why-choose"
      className={[
        "relative isolate w-full overflow-hidden",
        "bg-gradient-to-b from-white via-slate-50/80 to-white",
        "px-4 py-12 sm:px-6 sm:py-14",
        "lg:px-8 lg:py-16",
      ].join(" ")}
    >
      <div className="pointer-events-none absolute -left-40 top-16 -z-10 h-96 w-96 rounded-full bg-indigo-100/65 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-sky-100/65 blur-[120px]" />

      <div className="mx-auto w-full max-w-[85rem]">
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
          className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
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
              Marketplace benefits
            </div>

            <h2
              className={[
                "mt-4 max-w-3xl text-2xl font-black",
                "leading-tight tracking-[-0.04em] text-slate-950",
                "sm:text-3xl lg:text-[42px]",
                "lg:leading-[1.14]",
              ].join(" ")}
            >
              Why choose the ThinkSync marketplace?
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              {activeData.description}
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-[0_8px_25px_rgba(15,23,42,0.05)]">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                Marketplace benefits
              </p>

              <p className="mt-1 text-sm font-extrabold text-slate-950">
                6 key advantages
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-emerald-600">
                Platform experience
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-emerald-800">
                <BadgeCheck className="h-4 w-4" />
                Built for both sides
              </p>
            </div>
          </div>
        </motion.div>

        <div
          role="tablist"
          aria-label="Marketplace user type"
          onKeyDown={changeTabWithKeyboard}
          className={[
            "no-scrollbar mt-8 flex gap-3 overflow-x-auto",
            "pb-2 lg:overflow-visible",
          ].join(" ")}
        >
          <TabButton
            id="customer-tab"
            controls="customer-panel"
            active={activeTab === "customer"}
            onClick={() => setActiveTab("customer")}
            label="Customer"
            badge="For workspace seekers"
            icon={BriefcaseBusiness}
          />

          <TabButton
            id="owner-tab"
            controls="owner-panel"
            active={activeTab === "owner"}
            onClick={() => setActiveTab("owner")}
            label="Space Owner"
            badge="For workspace partners"
            icon={Building2}
          />
        </div>

        <div
          className={[
            "mt-5 rounded-[28px] border border-slate-200/80",
            "bg-white/70 p-4",
            "shadow-[0_18px_55px_rgba(15,23,42,0.055)]",
            "backdrop-blur-xl sm:p-5 lg:p-6",
          ].join(" ")}
        >
          <div className="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-indigo-600">
                {activeData.eyebrow}
              </p>

              <h3 className="mt-1 text-xl font-black tracking-[-0.025em] text-slate-950 sm:text-2xl">
                Benefits for {activeData.label}
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeData.highlights.map((item) => (
                <span
                  key={item}
                  className={[
                    "inline-flex items-center gap-1.5 rounded-full",
                    "border border-slate-200 bg-white",
                    "px-3 py-1.5 text-[10px] font-bold",
                    "text-slate-600 shadow-sm sm:text-[11px]",
                  ].join(" ")}
                >
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              id={`${activeTab}-panel`}
              role="tabpanel"
              aria-labelledby={`${activeTab}-tab`}
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 10,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={
                reduceMotion
                  ? undefined
                  : {
                      opacity: 0,
                      y: -8,
                    }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.25,
                ease: "easeOut",
              }}
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {activeData.features.map(
                (item, index) => (
                  <FeatureCard
                    key={item.title}
                    item={item}
                    index={index}
                    reduceMotion={reduceMotion}
                  />
                )
              )}
            </motion.div>
          </AnimatePresence>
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