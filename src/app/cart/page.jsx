'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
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
import { cancelBookingDraft, fetchSpaceDetails, listBookingDrafts } from '../../lib/api';
import { useCartBundles } from '../../hooks/useCartBundles';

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

export default function CartPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [currentPage, setCurrentPage] = useState(1);
  const [removingBundleId, setRemovingBundleId] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [proceeding, setProceeding] = useState(false);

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
    if (authLoading) return;
    if (!user?._id) {
      redirectToLoginWithIntent(router, '/cart');
    }
  }, [authLoading, router, user?._id]);

  useEffect(() => {
    if (pagination?.page && pagination.page !== currentPage) {
      setCurrentPage(pagination.page);
    }
  }, [currentPage, pagination?.page]);

  const summaryBundles = useMemo(() => {
    return Array.isArray(cartSummaryQuery.data) ? cartSummaryQuery.data : bundles;
  }, [bundles, cartSummaryQuery.data]);

  const checkoutBundles = useMemo(() => sortBundlesForCheckout(summaryBundles), [summaryBundles]);
  const combinedTotals = useMemo(() => buildCombinedTotals(summaryBundles), [summaryBundles]);
  const checkoutBundleCount = Number(bundleCount || summaryBundles.length || bundles.length || 0);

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

  const handleRemoveBundle = useCallback(
    async (bundleId) => {
      if (!bundleId) return;

      try {
        setCheckoutError('');
        setRemovingBundleId(bundleId);
        await cancelBookingDraft(bundleId, { reason: 'removed_from_cart' });
        await Promise.all([refetch(), cartSummaryQuery.refetch()]);
      } finally {
        setRemovingBundleId('');
      }
    },
    [cartSummaryQuery, refetch]
  );

  const handleProceedToCheckout = useCallback(async () => {
    if (checkoutBundleCount === 0) {
      setCheckoutError('No saved booking bundle is ready for checkout.');
      return;
    }

    try {
      setProceeding(true);
      setCheckoutError('');
      const nextDraftId = getBundleId(checkoutBundles[0]);
      if (!nextDraftId) {
        setCheckoutError('No saved booking bundle is ready for checkout.');
        return;
      }
      router.push(`/checkout/${nextDraftId}`);
    } finally {
      setProceeding(false);
    }
  }, [checkoutBundleCount, checkoutBundles, router]);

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

        {checkoutError ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {checkoutError}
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

        {!isLoading && bundles.length === 0 ? (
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

        {!isLoading && bundles.length > 0 ? (
          <>
          <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
              <div className="grid min-w-0 gap-4">
                {bundles.map((bundle) => {
                  const bundleId = getBundleId(bundle);
                  const bundleSpace = spacePreviewBySlug.get(bundle?.space?.slug || '') || null;
                  const primaryResource = resolvePrimaryResource(bundle, bundleSpace);

                  return (
                    <CartBundleCard
                      key={bundleId}
                      bundle={bundle}
                      removing={removingBundleId === bundleId}
                      onRemove={() => handleRemoveBundle(bundleId)}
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

                  <div className="mt-4 space-y-3 rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-600">Bundles</span>
                      <span className="font-semibold text-slate-900">{summaryBundles.length}</span>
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
                    disabled={proceeding || checkoutBundleCount === 0}
                    className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {proceeding ? (
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    ) : (
                      <CalendarDays className="h-4.5 w-4.5" />
                    )}
                    Proceed to Checkout
                  </button>
                </section>
              </aside>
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
