"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, CalendarDays, RefreshCcw, Search, SlidersHorizontal } from "lucide-react";
import CompareTray from "@/app/components/CompareTray";
import ShortlistToast from "@/app/components/ShortlistToast";
import SpaceCard from "@/app/components/SpaceCard";
import { getMySavedSpaces, removeSavedSpace } from "@/lib/api";
import { useSpaceStore } from "@/store/useSpaceStore";
import {
  canCompareTogether,
  getComparablePrice,
  getInventoryCategory,
  getInventoryCategoryLabel,
  getLocationLabel,
  isPhysicalVisitEligible,
} from "@/utils/workspaceExperience";

function uniqueOptions(items, selector) {
  return [
    ...new Set(
      items
        .map(selector)
        .map((value) => String(value || "").trim())
        .filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b));
}

function EmptyState() {
  return (
    <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-12 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Bookmark className="h-7 w-7" />
      </div>
      <h2 className="mt-5 text-2xl font-black text-slate-950">No saved spaces yet</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
        Shortlist spaces from marketplace listings and they will appear here for comparison and tour scheduling.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex bg-[#2F2DBF] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2624a8]"
      >
        Browse Spaces
      </Link>
    </div>
  );
}

export default function SavedSpacesList() {
  const [filters, setFilters] = useState({
    q: "",
    city: "all",
    category: "all",
    location: "all",
    price: "all",
    availability: "all",
  });
  const [toast, setToast] = useState(null);

  const compareItems = useSpaceStore((state) => state.compareItems);
  const addCompareItem = useSpaceStore((state) => state.addCompareItem);
  const removeCompareItem = useSpaceStore((state) => state.removeCompareItem);
  const clearCompareItems = useSpaceStore((state) => state.clearCompareItems);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["dashboard-saved-spaces"],
    queryFn: () => getMySavedSpaces(),
    staleTime: 1000 * 30,
  });

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const records = Array.isArray(data?.data) ? data.data : [];
  const spaces = records.map((record) => record?.listing).filter(Boolean);

  const savedByListingId = useMemo(() => {
    const map = new Map();
    records.forEach((record) => {
      const id = String(record?.listing?._id || record?.listingId || "");
      if (id) map.set(id, record);
    });
    return map;
  }, [records]);

  const cityOptions = useMemo(
    () => uniqueOptions(spaces, (space) => space?.location?.cityName),
    [spaces]
  );
  const categoryOptions = useMemo(
    () => uniqueOptions(spaces, (space) => getInventoryCategory(space)),
    [spaces]
  );
  const locationOptions = useMemo(
    () => uniqueOptions(spaces, (space) => getLocationLabel(space)),
    [spaces]
  );

  const compareIdSet = useMemo(
    () => new Set(compareItems.map((item) => String(item?._id || item?.id))),
    [compareItems]
  );
  const compareCategory = compareItems[0] ? getInventoryCategory(compareItems[0]) : null;

  const filteredSpaces = useMemo(() => {
    const query = filters.q.trim().toLowerCase();

    return spaces
      .filter((space) => {
        const matchesSearch =
          !query ||
          [
            space?.name,
            getLocationLabel(space),
            getInventoryCategoryLabel(space),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query);

        const matchesCity =
          filters.city === "all" || space?.location?.cityName === filters.city;
        const matchesCategory =
          filters.category === "all" || getInventoryCategory(space) === filters.category;
        const matchesLocation =
          filters.location === "all" || getLocationLabel(space) === filters.location;
        const price = getComparablePrice(space);
        const matchesPrice =
          filters.price === "all" ||
          (filters.price === "under_10000" && price <= 10000) ||
          (filters.price === "10000_25000" && price > 10000 && price <= 25000) ||
          (filters.price === "above_25000" && price > 25000);
        const matchesAvailability =
          filters.availability === "all" ||
          (filters.availability === "tour" && isPhysicalVisitEligible(space)) ||
          (filters.availability === "quote" && !isPhysicalVisitEligible(space));

        return (
          matchesSearch &&
          matchesCity &&
          matchesCategory &&
          matchesLocation &&
          matchesPrice &&
          matchesAvailability
        );
      })
      .sort((a, b) => String(b?.updatedAt || "").localeCompare(String(a?.updatedAt || "")));
  }, [filters, spaces]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleRemoveSaved = async (space) => {
    const record = savedByListingId.get(String(space?._id || space?.id));
    if (!record) return;

    try {
      await removeSavedSpace(record._id);
      await refetch();
      setToast({
        title: "Removed from My Shortlist",
        message: "Workspace has been removed from Saved Spaces.",
      });
    } catch (error) {
      setToast({
        title: "Could not remove saved space",
        message: error?.response?.data?.message || error?.message || "Please try again.",
      });
    }
  };

  const handleToggleCompare = (space) => {
    const id = String(space?._id || space?.id || "");
    if (!id) return;

    if (compareIdSet.has(id)) {
      removeCompareItem(id);
      return;
    }

    if (!canCompareTogether([...compareItems, space])) {
      setToast({
        title: "Please compare spaces from the same category.",
        message: "Clear the current tray to compare a different inventory type.",
      });
      return;
    }

    addCompareItem(space);
  };

  return (
    <div className="space-y-6 pb-28">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#2F2DBF]">
              My Shortlist
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
              Saved Spaces
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Your persistent workspace library. Compare same-category spaces or schedule tours for physical inventory.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </div>
        <div className="grid gap-3 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={filters.q}
              onChange={(event) => updateFilter("q", event.target.value)}
              placeholder="Search saved spaces..."
              className="h-12 w-full border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-[#2F2DBF]"
            />
          </div>
          <select value={filters.city} onChange={(event) => updateFilter("city", event.target.value)} className="h-12 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2F2DBF]">
            <option value="all">All cities</option>
            {cityOptions.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
          <select value={filters.category} onChange={(event) => updateFilter("category", event.target.value)} className="h-12 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2F2DBF]">
            <option value="all">All categories</option>
            {categoryOptions.map((category) => <option key={category} value={category}>{getInventoryCategoryLabel(category)}</option>)}
          </select>
          <select value={filters.location} onChange={(event) => updateFilter("location", event.target.value)} className="h-12 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2F2DBF]">
            <option value="all">All locations</option>
            {locationOptions.map((location) => <option key={location} value={location}>{location}</option>)}
          </select>
          <select value={filters.price} onChange={(event) => updateFilter("price", event.target.value)} className="h-12 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2F2DBF]">
            <option value="all">All prices</option>
            <option value="under_10000">Under Rs. 10,000</option>
            <option value="10000_25000">Rs. 10,000 - Rs. 25,000</option>
            <option value="above_25000">Above Rs. 25,000</option>
          </select>
          <select value={filters.availability} onChange={(event) => updateFilter("availability", event.target.value)} className="h-12 border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#2F2DBF]">
            <option value="all">All availability</option>
            <option value="tour">Tour eligible</option>
            <option value="quote">Quote only</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-sm font-semibold text-slate-500">
          Loading saved spaces...
        </div>
      ) : isError ? (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
          Failed to load saved spaces.
        </div>
      ) : !records.length ? (
        <EmptyState />
      ) : !filteredSpaces.length ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-semibold text-slate-500">
          No saved spaces match these filters.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSpaces.map((space) => (
            <div key={space._id} className="space-y-3">
              <SpaceCard
                listing={space}
                isShortlisted
                isCompared={compareIdSet.has(String(space._id))}
                isCompareDisabled={
                  Boolean(compareCategory) &&
                  !compareIdSet.has(String(space._id)) &&
                  getInventoryCategory(space) !== compareCategory
                }
                onToggleShortlist={handleRemoveSaved}
                onToggleCompare={handleToggleCompare}
              />
              <div className="flex justify-end gap-3">
                {isPhysicalVisitEligible(space) ? (
                  <Link
                    href={`/schedule-visit?spaceId=${encodeURIComponent(space._id)}`}
                    className="inline-flex items-center gap-2 bg-[#2F2DBF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2624a8]"
                  >
                    <CalendarDays className="h-4 w-4" />
                    Schedule Visit
                  </Link>
                ) : (
                  <Link
                    href={space?.slug ? `/space/${space.slug}` : "/contact-form"}
                    className="inline-flex bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    Get Quote
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CompareTray items={compareItems} onRemove={removeCompareItem} onClear={clearCompareItems} />
      <ShortlistToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
