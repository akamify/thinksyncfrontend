// src/components/BookingCard.jsx
'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Icon from '../../../components/ui/AppIcon';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useSearchParams, useRouter } from 'next/navigation';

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

export default function BookingCard({
  spaceName: propSpaceName,
  basePrice: propBasePrice = 150,
  className = '',
}) {
  const router = useRouter();
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const cart = useSpaceStore((s) => s.cart);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const baseItem = useSpaceStore((s) => s.baseItem);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const openDrawer = useSpaceStore((s) => s.openDrawer);

  const searchParams = useSearchParams();
  const slug = getSlugFromUrl(searchParams);

  const [selectedPlan, setSelectedPlan] = useState('daily');
  const [quantity, setQuantity] = useState(1);

  const { data: fetchedSpace } = useQuery({
    queryKey: ['space', slug],
    queryFn: ({ queryKey }) => fetchSpaceBySlug(queryKey[1]),
    enabled: !selectedSpace && Boolean(slug),
    onSuccess: (space) => {
      if (space) setSelectedSpace(space);
    },
    staleTime: 1000 * 60 * 5,
  });

  const space = selectedSpace || fetchedSpace || null;
  const listingPrices = space?.listingPrices || null;

  // canonical effectivePrices: these are PRE-GST unit prices
  const effectivePrices = useMemo(() => {
    const base = Number(propBasePrice || 0);
    if (!listingPrices) {
      return {
        hourly: base,
        daily: base * 8,
        weekly: base * 40, // ✅ NEW (5 days * 8 hours assumption OR custom)
        monthly: base * 160,
        currency: 'INR',
        show: { hourly: true, daily: true, weekly: true, monthly: true },
      };
    }
    return {
      hourly: Number(listingPrices.hourly || base),
      daily: Number(listingPrices.daily || base * 8),
      weekly: Number(listingPrices.weekly || base * 40), // ✅ NEW
      monthly: Number(listingPrices.monthly || base * 160),
      currency: listingPrices.currency || 'INR',
      show: {
        hourly: Boolean(listingPrices.show?.hourly ?? true),
        daily: Boolean(listingPrices.show?.daily ?? true),
        weekly: Number(listingPrices.show?.weekly ?? true), // ✅ NEW
        monthly: Boolean(listingPrices.show?.monthly ?? true),
      },
    };
  }, [listingPrices, propBasePrice]);

  const getPlanId = (planType) => {
    try {
      if (!space?.pricingPlans || !Array.isArray(space.pricingPlans)) return null;
      const want = (planType || '').toString().toLowerCase();
      let found = space.pricingPlans.find((p) => {
        const t1 = ((p.type || p.priceType || p.key || p.label || p.title) + '')
          .toString()
          .toLowerCase();
        return t1 === want;
      });
      if (!found) {
        found = space.pricingPlans.find((p) => {
          const t = ((p.type || p.priceType || p.key || p.label || p.title) + '')
            .toString()
            .toLowerCase();
          return t.includes(want) || want.includes(t);
        });
      }
      if (!found) {
        const aliasMap = {
          hourly: ['hr', 'hour', 'hours', 'hourly'],
          daily: ['day', 'days', 'daily'],
          weekly: ['week', 'weeks', 'weekly'], // ✅ NEW
          monthly: ['month', 'months', 'monthly'],
        };
        const aliases = aliasMap[want] || [];
        found = space.pricingPlans.find((p) =>
          aliases.some((a) =>
            ((p.type || p.priceType || p.key || p.label || p.title) + '')
              .toString()
              .toLowerCase()
              .includes(a)
          )
        );
      }
      if (!found && space.pricingPlans.length === 1) found = space.pricingPlans[0];
      return found?._id ?? null;
    } catch {
      return null;
    }
  };

  // Keep baseItem in sync with current selection.
  // IMPORTANT: baseItem.unitPrice is always stored as PRE-GST unit price.
  useEffect(() => {
    if (!space || !setBaseItem) return;

    const currentUnit = Number(effectivePrices[selectedPlan] || 0);
    const planId = getPlanId(selectedPlan);
    const id = space._id || space.id;
    const name = space.name || propSpaceName || 'Space';

    const shouldSet =
      !baseItem ||
      baseItem.id !== id ||
      baseItem.source !== 'space' ||
      (baseItem.meta && baseItem.meta.type !== selectedPlan) ||
      Number(baseItem.unitPrice || 0) !== currentUnit ||
      Number(baseItem.qty || 1) !== Number(quantity || 1);

    if (shouldSet) {
      setBaseItem({
        id,
        source: 'space',
        name,
        unitPrice: currentUnit, // canonical: pre-GST
        qty: Math.max(1, Number(quantity || 1)),
        meta: { type: selectedPlan, planId },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, selectedPlan, quantity, effectivePrices, setBaseItem]);

  const currentPlan = useMemo(
    () => ({
      price: effectivePrices[selectedPlan] || 0,
      unit:
        selectedPlan === 'hourly'
          ? 'hr'
          : selectedPlan === 'daily'
          ? 'day'
          : selectedPlan === 'weekly'
          ? 'week'
          : 'month',
    }),
    [selectedPlan, effectivePrices]
  );

  const handleSelectDuration = (planKey) => {
    if (!effectivePrices.show[planKey]) return;
    setSelectedPlan(planKey);
    const planId = getPlanId(planKey);
    if (!setBaseItem || !space) return;

    // setBaseItem will be in pre-GST unit price
    setBaseItem({
      id: space._id || space.id,
      source: 'space',
      name: space.name || propSpaceName || 'Space',
      unitPrice: Number(effectivePrices[planKey] || 0),
      qty: Math.max(1, Number(quantity || 1)),
      meta: { type: planKey, planId },
    });
  };

  // GST only applied at cart/checkout. Do not write GST into unitPrice.
  const unitPrice = baseItem?.unitPrice ?? effectivePrices[selectedPlan] ?? 0;
  const qty = baseItem?.qty ?? quantity ?? 1;

  const subtotal = Math.round(Number(unitPrice) * Number(qty)); // pre-GST amount
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const handleQuantityChange = (delta) => {
    const next = Math.max(1, (quantity || 1) + delta);
    setQuantity(next);

    // ensure store baseItem updated (create if missing)
    if (setBaseItem) {
      if (baseItem && baseItem.source === 'space') {
        setBaseItem({ ...baseItem, qty: next });
      } else if (space) {
        const planId = getPlanId(selectedPlan);
        setBaseItem({
          id: space._id || space.id,
          source: 'space',
          name: space.name || propSpaceName || 'Space',
          unitPrice: Number(effectivePrices[selectedPlan] || 0),
          qty: next,
          meta: { type: selectedPlan, planId },
        });
      }
    }
  };

  const onQuantityInput = (value) => {
    const next = Math.max(1, parseInt(value, 10) || 1);
    setQuantity(next);

    if (setBaseItem) {
      if (baseItem && baseItem.source === 'space') {
        setBaseItem({ ...baseItem, qty: next });
      } else if (space) {
        const planId = getPlanId(selectedPlan);
        setBaseItem({
          id: space._id || space.id,
          source: 'space',
          name: space.name || propSpaceName || 'Space',
          unitPrice: Number(effectivePrices[selectedPlan] || 0),
          qty: next,
          meta: { type: selectedPlan, planId },
        });
      }
    }
  };

  const isBaseInCart = () => {
    if (!baseItem || !Array.isArray(cart)) return false;
    const key = `${baseItem.source || 'resource'}:${baseItem.id}`;
    return cart.some((c) => c._key === key || c.id === baseItem.id);
  };

  const handleAddToCart = () => {
    if (!baseItem) return alert('No item selected');
    // Entry must also carry pre-GST unit price. Checkout will compute GST.
    const entry = {
      id: baseItem.id,
      source: baseItem.source || 'space',
      name: baseItem.name || propSpaceName || 'Space',
      type: baseItem.meta?.type || baseItem.source || 'space',
      unitPrice: Number(baseItem.unitPrice || 0), // canonical pre-GST
      qty: Math.max(1, Number(baseItem.qty || quantity || 1)),
      meta: { ...(baseItem.meta || {}) },
    };
    addToCart(entry);
    openDrawer?.();
  };

  const handleBookNow = () => {
    if (!baseItem && (!cart || cart.length === 0)) return alert('Select item first');
    if (baseItem && !isBaseInCart()) {
      // add base item (pre-GST unitPrice) to cart before checkout route
      addToCart({
        id: baseItem.id,
        source: baseItem.source || 'space',
        name: baseItem.name || propSpaceName || 'Space',
        type: baseItem.meta?.type || baseItem.source || 'space',
        unitPrice: Number(baseItem.unitPrice || 0),
        qty: Math.max(1, Number(baseItem.qty || quantity || 1)),
        meta: { ...(baseItem.meta || {}) },
      });
    }
    router.push('/checkout');
  };

  return (
    <div
      className={`sticky top-24 rounded-xl border border-border bg-card p-6 shadow-warm-xl ${className}`}
    >
      <div className="mb-6">
        <div className="mb-2 flex items-baseline space-x-2">
          <span className="font-heading text-3xl font-bold text-primary">
            ₹{Number(unitPrice).toLocaleString('en-IN')}
          </span>
          <span className="font-caption text-sm text-muted-foreground">/ {currentPlan.unit}</span>
        </div>
        <p className="font-caption text-sm text-muted-foreground">+ 18% GST</p>
      </div>

      <div className="mb-6">
        <label className="mb-3 block font-body text-sm font-medium text-foreground">
          Select Duration
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['hourly', 'daily', "weekly", 'monthly'].map((planKey) => {
            if (!effectivePrices.show[planKey]) return null;
            const label = planKey.charAt(0).toUpperCase() + planKey.slice(1);
            const active =
              (baseItem?.meta?.type === planKey && baseItem?.source === 'space') ||
              (!baseItem && selectedPlan === planKey);
            return (
              <button
                key={planKey}
                onClick={() => handleSelectDuration(planKey)}
                className={`rounded-lg border px-4 py-3 text-sm font-medium ${active ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background hover:bg-muted'}`}
                type="button"
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-6">
        <label className="mb-3 block font-body text-sm font-medium text-foreground">Quantity</label>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleQuantityChange(-1)}
            disabled={quantity <= 1}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border"
          >
            <Icon name="MinusIcon" size={18} />
          </button>
          <input
            type="number"
            value={quantity}
            onChange={(e) => onQuantityInput(e.target.value)}
            className="h-10 w-20 rounded-lg border border-border text-center"
          />
          <button
            onClick={() => handleQuantityChange(1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border"
          >
            <Icon name="PlusIcon" size={18} />
          </button>
        </div>
      </div>

      <div className="mb-6 border-t pt-4">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>₹{subtotal.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>GST (18%)</span>
          <span>₹{gst.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between font-bold text-lg border-t mt-2 pt-2">
          <span>Total</span>
          <span>₹{total.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={handleAddToCart}
          className="w-full rounded-lg bg-primary px-6 py-3 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.98]"
        >
          Add to Cart
        </button>
        <button
          onClick={handleBookNow}
          className="w-full rounded-lg border border-border bg-background px-6 py-3 font-body text-base font-medium text-foreground transition-smooth hover:bg-muted"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
