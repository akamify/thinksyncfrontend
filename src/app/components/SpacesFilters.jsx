"use client";

import React from "react";
import { Filter, RotateCcw, ChevronDown, Search } from "lucide-react";

const SORT_OPTIONS = [
  { value: "popularity", label: "Popularity" },
  { value: "newest", label: "Newest" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
  { value: "rating", label: "Rating" },
];

export default function SpacesFilters({
  value,
  onChange,
  resultCount = 0,
  title = "Filters",
}) {
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            <Filter className="h-4 w-4" />
            {title}
          </div>
          <h3 className="mt-1 text-sm font-medium text-slate-700">
            Showing {resultCount} results
          </h3>
        </div>

        <button
          type="button"
          onClick={() =>
            onChange({
              sort: "popularity",
              featuredOnly: false,
              search: "",
            })
          }
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_160px_140px]">
        <label className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            placeholder="Search workspace..."
            value={value.search || ""}
            onChange={(e) => set({ search: e.target.value })}
            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
          />
        </label>

        <div className="relative">
          <select
            value={value.sort}
            onChange={(e) => set({ sort: e.target.value })}
            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort by {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        </div>

        <button
          type="button"
          onClick={() => set({ featuredOnly: !value.featuredOnly })}
          className={[
            "h-11 rounded-xl border px-4 text-sm font-semibold transition",
            value.featuredOnly
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
          ].join(" ")}
        >
          Featured only
        </button>

        <div className="hidden lg:block" />
      </div>
    </div>
  );
}