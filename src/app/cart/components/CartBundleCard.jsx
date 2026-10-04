'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  AlertTriangle,
  CalendarDays,
  Eye,
  Layers3,
  Loader2,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';

function formatMoney(value) {
  return Number(Math.round(Number(value || 0))).toLocaleString('en-IN');
}

function formatPlanLabel(value) {
  return String(value || 'daily')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatCategoryLabel(value) {
  return String(value || 'resource')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function ImageFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-orange-50">
      <div className="flex flex-col items-center gap-1.5 text-slate-400">
        <Layers3 className="h-5 w-5" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em]">Resource</span>
      </div>
    </div>
  );
}

function getLifecycleBadge(bundle) {
  const state = String(bundle?.cartLifecycle?.state || 'ACTIVE').toUpperCase();
  if (state === 'UNAVAILABLE') {
    return {
      label: 'Needs review',
      className: 'border-amber-200 bg-amber-50 text-amber-800',
      message:
        bundle?.cartLifecycle?.message ||
        'This saved bundle is no longer available. Choose a new time or remove it.',
    };
  }
  if (state === 'EXPIRED') {
    return {
      label: 'Expired',
      className: 'border-slate-200 bg-slate-100 text-slate-700',
      message: bundle?.cartLifecycle?.message || 'This saved bundle expired.',
    };
  }
  if (state === 'CHECKOUT_COMPLETED') {
    return {
      label: 'Completed',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      message: bundle?.cartLifecycle?.message || '',
    };
  }
  return null;
}

function DetailRow({ label, value, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-slate-500">{label}</span>
      <span
        className={
          strong
            ? 'text-right font-semibold text-slate-950'
            : 'text-right font-medium text-slate-800'
        }
      >
        {value}
      </span>
    </div>
  );
}

