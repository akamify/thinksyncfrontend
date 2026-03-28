"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSpaceStore } from "../../store/useSpaceStore";
import { createBooking } from "../../api/spaceApi";
import CheckoutUI from "./components/CheckoutUI";
import { loadCashfreeSdk, findPlanIdFromSpace } from "../../lib/checkoutUtils";
import { verifyRazorpayPayment } from "../../lib/api";
import OfferApplyCard from "./components/OfferApplyCard";
import { useAuth } from "../../context/AuthContext";

const LS_KEYS = {
  cart: "app_cart_v1",
  baseItem: "app_baseItem_v1",
  selectedSpace: "app_selectedSpace_v1",
  selectedBooking: "app_selectedBooking_v1",
};

const buildLocalDate = (dateStr) => {
  const d = new Date(dateStr);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
};

const endOfDay = (dateObj) => {
  const d = new Date(dateObj);
  d.setHours(23, 59, 59, 999);
  return d;
};

const addDays = (dateObj, days) => {
  const d = new Date(dateObj);
  d.setDate(d.getDate() + days);
  return d;
};

const timeToDate = (dateObj, timeStr) => {
  const d = new Date(dateObj);
  const parts = String(timeStr || "")
    .trim()
    .split(":")
    .map((x) => Number(x));

  const h = Number.isFinite(parts[0]) ? parts[0] : 0;
  const m = Number.isFinite(parts[1]) ? parts[1] : 0;

  d.setHours(h, m, 0, 0);
  return d;
};

const resolveBookingWindow = (selectedBooking, fallbackType = "daily") => {
  const bookingType = String(selectedBooking?.bookingType || fallbackType || "daily").toLowerCase();
  const dateStr = selectedBooking?.date;

  if (!dateStr) {
    return {
      bookingType,
      startDateTime: null,
      endDateTime: null,
      displayStart: "",
      displayEnd: "",
    };
  }

  const baseDate = buildLocalDate(dateStr);
  let startDate;
  let endDate;

  if (bookingType === "hourly") {
    if (!selectedBooking?.startTime || !selectedBooking?.endTime) {
      return {
        bookingType,
        startDateTime: null,
        endDateTime: null,
        displayStart: "",
        displayEnd: "",
      };
    }

    startDate = timeToDate(baseDate, selectedBooking.startTime);
    endDate = timeToDate(baseDate, selectedBooking.endTime);
  } else if (bookingType === "weekly") {
    startDate = buildLocalDate(dateStr);
    endDate = endOfDay(addDays(startDate, 6)); // 7 days inclusive
  } else if (bookingType === "monthly") {
    startDate = buildLocalDate(dateStr);
    endDate = endOfDay(addDays(startDate, 29)); // 30 days inclusive
  } else {
    // daily default
    startDate = buildLocalDate(dateStr);
    endDate = endOfDay(startDate);
  }

  return {
    bookingType,
    startDateTime: startDate.toISOString(),
    endDateTime: endDate.toISOString(),
    displayStart: startDate.toLocaleString("en-IN"),
    displayEnd: endDate.toLocaleString("en-IN"),
  };
};

