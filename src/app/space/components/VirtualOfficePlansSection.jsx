"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  CircleDollarSign,
  CheckCircle2,
  FileCheck2,
  Info,
  ReceiptText,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

import { formatCurrency } from "@/utils/workspaceExperience";
import { AnimatePresence, motion } from "framer-motion";

const CATEGORY_ORDER = [
  {
    key: "company_registration",
    label: "Company Registration",
    icon: FileCheck2,
  },
  {
    key: "gst_registration",
    label: "GST Registration",
    icon: ReceiptText,
  },
  {
    key: "business_address",
    label: "Business Address",
    icon: CircleDollarSign,
  },
];

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function normalizeKey(value = "") {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function prettifyLabel(value = "") {
  return String(value || "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getPlanMonthly(plan) {
  const monthly = Number(plan?.price?.monthly || 0);
  return Number.isFinite(monthly) ? monthly : 0;
}

function getPlanTotal(plan) {
  const total = Number(plan?.price?.total || 0);
  if (Number.isFinite(total) && total > 0) return total;

  const monthly = getPlanMonthly(plan);
  const duration = Number(plan?.durationMonths || 0);

  return monthly > 0 && duration > 0 ? monthly * duration : 0;
}

function getPlanSavings(plan, baseMonthly) {
  const duration = Number(plan?.durationMonths || 0);
  const baseline = Number(baseMonthly || 0) * duration;
  const total = getPlanTotal(plan);
  const savings = baseline - total;

  return Number.isFinite(savings) && savings > 0 ? savings : 0;
}

function sortPlans(plans = []) {
  return [...plans].sort((a, b) => {
    const da = Number(a?.durationMonths || 0);
    const db = Number(b?.durationMonths || 0);
    if (da !== db) return da - db;

    const ma = getPlanMonthly(a);
    const mb = getPlanMonthly(b);
    if (ma !== mb) return ma - mb;

    return new Date(b?.updatedAt || b?.createdAt || 0) - new Date(a?.updatedAt || a?.createdAt || 0);
  });
}

function getUniqueWhatYouGet(plans = []) {
  const items = plans.flatMap((plan) => (Array.isArray(plan?.whatYouGet) ? plan.whatYouGet : []));
  return Array.from(
    new Set(
      items
        .map((item) => String(item || "").trim())
        .filter(Boolean),
    ),
  );
}

function buildCategories(space) {
  const source = space?.virtualOfficePlans || {};

  return CATEGORY_ORDER.map((category) => {
    const plans = sortPlans(Array.isArray(source?.[category.key]) ? source[category.key] : []);

    const monthlyPrice = plans.reduce((min, plan) => {
      const monthly = getPlanMonthly(plan);
      if (monthly <= 0) return min;
      if (min <= 0) return monthly;
      return Math.min(min, monthly);
    }, 0);

    const currency =
      plans.find((plan) => plan?.price?.currency)?.price?.currency ||
      space?.priceBreakup?.currency ||
      "INR";

    return {
      ...category,
      plans,
      monthlyPrice,
      currency,
    };
  });
}

function TabButton({ category, isActive, onClick }) {
  const Icon = category.icon || BadgeCheck;
  const priceLabel =
    category.monthlyPrice > 0
      ? `From ${formatCurrency(category.monthlyPrice, category.currency)} / month`
      : "No plans available";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group w-full min-w-0 rounded-[22px] border px-4 py-4 text-left outline-none transition-all duration-300 sm:min-w-[190px] sm:flex-1",
        "backdrop-blur-md",
        "focus-visible:ring-2 focus-visible:ring-indigo-500/60",
        isActive
          ? "border-white/70 bg-white/75 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-indigo-100"
          : "border-slate-200/70 bg-white/50 hover:border-slate-300 hover:bg-white/70",
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300",
            isActive
              ? "border-indigo-100 bg-indigo-50 text-indigo-600"
              : "border-slate-100 bg-slate-50 text-slate-500",
          )}
        >
          <Icon className="h-4.5 w-4.5" />
        </div>

        <div className="min-w-0">
          <p
            className={cn(
              "text-sm font-medium leading-5 tracking-tight sm:truncate",
              isActive ? "text-slate-900" : "text-slate-700",
            )}
          >
            {category.label}
          </p>
          <p className="mt-1 text-xs text-slate-500">{priceLabel}</p>
        </div>
      </div>
    </button>
  );
}