export default function CartBundleCard({
  bundle,
  removing,
  onRemove,
  onRecover,
  resourcePreview,
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (!detailsOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDetailsOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [detailsOpen]);

  const addons = Array.isArray(resourcePreview?.addons) ? resourcePreview.addons : [];
  const subtotal = Number(bundle?.pricingSummary?.basePrice || 0);
  const total = Number(bundle?.pricingSummary?.totalAmount || 0);
  const gstAmount = Number(bundle?.pricingSummary?.gstAmount || 0);
  const discount = Number(bundle?.pricingSummary?.discount || 0);
  const resourceCount = Math.max(1, Number(resourcePreview?.resourceCount || 1));
  const imageUrl = resourcePreview?.image || '';
  const displayCapacity = Number(resourcePreview?.capacity || 0) > 0 ? resourcePreview.capacity : null;
  const bookingSummary = resourcePreview?.bookingSummary || {};
  const resourceLine = resourcePreview?.resourceLine || null;
  const bookingTypeLabel = formatPlanLabel(bundle?.selection?.bookingType);
  const categoryLabel = formatCategoryLabel(resourcePreview?.category);
  const specialRequests =
    bundle?.specialRequests ||
    bundle?.selection?.specialRequests ||
    bundle?.notes ||
    bundle?.selection?.notes ||
    '';
  const lifecycleState = String(bundle?.cartLifecycle?.state || 'ACTIVE').toUpperCase();
  const lifecycleBadge = getLifecycleBadge(bundle);
  const canRecoverExpiredBundle = lifecycleState === 'EXPIRED' && typeof onRecover === 'function';

  return (
    <>
      <article className="w-full overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_12px_34px_rgba(15,23,42,0.055)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_18px_46px_rgba(15,23,42,0.09)]">
        <div className="relative grid grid-cols-1 sm:min-h-[188px] sm:grid-cols-[188px_minmax(0,1fr)]">
          <div className="relative h-40 overflow-hidden bg-slate-100 sm:h-auto sm:min-h-[188px]">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={resourcePreview?.name || 'Cart resource'}
                fill
                sizes="168px"
                className="object-cover object-center"
                loading="lazy"
              />
            ) : (
              <ImageFallback />
            )}
          </div>

          <div className="flex min-w-0 flex-col px-4 py-4 pr-24">
            <div className="flex min-w-0 items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-600">
                  {bundle?.space?.name || 'Workspace'}
                </p>
                <h2 className="mt-1 truncate text-lg font-semibold tracking-tight text-slate-950">
                  {resourcePreview?.name || 'Resource'}
                </h2>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Total
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-slate-950">
                  Rs. {formatMoney(total)}
                </p>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {lifecycleBadge ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${lifecycleBadge.className}`}
                >
                  <AlertTriangle className="h-3 w-3" />
                  {lifecycleBadge.label}
                </span>
              ) : null}
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {categoryLabel}
              </span>
              {displayCapacity ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  <Users className="h-3 w-3 text-slate-400" />
                  {displayCapacity} seats
                </span>
              ) : null}
              <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {bookingTypeLabel}
              </span>
            </div>

            <div className="mt-3 min-w-0 rounded-[18px] border border-slate-100 bg-slate-50/70 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span className="truncate">
                  {bookingSummary?.summaryLabel || 'Booking window selected'}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-slate-500">
                {bookingSummary?.displayStart || 'Start pending'}
                {bookingSummary?.displayEnd ? ` - ${bookingSummary.displayEnd}` : ''}
              </p>
            </div>

            {lifecycleBadge?.message ? (
              <div className="mt-2 rounded-[16px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-5 text-amber-800">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{lifecycleBadge.message}</span>
                </div>
                {canRecoverExpiredBundle ? (
                  <button
                    type="button"
                    onClick={onRecover}
                    className="mt-2 inline-flex h-8 items-center justify-center rounded-full border border-amber-300 bg-white px-3 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    Choose other time slot
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Subtotal Rs. {formatMoney(subtotal)}</span>
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="inline-flex items-center gap-1">
                  <ShoppingBag className="h-3.5 w-3.5 text-orange-600" />
                  {addons.length} add-on{addons.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={removing}
            className="absolute right-14 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-100 bg-white text-rose-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Delete cart item"
          >
            {removing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
            aria-label="View cart item details"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </article>

      {detailsOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Cart item details"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDetailsOpen(false);
          }}
        >
          <div className="max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-[30px] border border-white/60 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
                  Saved cart details
                </p>
                <h2 className="mt-1 truncate text-2xl font-semibold tracking-tight text-slate-950">
                  {resourcePreview?.name || 'Resource'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {bundle?.space?.name || 'Workspace'} - {categoryLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                aria-label="Close cart item details"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="max-h-[calc(88vh-86px)] overflow-y-auto p-5 sm:p-6">
              <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                <div className="space-y-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-slate-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={resourcePreview?.name || 'Cart resource'}
                        fill
                        sizes="280px"
                        className="object-cover object-center"
                      />
                    ) : (
                      <ImageFallback />
                    )}
                  </div>

                  <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Quick summary
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {categoryLabel}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                        {bookingTypeLabel}
                      </span>
                      {displayCapacity ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {displayCapacity} seats
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <section className="rounded-[24px] border border-slate-200 bg-white p-4">
                    <h3 className="text-base font-semibold text-slate-950">Booking window</h3>
                    {lifecycleBadge?.message ? (
                      <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                        {lifecycleBadge.message}
                      </div>
                    ) : null}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                          Start
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {bookingSummary?.displayStart || 'Pending'}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                          End
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {bookingSummary?.displayEnd || 'Pending'}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-500">
                      {bookingSummary?.summaryLabel || 'Booking window selected'}
                    </p>
                  </section>

                  <section className="rounded-[24px] border border-slate-200 bg-white p-4">
                    <h3 className="text-base font-semibold text-slate-950">Resource details</h3>
                    <div className="mt-4 space-y-3">
                      <DetailRow label="Resource" value={resourcePreview?.name || 'Resource'} />
                      <DetailRow label="Type" value={categoryLabel} />
                      <DetailRow label="Booking type" value={bookingTypeLabel} />
                      <DetailRow label="Resources" value={resourceCount} />
                      {displayCapacity ? <DetailRow label="Seats" value={displayCapacity} /> : null}
                    </div>
                  </section>

                  <section className="rounded-[24px] border border-slate-200 bg-white p-4">
                    <h3 className="text-base font-semibold text-slate-950">Pricing breakdown</h3>
                    <div className="mt-4 space-y-3">
                      {resourceLine ? (
                        <div className="rounded-2xl bg-slate-50 p-3 text-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">{resourceLine.name}</p>
                              <p className="mt-1 text-xs text-slate-500">
                                {resourceLine.detail || `${resourceLine.quantity} x ${bookingTypeLabel}`}
                              </p>
                            </div>
                            <p className="font-semibold text-slate-950">
                              Rs. {formatMoney(resourceLine.lineTotal)}
                            </p>
                          </div>
                        </div>
                      ) : null}
                      <DetailRow label="Subtotal" value={`Rs. ${formatMoney(subtotal)}`} />
                      <DetailRow label="GST / tax" value={`Rs. ${formatMoney(gstAmount)}`} />
                      {discount > 0 ? (
                        <DetailRow label="Discount" value={`-Rs. ${formatMoney(discount)}`} />
                      ) : null}
                      <div className="border-t border-slate-200 pt-3">
                        <DetailRow label="Total amount" value={`Rs. ${formatMoney(total)}`} strong />
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              <section className="mt-5 rounded-[24px] border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-slate-950">Selected shop add-ons</h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    <ShoppingBag className="h-3.5 w-3.5 text-orange-600" />
                    {addons.length} item{addons.length === 1 ? '' : 's'}
                  </span>
                </div>

                {addons.length > 0 ? (
                  <div className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100">
                    {addons.map((addon, index) => (
                      <div
                        key={`${bundle.id || bundle._id || 'bundle'}-${addon.id || addon.addonId || addon.name || 'addon'}-${index}`}
                        className="grid gap-2 bg-white px-3 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_110px_110px] sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{addon.name}</p>
                          <p className="text-xs text-slate-500">
                            Qty {Number(addon.quantity || 1)} x Rs. {formatMoney(addon.unitPrice || 0)}
                          </p>
                        </div>
                        <div className="text-slate-500 sm:text-right">
                          Rs. {formatMoney(addon.unitPrice || 0)} each
                        </div>
                        <div className="font-semibold text-slate-950 sm:text-right">
                          Rs. {formatMoney(addon.lineTotal || 0)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    No add-ons saved in this bundle.
                  </div>
                )}
              </section>

              {specialRequests ? (
                <section className="mt-5 rounded-[24px] border border-slate-200 bg-white p-4">
                  <h3 className="text-base font-semibold text-slate-950">Notes</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{specialRequests}</p>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
