"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Headphones,
  Handshake,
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
    description:
      "Find verified workspaces, better offers, and flexible booking options with a fast, simple marketplace experience.",
    features: [
      {
        icon: ShieldCheck,
        title: "Verified spaces",
        description:
          "Browse trusted listings with clear details, transparent pricing, and no hidden surprises.",
        accent: "from-emerald-500 to-teal-500",
        chip: "Trusted",
      },
      {
        icon: Sparkles,
        title: "Best offers",
        description:
          "Get competitive pricing and marketplace deals designed to give customers better value.",
        accent: "from-violet-500 to-fuchsia-500",
        chip: "Offers",
      },
      {
        icon: Clock3,
        title: "Fast booking",
        description:
          "Reserve a workspace quickly with a smooth flow that reduces friction and saves time.",
        accent: "from-sky-500 to-cyan-500",
        chip: "Fast",
      },
      {
        icon: CalendarDays,
        title: "Flexible booking plans",
        description:
          "Choose hourly, daily, weekly, or monthly booking based on your business needs.",
        accent: "from-amber-500 to-orange-500",
        chip: "Flexible",
      },
      {
        icon: LayoutGrid,
        title: "All workspace types",
        description:
          "Explore virtual office, private office, coworking, managed office, and long-term leasing.",
        accent: "from-rose-500 to-pink-500",
        chip: "Choice",
      },
      {
        icon: Headphones,
        title: "Easy support",
        description:
          "Get help when needed with a simple booking experience and customer-first support.",
        accent: "from-slate-700 to-slate-900",
        chip: "Support",
      },
    ],
  },
  owner: {
    label: "Space Owner",
    badge: "For workspace partners",
    description:
      "Grow your workspace business with more visibility, better leads, and a smoother onboarding flow.",
    features: [
      {
        icon: Users,
        title: "More customer reach",
        description:
          "Your workspace gets discovered by more people actively searching in your city and area.",
        accent: "from-emerald-500 to-teal-500",
        chip: "Reach",
      },
      {
        icon: TrendingUp,
        title: "Better occupancy",
        description:
          "Turn empty seats and cabins into bookings with marketplace demand and stronger visibility.",
        accent: "from-violet-500 to-fuchsia-500",
        chip: "Growth",
      },
      {
        icon: HousePlus,
        title: "Easy onboarding",
        description:
          "List your coworking space, private office, or managed office with a smooth setup flow.",
        accent: "from-sky-500 to-cyan-500",
        chip: "Simple",
      },
      {
        icon: Wallet,
        title: "Improve revenue",
        description:
          "Use the platform to increase bookings, improve conversion, and grow your workspace business.",
        accent: "from-amber-500 to-orange-500",
        chip: "Revenue",
      },
      {
        icon: MapPin,
        title: "Location visibility",
        description:
          "Get discovered by customers searching by city, micro-market, and workspace type.",
        accent: "from-rose-500 to-pink-500",
        chip: "Local",
      },
      {
        icon: Handshake,
        title: "Marketplace partnership",
        description:
          "Build long-term demand through a professional marketplace designed for workspace owners.",
        accent: "from-slate-700 to-slate-900",
        chip: "Partner",
      },
    ],
  },
};

function FeatureCard({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-[1.6rem] border border-white/60 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
      />

      <div className="flex items-start gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-lg shadow-black/10`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            {item.chip}
          </div>

          <h3 className="text-lg font-semibold tracking-tight text-slate-900">
            {item.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {item.description}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-700 transition-colors group-hover:text-slate-950">
        Learn more
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    </motion.div>
  );
}

function TabButton({ active, onClick, label, badge, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex min-w-[180px] items-center justify-between rounded-full border px-4 py-3 text-left transition-all duration-300 sm:min-w-[220px]",
        active
          ? "border-slate-950 bg-slate-950 text-white shadow-xl shadow-slate-950/15"
          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
      ].join(" ")}
    >
      <div className="flex items-center gap-3">
        <div
          className={[
            "flex h-10 w-10 items-center justify-center rounded-full transition",
            active ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div>
          <div className="text-sm font-semibold sm:text-[15px]">{label}</div>
          <div
            className={[
              "mt-0.5 text-xs",
              active ? "text-slate-300" : "text-slate-500",
            ].join(" ")}
          >
            {badge}
          </div>
        </div>
      </div>

      <div
        className={[
          "ml-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]",
          active ? "bg-white/10 text-slate-100" : "bg-slate-100 text-slate-500",
        ].join(" ")}
      >
        {active ? "Active" : "Switch"}
      </div>
    </button>
  );
}

export default function WhyChoose() {
  const [activeTab, setActiveTab] = useState("customer");
  const activeData = useMemo(() => TABS[activeTab], [activeTab]);

  return (
    <section className="relative w-full overflow-hidden bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.08),transparent_35%),linear-gradient(to_bottom,#f8fafc,#f3f4f6)] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="absolute inset-0 -z-0 opacity-[0.35]">
        <div className="absolute left-10 top-12 h-40 w-40 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="absolute right-12 top-24 h-56 w-56 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 h-48 w-48 rounded-full bg-amber-300/15 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mb-10 max-w-3xl"
        >
          <div className="mb-4 inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600 shadow-sm backdrop-blur">
            ThinkSync Platform
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
            Why choose ThinkSync?
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base lg:max-w-3xl">
            {activeData.description}
          </p>
        </motion.div>

        <div className="mb-6 flex flex-wrap gap-3">
          <TabButton
            active={activeTab === "customer"}
            onClick={() => setActiveTab("customer")}
            label="Customer"
            badge="For workspace seekers"
            icon={BriefcaseBusiness}
          />
          <TabButton
            active={activeTab === "owner"}
            onClick={() => setActiveTab("owner")}
            label="Space Owner"
            badge="For workspace partners"
            icon={Building2}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            {activeData.features.map((item, index) => (
              <FeatureCard key={item.title} item={item} index={index} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}