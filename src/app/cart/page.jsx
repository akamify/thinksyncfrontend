'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CalendarDays, Loader2, ShoppingBag } from 'lucide-react';
import CartBundleCard from './components/CartBundleCard';
import CartPaginationControls from './components/CartPaginationControls';
import {
  getBundleAddonSummary,
  getBundleBookingSummary,
  getBundleResourceCount,
  getBundleResourceLine,
  resolvePrimaryResource,
} from './utils/cartBundlePresentation';
import { useAuth } from '../../context/AuthContext';
import { redirectToLoginWithIntent } from '../../lib/auth';
import {
  cancelBookingDraft,
  createBookingDraft,
  fetchSpaceDetails,
  listBookingDrafts,
} from '../../lib/api';
import { useCartBundles } from '../../hooks/useCartBundles';
import {
  clearGuestCartBundles,
  getServerCartPayloadFromGuestBundle,
  readGuestCartBundles,
  removeGuestCartBundle,
  subscribeGuestCart,
} from '../../lib/guestCart';

const CART_PAGE_SIZE = 6;
const CART_SUMMARY_FETCH_LIMIT = 50;

function getBundleId(bundle) {
  return String(bundle?.id || bundle?._id || '');
}

function formatMoney(value) {
  return Number(Math.round(Number(value || 0))).toLocaleString('en-IN');
}

async function fetchAllCartBundles() {
  const drafts = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await listBookingDrafts({
      status: 'active',
      draftStage: 'cart',
      page,
      limit: CART_SUMMARY_FETCH_LIMIT,
    });

    const pageDrafts = Array.isArray(response?.data?.drafts) ? response.data.drafts : [];
    drafts.push(...pageDrafts);

    const nextTotalPages = Math.max(1, Number(response?.data?.pagination?.totalPages || 1));
    totalPages = nextTotalPages;
    page += 1;
  }

  return drafts;
}

function buildCombinedTotals(bundles = []) {
  return bundles.reduce(
    (accumulator, bundle) => {
      accumulator.subtotal += Number(bundle?.pricingSummary?.basePrice || 0);
      accumulator.gst += Number(bundle?.pricingSummary?.gstAmount || 0);
      accumulator.discount += Number(bundle?.pricingSummary?.discount || 0);
      accumulator.total += Number(bundle?.pricingSummary?.totalAmount || 0);
      return accumulator;
    },
    {
      subtotal: 0,
      gst: 0,
      discount: 0,
      total: 0,
    }
  );
}

function getBundleSpaceId(bundle) {
  return String(bundle?.space?.spaceId || bundle?.space?._id || '').trim();
}

function getBundleBookingType(bundle) {
  return String(bundle?.selection?.bookingType || 'hourly').toLowerCase().trim();
}

