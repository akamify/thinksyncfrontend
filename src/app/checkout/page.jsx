'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSpaceStore } from '../../store/useSpaceStore';
import CheckoutUI from './components/CheckoutUI';
import { loadCashfreeSdk } from '../../lib/checkoutUtils';
import { createBooking, verifyRazorpayPayment } from '../../lib/api';
import OfferApplyCard from './components/OfferApplyCard';
import { useAuth } from '../../context/AuthContext';
import { getPlanIdForSpace, getPlanQuantityLabel, normalizePlan } from '../../utils/booking';

const getItemKey = (item) =>
  `${String(item?.source || 'resource')}:${String(item?.id || item?._id || item?.name || '')}`;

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

  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [method, setMethod] = useState('upi');
  const [specialRequests, setSpecialRequests] = useState('');
  const [appliedOffer, setAppliedOffer] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user?._id) router.push('/login');
  }, [user, loading, router]);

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

  const resourceItems = useMemo(() => {
    return cart.filter((c) => {
      const source = String(c?.source || '').toLowerCase();

      // include resource + addon/shop items
      const allowed =
        source === 'resource' ||
        source === 'addon';

      if (!allowed) return false;

      // avoid duplicate main item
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
    const gst = Math.round(sub * 0.18);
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
    setAppliedOffer(null);
  };

  const handleConfirm = async () => {
    if (loading) return;

    if (!user?._id) {
      alert('User not loaded');
      return;
    }

    const spaceId = resolveSpaceId();

    if (!spaceId && !mainItem?.id) {
      alert('Space / Resource not selected');
      return;
    }

    if (!mainItem) {
      alert('Select plan first');
      return;
    }

    if (!bookingWindow.startDateTime || !bookingWindow.endDateTime) {
      alert('Please select date / time from availability calendar first');
      return;
    }

    if (
      bookingWindow.bookingType === 'hourly' &&
      (!selectedBooking?.startTime || !selectedBooking?.endTime)
    ) {
      alert('Please select an hourly slot from the calendar');
      return;
    }

    const chosenPlanId = resolvePlanId();
    setLoading(true);

    // IMPORTANT:
    // resource booking must be persisted in resources[]
    const bookingResourceEntries = [];


    const bookingAddonEntries = [];


    if (isResourceBooking) {
      bookingResourceEntries.push({
        resourceId: mainItem.id,
        qty: Math.max(1, Number(mainItem.qty || 1)),
        unitPrice: Number(
          getUnitPriceFor(
            mainItem,
            bookingWindow.bookingType
          ) || 0
        ),
      });
    }
    resourceItems.forEach((item) => {
      const source = String(
        item?.source || ''
      ).toLowerCase();

      // =========================
      // RESOURCE
      // =========================
      if (source === 'resource') {
        bookingResourceEntries.push({
          resourceId:
            item._id || item.id,
          name:
            item.name || '',

          type:
            item.type || '',

          quantity: Math.max(
            1,
            Number(item.qty || 1)
          ),

          unitPrice: Number(
            getUnitPriceFor(
              item,
              bookingWindow.bookingType
            ) || 0
          ),
        });


      }

      // =========================
      // ADDON
      // =========================
      if (source === 'addon') {
        bookingAddonEntries.push({
          addonId:
            item._id || item.id,


          title:
            item.title ||
            item.name ||
            '',

          type:
            item.type || '',

          quantity: Math.max(
            1,
            Number(item.qty || 1)
          ),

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


    const payloadSpaceType = isResourceBooking
      ? mainItem?.type ||
      mainItem?.meta?.type ||
      mainItem?.meta?.resourceType ||
      mainItem?.meta?.spaceType ||
      'resource'
      : selectedSpace?.spaceType || mainItem?.meta?.spaceType || null;

    const payload = {
      userId: user._id,
      space: spaceId,
      // If the user is booking only a resource, persist the resource's own type
      // (e.g., meeting_room) instead of the parent space's type (e.g., privateOffice).
      // For space/plan bookings we keep the selected space type.
      spaceType: payloadSpaceType,
      resources: bookingResourceEntries.filter(
        (r) => r.resourceId
      ),

      addons: bookingAddonEntries.filter(
        (a) => a.addonId
      ), bookingType: bookingWindow.bookingType,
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
        units: Number(mainItem.qty || 1),
      },
      payment: { method },
      specialRequests,
      totalAmount: appliedOffer?.finalAmount || total,
      couponCode: appliedOffer?.code || null,
    };

    console.log('PAYLOAD', payload);
    try {
      const res = await createBooking(payload);
      const { payment, gateway } = res.data || {};


      const sessionId = payment?.payment_session_id;

      console.log("PAYMENT RESPONSE", payment);
      console.log("SESSION ID", sessionId);

      if (!sessionId) {
        throw new Error("payment_session_id missing from backend");
      }



      if (!sessionId) throw new Error('No session/order ID');

      if (gateway === 'razorpay') {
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
            await verifyRazorpayPayment({
              orderId: payment.orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            alert('Payment success');
            handleClear();
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        const Cashfree = await loadCashfreeSdk();
        const mode =
          (process.env.NEXT_PUBLIC_CASHFREE_ENV || 'sandbox') === 'prod' ? 'production' : 'sandbox';

        const cf = Cashfree({ mode });
        cf.checkout({
          paymentSessionId: sessionId,
          redirectTarget: '_self',
        });
      }
    } catch (err) {
      alert(err?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  const discountAmount = appliedOffer?.discountAmount || 0;
  const finalTotal = appliedOffer?.finalAmount || total;
  const originalTotal = total;

  return (
    <>
      <div className="mx-auto mb-4 max-w-3xl">
        <OfferApplyCard
          spaceId={resolveSpaceId()}
          planType={bookingWindow.bookingType || 'daily'}
          bookingAmount={total}
          userId={user?._id}
          appliedOffer={appliedOffer}
          onApplied={(offer) => setAppliedOffer(offer)}
          onCleared={() => setAppliedOffer(null)}
        />
      </div>

      <CheckoutUI
        selectedSpaceName={
          selectedSpace?.spaceType || selectedSpace?.name || mainItem?.name || 'Workspace'
        }
        displayStart={bookingWindow.displayStart}
        displayEnd={bookingWindow.displayEnd}
        lineItems={lineItems}
        subtotal={subtotal}
        gstAmount={gstAmount}
        total={originalTotal}
        finalTotal={finalTotal}
        discountAmount={discountAmount}
        specialRequests={specialRequests}
        setSpecialRequests={setSpecialRequests}
        method={method}
        setMethod={setMethod}
        loading={loading}
        onConfirm={handleConfirm}
        onBack={() => router.back()}
        onClear={handleClear}
        unresolvedPlanId={!isResourceBooking && !resolvePlanId()}
      />
    </>
  );
}
