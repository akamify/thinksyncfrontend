'use client';

import React from 'react';
import { formatINR } from '../../../lib/checkoutUtils';

/**
 Props:
  - selectedSpaceName: string
  - displayStart: string (client-side formatted)
  - displayEnd: string
  - lineItems: [{id,name,type,qty,unit,detail?}]
  - subtotal, gstAmount, total: numbers
  - specialRequests, setSpecialRequests
  - method, setMethod
  - loading, onConfirm, onBack, onClear, unresolvedPlanId
  - discountAmount?: number
  - finalTotal?: number
  - couponSection?: React.ReactNode
*/
export default function CheckoutUI({
  selectedSpaceName,
  displayStart,
  displayEnd,
  lineItems = [],
  subtotal = 0,
  gstAmount = 0,
  total = 0,
  specialRequests,
  setSpecialRequests,
  finalTotal = 0,
  method,
  discountAmount = 0,
  setMethod,
  loading,
  durableBookingStatus = '',
  isRetryPayment = false,
  onConfirm,
  onBack,
  onClear,
  unresolvedPlanId,
  couponSection = null,
  validationIssues = [],
}) {
  const paymentMethods = [
    { id: 'upi', label: 'UPI', desc: 'Pay instantly with UPI apps', accent: 'from-emerald-500 to-teal-500' },
    { id: 'card', label: 'Card', desc: 'Debit / Credit card payment', accent: 'from-indigo-500 to-violet-500' },
    { id: 'netbanking', label: 'Net Banking', desc: 'Wallet / bank transfer', accent: 'from-sky-500 to-blue-500' },
  ];

  const payableNow = finalTotal || total;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#eef2ff_0%,_#ffffff_35%,_#f8fafc_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1 text-xs font-semibold tracking-wide text-indigo-600 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Marketplace checkout
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Review and complete your booking
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Check booking details, add notes, choose payment method, and confirm your order from
            one clean screen.
          </p>
        </div>

        {unresolvedPlanId && (
          <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 px-4 py-4 text-rose-800 shadow-sm">
            <strong className="block text-sm sm:text-base">Selected plan missing internal ID</strong>
            <div className="mt-1 text-sm leading-6 text-rose-700">
              We could not find an internal planId for the selected plan. Re-select the duration or contact support.
            </div>
          </div>
        )}

        {durableBookingStatus && durableBookingStatus !== 'confirmed' && (
          <div className="mb-6 rounded-3xl border border-indigo-200 bg-indigo-50 px-4 py-4 text-indigo-900 shadow-sm">
            <strong className="block text-sm sm:text-base">Booking saved safely</strong>
            <div className="mt-1 text-sm leading-6 text-indigo-700">
              Your booking draft is stored on the server. You can refresh this page or resume payment later.
            </div>
          </div>
        )}

        {validationIssues.length > 0 && (
          <div className="mb-6 rounded-3xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900 shadow-sm">
            <strong className="block text-sm sm:text-base">Review required before payment</strong>
            <div className="mt-2 space-y-2 text-sm leading-6 text-amber-800">
              {validationIssues.map((issue, index) => (
                <div key={`${issue?.code || "issue"}-${index}`}>
                  {issue?.message || "This booking draft needs your review."}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT */}
          <div className="space-y-6 lg:col-span-7">
            {/* Booking details */}
            <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 px-5 py-5 sm:px-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Booking details</h2>
                    <p className="mt-1 text-sm text-slate-500">Verify the selected space and duration.</p>
                  </div>
                  <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-600 shadow-sm ring-1 ring-indigo-100">
                    Secure checkout
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Space</p>
                    <p className="mt-2 text-base font-semibold text-slate-900">
                      {selectedSpaceName || '—'}
                    </p>
                  </div>

                  <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-slate-900 to-slate-700 p-4 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                      Booking duration
                    </p>
                    <p className="mt-2 text-sm font-semibold">{displayStart || '—'}</p>
                    <p className="mt-1 text-sm text-slate-300">{displayEnd || '—'}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Items */}
            <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">Items</h2>
                    <p className="mt-1 text-sm text-slate-500">All selected items and services are listed below.</p>
                  </div>
                  <div className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                    {lineItems.length} item{lineItems.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              <div className="p-2 sm:p-3">
                {lineItems.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
                    No items in cart
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lineItems.map((it, index) => {
                      const itemTotal = Number(it.unit || 0) * Number(it.qty || 1);
                      const itemKey = [
                        it.bundleId || 'bundle',
                        it.id || it.refId || it.name || 'item',
                        it.bookingType || it.planType || it.type || 'type',
                        it.detail || 'detail',
                        index,
                      ].join('-');

                      return (
                        <div
                          key={itemKey}
                          className="rounded-3xl border border-slate-100 bg-gradient-to-r from-white to-slate-50 px-4 py-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:px-5"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                                  {it.name}
                                </h3>
                                <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                                  {it.type}
                                </span>
                              </div>

                              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                                <span>Qty: {it.qty}</span>
                                {it.detail ? <span className="hidden sm:inline">•</span> : null}
                                {it.detail ? <span>{it.detail}</span> : null}
                              </div>
                              {Array.isArray(it.inclusions) && it.inclusions.length ? (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {it.inclusions.slice(0, 6).map((item, inclusionIndex) => (
                                    <span
                                      key={`${item}-${inclusionIndex}`}
                                      className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                  {it.inclusions.length > 6 ? (
                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                                      +{it.inclusions.length - 6} more
                                    </span>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>

                            <div className="text-left sm:text-right">
                              <div className="text-lg font-bold text-slate-900">
                                {formatINR(itemTotal)}
                              </div>
                              <div className="mt-1 text-xs text-slate-500">
                                {formatINR(it.unit || 0)} each
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Special requests */}
            <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <h2 className="text-xl font-semibold text-slate-900">Special requests</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add any notes for the host or setup instructions.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Notes for this booking
                  </span>
                  <textarea
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Example: Need extra chairs, early access, parking assistance..."
                    className="min-h-36 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-5">
            <div className="sticky top-4 space-y-6 lg:top-6">
              {couponSection ? <div className="w-full">{couponSection}</div> : null}

              {/* Summary */}
              <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
                <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                  <h2 className="text-xl font-semibold text-slate-900">Price summary</h2>
                  <p className="mt-1 text-sm text-slate-500">Review the charges before placing your order.</p>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="space-y-3 rounded-3xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-medium text-slate-900">{formatINR(subtotal)}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">GST</span>
                      <span className="font-medium text-slate-900">{formatINR(gstAmount)}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-emerald-600">Discount</span>
                        <span className="font-semibold text-emerald-600">
                          -{formatINR(discountAmount)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-dashed border-slate-200 pt-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Total</span>
                        <span className="font-semibold text-slate-900">{formatINR(total)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[24px] bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-900 px-5 py-5 text-white shadow-lg">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-slate-200">Payable now</span>
                      <span className="text-3xl font-bold">{formatINR(payableNow)}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-300">
                      Final amount payable after discounts and taxes.
                    </p>
                  </div>
                </div>
              </section>

              {/* Actions */}
              <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-6">
                <div className="flex flex-col gap-3">
                  <button
                    onClick={onConfirm}
                    disabled={loading}
                    className={`inline-flex h-12 items-center justify-center rounded-2xl px-5 text-sm font-semibold text-white shadow-lg transition focus:outline-none focus:ring-4 focus:ring-indigo-200 ${
                      loading
                        ? 'cursor-not-allowed bg-slate-400'
                        : 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:brightness-110'
                    }`}
                  >
                    {loading
                      ? 'Processing...'
                      : `${isRetryPayment ? 'Resume payment' : 'Confirm & Pay'} • ${formatINR(payableNow)}`}
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={onBack}
                      className="h-12 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Back
                    </button>

                    <button
                      onClick={onClear}
                      className="h-12 rounded-2xl border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                    >
                      Clear cart
                    </button>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-6 text-slate-500">
                  Tip: open the browser console to inspect booking payload and response logs.
                </div>
              </section>
            </div>
          </div>
        </div>

        <div className="h-6 lg:h-0" />
      </div>
    </div>
  );
}
