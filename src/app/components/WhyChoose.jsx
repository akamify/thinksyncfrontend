"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  CreditCard,
  Landmark,
  Settings2,
  Sparkles,
  ShieldCheck,
  LayoutGrid,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Zero brokerage fee",
    description:
      "Direct access to verified office spaces and workspace owners with transparent pricing and no hidden brokerage.",
    accent: "from-emerald-500 to-teal-500",
    chip: "Transparent",
  },
  {
    icon: Sparkles,
    title: "Quick turnaround time",
    description:
      "Fast onboarding, quick responses, and smooth execution so your workspace goes live without delays.",
    accent: "from-violet-500 to-fuchsia-500",
    chip: "Fast",
  },
  {
    icon: Settings2,
    title: "Software as a Service",
    description:
      "We provide SaaS-based workspace solutions that can be customized for your business workflow and operations.",
    accent: "from-sky-500 to-cyan-500",
    chip: "Custom SaaS",
  },
  {
    icon: Landmark,
    title: "Personal gateway & direct payments",
    description:
      "Use your own branded gateway and receive payments directly in your account with a smooth payment flow.",
    accent: "from-amber-500 to-orange-500",
    chip: "Payments",
  },
  {
    icon: BadgeCheck,
    title: "KYC handling support",
    description:
      "We help manage customer KYC collection and verification to make the onboarding process easier and faster.",
    accent: "from-rose-500 to-pink-500",
    chip: "Compliance",
  },

  {
    icon: CreditCard,
    title: "Best offers for your users",
    description:
      "We help you provide competitive offers, smarter pricing, and better visibility for your customers.",
    accent: "from-slate-700 to-slate-900",
    chip: "Growth",
  },
];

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

export default function WhyChoose() {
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
            ThinkSync is designed for modern workspace businesses. We provide a
            flexible SaaS platform, custom workflows, direct payment support,
            KYC handling, premium listings, and high-conversion booking features
            that help your business grow with less friction.
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {FEATURES.map((item, index) => (
            <FeatureCard key={item.title} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}