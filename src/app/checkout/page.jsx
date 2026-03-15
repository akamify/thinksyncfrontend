// src/app/checkout/page.jsx  (or wherever your checkout component is)
"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSpaceStore } from "../../store/useSpaceStore"; // adjust if needed
import { createBooking } from "../../api/spaceApi"; // your API wrapper that posts to /api/booking

// helper: dynamically load the Cashfree SDK from CDN
function loadCashfreeSdk() {
  const SRC = "https://sdk.cashfree.com/js/v3/cashfree.js";
  return new Promise((resolve, reject) => {
    // already loaded
    if (typeof window !== "undefined" && (window.Cashfree || window.cashfree)) {
      return resolve(window.Cashfree || window.cashfree);
    }

    const existing = document.querySelector(`script[src="${SRC}"]`);
    if (existing) {
      // wait until it becomes available
      const check = () => {
        if (window.Cashfree || window.cashfree) return resolve(window.Cashfree || window.cashfree);
        setTimeout(check, 50);
      };
      return check();
    }

    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => {
      if (window.Cashfree || window.cashfree) return resolve(window.Cashfree || window.cashfree);
      // small timeout to allow global to initialize
      setTimeout(() => {
        if (window.Cashfree || window.cashfree) resolve(window.Cashfree || window.cashfree);
        else reject(new Error("Cashfree SDK loaded but global not found"));
      }, 50);
    };
    script.onerror = (e) => reject(new Error("Failed to load Cashfree SDK: " + String(e)));
    document.head.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useSpaceStore((s) => s.cart);
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const clearCart = useSpaceStore((s) => s.clearCart);

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(18, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const [seats, setSeats] = useState(1);
  const [method, setMethod] = useState("upi");
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(false);

  const spaceItem = useMemo(() => cart.find((c) => c.source === "space") || null, [cart]);
  const resourceItems = useMemo(() => cart.filter((c) => c.source === "resource"), [cart]);

  const handleConfirm = async () => {
    try {
      if (!cart.length) return alert("Cart empty");
      setLoading(true);

      const spaceItemLocal = cart.find((c) => c.source === "space");
      if (!spaceItemLocal) return alert("Select plan first");

      const payload = {
        user: {
          userId: "65f1a2b3c4d5e6f789012345",
          name: "Faizan",
          email: "faizan@gmail.com",
          phone: "9999999999",
        },
        space: selectedSpace._id,
        resources: resourceItems.map((r) => ({ resourceId: r.id, qty: r.qty })),
        plan: { type: spaceItemLocal.meta?.type || "daily", planId: spaceItemLocal.meta?.planId || null },
        bookingDuration: { startDate: new Date(startDate).toISOString(), endDate: new Date(endDate).toISOString() },
        quantity: { units: spaceItemLocal.qty || 1 },
        payment: { method }, // included for record but payment flow is server -> cashfree
        specialRequests,
      };

      // createBooking should create a TempBooking + return cashfree order (payment_session_id)
      const res = await createBooking(payload); // your API call to POST /api/booking

      if (!res?.success) throw new Error(res?.error || "createBooking failed");

      const payment = res.data?.payment;
      const sessionId = payment?.payment_session_id?.trim();

      if (!sessionId) throw new Error("No payment_session_id from server");

      // 1) Load Cashfree SDK (CDN) reliably
      let CashfreeGlobal;
      try {
        CashfreeGlobal = await loadCashfreeSdk();
      } catch (err) {
        console.warn("Cashfree SDK load failed, will fallback to hosted URL", err);
        CashfreeGlobal = null;
      }

      // 2) If SDK available, init and open checkout — this is the recommended way
      if (CashfreeGlobal) {
        // docs: Cashfree({...}) returns sdk instance
        const mode = (process.env.NEXT_PUBLIC_CASHFREE_ENV || "sandbox") === "prod" ? "production" : "sandbox";
        const cashfree = (typeof CashfreeGlobal === "function") ? CashfreeGlobal({ mode }) : (CashfreeGlobal.Cashfree ? CashfreeGlobal.Cashfree({ mode }) : null);

        if (!cashfree || typeof cashfree.checkout !== "function") {
          console.warn("Cashfree SDK returned unexpected shape, fallback to hosted page");
          // fallback to hosted
          window.location.href = `https://payments.cashfree.com/order/#${sessionId}`;
          return;
        }

        cashfree.checkout({
          paymentSessionId: sessionId,
          redirectTarget: "_self", // _self so user stays in same tab
        });

        return;
      }

      // fallback: if SDK can't be used, redirect to Cashfree hosted page
      // Try the payments URL and billpay URL as fallbacks
      window.location.href = `https://payments.cashfree.com/order/#${sessionId}`;
    } catch (err) {
      console.error("PAYMENT ERROR:", err);
      alert(err?.message || "Payment initialization failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Checkout</h2>
      {/* UI omitted for brevity — keep same inputs (space, resources, dates, etc) */}
      <div className="flex gap-3">
        <button onClick={handleConfirm} disabled={loading} className="bg-primary text-white px-6 py-2 rounded">
          {loading ? "Processing..." : "Confirm & Pay"}
        </button>
        <button onClick={() => router.back()} className="border px-6 py-2 rounded">Back</button>
      </div>
    </div>
  );
}