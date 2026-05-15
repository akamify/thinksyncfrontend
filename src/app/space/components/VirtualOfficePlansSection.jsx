'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  CircleDollarSign,
  FileCheck2,
  ReceiptText,
  ArrowRight,
  Info,
  CheckCircle2,
} from 'lucide-react';

import { formatCurrency, getVirtualOfficeCategories } from '@/utils/workspaceExperience';

const TAB_ICONS = {
  gst_registration: ReceiptText,
  company_registration: FileCheck2,
  business_address: CircleDollarSign,
};

function getPlanSavings(plan, baseMonthly) {
  const total = Number(plan?.price?.total || 0);
  const duration = Number(plan?.durationMonths || 0);
  const baseline = Number(baseMonthly || 0) * duration;
  const savings = baseline - total;
  return Number.isFinite(savings) && savings > 0 ? savings : 0;
}

function getSharedWhatYouGet(activeCategory) {
  const firstPlan = activeCategory?.plans?.[0];
  return firstPlan?.whatYouGet?.length ? firstPlan.whatYouGet : [];
}

function TabButton({ category, isActive, onClick }) {
  const Icon = TAB_ICONS[category.key] || BadgeCheck;

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'group w-full min-w-0 rounded-[22px] border px-4 py-4 text-left outline-none transition-all duration-300 sm:min-w-[190px] sm:flex-1',
        'backdrop-blur-md',
        'focus-visible:ring-2 focus-visible:ring-indigo-500/60',
        isActive
          ? 'border-white/70 bg-white/75 shadow-[0_12px_30px_rgba(15,23,42,0.08)] ring-1 ring-indigo-100'
          : 'border-slate-200/70 bg-white/50 hover:border-slate-300 hover:bg-white/70',
      ].join(' ')}
    >
      <div className="flex items-center gap-3">
        <div
          className={[
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300',
            isActive
              ? 'border-indigo-100 bg-indigo-50 text-indigo-600'
              : 'border-slate-100 bg-slate-50 text-slate-500',
          ].join(' ')}
        >
          <Icon className="h-4.5 w-4.5" />
        </div>

        <div className="min-w-0">
          <p
            className={[
              'text-sm font-medium leading-5 tracking-tight sm:truncate',
              isActive ? 'text-slate-900' : 'text-slate-700',
            ].join(' ')}
          >
            {category.label}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            From {formatCurrency(category.monthlyPrice || 0)} / month
          </p>
        </div>
      </div>
    </button>
  );
}