function WhatYouGetAccordion({ items = [] }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/60 bg-white/55 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] backdrop-blur-md sm:p-3 md:p-4">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-[11px] font-medium text-indigo-700">
            <Info className="h-3.5 w-3.5" />
            Included
          </div>
          <h3 className="mt-3 text-lg font-medium tracking-tight text-slate-900 sm:text-xl">
            What you get
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Closed by default. Tap to view the inclusions for the selected category.
          </p>
        </div>

        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.length > 0 ? (
                items.map((item, idx) => (
                  <div
                    key={`${item}-${idx}`}
                    className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                    <span className="text-sm leading-6 text-slate-700">{item}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-500">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  No inclusions available for this category.
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function PlanCard({ plan, baseMonthly, isBestValue, onEnquire }) {
  const monthly = getPlanMonthly(plan);
  const total = getPlanTotal(plan);
  const duration = Number(plan?.durationMonths || 0);
  const currency = plan?.price?.currency || "INR";
  const savings = getPlanSavings(plan, baseMonthly);

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[22px] border bg-white shadow-[0_12px_40px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-300",
        "hover:-translate-y-0.5 hover:shadow-[0_18px_55px_rgba(15,23,42,0.08)]",
        isBestValue ? "border-indigo-200/80 ring-1 ring-indigo-100" : "border-slate-200/70",
      )}
    >
      {isBestValue ? (
        <div className="absolute left-0 top-0 z-10 max-w-[calc(100%-0.75rem)] rounded-br-2xl bg-slate-900 px-3 py-1.5">
          <span className="block truncate text-[10px] font-medium uppercase tracking-[0.16em] text-white">
            Best value plan
          </span>
        </div>
      ) : null}

      <div
        className={cn(
          "relative flex min-w-0 flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-7",
          isBestValue ? "pt-14 sm:pt-16" : "",
        )}
      >
        <div className="flex min-w-0 items-start gap-4 lg:min-w-[210px]">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300",
              isBestValue
                ? "border-indigo-100 bg-indigo-50 text-indigo-600"
                : "border-slate-100 bg-slate-50 text-slate-500",
            )}
          >
            <CalendarDays className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-lg font-medium tracking-tight text-slate-900 sm:text-xl">
              {duration} Months
            </h3>
            <p className="mt-1 text-sm text-slate-500">Flexible workspace plan</p>
            {plan?.title ? <p className="mt-1 text-xs text-slate-400">{plan.title}</p> : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:flex-1 lg:items-center lg:justify-center lg:gap-14">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-wide text-slate-400">
              Per month
            </p>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm font-medium text-slate-500">₹</span>
              <span className="text-[20px] font-medium tracking-tight text-slate-700">
                {monthly.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="relative">
            {savings > 0 ? (
              <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50/90 px-3 py-1 text-[11px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Save {formatCurrency(savings, currency)}
              </div>
            ) : null}

            <p className="text-[12px] font-medium uppercase tracking-wide text-slate-400">
              Total
            </p>
            <div className="mt-2 flex flex-wrap items-end gap-x-2 gap-y-1">
              <span className="text-[20px] font-medium tracking-tight text-slate-700">
                {formatCurrency(total, currency)}
              </span>
              <span className="text-xs text-slate-400">+ Taxes & fees</span>
            </div>
          </div>
        </div>

        <div className="w-full min-w-0 lg:w-auto">
          <button
            type="button"
            onClick={() => onEnquire?.(plan)}
            className={cn(
              "inline-flex h-12 w-full items-center justify-center rounded-2xl px-6 text-sm font-medium transition-all duration-200",
              "sm:w-auto sm:min-w-[170px]",
              isBestValue
                ? "bg-slate-900 text-white hover:bg-slate-800"
                : "border border-indigo-200 bg-white text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50",
            )}
          >
            <span>Enquiry Now</span>
            <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function VirtualOfficePlansSection({ space, onEnquire }) {
  const categories = useMemo(() => buildCategories(space), [space]);
  const [activeTab, setActiveTab] = useState(CATEGORY_ORDER[0].key);

  useEffect(() => {
    if (!categories.length) return;

    const exists = categories.some((category) => category.key === activeTab);
    if (!exists) setActiveTab(categories[0].key);
  }, [categories, activeTab]);

  const activeCategory =
    categories.find((category) => category.key === activeTab) || categories[0];

  const activePlans = activeCategory?.plans || [];

  const sharedWhatYouGet = useMemo(() => getUniqueWhatYouGet(activePlans), [activePlans]);

  const baseMonthly = useMemo(() => {
    if (!activePlans.length) return 0;
    return Math.max(...activePlans.map((plan) => getPlanMonthly(plan)));
  }, [activePlans]);

  const bestValuePlanId = useMemo(() => {
    let bestId = null;
    let bestSaving = 0;

    activePlans.forEach((plan) => {
      const saving = getPlanSavings(plan, baseMonthly);
      const id = plan?._id || plan?.title;
      if (saving > bestSaving) {
        bestSaving = saving;
        bestId = id;
      }
    });

    return bestId;
  }, [activePlans, baseMonthly]);

  if (!categories.length) return null;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-7 bg-white py-8 sm:py-10">
      <div className="overflow-hidden rounded-[32px] border border-white/60 bg-gradient-to-b from-white/70 to-slate-50/60 p-4 shadow-[0_18px_60px_rgba(15,23,42,0.04)] backdrop-blur-md sm:p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-indigo-600">
              Solutions
            </p>
            <h2 className="mt-2 text-2xl font-medium tracking-tight text-slate-900 sm:text-3xl">
              Virtual Office Plans
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-[15px]">
              Choose a plan below to view exact inclusions, real pricing, and savings before
              sending an enquiry.
            </p>
          </div>

          {categories.length > 1 ? (
            <button
              type="button"
              className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white hover:text-indigo-600 md:inline-flex"
            >
              <BadgeCheck className="h-4 w-4 text-indigo-500" />
              Compare solutions
            </button>
          ) : null}
        </div>

        <div className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:overflow-x-auto sm:pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => (
              <TabButton
                key={category.key}
                category={category}
                isActive={activeTab === category.key}
                onClick={() => setActiveTab(category.key)}
              />
            ))}
          </div>
        </div>
      </div>

      <WhatYouGetAccordion items={sharedWhatYouGet} />


      <div className="space-y-4 pt-1 sm:space-y-5">
        {activePlans.length > 0 ? (
          activePlans.map((plan) => (
            <PlanCard
              key={plan._id || plan.title}
              plan={plan}
              baseMonthly={baseMonthly}
              isBestValue={(plan._id || plan.title) === bestValuePlanId}
              onEnquire={onEnquire}
            />
          ))
        ) : (
          <div className="rounded-[28px] border border-white/60 bg-white/55 p-8 text-center shadow-[0_12px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl">
            <CircleAlert className="mx-auto h-10 w-10 text-slate-400" />
            <h4 className="mt-3 text-base font-semibold text-slate-900">
              No plans available for {activeCategory?.label || "this category"}
            </h4>
            <p className="mt-2 text-sm text-slate-500">
              Add plans in the admin panel and they will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}