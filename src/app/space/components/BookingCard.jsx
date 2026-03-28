'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Icon from '../../../components/ui/AppIcon';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useSearchParams, useRouter } from 'next/navigation';

const GST_RATE = 0.18;

const getSlugFromUrl = (searchParams) => {
  try {
    const qSlug = searchParams?.get('slug') || searchParams?.get('id');
    if (qSlug) return qSlug;
    if (typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/').filter(Boolean);
      return parts.length ? parts[parts.length - 1] : null;
    }
    return null;
  } catch {
    return null;
  }
};

const fetchSpaceBySlug = async (slug) => {
  if (!slug) return null;
  const res = await axios.get(`/api/space/${slug}`);
  return res.data?.data || null;
};

const normalizePlan = (value) => {
  const plan = String(value || 'daily').toLowerCase();
  if (plan === 'hour' || plan === 'hrs' || plan === 'hr') return 'hourly';
  if (plan === 'day' || plan === 'days') return 'daily';
  if (plan === 'week' || plan === 'weeks') return 'weekly';
  if (plan === 'month' || plan === 'months') return 'monthly';
  return plan;
};

export default function BookingCard({
  spaceName: propSpaceName,
  basePrice: propBasePrice = 150,
  selection = null,
  className = '',
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = getSlugFromUrl(searchParams);

  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const cart = useSpaceStore((s) => s.cart);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const baseItem = useSpaceStore((s) => s.baseItem);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const clearSelectedBooking = useSpaceStore((s) => s.clearSelectedBooking);

  const [selectedPlan, setSelectedPlan] = useState('daily');
  const [durationCount, setDurationCount] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [localError, setLocalError] = useState('');

  const { data: fetchedSpace } = useQuery({
    queryKey: ['space', slug],
    queryFn: ({ queryKey }) => fetchSpaceBySlug(queryKey[1]),
    enabled: !selectedSpace && Boolean(slug),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (fetchedSpace && !selectedSpace) {
      setSelectedSpace(fetchedSpace);
    }
  }, [fetchedSpace, selectedSpace, setSelectedSpace]);

  const space = selectedSpace || fetchedSpace || null;
  const listingPrices = space?.listingPrices || null;

  const effectivePrices = useMemo(() => {
    const base = Number(propBasePrice || 0);

    if (!listingPrices) {
      return {
        hourly: base,
        daily: base * 8,
        weekly: base * 40,
        monthly: base * 160,
        currency: 'INR',
        show: { hourly: true, daily: true, weekly: true, monthly: true },
      };
    }

    return {
      hourly: Number(listingPrices.hourly || base),
      daily: Number(listingPrices.daily || base * 8),
      weekly: Number(listingPrices.weekly || base * 40),
      monthly: Number(listingPrices.monthly || base * 160),
      currency: listingPrices.currency || 'INR',
      show: {
        hourly: Boolean(listingPrices.show?.hourly ?? true),
        daily: Boolean(listingPrices.show?.daily ?? true),
        weekly: Boolean(listingPrices.show?.weekly ?? true),
        monthly: Boolean(listingPrices.show?.monthly ?? true),
      },
    };
  }, [listingPrices, propBasePrice]);

  const getPlanId = (planType) => {
    try {
      if (!space?.pricingPlans || !Array.isArray(space.pricingPlans)) return null;

      const want = normalizePlan(planType);
      let found = space.pricingPlans.find((p) => {
        const t = String(p.type || p.priceType || p.key || p.label || p.title || '').toLowerCase();
        return t === want;
      });

      if (!found) {
        const aliasMap = {
          hourly: ['hr', 'hour', 'hours', 'hourly'],
          daily: ['day', 'days', 'daily'],
          weekly: ['week', 'weeks', 'weekly'],
          monthly: ['month', 'months', 'monthly'],
        };
        const aliases = aliasMap[want] || [];
        found = space.pricingPlans.find((p) => {
          const t = String(p.type || p.priceType || p.key || p.label || p.title || '').toLowerCase();
          return aliases.some((a) => t.includes(a));
        });
      }

      if (!found && space.pricingPlans.length === 1) found = space.pricingPlans[0];
      return found?._id || null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (!selection) return;

    if (selection.durationType) {
      setSelectedPlan(normalizePlan(selection.durationType));
    }
    if (Number(selection.durationCount) > 0) {
      setDurationCount(Number(selection.durationCount));
    }
    if (Number(selection.quantity) > 0) {
      setQuantity(Number(selection.quantity));
    }
  }, [selection]);

  useEffect(() => {
    if (!space || !setBaseItem) return;

    const currentUnit = Number(effectivePrices[selectedPlan] || 0);
    const planId = getPlanId(selectedPlan);
    const id = space._id || space.id;
    const name = space.name || propSpaceName || 'Space';

    setBaseItem({
      id,
      source: 'space',
      name,
      unitPrice: currentUnit,
      qty: Math.max(1, Number(quantity || 1)),
      meta: { type: selectedPlan, planId },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, selectedPlan, quantity, effectivePrices, setBaseItem]);

  const currentPlan = useMemo(() => {
    const unit =
      selectedPlan === 'hourly'
        ? 'hr'
        : selectedPlan === 'daily'
          ? 'day'
          : selectedPlan === 'weekly'
            ? 'week'
            : 'month';

    return {
      price: Number(effectivePrices[selectedPlan] || 0),
      unit,
    };
  }, [selectedPlan, effectivePrices]);

  const unitPrice = Number(baseItem?.unitPrice ?? effectivePrices[selectedPlan] ?? 0);
  const qty = Number(baseItem?.qty ?? quantity ?? 1);
  const subtotal = Math.round(unitPrice * qty * Number(durationCount || 1));
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  const handleSelectDuration = (planKey) => {
    setLocalError('');
    const normalized = normalizePlan(planKey);
    if (!effectivePrices.show[normalized]) return;

    clearSelectedBooking?.();
    setSelectedPlan(normalized);

    if (!space || !setBaseItem) return;

    const planId = getPlanId(normalized);
    setBaseItem({
      id: space._id || space.id,
      source: 'space',
      name: space.name || propSpaceName || 'Space',
      unitPrice: Number(effectivePrices[normalized] || 0),
      qty: Math.max(1, Number(quantity || 1)),
      meta: { type: normalized, planId },
    });
  };

  const syncBaseItemQty = (nextQty) => {
    if (!setBaseItem || !space) return;

    const planId = getPlanId(selectedPlan);
    setBaseItem({
      id: space._id || space.id,
      source: 'space',
      name: space.name || propSpaceName || 'Space',
      unitPrice: Number(effectivePrices[selectedPlan] || 0),
      qty: Math.max(1, Number(nextQty || 1)),
      meta: { type: selectedPlan, planId },
    });
  };

  const handleQuantityChange = (delta) => {
    const next = Math.max(1, Number(quantity || 1) + Number(delta || 0));
    setQuantity(next);
    syncBaseItemQty(next);
  };

  const onQuantityInput = (value) => {
    const next = Math.max(1, parseInt(value, 10) || 1);
    setQuantity(next);
    syncBaseItemQty(next);
  };

  const isBaseInCart = () => {
    if (!baseItem || !Array.isArray(cart)) return false;
    const key = `${baseItem.source || 'resource'}:${baseItem.id}`;
    return cart.some((c) => c._key === key || c.id === baseItem.id);
  };

  const handleAddToCart = () => {
    if (!baseItem) {
      setLocalError('Select a space first.');
      return;
    }

    if (!selection?.selectedDate) {
      setLocalError('Please select a date from the calendar first.');
      return;
    }

    addToCart({
      id: baseItem.id,
      source: baseItem.source || 'space',
      name: baseItem.name || propSpaceName || 'Space',
      type: baseItem.meta?.type || baseItem.source || 'space',
      unitPrice: Number(baseItem.unitPrice || 0),
      qty: Math.max(1, Number(baseItem.qty || quantity || 1)),
      meta: {
        ...(baseItem.meta || {}),
        bookingDate: selection?.selectedDate ? new Date(selection.selectedDate).toISOString() : null,
        bookingSlot: selection?.selectedSlot?.label || null,
        durationCount: Number(durationCount || 1),
      },
    });

    setLocalError('');
  };

  const handleBookNow = () => {
    if (!selection?.selectedDate) {
      setLocalError('Please select a date first.');
      return;
    }

    if (baseItem && !isBaseInCart()) {
      addToCart({
        id: baseItem.id,
        source: baseItem.source || 'space',
        name: baseItem.name || propSpaceName || 'Space',
        type: baseItem.meta?.type || baseItem.source || 'space',
        unitPrice: Number(baseItem.unitPrice || 0),
        qty: Math.max(1, Number(baseItem.qty || quantity || 1)),
        meta: {
          ...(baseItem.meta || {}),
          bookingDate: selection?.selectedDate ? new Date(selection.selectedDate).toISOString() : null,
          bookingSlot: selection?.selectedSlot?.label || null,
          durationCount: Number(durationCount || 1),
        },
      });
    }

    router.push('/checkout');
  };

  const setSelectedBooking = useSpaceStore((s) => s.setSelectedBooking);


  useEffect(() => {
    if (!selection) return;

    const toDateKey = (d) => {
      const dt = new Date(d);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const day = String(dt.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    setSelectedBooking({
      date: selection.selectedDate ? toDateKey(selection.selectedDate) : null,
      startTime: selection?.selectedSlot?.start
        ? new Date(selection.selectedSlot.start).toTimeString().slice(0, 5)
        : null,
      endTime: selection?.selectedSlot?.end
        ? new Date(selection.selectedSlot.end).toTimeString().slice(0, 5)
        : null,
      bookingType: selection.durationType || selectedPlan,
      durationCount: selection.durationCount || 1,
      quantity: selection.quantity || 1,
    });
  }, [selection, selectedPlan, setSelectedBooking]);

  const showPlanButtons = ['hourly', 'daily', 'weekly', 'monthly'];
  const bookingDateLabel = selection?.selectedDate
    ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
      new Date(selection.selectedDate)
    )
    : 'No date selected';

  return (
    <div
      className={`sticky top-24 w-full max-w-[420px] rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] ${className}`}
    >
      {/* 1. Price Header Box */}
      <div className="mb-6 flex flex-col justify-center rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100/50 p-5 border border-orange-100/80 shadow-inner">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold tracking-tight text-slate-900">
            ₹{Number(unitPrice).toLocaleString('en-IN')}
          </span>
          <span className="text-base font-semibold text-slate-500">/ {currentPlan.unit}</span>
        </div>
        <p className="text-xs font-semibold text-orange-600 mt-1 uppercase tracking-wider">
          + 18% GST Applicable
        </p>
      </div>

      {/* 2. Select Duration (Modern Segmented Control) */}
      <div className="mb-6">
        <label className="mb-3 block text-sm font-bold text-slate-800">Select Duration</label>
        <div className="flex w-full rounded-xl bg-slate-100 p-1 shadow-inner">
          {showPlanButtons.map((planKey) => {
            if (!effectivePrices.show[planKey]) return null;
            const label = planKey.charAt(0).toUpperCase() + planKey.slice(1);
            const active = selectedPlan === planKey;

            return (
              <button
                key={planKey}
                type="button"
                onClick={() => handleSelectDuration(planKey)}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all duration-200 ease-in-out ${active
                  ? 'bg-white text-orange-600 shadow-sm ring-1 ring-black/5'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>




      {/* 5. Bill Summary (Receipt Style) */}
      <div className="mb-6 rounded-2xl bg-slate-50 p-5 border border-slate-100">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 font-medium">Subtotal</span>
            <span className="font-bold text-slate-700">₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 font-medium">GST (18%)</span>
            <span className="font-bold text-slate-700">₹{gst.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Dashed divider */}
        <div className="my-4 border-t border-dashed border-slate-300"></div>

        <div className="flex justify-between items-center">
          <span className="text-base font-extrabold text-slate-900">Total Payable</span>
          <span className="text-xl font-extrabold text-orange-600">
            ₹{total.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Error Message */}
      {localError && (
        <div className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 border border-red-100 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 flex-shrink-0">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {localError}
        </div>
      )}

      {/* 6. Action Buttons */}
      <div className="flex flex-col gap-3 mt-auto">
        <button
          type="button"
          onClick={handleBookNow}
          className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-base font-bold text-white shadow-[0_4px_14px_0_rgba(249,115,22,0.39)] transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-[0_6px_20px_rgba(249,115,22,0.23)] active:scale-[0.98]"
        >
          Book Now
        </button>
        <button
          type="button"
          onClick={handleAddToCart}
          className="w-full rounded-xl border-2 border-slate-200 bg-transparent py-3 text-base font-bold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
        >
          Add to Cart
        </button>
      </div>

      {/* 4. Side-by-Side Counters */}
      <div className="grid grid-cols-2 gap-4 mb-6 mt-8">
        {/* Duration Count */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-800">Count</label>
          <div className="flex h-12 items-center justify-between rounded-xl border border-slate-200 bg-white p-1 shadow-sm focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500 transition-all">
            <button
              type="button"
              onClick={() => setDurationCount(Math.max(1, Number(durationCount) - 1))}
              className="flex h-full w-10 items-center justify-center rounded-lg text-lg font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              value={durationCount}
              onChange={(e) => setDurationCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full bg-transparent text-center text-base font-bold text-slate-900 outline-none"
            />
            <button
              type="button"
              onClick={() => setDurationCount((v) => Number(v) + 1)}
              className="flex h-full w-10 items-center justify-center rounded-lg text-lg font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-800">Quantity</label>
          <div className="flex h-12 items-center justify-between rounded-xl border border-slate-200 bg-white p-1 shadow-sm focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500 transition-all">
            <button
              type="button"
              onClick={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
              className="flex h-full w-10 items-center justify-center rounded-lg text-lg font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-600"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => onQuantityInput(e.target.value)}
              className="w-full bg-transparent text-center text-base font-bold text-slate-900 outline-none"
            />
            <button
              type="button"
              onClick={() => handleQuantityChange(1)}
              className="flex h-full w-10 items-center justify-center rounded-lg text-lg font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              +
            </button>
          </div>
        </div>
      </div>


      {/* 3. Booking Info Summary */}
      <div className="mb-6 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 font-medium">Date</span>
          <span className="font-bold text-slate-900">{bookingDateLabel}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 font-medium">Slot</span>
          <span className="font-bold text-slate-900">
            {selection?.selectedSlot?.label || 'Not selected'}
          </span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 font-medium">Space</span>
          <span className="font-bold text-slate-900 truncate max-w-[160px] text-right">
            {space?.name || propSpaceName || 'Workspace'}
          </span>
        </div>
      </div>
    </div>
  );
}