export default function CheckoutPage() {
  const router = useRouter();

  const cart = useSpaceStore((s) => s.cart) || [];
  const selectedSpace = useSpaceStore((s) => s.selectedSpace) || null;
  const baseItem = useSpaceStore((s) => s.baseItem) || null;
  const selectedBooking = useSpaceStore((s) => s.selectedBooking) || null;

  const setCart = useSpaceStore((s) => s.setCart);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const setSelectedBooking = useSpaceStore((s) => s.setSelectedBooking);
  const clearCartStore = useSpaceStore((s) => s.clearCart);
  const clearBaseItem = useSpaceStore((s) => s.clearBaseItem);
  const clearSelectedBooking = useSpaceStore((s) => s.clearSelectedBooking);

  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    if (loading) return; // wait for auth

    if (!user?._id) {
      router.push("/login");
    }
  }, [user, loading]);

  const [mounted, setMounted] = useState(false);
  const [method, setMethod] = useState("upi");
  const [specialRequests, setSpecialRequests] = useState("");
  const [appliedOffer, setAppliedOffer] = useState(null);

  const bookingWindow = useMemo(() => {
    const fallbackType = baseItem?.meta?.type || "daily";
    return resolveBookingWindow(selectedBooking, fallbackType);
  }, [selectedBooking, baseItem?.meta?.type]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart));
      localStorage.setItem(LS_KEYS.baseItem, JSON.stringify(baseItem));
      localStorage.setItem(LS_KEYS.selectedSpace, JSON.stringify(selectedSpace));
      localStorage.setItem(LS_KEYS.selectedBooking, JSON.stringify(selectedBooking));
    } catch {
      // ignore
    }
  }, [cart, baseItem, selectedSpace, selectedBooking]);

  useEffect(() => {
    try {
      const lsCart = JSON.parse(localStorage.getItem(LS_KEYS.cart) || "null");
      const lsBase = JSON.parse(localStorage.getItem(LS_KEYS.baseItem) || "null");
      const lsSpace = JSON.parse(localStorage.getItem(LS_KEYS.selectedSpace) || "null");
      const lsBooking = JSON.parse(localStorage.getItem(LS_KEYS.selectedBooking) || "null");

      if (lsCart) setCart(lsCart);
      if (lsBase) setBaseItem(lsBase);
      if (lsSpace) setSelectedSpace(lsSpace);
      if (lsBooking) setSelectedBooking(lsBooking);
    } catch {
      // ignore
    }
  }, [setCart, setBaseItem, setSelectedSpace, setSelectedBooking]);

  const resourceItems = useMemo(() => cart.filter((c) => c.source === "resource"), [cart]);
  const spaceItemLocal = useMemo(
    () => baseItem || cart.find((c) => c.source === "space") || null,
    [baseItem, cart]
  );

  const getUnitPriceFor = (item) => {
    if (!item) return 0;
    return Number(item.unitPrice || item.meta?.price || item.price || 0);
  };

  const { lineItems, subtotal, gstAmount, total } = useMemo(() => {
    const items = [];

    if (spaceItemLocal) {
      const qty = Math.max(1, Number(spaceItemLocal.qty || 1));
      const unit = getUnitPriceFor(spaceItemLocal);

      items.push({
        id: spaceItemLocal.id || "base",
        name: spaceItemLocal.name || selectedSpace?.name || "Space",
        type: spaceItemLocal.source || "space",
        qty,
        unit,
      });
    }

    resourceItems.forEach((r) => {
      const qty = Math.max(1, Number(r.qty || 1));
      const unit = getUnitPriceFor(r);

      items.push({
        id: r.id || "addon",
        name: r.name || "Addon",
        type: r.source || "resource",
        qty,
        unit,
      });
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
  }, [spaceItemLocal, resourceItems, selectedSpace]);

  const resolvePlanId = () =>
    spaceItemLocal?.meta?.planId ??
    (selectedSpace ? findPlanIdFromSpace(selectedSpace, bookingWindow.bookingType) : null);

  const handleClear = () => {
    try {
      clearCartStore?.();
      clearBaseItem?.();
      clearSelectedBooking?.();

      localStorage.removeItem(LS_KEYS.cart);
      localStorage.removeItem(LS_KEYS.baseItem);
      localStorage.removeItem(LS_KEYS.selectedBooking);
      localStorage.removeItem(LS_KEYS.selectedSpace);
    } catch {
      // ignore
    }
  };

  const handleConfirm = async () => {
    if (loading) return;

    if (!user?._id) {
      alert("User not loaded");
      return;
    }

    if (!selectedSpace?._id && !spaceItemLocal?.id) {
      alert("Space not selected");
      return;
    }

    if (!spaceItemLocal) {
      alert("Select plan first");
      return;
    }

    if (!bookingWindow.startDateTime || !bookingWindow.endDateTime) {
      alert("Please select date / time from availability calendar first");
      return;
    }

    if (bookingWindow.bookingType === "hourly" && (!selectedBooking?.startTime || !selectedBooking?.endTime)) {
      alert("Please select an hourly slot from the calendar");
      return;
    }

    const chosenPlanId = resolvePlanId();
    if (!chosenPlanId) {
      console.warn("⚠️ Plan ID missing, fallback mode");
    }

    setLoading(true);

    const payload = {
      userId: user._id,
      space: selectedSpace?._id || spaceItemLocal?.id,
      resources: resourceItems.map((r) => ({
        resourceId: r.id,
        qty: r.qty,
      })),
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
      timezone: "Asia/Kolkata",
      quantity: {
        units: Number(spaceItemLocal.qty || 1),
      },
      payment: {
        method,
      },
      specialRequests,
      totalAmount: total,
      couponCode: appliedOffer?.code || null,
    };

    try {
      const res = await createBooking(payload);

      const { payment, gateway } = res.data || {};
      const sessionId = payment?.payment_session_id || payment?.orderId;

      if (!sessionId) throw new Error("No session/order ID");

      if (gateway === "razorpay") {
        const options = {
          key: payment.key,
          amount: payment.raw?.amount,
          currency: "INR",
          order_id: payment.orderId,
          name: "Your Company",
          description: "Booking Payment",
          prefill: {
            name: user?.username || user?.name || "",
            email: user?.email || "",
            contact: user?.phoneNumber || "",
          },
          handler: async function (response) {
            await verifyRazorpayPayment({
              orderId: payment.orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            alert("Payment success");
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        const Cashfree = await loadCashfreeSdk();
        const mode =
          (process.env.NEXT_PUBLIC_CASHFREE_ENV || "sandbox") === "prod"
            ? "production"
            : "sandbox";

        const cf = Cashfree({ mode });
        cf.checkout({
          paymentSessionId: sessionId,
          redirectTarget: "_self",
        });
      }
    } catch (err) {
      alert(err?.message || "Payment failed");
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
          spaceId={selectedSpace?._id || spaceItemLocal?.id}
          planType={bookingWindow.bookingType || spaceItemLocal?.meta?.type || "daily"}
          bookingAmount={total}
          userId={user?._id}
          appliedOffer={appliedOffer}
          onApplied={(offer) => setAppliedOffer(offer)}
          onCleared={() => setAppliedOffer(null)}
        />
      </div>

      <CheckoutUI
        selectedSpaceName={selectedSpace?.name}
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
        unresolvedPlanId={!resolvePlanId()}
      />
    </>
  );
}