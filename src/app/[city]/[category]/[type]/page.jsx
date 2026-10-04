'use client';

import React, { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, MessageSquareMore, Search, Sparkles } from 'lucide-react';
import Header from '@/components/common/Header';
import CompareTray from '@/app/components/CompareTray';
import Footer from '@/app/components/Footer';
import ListingLeadPanel from '@/app/components/ListingLeadPanel';
import ListingOffersStrip from '@/app/components/ListingOffersStrip';
import MarketplaceFaq from '@/app/components/MarketplaceFaq';
import RealDiscoveryMap from '@/app/components/ShortTermDiscoveryMap';
import RentLongTerm from '@/app/components/RentLongTerm';
import RentShortTerm from '@/app/components/RentShortTerm';
import SpaceCard from '@/app/components/SpaceCard';
import SpacesFilters from '@/app/components/SpacesFilters';
import ShortlistToast from '@/app/components/ShortlistToast';
import Enquiry from '@/app/space/components/Enquiry';
import {
  addSavedSpace,
  fetchSpacesPage,
  getAccessToken,
  getCities,
  getMySavedSpaces,
  removeSavedSpace,
} from '@/lib/api';
import { redirectToLoginWithIntent } from '@/lib/auth';
import { useSpaceStore } from '@/store/useSpaceStore';
import {
  canCompareTogether,
  getInventoryCategory,
  getSpaceVariant,
  humanizeLabel,
  isPhysicalVisitEligible,
  slugifyText,
} from '@/utils/workspaceExperience';

const LISTINGS_PER_PAGE = 8;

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

function getVisiblePages(currentPage, totalPages) {
  return Array.from(
    new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages]),
  )
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
}

