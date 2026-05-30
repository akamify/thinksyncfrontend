'use client';

import React, { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { MapPinned, MessageSquareMore, Search, Sparkles } from 'lucide-react';
import Header from '@/components/common/Header';
import CompareTray from '@/app/components/CompareTray';
import ListingLeadPanel from '@/app/components/ListingLeadPanel';
import ListingOffersStrip from '@/app/components/ListingOffersStrip';
import RealDiscoveryMap from '@/app/components/ShortTermDiscoveryMap';
import SpaceCard from '@/app/components/SpaceCard';
import SpacesFilters from '@/app/components/SpacesFilters';
import ShortlistToast from '@/app/components/ShortlistToast';
import Enquiry from '@/app/space/components/Enquiry';
import {
  addSavedSpace,
  fetchSpaces,
  getAccessToken,
  getCities,
  getMySavedSpaces,
  removeSavedSpace,
} from '@/lib/api';
import { useSpaceStore } from '@/store/useSpaceStore';
import {
  canCompareTogether,
  getInventoryCategory,
  getSpaceVariant,
  humanizeLabel,
  isPhysicalVisitEligible,
  matchesWorkspaceFilters,
  slugifyText,
  sortWorkspaceResults,
} from '@/utils/workspaceExperience';

function formatCityName(city = '') {
  return city
    .replace(/-/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getSpaceTypeFromSlug(type = '') {
  const normalized = String(type || '').toLowerCase();
  if (normalized.includes('private')) return 'private_office';
  if (normalized.includes('managed')) return 'managed_office';
  if (normalized.includes('virtual')) return 'virtual_office';
  if (normalized.includes('event')) return 'event_space';
  if (normalized.includes('cowork')) return 'cowork_space';
  return 'all';
}

function getListingModeFromCategory(category = '') {
  const normalized = String(category || '').toLowerCase();
  if (normalized === 'flexi') return 'short-term';
  if (normalized === 'dedicated') return 'long-term';
  return 'all';
}

function buildCityOptions(cityPayload, currentCity) {
  const list = [...(cityPayload?.popular || []), ...(cityPayload?.others || [])].map((city) => ({
    value: city?.slug || slugifyText(city?.name),
    label: city?.name || humanizeLabel(city?.slug),
  }));
  if (currentCity && !list.some((c) => c.value === currentCity)) {
    list.unshift({ value: currentCity, label: formatCityName(currentCity) });
  }
  return [{ value: 'all', label: 'All cities' }, ...list];
}

function MobileEnquiryBar({ onClick, label = 'Enquire now' }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 xl:hidden">
      <div className="border-t border-slate-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur-xl shadow-2xl">
        <button
          onClick={onClick}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 text-base font-semibold text-white shadow-xl transition-all active:scale-[0.97]"
        >
          <MessageSquareMore className="h-5 w-5" />
          {label}
        </button>
      </div>
    </div>
  );
}

function ListingSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row animate-pulse"
        >
          <div className="h-52 w-full rounded-2xl bg-slate-200 sm:h-auto sm:w-72" />
          <div className="flex-1 p-5">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
            <div className="mt-2 h-4 w-1/2 rounded bg-slate-200" />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="h-9 rounded-2xl bg-slate-200" />
              <div className="h-9 rounded-2xl bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ListingPage({ params }) {
  const router = useRouter();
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
      search: '',
      sort: 'popularity',
    }),
    [city, routeSpaceType, routeListingMode]
  );

  const [filters, setFilters] = useState(defaults);
  const [mapEnabled, setMapEnabled] = useState(routeListingMode === 'short-term');
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const [activeSlug, setActiveSlug] = useState(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [isDesktopWide, setIsDesktopWide] = useState(false);
  const [showStickyFilters, setShowStickyFilters] = useState(false);
  const [toast, setToast] = useState(null);
  const [hasToken, setHasToken] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [leadConsultant, setLeadConsultant] = useState(null);
  const [leadContext, setLeadContext] = useState(null);
  const [enquiryTarget, setEnquiryTarget] = useState(null);

  const filterTriggerRef = useRef(null);
  const compareItems = useSpaceStore((state) => state.compareItems);
  const addCompareItem = useSpaceStore((state) => state.addCompareItem);
  const removeCompareItem = useSpaceStore((state) => state.removeCompareItem);
  const clearCompareItems = useSpaceStore((state) => state.clearCompareItems);

  useEffect(() => setFilters(defaults), [defaults]);

  useEffect(() => {
    setHasToken(Boolean(getAccessToken()));
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const sync = () => {
      const desktop = mq.matches;
      setIsDesktopWide(desktop);
      if (!desktop) setMapEnabled(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyFilters(!entry.isIntersecting),
      { threshold: 0, rootMargin: '-85px 0px 0px 0px' }
    );
    if (filterTriggerRef.current) observer.observe(filterTriggerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (filters.listingMode === 'short-term' && isDesktopWide) {
      setMapEnabled(true);
    } else if (filters.listingMode !== 'short-term') {
      setMapEnabled(false);
    }
  }, [filters.listingMode, isDesktopWide]);

  const backendFilters = useMemo(
    () => ({
      city: filters.city === 'all' ? undefined : filters.city,
      spaceType: filters.spaceType === 'all' ? undefined : filters.spaceType,
      longTerm: filters.listingMode === 'long-term',
      shortTerm: filters.listingMode === 'short-term',
      featuredOnly: filters.featuredOnly,
      sort: filters.sort,
      search: filters.search,
    }),
    [filters]
  );

  const {
    data: listingData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['spaces', backendFilters],
    queryFn: fetchSpaces,
    placeholderData: keepPreviousData,
  });

  const { data: cityPayload } = useQuery({
    queryKey: ['cities'],
    queryFn: getCities,
    staleTime: 1000 * 60 * 30,
  });

  const { data: savedPayload, refetch: refetchSavedSpaces } = useQuery({
    queryKey: ['saved-spaces-me'],
    queryFn: () => getMySavedSpaces(),
    enabled: hasToken,
    retry: false,
    staleTime: 1000 * 30,
  });

  const displaySpaces = useMemo(() => {
    const spaces = Array.isArray(listingData) ? listingData : [];
    return sortWorkspaceResults(
      spaces.filter((space) => matchesWorkspaceFilters(space, filters)),
      filters.sort
    );
  }, [listingData, filters]);

  const activeSpace =
    displaySpaces.find((s) => s.slug === hoveredSlug) ||
    displaySpaces.find((s) => s.slug === activeSlug) ||
    null;

  const cityOptions = useMemo(() => buildCityOptions(cityPayload, city), [cityPayload, city]);

  const isShortTermLayout = filters.listingMode === 'short-term';
  const showRightPanel = !isShortTermLayout || mapEnabled;

  const savedByListingId = useMemo(() => {
    const map = new Map();
    const rows = Array.isArray(savedPayload?.data) ? savedPayload.data : [];
    rows.forEach((record) => {
      const id = String(record?.listing?._id || record?.listingId || '');
      if (id) map.set(id, record);
    });
    return map;
  }, [savedPayload]);

  const compareIdSet = useMemo(
    () => new Set(compareItems.map((item) => String(item?._id || item?.id))),
    [compareItems]
  );

  const compareCategory = compareItems[0] ? getInventoryCategory(compareItems[0]) : null;

  const showListingToast = (payload) => {
    setToast(payload);
  };

  const handleConsultantResolved = useCallback((consultant, context) => {
    setLeadConsultant(consultant || null);
    setLeadContext(context || null);
  }, []);

  const openEnquiryFor = (space) => {
    setEnquiryTarget(space || activeSpace || null);
    setEnquiryOpen(true);
  };

  const handleToggleShortlist = async (space) => {
    const listingId = space?._id || space?.id;
    if (!listingId || savingId) return;

    if (!hasToken) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    const existing = savedByListingId.get(String(listingId));

    try {
      setSavingId(String(listingId));

      if (existing) {
        await removeSavedSpace(existing?._id || listingId);
        await refetchSavedSpaces();
        showListingToast({
          title: 'Removed from My Shortlist',
          message: 'Workspace has been removed from Saved Spaces.',
          actionLabel: 'View Saved Spaces',
          href: '/dashboard/saved-spaces',
        });
        return;
      }

      await addSavedSpace(listingId);
      await refetchSavedSpaces();

      const physical = isPhysicalVisitEligible(space);
      showListingToast({
        title: 'Added to My Shortlist',
        message: physical
          ? 'Workspace has been added to My Shortlist. You can schedule visits from there.'
          : 'Virtual office saved. You can request a quote or talk to sales from the listing.',
        actionLabel: physical ? 'Schedule Visit' : 'View Saved Spaces',
        href: physical
          ? `/schedule-visit?spaceId=${encodeURIComponent(listingId)}`
          : '/dashboard/saved-spaces',
      });
    } catch (error) {
      showListingToast({
        title: 'Could not update shortlist',
        message: error?.response?.data?.message || error?.message || 'Please try again.',
      });
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleCompare = (space) => {
    const id = String(space?._id || space?.id || '');
    if (!id) return;

    if (compareIdSet.has(id)) {
      removeCompareItem(id);
      return;
    }

    const nextItems = [...compareItems, space];

    if (!canCompareTogether(nextItems)) {
      showListingToast({
        title: 'Please compare spaces from the same category.',
        message: 'Clear the current comparison tray to start a different inventory type.',
      });
      return;
    }

    if (compareItems.length >= 4) {
      showListingToast({
        title: 'Compare tray is full',
        message: 'You can compare up to four spaces at once.',
      });
      return;
    }

    addCompareItem(space);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Sticky header area */}
      <div
        className={[
          'transition-all duration-300',
          showStickyFilters
            ? 'pointer-events-none -translate-y-full opacity-0'
            : 'translate-y-0 opacity-100',
        ].join(' ')}
      >
        {!showStickyFilters && <Header />}
      </div>

      {showStickyFilters && (
        <div className="fixed inset-x-0 top-0 z-[110] border-b border-slate-100 bg-white/90 backdrop-blur-2xl shadow-lg">
          <SpacesFilters
            value={filters}
            onChange={setFilters}
            defaults={defaults}
            resultCount={displaySpaces.length}
            cities={cityOptions}
          />
        </div>
      )}

      <main className="mx-auto max-w-screen-2xl px-4 pt-6 pb-24 lg:px-8 xl:pb-12">
        {/* Filters */}
        <div ref={filterTriggerRef} className="mb-8">
          <SpacesFilters
            value={filters}
            onChange={setFilters}
            defaults={defaults}
            resultCount={displaySpaces.length}
            cities={cityOptions}
          />
        </div>

        {/* Offers strip */}
        <div className="mb-8">
          <ListingOffersStrip spaces={displaySpaces} shortTerm={isShortTermLayout} />
        </div>

        {/* Map toggle for short-term */}
        {isShortTermLayout && (
          <div className="mb-6 flex items-center justify-end">
            <button
              onClick={() => setMapEnabled((v) => !v)}
              className="inline-flex items-center gap-x-3 rounded-3xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95"
            >
              <MapPinned className="h-4 w-4" />
              {mapEnabled ? 'Hide live map' : 'Show live map'}
              <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            </button>
          </div>
        )}

        {/* Main content grid */}
        <div className="grid gap-8 xl:grid-cols-[1fr_400px]">
          {/* Listings section - fully responsive */}
          <section className="min-w-0 space-y-6">
            {isLoading ? (
              <ListingSkeleton />
            ) : isError ? (
              <div className="rounded-3xl border border-red-100 bg-red-50 p-12 text-center">
                <Sparkles className="mx-auto mb-4 h-12 w-12 text-red-400" />
                <p className="text-lg font-semibold text-red-700">Failed to load workspaces</p>
                <p className="mt-1 text-sm text-red-500">Please refresh or try again later</p>
              </div>
            ) : displaySpaces.length === 0 ? (
              <div className="rounded-3xl border border-slate-100 bg-white p-12 text-center">
                <Search className="mx-auto mb-4 h-12 w-12 text-slate-300" />
                <p className="text-lg font-semibold text-slate-700">No matching workspaces found</p>
                <p className="mt-2 text-slate-500">Try adjusting your filters</p>
              </div>
            ) : (
              displaySpaces.map((space) => (
                <SpaceCard
                  key={space._id}
                  listing={space}
                  isShortlisted={savedByListingId.has(String(space._id))}
                  isCompared={compareIdSet.has(String(space._id))}
                  isCompareDisabled={
                    Boolean(compareCategory) &&
                    !compareIdSet.has(String(space._id)) &&
                    getInventoryCategory(space) !== compareCategory
                  }
                  onToggleShortlist={handleToggleShortlist}
                  onToggleCompare={handleToggleCompare}
                  onHoverStart={(s) => setHoveredSlug(s?.slug || null)}
                  onHoverEnd={() => setHoveredSlug(null)}
                  onSelect={(s) => setActiveSlug(s?.slug || null)}
                  isMapInteractive={isShortTermLayout}
                  isActive={space.slug === hoveredSlug || space.slug === activeSlug}
                />
              ))
            )}
          </section>

          {/* Sidebar - modern & sticky */}
          {showRightPanel && (
            <aside className="hidden xl:block">
              <div
                className=" 
                sticky top-[88px] 
                rounded-3xl border 
                border-slate-100
                bg-white shadow-xl
                transition-all duration-200"
                style={{
                  maxHeight: 'calc(100vh - 96px)',
                }}
              >
                {isShortTermLayout ? (
                  <RealDiscoveryMap
                    spaces={displaySpaces}
                    hoveredSlug={hoveredSlug}
                    activeSlug={activeSlug}
                    onSelectSpace={(space) => setActiveSlug(space?.slug || null)}
                  />
                ) : (
                  <ListingLeadPanel
                    space={activeSpace}
                    staticMode={!activeSpace}
                    city={filters.city === 'all' ? city : filters.city}
                    product={filters.spaceType === 'all' ? routeSpaceType : filters.spaceType}
                    spaceType={filters.spaceType === 'all' ? routeSpaceType : filters.spaceType}
                    pageType="listing"
                    onConsultantResolved={handleConsultantResolved}
                    onPrimaryAction={() => openEnquiryFor(null)}
                    onSecondaryAction={() => openEnquiryFor(null)}
                  />
                )}
              </div>
            </aside>
          )}
        </div>
      </main>

      {/* Mobile enquiry bar */}
      <MobileEnquiryBar onClick={() => openEnquiryFor(activeSpace)} label="Enquire now" />

      {/* Enquiry modal */}
      <Enquiry
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        spaceId={enquiryTarget?._id || activeSpace?._id || null}
        space={enquiryTarget || activeSpace || null}
        consultant={leadConsultant}
        context={{
          ...(leadContext || {}),
          city: leadContext?.cityName || filters.city,
          product: leadContext?.productType || filters.spaceType,
          spaceType: leadContext?.spaceType || filters.spaceType,
        }}
        pageType="listing"
      />

      <CompareTray
        items={compareItems}
        onRemove={removeCompareItem}
        onClear={clearCompareItems}
      />

      <ShortlistToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