function SharedInfoCard({ title, items }) {
  if (!items?.length) return null;

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/60 bg-white/55 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] backdrop-blur-md sm:p-6 md:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-[11px] font-medium text-indigo-700">
            <Info className="h-3.5 w-3.5" />
            Shared for this category
          </div>
          <h3 className="mt-3 text-lg font-medium tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            The inclusions are shown once here so the pricing cards stay clean and easy to scan.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.slice(0, 8).map((item, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm transition-all duration-200 hover:shadow-md"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
            <span className="text-sm leading-6 text-slate-700">{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlanCard({ plan, baseMonthly, isBestValue, onEnquire }) {
  const monthly = Number(plan?.price?.monthly || 0);
  const total = Number(plan?.price?.total || 0);
  const duration = Number(plan?.durationMonths || 0);
  const currency = plan?.price?.currency || 'INR';
  const savings = getPlanSavings(plan, baseMonthly);

  return (
    <article
      className={[
        'group relative overflow-hidden rounded-[5px] border bg-white shadow-[0_12px_40px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-300',
        'hover:-translate-y-0.5 hover:shadow-[0_18px_55px_rgba(15,23,42,0.08)]',
        isBestValue ? 'border-indigo-200/80 ring-1 ring-indigo-100' : 'border-slate-200/70',
      ].join(' ')}
    >
      {isBestValue && (
        <div className="absolute left-0 top-0 z-10 max-w-[calc(100%-0.75rem)] rounded-br-2xl bg-slate-900 px-3 py-1.5 sm:max-w-[calc(100%-1rem)] sm:px-4 sm:py-2">
          <span className="block truncate text-[9px] font-medium uppercase tracking-[0.16em] text-white sm:text-[10px] sm:tracking-[0.18em]">
            Best value plan
          </span>
        </div>
      )}

      {isBestValue && (
        <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-indigo-100/50 blur-3xl" />
      )}

      <div
        className={[
          'relative flex min-w-0 flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-7',
          isBestValue ? 'pt-14 sm:pt-16' : '',
        ].join(' ')}
      >
        <div className="flex min-w-0 items-start gap-4 lg:min-w-[210px]">
          <div
            className={[
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300',
              isBestValue
                ? 'border-indigo-100 bg-indigo-50 text-indigo-600'
                : 'border-slate-100 bg-slate-50 text-slate-500',
            ].join(' ')}
          >
            <CalendarDays className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-lg font-medium tracking-tight text-slate-900 sm:text-xl">
              {duration} Months
            </h3>
            <p className="mt-1 text-sm text-slate-500">Flexible workspace plan</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:flex-1 lg:items-center lg:justify-center lg:gap-14">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-wide text-slate-400">
              Per month
            </p>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm font-medium text-slate-500">₹</span>
              <span className="text-1xl font-medium tracking-tight text-slate-700 sm:text-[20px]">
                {monthly.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div>
            {savings > 0 && (
              <div className="flex absolute mb-2 items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50/90 px-3 py-1 text-[11px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Save {formatCurrency(savings, currency)}
              </div>
            )}

            <p className="text-[12px] font-medium uppercase tracking-wide text-slate-400">Total</p>
            <div className="mt-2 flex flex-wrap items-end gap-x-2 gap-y-1">
              <span className="text-1xl font-medium tracking-tight text-slate-700 sm:text-[20px]">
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
            className={[
              'inline-flex h-12 w-full items-center justify-center rounded-2xl px-6 text-sm font-medium transition-all duration-200',
              'sm:w-auto sm:min-w-[170px]',
              isBestValue
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'border border-indigo-200 bg-white text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50',
            ].join(' ')}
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
  const categories = useMemo(() => getVirtualOfficeCategories(space), [space]);
  const [activeTab, setActiveTab] = useState(categories[0]?.key || 'gst_registration');

  useEffect(() => {
    if (!categories.length) return;
    const exists = categories.some((category) => category.key === activeTab);
    if (!exists) setActiveTab(categories[0].key);
  }, [categories, activeTab]);

  const activeCategory = categories.find((category) => category.key === activeTab) || categories[0];

  const sharedWhatYouGet = getSharedWhatYouGet(activeCategory);

  const baseMonthly = useMemo(() => {
    const plans = activeCategory?.plans || [];
    if (!plans.length) return 0;
    return Math.max(...plans.map((plan) => Number(plan?.price?.monthly || 0)));
  }, [activeCategory]);

  const bestValuePlanId = useMemo(() => {
    const plans = activeCategory?.plans || [];
    let bestId = null;
    let bestSaving = 0;

    plans.forEach((plan) => {
      const saving = getPlanSavings(plan, baseMonthly);
      const id = plan?._id || plan?.title;
      if (saving > bestSaving) {
        bestSaving = saving;
        bestId = id;
      }
    });

    return bestId;
  }, [activeCategory, baseMonthly]);

  if (!categories.length) return null;

  return (
    <section className="mx-auto bg-white w-full max-w-6xl space-y-7 py-8 sm:py-10">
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
              Choose a plan below to view standard inclusions, estimated costs, and savings before
              sending an enquiry.
            </p>
          </div>

          {categories.length > 1 && (
            <button
              type="button"
              className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white hover:text-indigo-600 md:inline-flex"
            >
              <BadgeCheck className="h-4 w-4 text-indigo-500" />
              Compare solutions
            </button>
          )}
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

      <SharedInfoCard title="What you get" items={sharedWhatYouGet} />

      <div className="space-y-4 pt-1 sm:space-y-5">
        {(activeCategory?.plans || []).map((plan) => (
          <PlanCard
            key={plan._id || plan.title}
            plan={plan}
            baseMonthly={baseMonthly}
            isBestValue={(plan._id || plan.title) === bestValuePlanId}
            onEnquire={onEnquire}
          />
        ))}
      </div>
    </section>
  );
}
