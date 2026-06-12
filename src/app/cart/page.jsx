'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import CartAvailabilityPanel from './components/CartAvailabilityPanel';
import CartBundleCard from './components/CartBundleCard';
import CartPaginationControls from './components/CartPaginationControls';
import {
  buildLegacyCheckoutStateFromCartBundle,
  getOperatingHoursForDate,
  isDayClosed,
} from './utils/cartCheckout';
import {
  getBundleAddonSummary,
  getBundleResourceCount,
  resolvePrimaryResource,
} from './utils/cartBundlePresentation';
import { useAuth } from '../../context/AuthContext';
import { redirectToLoginWithIntent } from '../../lib/auth';
import { cancelBookingDraft, fetchSpaceDetails } from '../../lib/api';
import { useCartBundles } from '../../hooks/useCartBundles';
import { useSpaceStore } from '../../store/useSpaceStore';

const CART_PAGE_SIZE = 6;

function getBundleId(bundle) {
  return String(bundle?.id || bundle?._id || '');
}

export default function CartPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const setSelectedSpace = useSpaceStore((state) => state.setSelectedSpace);
  const setBaseItem = useSpaceStore((state) => state.setBaseItem);
  const clearBaseItem = useSpaceStore((state) => state.clearBaseItem);
  const addToCart = useSpaceStore((state) => state.addToCart);
  const clearCart = useSpaceStore((state) => state.clearCart);
  const setSelectedBooking = useSpaceStore((state) => state.setSelectedBooking);
  const clearSelectedBooking = useSpaceStore((state) => state.clearSelectedBooking);
  const setSelectedResourceId = useSpaceStore((state) => state.setSelectedResourceId);
  const setBookingTarget = useSpaceStore((state) => state.setBookingTarget);

  const [currentPage, setCurrentPage] = useState(1);
  const [activeBundleId, setActiveBundleId] = useState('');
  const [availabilitySelection, setAvailabilitySelection] = useState(null);
  const [activeError, setActiveError] = useState('');
  const [removingBundleId, setRemovingBundleId] = useState('');
  const [reservingBundleId, setReservingBundleId] = useState('');
  const autoReserveHandledRef = useRef(false);
  const [requestedFlow, setRequestedFlow] = useState({
    bundleId: '',
    reserve: false,
  });

  const { bundles, bundleCount, isLoading, error, refetch, pagination } = useCartBundles({
    enabled: !authLoading && Boolean(user?._id),
    limit: CART_PAGE_SIZE,
    page: currentPage,
    focusId: requestedFlow.bundleId,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      redirectToLoginWithIntent(router);
    }
  }, [authLoading, router, user?._id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    setRequestedFlow({
      bundleId: params.get('bundle') || '',
      reserve: params.get('reserve') === '1',
    });
  }, []);

  useEffect(() => {
    if (pagination?.page && pagination.page !== currentPage) {
      setCurrentPage(pagination.page);
    }
  }, [currentPage, pagination?.page]);

  const visibleSlugs = useMemo(
    () =>
      Array.from(
        new Set(
          bundles
            .map((bundle) => String(bundle?.space?.slug || '').trim())
            .filter(Boolean)
        )
      ),
    [bundles]
  );

  const spacePreviewQueries = useQueries({
    queries: visibleSlugs.map((slug) => ({
      queryKey: ['cart-space-preview', slug],
      queryFn: () => fetchSpaceDetails(slug),
      staleTime: 1000 * 60 * 5,
      enabled: Boolean(slug),
    })),
  });

  const spacePreviewBySlug = useMemo(() => {
    const map = new Map();
    visibleSlugs.forEach((slug, index) => {
      const result = spacePreviewQueries[index];
      if (result?.data) {
        map.set(slug, result.data);
      }
    });
    return map;
  }, [spacePreviewQueries, visibleSlugs]);

  const spacePreviewErrorsBySlug = useMemo(() => {
    const map = new Map();
    visibleSlugs.forEach((slug, index) => {
      const result = spacePreviewQueries[index];
      if (result?.error) {
        map.set(slug, result.error);
      }
    });
    return map;
  }, [spacePreviewQueries, visibleSlugs]);

  const activeBundle = useMemo(
    () => bundles.find((bundle) => getBundleId(bundle) === activeBundleId) || null,
    [activeBundleId, bundles]
  );

  useEffect(() => {
    if (autoReserveHandledRef.current) return;
    if (!requestedFlow.reserve || !requestedFlow.bundleId || bundles.length === 0) return;
    const bundleExists = bundles.some((bundle) => getBundleId(bundle) === requestedFlow.bundleId);
    if (!bundleExists) return;

    autoReserveHandledRef.current = true;
    setActiveError('');
    setAvailabilitySelection(null);
    setActiveBundleId(requestedFlow.bundleId);
  }, [bundles, requestedFlow]);

  useEffect(() => {
    if (!activeBundleId) return;
    if (activeBundle) return;

    setActiveBundleId('');
    setAvailabilitySelection(null);
    setActiveError('');
  }, [activeBundle, activeBundleId]);

  const activeBundleSpaceSlug = activeBundle?.space?.slug || '';
  const activeBundleSpace = activeBundleSpaceSlug
    ? spacePreviewBySlug.get(activeBundleSpaceSlug) || null
    : null;
  const activeBundleSpaceError = activeBundleSpaceSlug
    ? spacePreviewErrorsBySlug.get(activeBundleSpaceSlug) || null
    : null;
  const activeBundleSpaceLoading =
    activeBundleSpaceSlug && !activeBundleSpace
      ? spacePreviewQueries.some(
          (queryResult, index) =>
            visibleSlugs[index] === activeBundleSpaceSlug && queryResult.isFetching
        )
      : false;

  const activeCalendarBookingTarget = useMemo(() => {
    if (!activeBundle || !activeBundleSpace) return null;

    const resourceId =
      activeBundle?.resources?.[0]?.resourceId || activeBundle?.selection?.primaryItem?.id || null;

    return {
      id: resourceId,
      resourceId,
      mode: 'resource',
      spaceType: activeBundleSpace.spaceType || null,
    };
  }, [activeBundle, activeBundleSpace]);

  const handleOperatingHoursForDate = useCallback(
    (date) => getOperatingHoursForDate(activeBundleSpace, date),
    [activeBundleSpace]
  );

  const handleIsDayClosed = useCallback(
    (date) => isDayClosed(activeBundleSpace, date),
    [activeBundleSpace]
  );

  const handleRemoveBundle = useCallback(
    async (bundleId) => {
      if (!bundleId) return;

      try {
        setRemovingBundleId(bundleId);
        await cancelBookingDraft(bundleId, { reason: 'removed_from_cart' });

        if (activeBundleId === bundleId) {
          setActiveBundleId('');
          setAvailabilitySelection(null);
          setActiveError('');
        }

        await refetch();
      } finally {
        setRemovingBundleId('');
      }
    },
    [activeBundleId, refetch]
  );

  const handleReserveToggle = useCallback((bundleId) => {
    setActiveError('');
    setAvailabilitySelection(null);
    setActiveBundleId((current) => (current === bundleId ? '' : bundleId));
  }, []);

  const handleContinueToCheckout = useCallback(async () => {
    if (!activeBundle || !activeBundleSpace || !availabilitySelection?.canBook) {
      setActiveError('Select an available date or slot before continuing.');
      return;
    }

    try {
      setReservingBundleId(getBundleId(activeBundle));
      setActiveError('');

      const restored = buildLegacyCheckoutStateFromCartBundle(
        activeBundle,
        activeBundleSpace,
        availabilitySelection
      );

      if (!restored?.baseItem || !restored?.selectedBooking) {
        throw new Error('Checkout could not be prepared for this bundle.');
      }

      clearBaseItem();
      clearCart();
      clearSelectedBooking();
      setSelectedSpace(activeBundleSpace);
      setBaseItem(restored.baseItem);
      restored.cart.forEach((item) => addToCart(item));
      setSelectedBooking(restored.selectedBooking);
      setSelectedResourceId(restored.selectedResourceId || null);
      setBookingTarget(restored.bookingTarget || null);

      router.push('/checkout');
    } catch (checkoutError) {
      setActiveError(
        checkoutError?.response?.data?.error ||
          checkoutError?.response?.data?.message ||
          checkoutError?.message ||
          'Unable to continue to checkout.'
      );
    } finally {
      setReservingBundleId('');
    }
  }, [
    activeBundle,
    activeBundleSpace,
    addToCart,
    availabilitySelection,
    clearBaseItem,
    clearCart,
    clearSelectedBooking,
    router,
    setBaseItem,
    setBookingTarget,
    setSelectedBooking,
    setSelectedResourceId,
    setSelectedSpace,
  ]);

  const handlePageChange = useCallback((nextPage) => {
    const boundedPage = Math.max(1, Math.min(Number(nextPage || 1), pagination?.totalPages || 1));
    setCurrentPage(boundedPage);
    setActiveBundleId('');
    setAvailabilitySelection(null);
    setActiveError('');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pagination?.totalPages]);

  if (authLoading || (!user?._id && !error)) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
        Preparing your cart...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(255,237,213,0.55),_transparent_32%),linear-gradient(180deg,#f8fafc_0%,#ffffff_32%,#f8fafc_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-[28px] border border-slate-200 bg-white/90 px-5 py-5 shadow-[0_18px_55px_rgba(15,23,42,0.05)] backdrop-blur sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                aria-label="Go back"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
                  Cart
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  Your Saved Cart
                </h1>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 sm:self-auto">
              <ShoppingBag className="h-4 w-4 text-orange-600" />
              {bundleCount} bundle{bundleCount === 1 ? '' : 's'}
            </div>
          </div>
        </section>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error?.response?.data?.error || error?.message || 'Cart could not be loaded.'}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-8 space-y-4">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="grid animate-pulse gap-4 lg:grid-cols-[220px_minmax(0,1fr)_240px]">
                  <div className="aspect-[4/3] rounded-[22px] bg-slate-200" />
                  <div className="space-y-3">
                    <div className="h-4 w-28 rounded-full bg-slate-200" />
                    <div className="h-7 w-64 rounded-full bg-slate-200" />
                    <div className="h-4 w-40 rounded-full bg-slate-200" />
                    <div className="grid gap-2 sm:grid-cols-3">
                      <div className="h-10 rounded-2xl bg-slate-200" />
                      <div className="h-10 rounded-2xl bg-slate-200" />
                      <div className="h-10 rounded-2xl bg-slate-200" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-24 rounded-[22px] bg-slate-200" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-11 rounded-full bg-slate-200" />
                      <div className="h-11 rounded-full bg-slate-200" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!isLoading && bundles.length === 0 ? (
          <div className="mt-8 rounded-[30px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-slate-100 text-slate-400">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
              Your cart is empty
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500">
              Save a resource bundle from a listing page to review it here and continue into
              availability selection when you are ready.
            </p>
            <button
              type="button"
              onClick={() => router.back()}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Back to marketplace
            </button>
          </div>
        ) : null}

        {!isLoading && bundles.length > 0 ? (
          <>
            <div className="mt-8 space-y-5">
              {bundles.map((bundle) => {
                const bundleId = getBundleId(bundle);
                const active = bundleId === activeBundleId;
                const bundleSpace = spacePreviewBySlug.get(bundle?.space?.slug || '') || null;
                const primaryResource = resolvePrimaryResource(bundle, bundleSpace);
                const addonSummary = getBundleAddonSummary(bundle);

                return (
                  <CartBundleCard
                    key={bundleId}
                    bundle={bundle}
                    active={active}
                    removing={removingBundleId === bundleId}
                    reserving={reservingBundleId === bundleId}
                    onRemove={() => handleRemoveBundle(bundleId)}
                    onReserve={() => handleReserveToggle(bundleId)}
                    resourcePreview={{
                      ...primaryResource,
                      addons: addonSummary,
                      resourceCount: getBundleResourceCount(bundle),
                    }}
                  >
                    <CartAvailabilityPanel
                      availabilitySelection={availabilitySelection}
                      bookingTarget={active ? activeCalendarBookingTarget : null}
                      errorMessage={activeError}
                      loading={activeBundleSpaceLoading}
                      reserving={reservingBundleId === bundleId}
                      space={active ? activeBundleSpace : null}
                      spaceError={activeBundleSpaceError}
                      onClose={() => handleReserveToggle(bundleId)}
                      onReserve={handleContinueToCheckout}
                      onSelectionChange={setAvailabilitySelection}
                      getOperatingHoursForDate={handleOperatingHoursForDate}
                      isDayClosed={handleIsDayClosed}
                    />
                  </CartBundleCard>
                );
              })}
            </div>

            <CartPaginationControls
              page={pagination?.page || 1}
              totalPages={pagination?.totalPages || 1}
              total={pagination?.total || bundleCount}
              limit={pagination?.limit || CART_PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