function ListingPagination({
  currentPage,
  totalPages,
  totalResults,
  pageSize,
  buildHref,
}) {
  const visiblePages = getVisiblePages(currentPage, totalPages);
  const start = totalResults ? (currentPage - 1) * pageSize + 1 : 0;
  const end = Math.min(currentPage * pageSize, totalResults);

  return (
    <nav
      aria-label="Workspace listing pagination"
      className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-slate-500">
          Showing <span className="font-semibold text-slate-900">{start}-{end}</span> of{' '}
          <span className="font-semibold text-slate-900">{totalResults}</span> workspaces
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {currentPage > 1 ? (
            <Link
              href={buildHref(currentPage - 1)}
              scroll
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Link>
          ) : (
            <span className="inline-flex h-10 cursor-not-allowed items-center gap-1 rounded-xl border border-slate-100 px-3 text-sm font-semibold text-slate-300">
              <ChevronLeft className="h-4 w-4" />
              Previous
            </span>
          )}

          {visiblePages.map((page, index) => {
            const previousPage = visiblePages[index - 1];
            const showGap = previousPage && page - previousPage > 1;

            return (
              <React.Fragment key={page}>
                {showGap ? <span className="px-1 text-slate-400">...</span> : null}
                <Link
                  href={buildHref(page)}
                  scroll
                  aria-current={page === currentPage ? 'page' : undefined}
                  className={[
                    'grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-semibold transition',
                    page === currentPage
                      ? 'bg-slate-950 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {page}
                </Link>
              </React.Fragment>
            );
          })}

          {currentPage < totalPages ? (
            <Link
              href={buildHref(currentPage + 1)}
              scroll
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex h-10 cursor-not-allowed items-center gap-1 rounded-xl border border-slate-100 px-3 text-sm font-semibold text-slate-300">
              Next
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function ListingPage({ params }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const { city, category, type } = resolvedParams || {};
  const routeQuery = searchParams.get('q') || '';
  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const nearMeActive = searchParams.get('near_me') === '1';
  const nearLat = Number.parseFloat(searchParams.get('lat') || '');
  const nearLng = Number.parseFloat(searchParams.get('lng') || '');
  const nearRadius = Number.parseInt(searchParams.get('radius') || '20000', 10);
  const explicitSort = searchParams.get('sort') || '';
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const searchParamsString = searchParams.toString();

  const routeSpaceType = getSpaceTypeFromSlug(type);
  const routeListingMode = getListingModeFromCategory(category);

  const defaults = useMemo(
    () => ({
      city,
      spaceType: routeSpaceType,
      listingMode: routeListingMode,
      featuredOnly: false,
      search: routeQuery,
      sort: nearMeActive ? 'distance' : explicitSort || 'popularity',
    }),
    [city, explicitSort, nearMeActive, routeSpaceType, routeListingMode, routeQuery]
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

  const buildPageHref = useCallback(
    (page) => {
      const nextSearchParams = new URLSearchParams(searchParamsString);
      nextSearchParams.set('page', String(Math.max(1, page)));
      const query = nextSearchParams.toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [pathname, searchParamsString],
  );

  const handleFiltersChange = useCallback(
    (nextFilters) => {
      setFilters(nextFilters);
      if (currentPage !== 1) {
        router.replace(buildPageHref(1), { scroll: false });
      }
    },
    [buildPageHref, currentPage, router],
  );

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
      city: nearMeActive ? undefined : filters.city === 'all' ? undefined : filters.city,
      spaceType: filters.spaceType === 'all' ? undefined : filters.spaceType,
      longTerm: filters.listingMode === 'long-term',
      shortTerm: filters.listingMode === 'short-term',
      featuredOnly: filters.featuredOnly,
      sort: filters.sort,
      search: filters.search,
      lat: nearMeActive && Number.isFinite(nearLat) && Number.isFinite(nearLng) ? nearLat : undefined,
      lng: nearMeActive && Number.isFinite(nearLat) && Number.isFinite(nearLng) ? nearLng : undefined,
      radius: nearMeActive ? nearRadius : undefined,
      page: currentPage,
      limit: LISTINGS_PER_PAGE,
    }),
    [currentPage, filters, nearLat, nearLng, nearMeActive, nearRadius]
  );

  const {
    data: listingData,
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ['spaces', backendFilters],
    queryFn: fetchSpacesPage,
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

  const displaySpaces = useMemo(
    () => (Array.isArray(listingData?.spaces) ? listingData.spaces : []),
    [listingData],
  );

  const paginationMeta = listingData?.meta || {};
  const totalResults = Math.max(0, Number(paginationMeta.total || 0));
  const totalPages = Math.max(1, Number(paginationMeta.pages || 1));

  useEffect(() => {
    if (isLoading || isError || currentPage <= totalPages) return;
    router.replace(buildPageHref(totalPages), { scroll: false });
  }, [buildPageHref, currentPage, isError, isLoading, router, totalPages]);

  const activeSpace =
    displaySpaces.find((s) => s.slug === activeSlug) ||
    null;

  const cityOptions = useMemo(() => buildCityOptions(cityPayload, city), [cityPayload, city]);

  const isShortTermLayout = filters.listingMode === 'short-term';
  const showRightPanel = !isShortTermLayout || mapEnabled;
  const marketplaceCity = filters.city === 'all' ? city : filters.city;
  const marketplaceCityLabel =
    cityOptions.find((option) => option.value === marketplaceCity)?.label ||
    formatCityName(marketplaceCity);
  const marketplaceSpaceType =
    filters.spaceType === 'all' ? routeSpaceType : filters.spaceType;
  const showShortTermMarketplace = filters.listingMode === 'short-term';
  const showLongTermMarketplace =
    filters.listingMode === 'long-term' ||
    ['private_office', 'managed_office'].includes(marketplaceSpaceType);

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
      redirectToLoginWithIntent(router, window.location.pathname);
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
        <div className="fixed inset-x-0 top-0 z-[900] border-b border-slate-100 bg-white/90 backdrop-blur-2xl shadow-lg">
          <SpacesFilters
            value={filters}
            onChange={handleFiltersChange}
            defaults={defaults}
            resultCount={totalResults}
            cities={cityOptions}
          />
        </div>
      )}

      <main className="mx-auto max-w-screen-2xl px-4 pt-6 pb-24 lg:px-8 xl:pb-12">
        {/* Filters */}
        <div ref={filterTriggerRef} className="mb-8">
          <SpacesFilters
            value={filters}
            onChange={handleFiltersChange}
            defaults={defaults}
            resultCount={totalResults}
            cities={cityOptions}
          />
        </div>

        {/* Offers strip */}
        <div className="mb-8">
          <ListingOffersStrip spaces={displaySpaces} shortTerm={isShortTermLayout} />
        </div>

      

        {/* Main content grid */}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
          {/* Listings section - fully responsive */}
          <section className="min-w-0 self-start space-y-6" aria-busy={isFetching}>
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

            {!isLoading && !isError && totalResults > 0 ? (
              <ListingPagination
                currentPage={Math.min(currentPage, totalPages)}
                totalPages={totalPages}
                totalResults={totalResults}
                pageSize={Number(paginationMeta.limit || LISTINGS_PER_PAGE)}
                buildHref={buildPageHref}
              />
            ) : null}
          </section>

          {/* Sidebar - modern & sticky */}
          {showRightPanel && (
            <aside
              className="relative hidden h-fit self-start xl:sticky xl:top-[132px] xl:block"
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
                  listingMode={filters.listingMode}
                  pageType="listing"
                  showTourAction={false}
                  onConsultantResolved={handleConsultantResolved}
                  onPrimaryAction={() => openEnquiryFor(null)}
                />
              )}
            </aside>
          )}
        </div>
      </main>

      <div className="w-full">
        {showLongTermMarketplace ? (
          <RentLongTerm city={marketplaceCity} cityLabel={marketplaceCityLabel} />
        ) : null}

        {showShortTermMarketplace ? (
          <RentShortTerm city={marketplaceCity} cityLabel={marketplaceCityLabel} />
        ) : null}

        <MarketplaceFaq
          cityLabel={marketplaceCityLabel}
          spaceType={marketplaceSpaceType}
          listingMode={filters.listingMode}
        />
      </div>

      <Footer />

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
          listingMode: leadContext?.listingMode || filters.listingMode,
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