function toIsoSignature(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function getBundlePrimaryResourceId(bundle) {
  const primary = bundle?.selection?.primaryItem || {};
  if (String(primary?.source || '').toLowerCase() === 'resource' && primary?.id) {
    return String(primary.id);
  }
  return String(bundle?.resources?.[0]?.resourceId || '');
}

function getBundleDuplicateSignature(bundle) {
  return JSON.stringify({
    spaceId: getBundleSpaceId(bundle),
    resourceId: getBundlePrimaryResourceId(bundle),
    bookingType: getBundleBookingType(bundle),
    startDateTime: toIsoSignature(bundle?.selection?.startDateTime),
    endDateTime: toIsoSignature(bundle?.selection?.endDateTime),
  });
}

function getCartLifecycle(bundle) {
  const state = String(bundle?.cartLifecycle?.state || 'ACTIVE').toUpperCase();
  const normalizedState = ['ACTIVE', 'UNAVAILABLE', 'EXPIRED', 'REMOVED', 'CHECKOUT_COMPLETED'].includes(
    state
  )
    ? state
    : 'ACTIVE';
  return {
    state: normalizedState,
    reason: bundle?.cartLifecycle?.reason || '',
    message: bundle?.cartLifecycle?.message || '',
  };
}

function isBundleCheckoutReady(bundle) {
  if (!bundle) return false;
  if (getCartLifecycle(bundle).state !== 'ACTIVE') return false;
  return Boolean(bundle?.selection?.startDateTime && bundle?.selection?.endDateTime);
}

function dedupeCartBundles(bundles = []) {
  const seen = new Set();
  return (Array.isArray(bundles) ? bundles : []).filter((bundle) => {
    const signature = getBundleDuplicateSignature(bundle);
    if (!signature || seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
}

function getDateMs(value, fallback) {
  const date = value ? new Date(value) : null;
  const time = date && !Number.isNaN(date.getTime()) ? date.getTime() : fallback;
  return time;
}

function buildCombinedCheckoutPayload(bundles = []) {
  const safeBundles = Array.isArray(bundles) ? bundles.filter(Boolean) : [];
  if (safeBundles.length === 0) {
    return { error: 'No saved booking bundle is ready for checkout.' };
  }

  const invalidBundle = safeBundles.find((bundle) => !isBundleCheckoutReady(bundle));
  if (invalidBundle) {
    const lifecycle = getCartLifecycle(invalidBundle);
    return {
      error:
        lifecycle.message ||
        'One or more saved bundles need review before checkout. Please fix or remove them.',
    };
  }

  const spaceIds = Array.from(new Set(safeBundles.map(getBundleSpaceId).filter(Boolean)));
  if (spaceIds.length !== 1) {
    return {
      error:
        'Please checkout one workspace at a time. Remove bundles from other workspaces and try again.',
    };
  }

  const bookingTypes = Array.from(new Set(safeBundles.map(getBundleBookingType).filter(Boolean)));
  const missingWindow = safeBundles.find(
    (bundle) => !bundle?.selection?.startDateTime || !bundle?.selection?.endDateTime
  );
  if (missingWindow) {
    return {
      error:
        'Every cart bundle needs a selected booking window before checkout. Please remove incomplete bundles or add them again after selecting availability.',
    };
  }

  const firstBundle = safeBundles[0];
  const bookingType = bookingTypes.length > 1 ? 'mixed' : bookingTypes[0] || 'hourly';
  const startDateTime = new Date(
    Math.min(
      ...safeBundles.map((bundle) =>
        getDateMs(bundle?.selection?.startDateTime, Number.MAX_SAFE_INTEGER)
      )
    )
  ).toISOString();
  const endDateTime = new Date(
    Math.max(
      ...safeBundles.map((bundle) => getDateMs(bundle?.selection?.endDateTime, 0))
    )
  ).toISOString();

  const lineItems = safeBundles.flatMap((bundle, bundleIndex) => {
    const bundleId = getBundleId(bundle) || `bundle-${bundleIndex}`;
    const bundleBookingType = getBundleBookingType(bundle);
    return (bundle?.pricingSummary?.lineItems || []).map((line, lineIndex) => ({
      ...line,
      id: `${bundleId}-${line?.id || lineIndex}`,
      bundleId,
      bookingType: line?.bookingType || line?.planType || bundleBookingType,
      planType: line?.planType || line?.bookingType || bundleBookingType,
      detail: line?.detail || bundle?.selection?.summaryLabel || 'Saved cart bundle',
    }));
  });

  const resources = safeBundles.flatMap((bundle) => {
    const bundleBookingType = getBundleBookingType(bundle);
    return (
    (Array.isArray(bundle?.resources) ? bundle.resources : []).map((resource) => ({
      resourceId: resource.resourceId,
      name: resource.name,
      type: resource.type,
      quantity: Number(resource.quantity || 1),
      unitPriceSnapshot: Number(resource.unitPriceSnapshot || 0),
      bookingType: resource.bookingType || bundleBookingType,
      bundleId: getBundleId(bundle),
    }))
  );
  });

  const addons = safeBundles.flatMap((bundle) => {
    const bundleBookingType = getBundleBookingType(bundle);
    return (
    (Array.isArray(bundle?.addons) ? bundle.addons : []).map((addon) => ({
      addonId: addon.addonId,
      name: addon.name,
      type: addon.type,
      quantity: Number(addon.quantity || 1),
      unitPriceSnapshot: Number(addon.unitPriceSnapshot || 0),
      bookingType: addon.bookingType || bundleBookingType,
      bundleId: getBundleId(bundle),
    }))
  );
  });

  const selectedSlots = safeBundles.flatMap((bundle) =>
    Array.isArray(bundle?.selection?.selectedSlots) ? bundle.selection.selectedSlots : []
  );
  const bookingSegments = safeBundles.flatMap((bundle) =>
    Array.isArray(bundle?.selection?.bookingSegments)
      ? bundle.selection.bookingSegments.map((segment) => ({
          ...segment,
          bundleId: getBundleId(bundle),
          resourceId: segment?.resourceId || getBundlePrimaryResourceId(bundle),
          bookingType: segment?.bookingType || segment?.planType || getBundleBookingType(bundle),
          planType: segment?.planType || segment?.bookingType || getBundleBookingType(bundle),
        }))
      : []
  );
  const selectedDateKeys = Array.from(
    new Set(
      safeBundles.flatMap((bundle) =>
        Array.isArray(bundle?.selection?.selectedDateKeys)
          ? bundle.selection.selectedDateKeys
          : []
      )
    )
  );
  const chargeLines = safeBundles.flatMap((bundle) =>
    Array.isArray(bundle?.selection?.chargeLines)
      ? bundle.selection.chargeLines.map((line) => ({
          ...line,
          bundleId: getBundleId(bundle),
          bookingType: line?.bookingType || line?.planType || getBundleBookingType(bundle),
          planType: line?.planType || line?.bookingType || getBundleBookingType(bundle),
        }))
      : []
  );
  const totals = buildCombinedTotals(safeBundles);
  const primaryResource = resources[0] || null;

  return {
    payload: {
      draftStage: 'checkout',
      sourceRoute: '/cart',
      space: {
        spaceId: firstBundle?.space?.spaceId,
        slug: firstBundle?.space?.slug || '',
        name: firstBundle?.space?.name || 'Workspace',
        spaceType: firstBundle?.space?.spaceType || 'workspace',
      },
      selection: {
        mode: selectedSlots.length > 0 ? 'Time Slots' : 'Date Range',
        bookingType,
        durationCount: Math.max(
          1,
          chargeLines.reduce((sum, line) => sum + Number(line?.units || 0), 0) ||
            selectedSlots.length ||
            selectedDateKeys.length
        ),
        timezone: 'Asia/Kolkata',
        startDateTime,
        endDateTime,
        selectedDateKeys,
        selectedSlots,
        bookingSegments,
        chargeLines,
        selectedTimeRangeLabel:
          selectedSlots.length > 0
            ? `${selectedSlots.length} selected slot${selectedSlots.length === 1 ? '' : 's'}`
            : '',
        selectedDateRangeLabel:
          selectedDateKeys.length > 1
            ? `${selectedDateKeys[0]} - ${selectedDateKeys[selectedDateKeys.length - 1]}`
            : selectedDateKeys[0] || '',
        summaryLabel: `${safeBundles.length} cart bundle${safeBundles.length === 1 ? '' : 's'}`,
        planId: null,
        purchaseIntent: 'BOOKING',
        sourceCartDraftIds: safeBundles.map(getBundleId).filter(Boolean),
        primaryItem: primaryResource
          ? {
              id: primaryResource.resourceId,
              source: 'resource',
              name: primaryResource.name || 'Resource',
              type: primaryResource.type || bookingType,
              qty: 1,
              unitPrice: Number(primaryResource.unitPriceSnapshot || 0),
            }
          : null,
      },
      resources,
      addons,
      pricingSummary: {
        basePrice: totals.subtotal,
        gstPercentage: 18,
        gstAmount: totals.gst,
        discount: totals.discount,
        totalAmount: totals.total,
        couponCode: '',
        lineItems,
        currency: 'INR',
      },
      checkout: {
        paymentMethod: 'upi',
      },
    },
  };
}

function sortBundlesForCheckout(bundles = []) {
  return [...bundles].sort((left, right) => {
    const leftStart = left?.selection?.startDateTime
      ? new Date(left.selection.startDateTime).getTime()
      : Number.MAX_SAFE_INTEGER;
    const rightStart = right?.selection?.startDateTime
      ? new Date(right.selection.startDateTime).getTime()
      : Number.MAX_SAFE_INTEGER;
    if (leftStart !== rightStart) return leftStart - rightStart;

    const leftCreated = left?.createdAt ? new Date(left.createdAt).getTime() : 0;
    const rightCreated = right?.createdAt ? new Date(right.createdAt).getTime() : 0;
    return leftCreated - rightCreated;
  });
}

function CartPageLoading() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
      Preparing your cart...
    </div>
  );
}

function CartPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [currentPage, setCurrentPage] = useState(1);
  const [removingBundleId, setRemovingBundleId] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [cartNotice, setCartNotice] = useState('');
  const [proceeding, setProceeding] = useState(false);
  const [guestBundles, setGuestBundles] = useState([]);
  const [guestSyncing, setGuestSyncing] = useState(false);
  const autoCheckoutStartedRef = useRef(false);
  const autoGuestMergeStartedRef = useRef(false);

  const { bundles, bundleCount, isLoading, error, refetch, pagination } = useCartBundles({
    enabled: !authLoading && Boolean(user?._id),
    limit: CART_PAGE_SIZE,
    page: currentPage,
  });

  const cartSummaryQuery = useQuery({
    queryKey: ['cart-bundles-summary'],
    queryFn: fetchAllCartBundles,
    staleTime: 15000,
    enabled: !authLoading && Boolean(user?._id),
  });

  useEffect(() => {
    setGuestBundles(readGuestCartBundles());
    return subscribeGuestCart((bundles) => {
      setGuestBundles(Array.isArray(bundles) ? bundles : []);
    });
  }, []);

  useEffect(() => {
    if (pagination?.page && pagination.page !== currentPage) {
      setCurrentPage(pagination.page);
    }
  }, [currentPage, pagination?.page]);

  const summaryBundles = useMemo(() => {
    if (!user?._id) return dedupeCartBundles(guestBundles);
    return dedupeCartBundles(Array.isArray(cartSummaryQuery.data) ? cartSummaryQuery.data : bundles);
  }, [bundles, cartSummaryQuery.data, guestBundles, user?._id]);

  const visibleBundles = useMemo(
    () => dedupeCartBundles(user?._id ? bundles : guestBundles),
    [bundles, guestBundles, user?._id]
  );

  const invalidBundles = useMemo(
    () => summaryBundles.filter((bundle) => !isBundleCheckoutReady(bundle)),
    [summaryBundles]
  );
  const activeCheckoutBundles = useMemo(
    () => sortBundlesForCheckout(summaryBundles.filter(isBundleCheckoutReady)),
    [summaryBundles]
  );
  const checkoutBundles = activeCheckoutBundles;
  const combinedTotals = useMemo(() => buildCombinedTotals(activeCheckoutBundles), [activeCheckoutBundles]);
  const savedBundleCount = Number(
    summaryBundles.length ||
      visibleBundles.length ||
      (user?._id ? bundleCount : guestBundles.length) ||
      0
  );

  const visibleSlugs = useMemo(
    () =>
      Array.from(
        new Set(
          bundles
            .concat(!user?._id ? guestBundles : [])
            .map((bundle) => String(bundle?.space?.slug || '').trim())
            .filter(Boolean)
        )
      ),
    [bundles, guestBundles, user?._id]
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

  const syncGuestCartToServer = useCallback(async () => {
    const currentGuestBundles = readGuestCartBundles();
    if (!currentGuestBundles.length) return [];

    setGuestSyncing(true);
    try {
      const createdIds = [];
      for (const guestBundle of currentGuestBundles) {
        const payload = getServerCartPayloadFromGuestBundle(guestBundle);
        const created = await createBookingDraft(payload);
        const draftId = created?.data?.draft?.id || created?.data?.draft?._id || '';
        if (draftId) createdIds.push(draftId);
      }

      clearGuestCartBundles();
      setGuestBundles([]);
      await Promise.all([refetch(), cartSummaryQuery.refetch()]);
      return createdIds;
    } finally {
      setGuestSyncing(false);
    }
  }, [cartSummaryQuery, refetch]);

  const handleRecoverBundle = useCallback(
    (bundle) => {
      const bundleId = getBundleId(bundle);
      const slug = String(bundle?.space?.slug || '').trim();
      const resourceId = String(getBundlePrimaryResourceId(bundle) || '').trim();

      if (!bundleId || !slug) return;

      const nextSearch = new URLSearchParams();
      nextSearch.set('from', '/cart');
      nextSearch.set('recoverBundle', bundleId);
      if (resourceId) {
        nextSearch.set('recoverResource', resourceId);
      }

      router.push(`/space/${slug}?${nextSearch.toString()}`);
    },
    [router]
  );

  const handleRemoveBundle = useCallback(
    async (bundleId) => {
      if (!bundleId) return;

      try {
        setCheckoutError('');
        setRemovingBundleId(bundleId);
        if (!user?._id) {
          removeGuestCartBundle(bundleId);
          return;
        }
        await cancelBookingDraft(bundleId, { reason: 'removed_from_cart' });
        await Promise.all([refetch(), cartSummaryQuery.refetch()]);
      } finally {
        setRemovingBundleId('');
      }
    },
    [cartSummaryQuery, refetch, user?._id]
  );

  const handleProceedToCheckout = useCallback(async () => {
    if (activeCheckoutBundles.length === 0) {
      setCheckoutError('No active booking bundles are ready for checkout.');
      return;
    }

    if (!user?._id) {
      redirectToLoginWithIntent(router, '/cart?merge=1');
      return;
    }

    try {
      setProceeding(true);
      setCheckoutError('');
      await syncGuestCartToServer();
      const latestBundles = sortBundlesForCheckout(dedupeCartBundles(await fetchAllCartBundles()));
      const latestActiveBundles = latestBundles.filter(isBundleCheckoutReady);
      if (latestActiveBundles.length === 0) {
        setCheckoutError(
          'No active booking bundles are ready for checkout. Please remove expired items or choose a fresh time.'
        );
        return;
      }
      const { payload, error } = buildCombinedCheckoutPayload(latestActiveBundles);

      if (error || !payload) {
        setCheckoutError(error || 'No saved booking bundle is ready for checkout.');
        return;
      }

      const created = await createBookingDraft(payload);
      const checkoutDraftId = created?.data?.draft?.id || created?.data?.draft?._id || '';
      if (!checkoutDraftId) {
        setCheckoutError('Checkout could not be prepared from your saved cart.');
        return;
      }

      router.push(`/checkout/${checkoutDraftId}`);
    } finally {
      setProceeding(false);
    }
  }, [activeCheckoutBundles.length, checkoutBundles, router, syncGuestCartToServer, user?._id]);

  useEffect(() => {
    if (authLoading || !user?._id || guestSyncing) return;
    if (searchParams?.get('merge') === '1') return;
    if (autoGuestMergeStartedRef.current) return;
    if (guestBundles.length === 0) return;

    autoGuestMergeStartedRef.current = true;
    syncGuestCartToServer().catch((error) => {
      autoGuestMergeStartedRef.current = false;
      setCheckoutError(
        error?.response?.data?.error ||
          error?.message ||
          'Guest cart could not be synced. Please try again.'
      );
    });
  }, [
    authLoading,
    guestBundles.length,
    guestSyncing,
    searchParams,
    syncGuestCartToServer,
    user?._id,
  ]);

  useEffect(() => {
    if (authLoading || !user?._id || guestSyncing) return;
    if (searchParams?.get('merge') !== '1') return;
    if (autoCheckoutStartedRef.current) return;

    autoCheckoutStartedRef.current = true;
    const mergeAfterLogin = async () => {
      try {
        setCheckoutError('');
        const syncedDraftIds = await syncGuestCartToServer();
        setCartNotice(
          syncedDraftIds.length > 0
            ? `${syncedDraftIds.length} guest bundle${syncedDraftIds.length === 1 ? '' : 's'} merged into your saved cart.`
            : 'Your saved cart is ready.'
        );
      } catch (error) {
        setCheckoutError(
          error?.response?.data?.error ||
            error?.message ||
            'Guest cart could not be synced. Please try again.'
        );
      } finally {
        router.replace('/cart');
      }
    };

    mergeAfterLogin();
  }, [
    authLoading,
    guestSyncing,
    router,
    searchParams,
    syncGuestCartToServer,
    user?._id,
  ]);

  const handlePageChange = useCallback(
    (nextPage) => {
      const boundedPage = Math.max(1, Math.min(Number(nextPage || 1), pagination?.totalPages || 1));
      setCurrentPage(boundedPage);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pagination?.totalPages]
  );

  if (authLoading) {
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
              {savedBundleCount} bundle{savedBundleCount === 1 ? '' : 's'}
            </div>
          </div>
        </section>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error?.response?.data?.error || error?.message || 'Cart could not be loaded.'}
          </div>
        ) : null}

        {checkoutError ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {checkoutError}
          </div>
        ) : null}

        {cartNotice ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {cartNotice}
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
                    <div className="h-28 rounded-[22px] bg-slate-200" />
                    <div className="h-28 rounded-[22px] bg-slate-200" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-24 rounded-[22px] bg-slate-200" />
                    <div className="h-11 rounded-full bg-slate-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!isLoading && visibleBundles.length === 0 ? (
          <div className="mt-8 rounded-[30px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-slate-100 text-slate-400">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
              Your cart is empty
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500">
              Select a resource, choose its availability on the details page, and then save the
              bundle to cart for later checkout.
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

        {!isLoading && visibleBundles.length > 0 ? (
          <>
          <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
              <div className="grid min-w-0 gap-4">
                {visibleBundles.map((bundle, index) => {
                  const bundleId = getBundleId(bundle);
                  const bundleSpace = spacePreviewBySlug.get(bundle?.space?.slug || '') || null;
                  const primaryResource = resolvePrimaryResource(bundle, bundleSpace);

                  return (
                    <CartBundleCard
                      key={`${bundleId || 'cart-bundle'}-${index}`}
                      bundle={bundle}
                      removing={removingBundleId === bundleId}
                      onRemove={() => handleRemoveBundle(bundleId)}
                      onRecover={() => handleRecoverBundle(bundle)}
                      resourcePreview={{
                        ...primaryResource,
                        addons: getBundleAddonSummary(bundle),
                        resourceCount: getBundleResourceCount(bundle),
                        bookingSummary: getBundleBookingSummary(bundle),
                        resourceLine: getBundleResourceLine(bundle),
                      }}
                    />
                  );
                })}
              </div>

              <aside className="space-y-4 xl:sticky xl:top-6">
                <section className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_14px_38px_rgba(15,23,42,0.05)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Cart summary
                  </p>
                  <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
                    Ready for checkout
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Confirm saved totals and continue directly to the marketplace checkout.
                  </p>

                  {invalidBundles.length > 0 ? (
                    <div className="mt-4 rounded-[18px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-5 text-amber-800">
                      {invalidBundles.length} saved bundle
                      {invalidBundles.length === 1 ? '' : 's'} need review and are not included
                      in checkout totals.
                    </div>
                  ) : null}

                  <div className="mt-4 space-y-3 rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-600">Active bundles</span>
                      <span className="font-semibold text-slate-900">
                        {activeCheckoutBundles.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        Rs. {formatMoney(combinedTotals.subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-600">GST</span>
                      <span className="font-semibold text-slate-900">
                        Rs. {formatMoney(combinedTotals.gst)}
                      </span>
                    </div>
                    {Number(combinedTotals.discount || 0) > 0 ? (
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-emerald-600">Discount</span>
                        <span className="font-semibold text-emerald-600">
                          -Rs. {formatMoney(combinedTotals.discount)}
                        </span>
                      </div>
                    ) : null}
                    <div className="border-t border-slate-200 pt-3">
                      <div className="flex items-end justify-between gap-3">
                        <span className="font-semibold text-slate-900">Grand total</span>
                        <span className="text-2xl font-bold tracking-tight text-slate-900">
                          Rs. {formatMoney(combinedTotals.total)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    disabled={
                      proceeding ||
                      guestSyncing ||
                      activeCheckoutBundles.length === 0
                    }
                    className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {proceeding || guestSyncing ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : (
                      <CalendarDays className="h-4.5 w-4.5" />
                    )}
                    {!user?._id ? 'Login to Checkout' : 'Proceed to Checkout'}
                  </button>
                </section>
              </aside>
            </div>

            <CartPaginationControls
              page={pagination?.page || 1}
              totalPages={pagination?.totalPages || 1}
              total={pagination?.total || savedBundleCount}
              limit={pagination?.limit || CART_PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense fallback={<CartPageLoading />}>
      <CartPageContent />
    </Suspense>
  );
}
