"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, CircleDollarSign, FileCheck2, ReceiptText } from "lucide-react";

import { formatCurrency, getVirtualOfficeCategories } from "@/utils/workspaceExperience";

const TAB_ICONS = {
  gst_registration: ReceiptText,
  company_registration: FileCheck2,
  business_address: CircleDollarSign,
};

export default function VirtualOfficePlansSection({
  space,
  onEnquire,
}) {
  const categories = useMemo(() => getVirtualOfficeCategories(space), [space]);
  const [activeTab, setActiveTab] = useState(categories[0]?.key || "gst_registration");
  const activeCategory = categories.find((category) => category.key === activeTab) || categories[0];

  if (!categories.length) return null;

  return (
    <section className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
          Virtual Office Plans
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Compare monthly plan categories
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Tabs are mapped directly from the backend `virtualOfficePlans` response so each category keeps its own monthly price, total price, duration, inclusions, features, and popular state.
        </p>
      </div>

      <div className="overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex gap-3">
          {categories.map((category) => {
            const Icon = TAB_ICONS[category.key] || BadgeCheck;
            const isActive = activeTab === category.key;

            return (
              <button
                key={category.key}
                type="button"
                onClick={() => setActiveTab(category.key)}
                className={[
                  "min-w-fit rounded-2xl border px-4 py-3 text-left transition",
                  isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                ].join(" ")}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-semibold">{category.label}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatCurrency(category.monthlyPrice)} / month
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {(activeCategory?.plans || []).map((plan) => (
          <article
            key={plan._id || plan.title}
            className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {activeCategory.label}
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                  {plan?.title || activeCategory.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {plan?.durationMonths || activeCategory.durationMonths || 0} month plan
                </p>
              </div>

              {plan?.popular ? (
                <div className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                  Popular
                </div>
              ) : null}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Monthly price
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {formatCurrency(plan?.price?.monthly || 0, plan?.price?.currency || "INR")}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Total price
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {formatCurrency(plan?.price?.total || 0, plan?.price?.currency || "INR")}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Duration
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {plan?.durationMonths || 0} months
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">Inclusions</p>
                <div className="mt-3 space-y-2">
                  {(plan?.inclusions || []).map((item) => (
                    <div key={item} className="flex gap-2 text-sm text-slate-600">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900">Features</p>
                <div className="mt-3 space-y-2">
                  {(plan?.features || []).map((item) => (
                    <div key={item} className="flex gap-2 text-sm text-slate-600">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onEnquire?.(plan)}
                className="inline-flex h-12 items-center justify-center rounded-2xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                Get Quote
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
