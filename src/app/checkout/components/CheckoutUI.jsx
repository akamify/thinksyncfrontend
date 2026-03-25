// src/components/CheckoutUI.jsx
"use client";
import React from "react";
import { formatINR } from "../../../lib/checkoutUtils";

/**
 Props:
  - selectedSpaceName: string
  - displayStart: string (client-side formatted)
  - displayEnd: string
  - lineItems: [{id,name,type,qty,unit}]
  - subtotal, gstAmount, total: numbers
  - specialRequests, setSpecialRequests
  - method, setMethod
  - loading, onConfirm, onBack, onClear, unresolvedPlanId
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
  onConfirm,
  onBack,
  onClear,
  unresolvedPlanId,
}) {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Checkout</h2>

      {unresolvedPlanId && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 p-4 text-red-800">
          <strong>Selected plan missing internal ID</strong>
          <div className="text-sm mt-1">
            We couldn't find an internal planId for the selected plan. Re-select the duration or contact support.
            (Open developer console for details.)
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: order summary */}
        <div className="bg-white border rounded p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Order summary</h3>

          <div className="mb-3">
            <div className="text-sm text-muted-foreground">Space</div>
            <div className="font-medium">{selectedSpaceName || "—"}</div>
            <div className="text-sm text-muted-foreground mt-1">Booking duration</div>
            <div className="text-sm">{displayStart} — {displayEnd}</div>
          </div>

          <div className="divide-y">
            {lineItems.length === 0 ? (
              <div className="text-sm text-muted-foreground p-3">No items in cart</div>
            ) : (
              lineItems.map((it) => (
                <div key={it.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{it.name}</div>
                    <div className="text-xs text-muted-foreground">{it.type} • Qty: {it.qty}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatINR(Number(it.unit || 0) * Number(it.qty || 1))}</div>
                    <div className="text-xs text-muted-foreground">{formatINR(it.unit)} each</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 border-t pt-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Subtotal</span>
              <span className="font-medium">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span>GST</span>
              <span className="font-medium">{formatINR(gstAmount)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm mb-2 text-green-600">
                <span>Discount</span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="mt-4 border-t pt-4">

              <div className="flex justify-between text-sm mb-2">
                <span>Subtotal</span>
                <span className="font-medium">{formatINR(subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm mb-2">
                <span>GST</span>
                <span className="font-medium">{formatINR(gstAmount)}</span>
              </div>

              <div className="flex justify-between text-sm mb-2">
                <span>Total</span>
                <span className="font-medium">{formatINR(total)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-sm mb-2 text-green-600">
                  <span>Discount</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-lg font-bold mt-3">
                <span>Payable</span>
                <span className="text-primary">{formatINR(finalTotal)}</span>
              </div>

            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm mb-1">Special requests</label>
            <textarea
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Anything we should know? (optional)"
              className="w-full rounded border p-2 text-sm"
            />
          </div>
        </div>

        {/* Right: payment & actions */}
        <div className="bg-white border rounded p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Payment</h3>

          <div className="mb-4">
            <label className="block text-sm mb-2">Payment method</label>
            <div className="space-y-2">
              <label className={`flex items-center gap-3 p-2 border rounded ${method === "upi" ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" name="method" checked={method === "upi"} onChange={() => setMethod("upi")} />
                <span className="text-sm">UPI</span>
              </label>

              <label className={`flex items-center gap-3 p-2 border rounded ${method === "card" ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" name="method" checked={method === "card"} onChange={() => setMethod("card")} />
                <span className="text-sm">Card</span>
              </label>

              <label className={`flex items-center gap-3 p-2 border rounded ${method === "netbanking" ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" name="method" checked={method === "netbanking"} onChange={() => setMethod("netbanking")} />
                <span className="text-sm">Net banking / Wallet</span>
              </label>
            </div>
          </div>

          <div className="text-sm text-muted-foreground mb-4">
            Note: Cashfree hosted checkout shows amount & merchant only. The order breakdown above is shown here before you pay.
          </div>

          <div className="flex gap-3">
            <button
              onClick={onConfirm}
              disabled={loading || unresolvedPlanId}
              className={`flex-1 rounded px-4 py-2 text-white ${loading ? "bg-gray-400" : "bg-primary"}`}
            >
              {loading ? "Processing..." : `Confirm & Pay • ${formatINR(finalTotal)}`}
            </button>

            <button onClick={onBack} className="rounded px-4 py-2 border border-border">Back</button>
          </div>

          <div className="mt-4">
            <button onClick={onClear} className="text-sm text-muted-foreground">Clear cart</button>
          </div>

          <div className="mt-6 text-xs text-muted-foreground">
            Tip: open browser console for createBooking payload & response logs.
          </div>
        </div>
      </div>
    </div>
  );
}