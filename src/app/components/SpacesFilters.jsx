"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";

const SORT_OPTIONS = [
  { value: "popularity", label: "Popularity" },
  { value: "distance", label: "Nearest" },
  { value: "newest", label: "Newest" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
  { value: "rating", label: "Rating" },
];

const SPACE_TYPE_OPTIONS = [
  { value: "all", label: "All space types" },
  { value: "cowork_space", label: "Coworking" },
  { value: "private_office", label: "Private Office" },
  { value: "managed_office", label: "Managed Office" },
  { value: "virtual_office", label: "Virtual Office" },
  { value: "event_space", label: "Event Space" },
];

const LISTING_MODE_OPTIONS = [
  { value: "all", label: "All modes" },
  { value: "long-term", label: "Long-term" },
  { value: "short-term", label: "Short-term / flexi" },
];

// Compact Field Wrapper
function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

// Sleek Select Input
function SelectField({ value, onChange, options }) {
  return (
    <div className="relative">
      <select
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        className="h-[38px] w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-[13px] font-medium text-slate-700 outline-none transition focus:border-orange-400 focus:ring-1 focus:ring-orange-200"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

function FiltersContent({ value, onChange, defaults, cities }) {
  const set = (patch) => onChange({ ...value, ...patch });

  const activeCount = useMemo(() => {
    let count = 0;
    if (value.search) count += 1;
    if (value.featuredOnly) count += 1;
    if (value.city && value.city !== defaults.city) count += 1;
    if (value.spaceType && value.spaceType !== defaults.spaceType) count += 1;
    if (value.listingMode && value.listingMode !== defaults.listingMode) count += 1;
    if (value.sort && value.sort !== defaults.sort) count += 1;
    return count;
  }, [
    defaults.city,
    defaults.listingMode,
    defaults.sort,
    defaults.spaceType,
    value,
  ]);

  return (
    <div className="flex w-full flex-col">
      {/* Mobile Top Bar (Hidden on Desktop) */}
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4 xl:hidden">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          {activeCount} active
        </div>

        <button
          type="button"
          onClick={() => onChange(defaults)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Main Filter Grid (Single Line on Desktop) */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:gap-2">
        <Field label="Search" className="flex-[1.5] min-w-[200px]">
          <div className="flex h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 transition focus-within:border-orange-400 focus-within:ring-1 focus-within:ring-orange-200">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={value.search || ""}
              onChange={(event) => set({ search: event.target.value })}
              placeholder="Search by name or location"
              className="w-full bg-transparent text-[13px] font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
          </div>
        </Field>

        <Field label="City" className="flex-1 min-w-[120px]">
          <SelectField
            value={value.city}
            onChange={(nextValue) => set({ city: nextValue })}
            options={cities}
          />
        </Field>

        <Field label="Space Type" className="flex-1 min-w-[130px]">
          <SelectField
            value={value.spaceType}
            onChange={(nextValue) => set({ spaceType: nextValue })}
            options={SPACE_TYPE_OPTIONS}
          />
        </Field>

        <Field label="Listing Mode" className="flex-1 min-w-[130px]">
          <SelectField
            value={value.listingMode}
            onChange={(nextValue) => set({ listingMode: nextValue })}
            options={LISTING_MODE_OPTIONS}
          />
        </Field>

        <Field label="Sort" className="flex-1 min-w-[120px]">
          <SelectField
            value={value.sort}
            onChange={(nextValue) => set({ sort: nextValue })}
            options={SORT_OPTIONS}
          />
        </Field>

        {/* Toggles and Actions aligned horizontally on Desktop */}
        <div className="mt-2 flex items-center gap-2 xl:mt-0">
          <button
            type="button"
            onClick={() => set({ featuredOnly: !value.featuredOnly })}
            className={[
              "flex h-[38px] w-full items-center justify-between gap-3 rounded-lg border px-3 transition xl:w-auto",
              value.featuredOnly
                ? "border-orange-300 bg-orange-50 text-orange-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            <div className="flex items-center gap-1.5">
              <Star
                className={`h-4 w-4 ${
                  value.featuredOnly ? "fill-orange-500 text-orange-500" : ""
                }`}
              />
              <span className="whitespace-nowrap text-[13px] font-medium">
                Featured
              </span>
            </div>

            {/* Compact Toggle Visual */}
            <div
              className={`relative h-[20px] w-[34px] rounded-full transition-colors ${
                value.featuredOnly ? "bg-orange-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-[2px] h-[16px] w-[16px] rounded-full bg-white transition-all ${
                  value.featuredOnly ? "left-[16px]" : "left-[2px]"
                }`}
              />
            </div>
          </button>

          {/* Desktop Reset Button (with inline active count badge) */}
          <button
            type="button"
            onClick={() => onChange(defaults)}
            title="Reset filters"
            className="hidden h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100 xl:flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
            {activeCount > 0 && (
              <span className="ml-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-slate-800 px-1 text-[10px] text-white">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SpacesFilters({
  value,
  onChange,
  defaults,
  resultCount = 0,
  cities = [],
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Trigger Button */}
      <div className="xl:hidden">
        <div className="flex items-center justify-between gap-3 rounded-[20px] border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
              Browse
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-slate-900">
              {resultCount} results available
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-4 text-[13px] font-medium text-white shadow-sm"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>
      </div>

      {/* Desktop Filter Bar Container (Sleek, Single-Line Box) */}
      <div className="hidden xl:block">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <FiltersContent
            value={value}
            onChange={onChange}
            defaults={defaults}
            cities={cities}
          />
        </div>
      </div>

      {/* Mobile Bottom Sheet Modal */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[1500] xl:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity"
          />

          <div className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-hidden rounded-t-[28px] bg-slate-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Filters
                </p>
                <h3 className="text-lg font-semibold text-slate-900">
                  Refine listings
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[calc(88dvh-76px)] overflow-y-auto px-5 py-5">
              <FiltersContent
                value={value}
                onChange={onChange}
                defaults={defaults}
                cities={cities}
              />

              <div className="mt-6 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="h-[44px] w-full rounded-xl bg-slate-900 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800"
                >
                  Show {resultCount} workspace{resultCount === 1 ? "" : "s"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
