"use client";

import React, { use, useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { MapPinned, MessageSquareMore } from "lucide-react";

import Header from "@/components/common/Header";
import ListingLeadPanel from "@/app/components/ListingLeadPanel";
import ListingOffersStrip from "@/app/components/ListingOffersStrip";
import ShortTermDiscoveryMap from "@/app/components/ShortTermDiscoveryMap";
import SpaceCard from "@/app/components/SpaceCard";
import SpacesFilters from "@/app/components/SpacesFilters";
import Enquiry from "@/app/space/components/Enquiry";
import { fetchSpaces, getCities } from "@/lib/api";
import {
  getSpaceVariant,
  humanizeLabel,
  matchesWorkspaceFilters,
  slugifyText,
  sortWorkspaceResults,
} from "@/utils/workspaceExperience";

function formatCityName(city = "") {
  return city
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getSpaceTypeFromSlug(type = "") {
  const normalized = String(type || "").toLowerCase();
  if (normalized.includes("private")) return "private_office";
  if (normalized.includes("managed")) return "managed_office";
  if (normalized.includes("virtual")) return "virtual_office";
  if (normalized.includes("cowork")) return "cowork_space";
  return "all";
}

function getListingModeFromCategory(category = "") {
  const normalized = String(category || "").toLowerCase();
  if (normalized === "flexi") return "short-term";
  if (normalized === "dedicated") return "long-term";
  return "all";
}

function buildCityOptions(cityPayload, currentCity) {
  const list = [
    ...(cityPayload?.popular || []),
    ...(cityPayload?.others || []),
  ].map((city) => ({
    value: city?.slug || slugifyText(city?.name),
    label: city?.name || humanizeLabel(city?.slug),
  }));

  if (currentCity && !list.some((c) => c.value === currentCity)) {
    list.unshift({ value: currentCity, label: formatCityName(currentCity) });
  }

  return [{ value: "all", label: "All cities" }, ...list];
}

function MobileEnquiryBar({ onClick, label = "Enquire now" }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 xl:hidden">
      <div className="border-t border-slate-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur">
        <button
          onClick={onClick}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-orange-600"
        >
          <MessageSquareMore className="h-4 w-4" />
          {label}
        </button>
      </div>
    </div>
  );
}

export default function ListingPage({ params }) {
  const resolvedParams = use(params);
  const { city, category, type } = resolvedParams || {};

  const routeSpaceType = getSpaceTypeFromSlug(type);
  const routeListingMode = getListingModeFromCategory(category);

  const defaults = useMemo(
    () => ({
      city,
      spaceType: routeSpaceType,
      listingMode: routeListingMode,
      featuredOnly: false,
      search: "",
      sort: "popularity",
    }),
    [city, routeSpaceType, routeListingMode]
  );

  const [filters, setFilters] = useState(defaults);
  const [mapEnabled, setMapEnabled] = useState(routeListingMode === "short-term");
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const [activeSlug, setActiveSlug] = useState(null);
  const [leadSpace, setLeadSpace] = useState(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [isDesktopWide, setIsDesktopWide] = useState(false);
  const [showStickyFilters, setShowStickyFilters] = useState(false);

  const filterTriggerRef = useRef(null);

  useEffect(() => setFilters(defaults), [defaults]);

  // Desktop detection
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const sync = () => {
      const desktop = mq.matches;
      setIsDesktopWide(desktop);
      if (!desktop) setMapEnabled(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Sticky Filters Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyFilters(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-85px 0px 0px 0px" }
    );

    if (filterTriggerRef.current) observer.observe(filterTriggerRef.current);
    return () => observer.disconnect();
  }, []);

  // Map logic
  useEffect(() => {
    if (filters.listingMode === "short-term" && isDesktopWide) {
      setMapEnabled(true);
    } else if (filters.listingMode !== "short-term") {
      setMapEnabled(false);
    }
  }, [filters.listingMode, isDesktopWide]);

  const backendFilters = useMemo(() => ({
    city: filters.city === "all" ? undefined : filters.city,
    spaceType: filters.spaceType === "all" ? undefined : filters.spaceType,
    longTerm: filters.listingMode === "long-term",
    shortTerm: filters.listingMode === "short-term",
    featuredOnly: filters.featuredOnly,
    sort: filters.sort,
    search: filters.search,
  }), [filters]);

  const { data: listingData, isLoading, isError } = useQuery({
    queryKey: ["spaces", backendFilters],
    queryFn: fetchSpaces,
    placeholderData: keepPreviousData,
  });

  const { data: cityPayload } = useQuery({
    queryKey: ["cities"],
    queryFn: getCities,
    staleTime: 1000 * 60 * 30,
  });

  const displaySpaces = useMemo(() => {
    const spaces = Array.isArray(listingData) ? listingData : [];
    return sortWorkspaceResults(
      spaces.filter((space) => matchesWorkspaceFilters(space, filters)),
      filters.sort
    );
  }, [listingData, filters]);

  const activeSpace = displaySpaces.find(s => s.slug === hoveredSlug) ||
    displaySpaces.find(s => s.slug === activeSlug) ||
    displaySpaces[0] || null;

  const cityOptions = useMemo(() => buildCityOptions(cityPayload, city), [cityPayload, city]);

  const isShortTermLayout = filters.listingMode === "short-term";
  const showRightPanel = !isShortTermLayout || mapEnabled;

  const openEnquiryFor = (space) => {
    setLeadSpace(space || activeSpace);
    setEnquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Main Header - Hides when sticky filters appear */}
      <div
        className={[
          "transition-all duration-300",
          showStickyFilters
            ? "pointer-events-none -translate-y-full opacity-0"
            : "translate-y-0 opacity-100",
        ].join(" ")}
      >        {!showStickyFilters && <Header />}
      </div>

      {/* Sticky Filter Bar (Replaces Header) */}
      {showStickyFilters && (
        <div
          className={[
            "fixed inset-x-0 top-0 z-[110] transition-all duration-300",
            showStickyFilters
              ? "translate-y-0 opacity-100"
              : "-translate-y-full opacity-0 pointer-events-none",
          ].join(" ")}
        >
          <div className="border-b border-slate-200/70 bg-white/80 backdrop-blur-xl shadow-[0_4px_20px_rgba(15,23,42,0.06)]">
            <SpacesFilters
              value={filters}
              onChange={setFilters}
              defaults={defaults}
              resultCount={displaySpaces.length}
              cities={cityOptions}
            />
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1480px] px-4 pt-5 pb-28 lg:px-6 xl:pb-12">
        {/* Filter Trigger Point */}
        <div ref={filterTriggerRef}>
          <SpacesFilters
            value={filters}
            onChange={setFilters}
            defaults={defaults}
            resultCount={displaySpaces.length}
            cities={cityOptions}
          />
        </div>

        <div className="mt-4">
          <ListingOffersStrip spaces={displaySpaces} shortTerm={isShortTermLayout} />
        </div>

        {isShortTermLayout && (
          <div className="flex justify-end mt-3">
            <button
              onClick={() => setMapEnabled((v) => !v)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <MapPinned className="h-4 w-4" />
              {mapEnabled ? "Hide map" : "Show map"}
            </button>
          </div>
        )}

        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_auto]">
          {/* Listings */}
          <section className="min-w-0 space-y-5">
            {isLoading ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                Loading workspaces...
              </div>
            ) : isError ? (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-700">
                Failed to load listings.
              </div>
            ) : displaySpaces.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                No spaces found. Try changing filters.
              </div>
            ) : (
              displaySpaces.map((space) => (
                <SpaceCard
                  key={space._id}
                  listing={space}
                  isMapInteractive={isShortTermLayout}
                  isActive={space.slug === hoveredSlug || space.slug === activeSlug}
                  onHoverStart={(s) => isShortTermLayout && setHoveredSlug(s?.slug || null)}
                  onHoverEnd={() => isShortTermLayout && setHoveredSlug(null)}
                  onSelect={(s) => isShortTermLayout && setActiveSlug(s?.slug || null)}
                />
              ))
            )}
          </section>

          {/* Right Sticky Sidebar */}
          {showRightPanel && (
            <aside className="hidden xl:block w-[360px] xl:w-[380px]">
              <div
                className="sticky overflow-y-auto rounded-3xl border border-slate-100 bg-white shadow-sm"
                style={{ top: "100px", maxHeight: "calc(100vh - 110px)" }}
              >
                {isShortTermLayout ? (
                  <ShortTermDiscoveryMap
                    spaces={displaySpaces}
                    activeSlug={activeSlug}
                    hoveredSlug={hoveredSlug}
                    onSelectSpace={(space) => setActiveSlug(space?.slug)}
                  />
                ) : (
                  <ListingLeadPanel
                    space={activeSpace}
                    onPrimaryAction={() => openEnquiryFor(activeSpace)}
                    onSecondaryAction={() => openEnquiryFor(activeSpace)}
                  />
                )}
              </div>
            </aside>
          )}
        </div>
      </main>

      <MobileEnquiryBar
        onClick={() => openEnquiryFor(activeSpace)}
        label={`Enquire for ${getSpaceVariant(activeSpace) === "virtual_office" ? "plans" : "workspace"}`}
      />

      <Enquiry
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        spaceId={leadSpace?._id || null}
      />
    </div>
  );
}