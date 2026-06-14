'use client';

import { useEffect, useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CalendarDays, Loader2, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { redirectToLoginWithIntent } from '../../../lib/auth';
import { fetchSpaceDetails, listBookingDrafts } from '../../../lib/api';
import {
  getBundleAddonSummary,
  getBundleBookingSummary,
  resolvePrimaryResource,
} from '../../cart/utils/cartBundlePresentation';

const CHECKOUT_REVIEW_FETCH_LIMIT = 50;

function formatMoney(value) {
  return Number(Math.round(Number(value || 0))).toLocaleString('en-IN');
}

function getBundleId(bundle) {
  return String(bundle?.id || bundle?._id || '');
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

async function fetchAllCartBundles() {
  const drafts = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await listBookingDrafts({
      status: 'active',
      draftStage: 'cart',
      page,
      limit: CHECKOUT_REVIEW_FETCH_LIMIT,
    });

    const pageDrafts = Array.isArray(response?.data?.drafts) ? response.data.drafts : [];
    drafts.push(...pageDrafts);
    totalPages = Math.max(1, Number(response?.data?.pagination?.totalPages || 1));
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

export default function CartCheckoutReview() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      redirectToLoginWithIntent(router, '/checkout?from=cart');
    }
  }, [authLoading, router, user?._id]);

  const { data: bundles = [], isLoading, error } = useQuery({
    queryKey: ['checkout-cart-review'],
    queryFn: fetchAllCartBundles,
    staleTime: 15000,
    enabled: !authLoading && Boolean(user?._id),
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
        Preparing checkout review...
      </div>
    );
  }

  if (!user?._id) {
    return null;
  }

  const orderedBundles = useMemo(() => sortBundlesForCheckout(bundles), [bundles]);
  const nextBundle = orderedBundles[0] || null;
  const combinedTotals = useMemo(() => buildCombinedTotals(orderedBundles), [orderedBundles]);

  const visibleSlugs = useMemo(
    () =>
      Array.from(
        new Set(
          orderedBundles
            .map((bundle) => String(bundle?.space?.slug || '').trim())
            .filter(Boolean)
        )
      ),
    [orderedBundles]
  );

  const spacePreviewQueries = useQueries({
    queries: visibleSlugs.map((slug) => ({
      queryKey: ['checkout-cart-space-preview', slug],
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
        Preparing checkout review...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error?.response?.data?.error || error?.message || 'Checkout review could not be loaded.'}
        </div>
      </div>
    );
  }

  if (!orderedBundles.length) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-[28px] border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            No saved bundles are ready for checkout
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Add a resource with its selected availability to cart first, then continue from here.
          </p>
          <button
            type="button"
            onClick={() => router.push('/cart')}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#eef2ff_0%,_#ffffff_35%,_#f8fafc_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section className="rounded-[28px] border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.push('/cart')}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
                aria-label="Back to cart"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-600">
                  Checkout
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  Review saved bundles
                </h1>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700">
              <ShoppingBag className="h-4 w-4 text-indigo-600" />
              {orderedBundles.length} bundle{orderedBundles.length === 1 ? '' : 's'}
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
          <div className="space-y-4">
            {orderedBundles.map((bundle) => {
              const bundleId = getBundleId(bundle);
              const bundleSpace = spacePreviewBySlug.get(bundle?.space?.slug || '') || null;
              const primaryResource = resolvePrimaryResource(bundle, bundleSpace);
              const bookingSummary = getBundleBookingSummary(bundle);
              const addons = getBundleAddonSummary(bundle);

              return (
                <article
                  key={bundleId}
                  className="rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-600">
                        {bundle?.space?.name || 'Workspace'}
                      </p>
                      <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
                        {primaryResource?.name || 'Resource'}
                      </h2>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          {String(primaryResource?.category || 'resource')
                            .replace(/[_-]+/g, ' ')
                            .replace(/\b\w/g, (character) => character.toUpperCase())}
                        </span>
                        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                          {String(bundle?.selection?.bookingType || 'daily')
                            .replace(/[_-]+/g, ' ')
                            .replace(/\b\w/g, (character) => character.toUpperCase())}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-3 text-left lg:min-w-[220px] lg:text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Bundle total
                      </p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                        Rs. {formatMoney(bundle?.pricingSummary?.totalAmount || 0)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Subtotal Rs. {formatMoney(bundle?.pricingSummary?.basePrice || 0)} • GST Rs.{' '}
                        {formatMoney(bundle?.pricingSummary?.gstAmount || 0)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <div className="rounded-[20px] border border-slate-200 bg-slate-50/70 px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <CalendarDays className="h-4 w-4 text-orange-600" />
                        Selected booking
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-900">
                        {bookingSummary?.summaryLabel || 'Booking window selected'}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {bookingSummary?.displayStart || 'Start pending'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {bookingSummary?.displayEnd || 'End pending'}
                      </p>
                    </div>

                    <div className="rounded-[20px] border border-slate-200 bg-slate-50/70 px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <ShoppingBag className="h-4 w-4 text-orange-600" />
                        Selected shop add-ons
                      </div>
                      {addons.length > 0 ? (
                        <div className="mt-3 space-y-2">
                          {addons.map((addon) => (
                            <div
                              key={`${bundleId}-${addon.id}`}
                              className="flex items-start justify-between gap-3 text-sm"
                            >
                              <div>
                                <div className="font-medium text-slate-900">{addon.name}</div>
                                <div className="text-slate-500">
                                  Qty {addon.quantity} x Rs. {formatMoney(addon.unitPrice)}
                                </div>
                              </div>
                              <div className="font-semibold text-slate-900">
                                Rs. {formatMoney(addon.lineTotal)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 text-sm text-slate-500">
                          No add-ons saved in this bundle.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="space-y-4 xl:sticky xl:top-6">
            <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Checkout summary
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
                Saved totals
              </h2>

              <div className="mt-5 space-y-3 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-600">Bundles</span>
                  <span className="font-semibold text-slate-900">{orderedBundles.length}</span>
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
                onClick={() => {
                  const nextDraftId = getBundleId(nextBundle);
                  if (!nextDraftId) return;
                  router.push(`/checkout/${nextDraftId}`);
                }}
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <CalendarDays className="h-4.5 w-4.5" />
                Continue to payment
              </button>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                Every saved bundle stays visible in checkout review before continuing into the payment-ready draft flow.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
