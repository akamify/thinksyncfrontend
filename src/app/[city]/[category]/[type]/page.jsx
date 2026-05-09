"use client";

import React, { use, useMemo, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import SpaceCard from "@/app/components/SpaceCard";
import SpacesFilters from "@/app/components/SpacesFilters";
import EnquiryCard from "../../../space/components/EnquiryCard";
import { fetchSpaces } from "@/lib/api";
import { MapPin, PhoneCall, ShieldCheck, BadgeCheck, X } from "lucide-react";

function formatCityName(city = "") {
  return city
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getSpaceTypeFromSlug(type = "") {
  if (!type) return null;

  const t = type.toLowerCase();

  if (t.includes("coworking")) return "coworking";
  if (t.includes("managed-office")) return "managed_office";
  if (t.includes("private-office")) return "private_office";
  if (t.includes("virtual")) return "virtual_office";
  if (t.includes("meeting")) return "meeting_room";
  if (t.includes("event")) return "event_space";
  if (t.includes("day")) return "coworking";

  return null;
}

function getListingModeFromCategory(category = "") {
  const c = category.toLowerCase();
  if (c === "dedicated") return "longTerm";
  if (c === "flexi") return "shortTerm";
  return null;
}

function MobileEnquiryBar({ onClick }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 xl:hidden">
      <div className="border-t border-slate-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur">
        <button
          type="button"
          onClick={onClick}
          className="flex h-12 w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          Enquiry
        </button>
      </div>
    </div>
  );
}

function QuickLeadModal({ open, onClose, cityLabel, typeLabel }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    requirement: "",
  });

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    // wire this to your lead API later
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/40 p-3 xl:hidden">
      <div className="w-full rounded-t-[28px] bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Quick enquiry
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              Get callback for {typeLabel}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {cityLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            className="h-12 w-full rounded-xl border border-slate-200 px-4 outline-none"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone number"
            className="h-12 w-full rounded-xl border border-slate-200 px-4 outline-none"
          />
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            className="h-12 w-full rounded-xl border border-slate-200 px-4 outline-none"
          />
          <textarea
            value={form.requirement}
            onChange={(e) => setForm({ ...form, requirement: e.target.value })}
            placeholder="Your requirement"
            rows={4}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
          />

          <button
            type="submit"
            className="h-12 w-full rounded-xl bg-indigo-600 text-sm font-semibold text-white"
          >
            Request callback
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ListingPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { city, category, type } = resolvedParams;

  const cityLabel = formatCityName(city);
  const spaceType = getSpaceTypeFromSlug(type);

  const routeMode = useMemo(() => {
    return {
      longTerm: getListingModeFromCategory(category) === "longTerm",
      shortTerm: getListingModeFromCategory(category) === "shortTerm",
    };
  }, [category]);

  const [filters, setFilters] = useState({
    sort: "popularity",
    featuredOnly: false,
    search: "",
  });

  const [mobileEnquiryOpen, setMobileEnquiryOpen] = useState(false);

  const queryFilters = useMemo(
    () => ({
      city,
      spaceType,
      longTerm: routeMode.longTerm,
      shortTerm: routeMode.shortTerm,
      featuredOnly: filters.featuredOnly,
      sort: filters.sort,
      search: filters.search,
    }),
    [
      city,
      spaceType,
      routeMode.longTerm,
      routeMode.shortTerm,
      filters.featuredOnly,
      filters.sort,
      filters.search,
    ],
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ["spaces", queryFilters],
    queryFn: fetchSpaces,
    placeholderData: keepPreviousData,
  });

  const spaces = data || [];
  const typeLabel = type?.replace(/-/g, " ") || "spaces";

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <div className="mb-4 text-sm text-slate-500">
          Home <span className="px-2">›</span>{" "}
          {type?.includes("virtual") ? "Virtual Office" : "Coworking Space"}{" "}
          <span className="px-2">›</span> {cityLabel}
        </div>

        <div className="mb-6 flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {type?.includes("virtual")
              ? `Virtual Office in ${cityLabel}`
              : type?.includes("private")
                ? `Office Space in ${cityLabel}`
                : `Coworking Spaces in ${cityLabel}`}
          </h1>
          <p className="text-slate-500">
            Showing {spaces.length} results for {typeLabel} in {cityLabel}
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
          <section className="min-w-0">
            <div className="sticky top-[72px] z-30 bg-slate-50 pb-4">
              <SpacesFilters
                value={filters}
                onChange={setFilters}
                resultCount={spaces.length}
              />
            </div>

            <div className="space-y-5 xl:max-h-[calc(100dvh-240px)] xl:overflow-y-auto xl:pr-2">
              {isLoading ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-slate-500">
                  Loading spaces...
                </div>
              ) : isError ? (
                <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-700">
                  Error loading spaces
                </div>
              ) : spaces.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-slate-500">
                  No spaces found.
                </div>
              ) : (
                spaces.map((space) => (
                  <SpaceCard key={space._id} listing={space} />
                ))
              )}
            </div>
          </section>

          <aside className="hidden xl:block xl:sticky xl:top-[84px] xl:self-start">
            <EnquiryCard
              cityLabel={cityLabel}
              mobile={false}
              space={spaces?.[0] || null}
              onEnquire={() => router.push(`/contact?city=${city}`)}
              onSiteVisit={() => router.push(`/contact?city=${city}&action=site-visit`)}
            />
          </aside>
        </div>
      </main>

      <MobileEnquiryBar onClick={() => setMobileEnquiryOpen(true)} />
      <QuickLeadModal
        open={mobileEnquiryOpen}
        onClose={() => setMobileEnquiryOpen(false)}
        cityLabel={cityLabel}
        typeLabel={typeLabel}
      />
    </div>
  );
}