'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSpaceStore } from '../../store/useSpaceStore';
import CheckoutUI from './components/CheckoutUI';
import { loadCashfreeSdk } from '../../lib/checkoutUtils';
import {
  createBooking,
  getCheckoutBooking,
  retryBookingPayment,
  verifyRazorpayPayment,
} from '../../lib/api';
import OfferApplyCard from './components/OfferApplyCard';
import { useAuth } from '../../context/AuthContext';
import { getPlanIdForSpace, getPlanQuantityLabel, normalizePlan } from '../../utils/booking';

const getItemKey = (item) =>
  `${String(item?.source || 'resource')}:${String(item?.id || item?._id || item?.name || '')}`;

const ACTIVE_BOOKING_KEY = 'thinksync-active-checkout-booking';
const CHECKOUT_PREFERENCES_KEY = 'thinksync-checkout-preferences';
const CHECKOUT_KIND_KEY = 'thinksync-checkout-kind';

const getPricingObject = (item) =>
  item?.pricing || item?.meta?.pricing || item?.meta?.prices || null;

const getUnitPriceFor = (item, bookingType = 'daily') => {
  if (!item) return 0;

  const type = String(item.type || '').toLowerCase();
  const plan = normalizePlan(bookingType);

  if (['food', 'shop', 'addon', 'merchandise'].includes(type)) {
    return Number(
      item.unitPrice ||
      item.meta?.foodPrice ||
      item.meta?.price ||
      item.price ||
      0
    );
  }

  const pricing = getPricingObject(item);

  if (pricing && typeof pricing === 'object') {
    const fromPlan = Number(
      pricing[plan] ?? pricing.daily ?? pricing.hourly ?? pricing.weekly ?? pricing.monthly ?? 0
    );
    if (fromPlan > 0) return fromPlan;
  }

  return Number(item.unitPrice || item.meta?.price || item.price || 0);
};

