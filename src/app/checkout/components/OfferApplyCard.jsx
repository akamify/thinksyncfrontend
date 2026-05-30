"use client";

import React, { useMemo, useState } from "react";
import { validateOffer } from "../../../lib/api";

export default function OfferApplyCard({
  spaceId,
  planType,
  bookingAmount,
  userId,
  onApplied,
  onCleared,
  appliedOffer,
}) {
  const [code, setCode] = useState(appliedOffer?.code || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const canApply = useMemo(() => {
    return Boolean(code.trim()) && Number(bookingAmount) > 0 && !loading;
  }, [code, bookingAmount, loading]);

  const handleApply = async () => {
    setError("");
    setMessage("");

    if (!code.trim()) {
      setError("Enter a coupon code");
      return;
    }

    setLoading(true);
    try {
      const res = await validateOffer({
        code: code.trim(),
        spaceId,
        planType,
        bookingAmount: Number(bookingAmount),
        userId,
      });

      const data = res?.data;
      if (!data) throw new Error("Invalid offer response");

      onApplied?.({
        code: code.trim().toUpperCase(),
        ...data,
      });

      setMessage(
        `Offer applied. You save INR ${Number(data.discountAmount || 0).toFixed(2)}`
      );
    } catch (err) {
      onCleared?.();
      setError(err?.response?.data?.message || err?.response?.data?.error || err.message || "Offer apply failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCode("");
    setMessage("");
    setError("");
    onCleared?.();
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-900">Offers / Coupon</h3>
        <p className="text-sm text-gray-500">Apply a platform or listing coupon code.</p>
      </div>

      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter coupon code"
          className="h-11 flex-1 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-black"
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={!canApply}
          className="h-11 rounded-xl bg-black px-4 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Applying..." : "Apply"}
        </button>
      </div>

      {(message || error) && (
        <div className={`mt-3 rounded-xl px-3 py-2 text-sm ${error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
          {error || message}
        </div>
      )}

      {appliedOffer?.code && !error && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-sm">
          <div>
            <div className="font-medium text-gray-900">{appliedOffer.code}</div>
            <div className="text-gray-500">
              Discount: INR {Number(appliedOffer.discountAmount || 0).toFixed(2)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="text-sm font-medium text-red-600"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
