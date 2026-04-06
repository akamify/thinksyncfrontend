"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSpaceStore } from "../../store/useSpaceStore";
import { createBooking } from "../../api/spaceApi";
import CheckoutUI from "./components/CheckoutUI";
import { loadCashfreeSdk } from "../../lib/checkoutUtils";
import { verifyRazorpayPayment } from "../../lib/api";
import OfferApplyCard from "./components/OfferApplyCard";
import { useAuth } from "../../context/AuthContext";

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

const normalizePlan = (value) => {
  const plan = String(value || "daily").toLowerCase();
  if (plan === "hour" || plan === "hrs" || plan === "hr") return "hourly";
  if (plan === "day" || plan === "days") return "daily";
  if (plan === "week" || plan === "weeks") return "weekly";
  if (plan === "month" || plan === "months") return "monthly";
  return plan;
};

const resolveBookingWindow = (selectedBooking, fallbackType = "daily") => {
  const bookingType = normalizePlan(
    selectedBooking?.bookingType || fallbackType || "daily"
  );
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
    endDate = endOfDay(addDays(startDate, 6));
  } else if (bookingType === "monthly") {
    startDate = buildLocalDate(dateStr);
    endDate = endOfDay(addDays(startDate, 29));
  } else {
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

const getItemKey = (item) =>
  `${String(item?.source || "resource")}:${String(
    item?.id || item?._id || item?.name || ""
  )}`;

const getPricingObject = (item) =>
  item?.pricing || item?.meta?.pricing || item?.meta?.prices || null;

const getUnitPriceFor = (item, bookingType = "daily") => {
  if (!item) return 0;

  const type = String(item.type || "").toLowerCase();
  const plan = normalizePlan(bookingType);

  if (type === "food") {
    return Number(item.unitPrice || item.meta?.foodPrice || 0);
  }

  const pricing = getPricingObject(item);

  if (pricing && typeof pricing === "object") {
    const fromPlan = Number(
      pricing[plan] ??
      pricing.daily ??
      pricing.hourly ??
      pricing.weekly ??
      pricing.monthly ??
      0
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
  const [method, setMethod] = useState("upi");
  const [specialRequests, setSpecialRequests] = useState("");
  const [appliedOffer, setAppliedOffer] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user?._id) router.push("/login");
  }, [user, loading, router]);

  const isPlanBooking = baseItem?.source === "plan";
  const isResourceBooking =
    baseItem?.source === "resource" && baseItem?.type !== "food";

  const effectiveBookingType = useMemo(() => {
    const fromSelected =
      selectedBooking?.bookingType ||
      selectedBooking?.durationType ||
      baseItem?.meta?.selectedPlan ||
      baseItem?.meta?.type ||
      "daily";

    return normalizePlan(fromSelected);
  }, [selectedBooking, baseItem]);

  const bookingWindow = useMemo(() => {
    return resolveBookingWindow(selectedBooking, effectiveBookingType);
  }, [selectedBooking, effectiveBookingType]);

  const mainItem = useMemo(() => {
    return (
      baseItem ||
      cart.find((c) => c.source === "space") ||
      cart.find((c) => c.source === "resource") ||
      null
    );
  }, [baseItem, cart]);

  const resourceItems = useMemo(() => {
    return cart.filter((c) => {
      if (c.source !== "resource") return false;
      if (mainItem && getItemKey(c) === getItemKey(mainItem)) return false;
      return true;
    });
  }, [cart, mainItem]);

  const resolveSpaceId = () => {
    if (selectedSpace?._id) return selectedSpace._id;

    const mainMetaSpace =
      mainItem?.meta?.space ||
      mainItem?.meta?.spaceId ||
      mainItem?.space ||
      null;

    if (typeof mainMetaSpace === "string" && mainMetaSpace) return mainMetaSpace;
    if (mainMetaSpace?._id) return mainMetaSpace._id;

    return mainItem?.source === "resource"
      ? mainItem?.meta?.space || mainItem?.id
      : mainItem?.id;
  };

  const { lineItems, subtotal, gstAmount, total } = useMemo(() => {
    const items = [];

    if (mainItem) {
      const qty = Math.max(1, Number(mainItem.qty || 1));
      const unit = getUnitPriceFor(mainItem, bookingWindow.bookingType);

      items.push({
        id: mainItem.id || "base",
        name:
          mainItem.name ||
          selectedSpace?.spaceType ||
          selectedSpace?.name ||
          "Item",
        type: mainItem.source || "space",
        qty,
        unit,
      });
    }

    resourceItems.forEach((r) => {
      const qty = Math.max(1, Number(r.qty || 1));
      const unit = getUnitPriceFor(r, bookingWindow.bookingType);

      items.push({
        id: r.id || "addon",
        name: r.name || "Addon",
        type: r.source || "resource",
        qty,
        unit,
      });
    });

    const sub = items.reduce(
      (s, it) => s + Number(it.unit || 0) * Number(it.qty || 1),
      0
    );
    const gst = Math.round(sub * 0.18);
    const tot = Math.round(sub + gst);

    return {
      lineItems: items,
      subtotal: Math.round(sub),
      gstAmount: gst,
      total: tot,
    };
  }, [mainItem, resourceItems, selectedSpace, bookingWindow.bookingType]);

  const resolvePlanId = () => {
    if (mainItem?.meta?.planId) return mainItem.meta.planId;

    if (selectedSpace?.pricingPlans?.length > 0) {
      const match = selectedSpace.pricingPlans.find(
        (p) => String(p.type).toLowerCase() === bookingWindow.bookingType
      );

      if (match?._id) return match._id;
      return selectedSpace.pricingPlans[0]._id;
    }

    return null;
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
      alert("User not loaded");
      return;
    }

    const spaceId = resolveSpaceId();

    if (!spaceId && !mainItem?.id) {
      alert("Space / Resource not selected");
      return;
    }

    if (!mainItem) {
      alert("Select plan first");
      return;
    }

    if (!bookingWindow.startDateTime || !bookingWindow.endDateTime) {
      alert("Please select date / time from availability calendar first");
      return;
    }

    if (
      bookingWindow.bookingType === "hourly" &&
      (!selectedBooking?.startTime || !selectedBooking?.endTime)
    ) {
      alert("Please select an hourly slot from the calendar");
      return;
    }

    const chosenPlanId = resolvePlanId();
    setLoading(true);

    // IMPORTANT:
    // resource booking must be persisted in resources[]
    const bookingResourceEntries = [];

    if (isResourceBooking) {
      bookingResourceEntries.push({
        resourceId: mainItem.id,
        qty: Math.max(1, Number(mainItem.qty || 1)),
        unitPrice: Number(mainItem.unitPrice || 0),
      });
    }

    resourceItems.forEach((r) => {
      bookingResourceEntries.push({
        resourceId: r.id,
        qty: Math.max(1, Number(r.qty || 1)),
        unitPrice: Number(r.unitPrice || 0),
      });
    });

    const payload = {
      userId: user._id,
      space: spaceId,
      resources: bookingResourceEntries,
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
        units: Number(mainItem.qty || 1),
      },
      payment: { method },
      specialRequests,
      totalAmount: total,
      couponCode: appliedOffer?.code || null,
    };

    console.log("PAYLOAD", payload);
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
            handleClear();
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
          spaceId={resolveSpaceId()}
          planType={bookingWindow.bookingType || "daily"}
          bookingAmount={total}
          userId={user?._id}
          appliedOffer={appliedOffer}
          onApplied={(offer) => setAppliedOffer(offer)}
          onCleared={() => setAppliedOffer(null)}
        />
      </div>

      <CheckoutUI
        selectedSpaceName={
          selectedSpace?.spaceType ||
          selectedSpace?.name ||
          mainItem?.name ||
          "Workspace"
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
        unresolvedPlanId={!resolvePlanId()}
      />
    </>
  );
}