export default function CheckoutPage() {
  const router = useRouter();

  const cart = useSpaceStore((s) => s.cart) || [];
  const selectedSpace = useSpaceStore((s) => s.selectedSpace) || null;
  const baseItem = useSpaceStore((s) => s.baseItem) || null;
  const selectedBooking = useSpaceStore((s) => s.selectedBooking) || null;

  const clearCart = useSpaceStore((s) => s.clearCart);
  const clearBaseItem = useSpaceStore((s) => s.clearBaseItem);
  const clearSelectedBooking = useSpaceStore((s) => s.clearSelectedBooking);
  const clearSelectedSpace = useSpaceStore((s) => s.clearSelectedSpace);

  const [loading, setLoading] = useState(false);
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [method, setMethod] = useState('upi');
  const [specialRequests, setSpecialRequests] = useState('');
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [activeBookingId, setActiveBookingId] = useState('');
  const [durableBookingStatus, setDurableBookingStatus] = useState('');
  const [durableBooking, setDurableBooking] = useState(null);

  useEffect(() => {
    setMounted(true);
    const storedBookingId = localStorage.getItem(ACTIVE_BOOKING_KEY) || '';
    const storedPreferences = localStorage.getItem(CHECKOUT_PREFERENCES_KEY);
    setActiveBookingId(storedBookingId);
    if (storedPreferences) {
      try {
        const preferences = JSON.parse(storedPreferences);
        setMethod(preferences.method || 'upi');
        setSpecialRequests(preferences.specialRequests || '');
        setAppliedOffer(preferences.appliedOffer || null);
      } catch {
        localStorage.removeItem(CHECKOUT_PREFERENCES_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(
      CHECKOUT_PREFERENCES_KEY,
      JSON.stringify({ method, specialRequests, appliedOffer }),
    );
  }, [appliedOffer, method, mounted, specialRequests]);

  useEffect(() => {
    if (authLoading) return;

    if (!user?._id) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user?._id || !activeBookingId) return;
    let active = true;

    getCheckoutBooking(activeBookingId)
      .then((result) => {
        if (!active) return;
        const booking = result?.data?.booking;
        if (!booking) return;
        setDurableBooking(booking);
        setDurableBookingStatus(booking.status || '');
        setSpecialRequests((current) => current || booking.specialRequests || '');
        if (booking.status === 'confirmed' || booking.payment?.status === 'paid') {
          const isMembershipCheckout =
            booking.purchaseIntent === 'PLAN_MEMBERSHIP' ||
            localStorage.getItem(CHECKOUT_KIND_KEY) === 'plan';
          localStorage.removeItem(ACTIVE_BOOKING_KEY);
          localStorage.removeItem(CHECKOUT_PREFERENCES_KEY);
          localStorage.removeItem(CHECKOUT_KIND_KEY);
          setActiveBookingId('');
          clearCart?.();
          clearBaseItem?.();
          clearSelectedBooking?.();
          clearSelectedSpace?.();
          router.replace(isMembershipCheckout ? '/dashboard/plan-reservations' : '/dashboard/bookings');
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error?.response?.status === 404) {
          localStorage.removeItem(ACTIVE_BOOKING_KEY);
          setActiveBookingId('');
          setDurableBookingStatus('');
          setDurableBooking(null);
        }
      });

    return () => {
      active = false;
    };
  }, [
    activeBookingId,
    clearBaseItem,
    clearCart,
    clearSelectedBooking,
    clearSelectedSpace,
    router,
    user?._id,
  ]);

  const isResourceBooking = baseItem?.source === 'resource' && baseItem?.type !== 'food';

  const effectiveBookingType = useMemo(() => {
    const fromSelected =
      selectedBooking?.bookingType ||
      selectedBooking?.durationType ||
      baseItem?.meta?.selectedPlan ||
      baseItem?.meta?.type ||
      'daily';

    return normalizePlan(fromSelected);
  }, [selectedBooking, baseItem]);

  const chargeLines = useMemo(() => {
    if (Array.isArray(selectedBooking?.chargeLines) && selectedBooking.chargeLines.length > 0) {
      return selectedBooking.chargeLines.map((line) => {
        const planType = normalizePlan(line?.planType || effectiveBookingType);
        const units = Math.max(1, Number(line?.units || 0));

        return {
          ...line,
          planType,
          units,
          label: line?.label || getPlanQuantityLabel(planType, units),
        };
      });
    }

    return [
      {
        planType: effectiveBookingType,
        units: 1,
        label: getPlanQuantityLabel(effectiveBookingType, 1),
      },
    ];
  }, [effectiveBookingType, selectedBooking?.chargeLines]);

  const bookingWindow = useMemo(() => {
    const startDateTime = selectedBooking?.startDateTime || null;
    const endDateTime = selectedBooking?.endDateTime || null;

    return {
      bookingType: effectiveBookingType,
      startDateTime,
      endDateTime,
      displayStart:
        selectedBooking?.displayStart ||
        (startDateTime ? new Date(startDateTime).toLocaleString('en-IN') : ''),
      displayEnd:
        selectedBooking?.displayEnd ||
        (endDateTime ? new Date(endDateTime).toLocaleString('en-IN') : ''),
      bookingSegments: selectedBooking?.bookingSegments || [],
    };
  }, [effectiveBookingType, selectedBooking]);

  const mainItem = useMemo(() => {
    return (
      baseItem ||
      cart.find((c) => c.source === 'plan') ||
      cart.find((c) => c.source === 'resource') ||
      null
    );
  }, [baseItem, cart]);
  const isPlanCheckout = String(mainItem?.source || '').toLowerCase() === 'plan';

  const resourceItems = useMemo(() => {
    return cart.filter((c) => {
      const source = String(c?.source || '').toLowerCase();

      const allowed = source === 'resource' || source === 'addon';
      if (!allowed) return false;

      if (mainItem && getItemKey(c) === getItemKey(mainItem)) {
        return false;
      }

      return true;
    });
  }, [cart, mainItem]);

  const resolveSpaceId = () => {
    if (selectedSpace?._id) return selectedSpace._id;

    const mainMetaSpace =
      mainItem?.meta?.space || mainItem?.meta?.spaceId || mainItem?.space || null;

    if (typeof mainMetaSpace === 'string' && mainMetaSpace) return mainMetaSpace;
    if (mainMetaSpace?._id) return mainMetaSpace._id;

    if (mainItem?.source === 'plan') return null;

    return mainItem?.source === 'resource' ? mainItem?.meta?.space || mainItem?.id : mainItem?.id;
  };

  const buildCheckoutLines = useCallback(
    (item) => {
      if (!item) return [];

      const type = String(item.type || '').toLowerCase();
      const qty = Math.max(1, Number(item.qty || 1));

      if (['food', 'shop', 'addon', 'merchandise'].includes(type)) {
        return [
          {
            id: `${item.id || 'addon'}-${type}`,
            name: item.name || 'Add-on',
            type,
            qty,
            unit: Number(
              item.unitPrice ||
              item.meta?.foodPrice ||
              item.meta?.price ||
              item.price ||
              0
            ),
            detail: 'One-time add-on',
          },
        ];
      }

      return chargeLines.map((line, index) => ({
        id: `${item._id || item.id || crypto.randomUUID()}-${line.planType}-${index}`,
        name: item.name || 'Item',
        type: line.planType,
        qty: Number(line.units || 0) * qty,
        unit: getUnitPriceFor(item, line.planType),
        detail: line.label || getPlanQuantityLabel(line.planType, line.units),
        inclusions: Array.isArray(item.meta?.inclusions) ? item.meta.inclusions : [],
      }));
    },
    [chargeLines]
  );

  const { lineItems, subtotal, gstAmount, total } = useMemo(() => {
    const items = [];

    if (mainItem) {
      items.push(
        ...buildCheckoutLines({
          ...mainItem,
          name: mainItem.name || selectedSpace?.spaceType || selectedSpace?.name || 'Item',
        })
      );
    }

    resourceItems.forEach((resource) => {
      items.push(...buildCheckoutLines(resource));
    });

    const sub = items.reduce((s, it) => s + Number(it.unit || 0) * Number(it.qty || 1), 0);
    const gstPercentage = Number(mainItem?.meta?.gstPercentage ?? 18);
    const gst = Math.round(sub * (gstPercentage / 100));
    const tot = Math.round(sub + gst);

    return {
      lineItems: items,
      subtotal: Math.round(sub),
      gstAmount: gst,
      total: tot,
    };
  }, [buildCheckoutLines, mainItem, resourceItems, selectedSpace]);

  const resolvePlanId = () => {
    if (mainItem?.meta?.planId) return mainItem.meta.planId;

    return getPlanIdForSpace(selectedSpace, bookingWindow.bookingType);
  };

  const handleClear = () => {
    clearCart?.();
    clearBaseItem?.();
    clearSelectedBooking?.();
    clearSelectedSpace?.();
    setAppliedOffer(null);
    setActiveBookingId('');
    setDurableBookingStatus('');
    setDurableBooking(null);
    localStorage.removeItem(ACTIVE_BOOKING_KEY);
    localStorage.removeItem(CHECKOUT_PREFERENCES_KEY);
    localStorage.removeItem(CHECKOUT_KIND_KEY);
  };

  const handleConfirm = async () => {
    if (loading) return;

    if (!user?._id) {
      alert('User not loaded');
      return;
    }

    const spaceId = resolveSpaceId();

    if (!activeBookingId && !spaceId && !mainItem?.id) {
      alert('Space / Resource not selected');
      return;
    }

    if (!activeBookingId && !mainItem) {
      alert('Select plan first');
      return;
    }

    if (!activeBookingId && (!bookingWindow.startDateTime || !bookingWindow.endDateTime)) {
      alert('Please select date / time from availability calendar first');
      return;
    }

    if (
      !activeBookingId &&
      !isPlanCheckout &&
      bookingWindow.bookingType === 'hourly' &&
      (!selectedBooking?.startTime || !selectedBooking?.endTime)
    ) {
      alert('Please select an hourly slot from the calendar');
      return;
    }

    const chosenPlanId = resolvePlanId();
    if (isPlanCheckout && !chosenPlanId) {
      alert('Plan id not found. Please select the plan again.');
      return;
    }

    setLoading(true);

    const bookingResourceEntries = [];
    const bookingAddonEntries = [];

    if (isResourceBooking) {
      bookingResourceEntries.push({
        resourceId: mainItem.id,
        qty: Math.max(1, Number(mainItem.qty || 1)),
        unitPrice: Number(getUnitPriceFor(mainItem, bookingWindow.bookingType) || 0),
      });
    }

    resourceItems.forEach((item) => {
      const source = String(item?.source || '').toLowerCase();

      if (source === 'resource') {
        bookingResourceEntries.push({
          resourceId: item._id || item.id,
          name: item.name || '',
          type: item.type || '',
          quantity: Math.max(1, Number(item.qty || 1)),
          unitPrice: Number(getUnitPriceFor(item, bookingWindow.bookingType) || 0),
        });
      }

      if (source === 'addon') {
        bookingAddonEntries.push({
          addonId: item._id || item.id,
          title: item.title || item.name || '',
          type: item.type || '',
          quantity: Math.max(1, Number(item.qty || 1)),
          unitPrice: Number(
            item.unitPrice ||
            item.price ||
            item.meta?.price ||
            item.meta?.foodPrice ||
            0
          ),
        });
      }
    });

    const payloadSpaceType = isPlanCheckout
      ? 'plan_membership'
      : isResourceBooking
      ? mainItem?.type ||
      mainItem?.meta?.type ||
      mainItem?.meta?.resourceType ||
      mainItem?.meta?.spaceType ||
      'resource'
      : selectedSpace?.spaceType || mainItem?.meta?.spaceType || null;

    const payload = {
      userId: user._id,
      space: spaceId,
      spaceType: payloadSpaceType,
      resources: bookingResourceEntries.filter((r) => r.resourceId),
      addons: bookingAddonEntries.filter((a) => a.addonId),
      bookingType: bookingWindow.bookingType,
      plan: chosenPlanId
        ? {
          type: bookingWindow.bookingType,
          planId: chosenPlanId,
        }
        : {
          type: bookingWindow.bookingType,
          planId: null,
        },
      bookingDuration: {
        startDate: bookingWindow.startDateTime,
        endDate: bookingWindow.endDateTime,
        startTime: selectedBooking?.startTime || null,
        endTime: selectedBooking?.endTime || null,
      },
      startDateTime: bookingWindow.startDateTime,
      endDateTime: bookingWindow.endDateTime,
      bookingSegments: bookingWindow.bookingSegments,
      timezone: 'Asia/Kolkata',
      quantity: {
        units: Number(mainItem?.qty || 1),
      },
      payment: { method },
      specialRequests,
      totalAmount: appliedOffer?.finalAmount || total,
      couponCode: appliedOffer?.code || null,
      purchaseIntent: isPlanCheckout ? 'PLAN_MEMBERSHIP' : 'BOOKING',
      membershipPlan: isPlanCheckout,
    };

    try {
      localStorage.setItem(CHECKOUT_KIND_KEY, isPlanCheckout ? 'plan' : 'booking');
      const res = activeBookingId
        ? await retryBookingPayment(activeBookingId)
        : await createBooking(payload);
      const { payment, gateway } = res.data || {};
      const nextBookingId = res.data?.bookingId || activeBookingId;
      if (nextBookingId) {
        localStorage.setItem(ACTIVE_BOOKING_KEY, nextBookingId);
        setActiveBookingId(nextBookingId);
        setDurableBookingStatus('pending_payment');
      }

      if (gateway === 'razorpay') {
        if (typeof window.Razorpay !== 'function') {
          throw new Error('Razorpay checkout is still loading. Please try again.');
        }

        const options = {
          key: payment.key,
          amount: payment.raw?.amount,
          currency: 'INR',
          order_id: payment.orderId,
          name: 'Your Company',
          description: 'Booking Payment',
          prefill: {
            name: user?.username || user?.name || '',
            email: user?.email || '',
            contact: user?.phoneNumber || '',
          },
          handler: async function (response) {
            try {
              const verification = await verifyRazorpayPayment({
                orderId: payment.orderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              });
              if (verification?.success === false) {
                throw new Error(verification?.error || 'Payment verification failed');
              }
              handleClear();
              router.push(isPlanCheckout ? '/dashboard/plan-reservations' : '/dashboard/bookings');
            } catch (verificationError) {
              alert(verificationError?.message || 'Payment verification failed');
            }
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response) => {
          alert(response?.error?.description || 'Payment failed');
        });
        rzp.open();
      } else if (gateway === 'cashfree') {
        const sessionId = payment?.payment_session_id;
        if (!sessionId) {
          throw new Error('payment_session_id missing from backend');
        }

        const Cashfree = await loadCashfreeSdk();
        const cashfreeEnvironment = String(
          process.env.NEXT_PUBLIC_CASHFREE_ENV || 'sandbox'
        ).toLowerCase();
        const mode = ['prod', 'production'].includes(cashfreeEnvironment)
          ? 'production'
          : 'sandbox';

        const cf = Cashfree({ mode });
        const checkoutResult = await cf.checkout({
          paymentSessionId: sessionId,
          redirectTarget: '_self',
        });
        if (checkoutResult?.error) {
          throw new Error(checkoutResult.error.message || 'Cashfree checkout failed');
        }
      } else {
        throw new Error('Unsupported payment gateway');
      }
    } catch (err) {
      const draftBookingId = err?.response?.data?.data?.bookingId;
      if (draftBookingId) {
        localStorage.setItem(ACTIVE_BOOKING_KEY, draftBookingId);
        setActiveBookingId(draftBookingId);
        setDurableBookingStatus('draft');
      }
      alert(err?.response?.data?.error || err?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || authLoading) {
    return null;
  }
  const durableItems = [
    ...(durableBooking?.resources || []),
    ...(durableBooking?.addons || []),
  ].map((item, index) => ({
    id: item.resourceId?._id || item.resourceId || item.addonId?._id || item.addonId || index,
    name: item.name || item.title || 'Booking item',
    type: item.type || durableBooking?.bookingType || 'item',
    qty: Number(item.quantity || 1),
    unit: Number(item.unitPrice || 0),
    detail: 'Saved booking item',
  }));
  const displayedLineItems = lineItems.length ? lineItems : durableItems;
  const durablePrices = durableBooking?.priceBreakdown || {};
  const discountAmount = appliedOffer?.discountAmount || durablePrices.discount || 0;
  const finalTotal = appliedOffer?.finalAmount || durablePrices.totalAmount || total;
  const originalTotal = total || Number(durablePrices.totalAmount || 0) + Number(discountAmount || 0);
  const displayedSubtotal = subtotal || durablePrices.basePrice || 0;
  const displayedGstAmount = gstAmount || durablePrices.gstAmount || 0;

  return (
    <CheckoutUI
      selectedSpaceName={
        selectedSpace?.spaceType ||
        selectedSpace?.name ||
        mainItem?.name ||
        durableBooking?.space?.name ||
        'Workspace'
      }
      displayStart={bookingWindow.displayStart || (durableBooking?.startDateTime ? new Date(durableBooking.startDateTime).toLocaleString('en-IN') : '')}
      displayEnd={bookingWindow.displayEnd || (durableBooking?.endDateTime ? new Date(durableBooking.endDateTime).toLocaleString('en-IN') : '')}
      lineItems={displayedLineItems}
      subtotal={displayedSubtotal}
      gstAmount={displayedGstAmount}
      total={originalTotal}
      finalTotal={finalTotal}
      discountAmount={discountAmount}
      specialRequests={specialRequests}
      setSpecialRequests={setSpecialRequests}
      method={method}
      setMethod={setMethod}
      loading={loading}
      durableBookingStatus={durableBookingStatus}
      isRetryPayment={Boolean(activeBookingId)}
      onConfirm={handleConfirm}
      onBack={() => router.back()}
      onClear={handleClear}
      unresolvedPlanId={!activeBookingId && !isResourceBooking && !resolvePlanId()}
      couponSection={
        activeBookingId ? null : <OfferApplyCard
          spaceId={resolveSpaceId()}
          planType={bookingWindow.bookingType || 'daily'}
          bookingAmount={total}
          userId={user?._id}
          appliedOffer={appliedOffer}
          onApplied={(offer) => setAppliedOffer(offer)}
          onCleared={() => setAppliedOffer(null)}
        />
      }
    />
  );
}
