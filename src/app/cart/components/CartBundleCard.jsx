'use client';

import Image from 'next/image';
import { CalendarDays, Layers3, Loader2, ShoppingBag, Trash2, Users } from 'lucide-react';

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
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200">
      <div className="flex flex-col items-center gap-2 text-slate-400">
        <Layers3 className="h-6 w-6" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">Resource</span>
      </div>
    </div>
  );
}

export default function CartBundleCard({
  bundle,
  active,
  removing,
  reserving,
  onRemove,
  onReserve,
  resourcePreview,
  children,
}) {
  const addons = Array.isArray(resourcePreview?.addons) ? resourcePreview.addons : [];
  const subtotal = Number(bundle?.pricingSummary?.basePrice || 0);
  const total = Number(bundle?.pricingSummary?.totalAmount || 0);
  const gstAmount = Number(bundle?.pricingSummary?.gstAmount || 0);
  const resourceCount = Math.max(1, Number(resourcePreview?.resourceCount || 1));
  const imageUrl = resourcePreview?.image || '';
  const displayCapacity = Number(resourcePreview?.capacity || 0) > 0 ? resourcePreview.capacity : null;

  return (
    <article className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_16px_46px_rgba(15,23,42,0.05)] transition hover:border-slate-300 hover:shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
      <div className="grid gap-0 xl:grid-cols-[220px_minmax(0,1fr)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 xl:aspect-auto xl:min-h-full">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={resourcePreview?.name || 'Cart resource'}
              fill
              sizes="(max-width: 1279px) 100vw, 220px"
              className="object-cover object-center"
            />
          ) : (
            <ImageFallback />
          )}

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent px-4 pb-4 pt-14">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
                {formatCategoryLabel(resourcePreview?.category)}
              </span>
              <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
                {formatPlanLabel(bundle?.selection?.bookingType)}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_248px] xl:items-start">
            <div className="min-w-0 space-y-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-600">
                  {bundle?.space?.name || 'Workspace'}
                </p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  {resourcePreview?.name || 'Resource'}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {formatCategoryLabel(resourcePreview?.category)}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {resourceCount} resource{resourceCount === 1 ? '' : 's'}
                  </span>
                  {displayCapacity ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {displayCapacity} seats
                    </span>
                    ) : null}
                </div>
              </div>

              <div className="rounded-[22px] border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">Selected shop add-ons</p>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                    <ShoppingBag className="h-3.5 w-3.5 text-orange-600" />
                    {addons.length} item{addons.length === 1 ? '' : 's'}
                  </div>
                </div>

                {addons.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {addons.map((addon) => (
                      <span
                        key={`${bundle.id || bundle._id}-${addon.id}`}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {addon.name}
                        {Number(addon.quantity || 1) > 1 ? ` x${Number(addon.quantity || 1)}` : ''}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                    No add-ons saved in this bundle.
                  </div>
                )}
              </div>

              {active ? children : null}
            </div>

            <div className="space-y-3">
              <div className="rounded-[22px] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-orange-50 p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Pricing summary
                </p>
                <div className="mt-3 space-y-2.5 text-sm text-slate-600">
                  <div className="flex items-center justify-between gap-3">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">Rs. {formatMoney(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>GST</span>
                    <span className="font-semibold text-slate-900">Rs. {formatMoney(gstAmount)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-3">
                    <div className="flex items-end justify-between gap-3">
                      <span className="font-semibold text-slate-900">Bundle total</span>
                      <span className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                        Rs. {formatMoney(total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                <button
                  type="button"
                  onClick={onReserve}
                  disabled={removing || reserving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {reserving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CalendarDays className="h-4 w-4" />
                  )}
                  Reserve Now
                </button>

                <button
                  type="button"
                  onClick={onRemove}
                  disabled={removing || reserving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {removing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
