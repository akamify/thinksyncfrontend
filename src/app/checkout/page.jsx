// src/app/checkout/page.jsx  (updated with Cashfree + Razorpay support)
"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSpaceStore } from "../../store/useSpaceStore";
import { createBooking } from "../../api/spaceApi";
import CheckoutUI from "./components/CheckoutUI";
import { loadCashfreeSdk, findPlanIdFromSpace } from "../../lib/checkoutUtils";
import { verifyRazorpayPayment } from "@/lib/api";

import OfferApplyCard from "./components/OfferApplyCard";

import { useAuth } from "@/context/AuthContext";

const LS_KEYS = { cart: "app_cart_v1", baseItem: "app_baseItem_v1", selectedSpace: "app_selectedSpace_v1" };

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useSpaceStore((s) => s.cart) || [];
  const selectedSpace = useSpaceStore((s) => s.selectedSpace) || null;
  const baseItem = useSpaceStore((s) => s.baseItem) || null;
  const setCart = useSpaceStore((s) => s.setCart);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const clearCartStore = useSpaceStore((s) => s.clearCart);

  const { user } = useAuth();

  const [startIso] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.toISOString().slice(0, 16); });
  const [endIso] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); return d.toISOString().slice(0, 16); });
  const [displayStart, setDisplayStart] = useState("");
  const [displayEnd, setDisplayEnd] = useState("");
  const [mounted, setMounted] = useState(false);
  const [method, setMethod] = useState("upi");
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(false);


  const [appliedOffer, setAppliedOffer] = useState(null);



  useEffect(() => { setMounted(true); setDisplayStart(new Date(startIso).toLocaleString()); setDisplayEnd(new Date(endIso).toLocaleString()); }, [startIso, endIso]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEYS.cart, JSON.stringify(cart));
      localStorage.setItem(LS_KEYS.baseItem, JSON.stringify(baseItem));
      localStorage.setItem(LS_KEYS.selectedSpace, JSON.stringify(selectedSpace));
    } catch { }
  }, [cart, baseItem, selectedSpace]);

  useEffect(() => {
    try {
      const lsCart = JSON.parse(localStorage.getItem(LS_KEYS.cart) || "null");
      const lsBase = JSON.parse(localStorage.getItem(LS_KEYS.baseItem) || "null");
      const lsSpace = JSON.parse(localStorage.getItem(LS_KEYS.selectedSpace) || "null");
      if (lsCart) setCart(lsCart);
      if (lsBase) setBaseItem(lsBase);
      if (lsSpace) setSelectedSpace(lsSpace);
    } catch { }
  }, []);

  const resourceItems = useMemo(() => cart.filter((c) => c.source === "resource"), [cart]);
  const spaceItemLocal = useMemo(() => baseItem || cart.find((c) => c.source === "space") || null, [baseItem, cart]);

  const getUnitPriceFor = (item) => {
    if (!item) return 0;
    return Number(item.unitPrice || item.meta?.price || item.price || 0);
  };

  const { lineItems, subtotal, gstAmount, total } = useMemo(() => {
    const items = [];
    if (spaceItemLocal) {
      const qty = Math.max(1, Number(spaceItemLocal.qty || 1));
      const unit = getUnitPriceFor(spaceItemLocal);
      items.push({ id: spaceItemLocal.id || "base", name: spaceItemLocal.name || selectedSpace?.name || "Space", type: spaceItemLocal.source || "space", qty, unit });
    }
    resourceItems.forEach((r) => {
      const qty = Math.max(1, Number(r.qty || 1));
      const unit = getUnitPriceFor(r);
      items.push({ id: r.id || "addon", name: r.name || "Addon", type: r.source || "resource", qty, unit });
    });

    const sub = items.reduce((s, it) => s + Number(it.unit || 0) * Number(it.qty || 1), 0);
    const gst = Math.round(sub * 0.18);
    const tot = Math.round(sub + gst);

    return { lineItems: items, subtotal: Math.round(sub), gstAmount: gst, total: tot };
  }, [spaceItemLocal, resourceItems, selectedSpace]);

  const resolvePlanId = () => spaceItemLocal?.meta?.planId ?? (selectedSpace ? findPlanIdFromSpace(selectedSpace, spaceItemLocal?.meta?.type) : null);

  const handleClear = () => {
    if (clearCartStore) clearCartStore();
    else {
      localStorage.removeItem(LS_KEYS.cart);
      localStorage.removeItem(LS_KEYS.baseItem);
      window.location.reload();
    }
  };

  const handleConfirm = async () => {
    if (loading) return;

    if (!user?._id) {
      alert("User not loaded");
      return;
    }
    if (!spaceItemLocal) return alert("Select plan first");
    setLoading(true);
    const chosenPlanId = resolvePlanId();
    if (!chosenPlanId) return alert("Plan ID missing");

    if (!chosenPlanId) return alert("Plan ID missing");




    const payload = {
      userId: user?._id,
      space: selectedSpace?._id || spaceItemLocal?.id,
      resources: resourceItems.map((r) => ({ resourceId: r.id, qty: r.qty })),
      plan: { type: spaceItemLocal.meta?.type || "daily", planId: chosenPlanId },
      bookingDuration: { startDate: new Date(startIso).toISOString(), endDate: new Date(endIso).toISOString() },
      quantity: { units: Number(spaceItemLocal.qty || 1) },
      payment: { method },
      specialRequests,
      totalAmount: total, // original amount only
      couponCode: appliedOffer?.code || null,

    };

    try {
      const res = await createBooking(payload);

      console.log("BOOKING RES", res);

      const { payment, gateway } = res.data;
      const sessionId = payment?.payment_session_id || payment?.orderId;

      if (!sessionId) throw new Error("No session/order ID");

      if (gateway === "razorpay") {
        const options = {
          key: payment.key, // 🔥 FIXED
          amount: payment.raw.amount, // better use backend value
          currency: "INR",
          order_id: payment.orderId,

          name: "Your Company",
          description: "Booking Payment",

          prefill: {
            name: user?.username,        // ✅ correct
            email: user?.email,
            contact: user?.phoneNumber,  // ✅ correct
          },

          handler: async function (response) {
            console.log("PAYMENT RESPONSE", response);

            await verifyRazorpayPayment({
              orderId: payment.orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            alert("Payment success");
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }

      else {
        // Cashfree
        const Cashfree = await loadCashfreeSdk();
        const mode = (process.env.NEXT_PUBLIC_CASHFREE_ENV || "sandbox") === "prod" ? "production" : "sandbox";
        const cf = Cashfree({ mode });
        cf.checkout({ paymentSessionId: sessionId, redirectTarget: "_self" });
      }
    } catch (err) {
      alert(err.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;
  const discountAmount = appliedOffer?.discountAmount || 0;
  const finalTotal = appliedOffer?.finalAmount || total;
  const originalTotal = total; // before discount

  return (
    <>
      <div className="max-w-3xl mx-auto mb-4">
        <OfferApplyCard
          spaceId={selectedSpace?._id || spaceItemLocal?.id}
          planType={spaceItemLocal?.meta?.type || "daily"}
          bookingAmount={total}
          userId={user?._id}
          appliedOffer={appliedOffer}
          onApplied={(offer) => setAppliedOffer(offer)}
          onCleared={() => setAppliedOffer(null)}
        />
      </div>

      <CheckoutUI
        selectedSpaceName={selectedSpace?.name}
        displayStart={displayStart}
        displayEnd={displayEnd}
        lineItems={lineItems}
        subtotal={subtotal}
        gstAmount={gstAmount}

        total={originalTotal}   // 👈 FIX...
        finalTotal={finalTotal}    // 👈 new
        discountAmount={discountAmount} // 👈 ADD...
        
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