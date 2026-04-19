"use client";

import { useMemo } from "react";
import { useSpaceStore } from "../../../store/useSpaceStore";

function isOfferActive(offer) {
  if (!offer?.isActive) return false;

  const now = new Date();
  const from = offer.validFrom ? new Date(offer.validFrom) : null;
  const till = offer.validTill ? new Date(offer.validTill) : null;

  if (from && now < from) return false;
  if (till && now > till) return false;

  return true;
}

function formatDiscount(offer) {
  if (offer.discountType === "percentage") {
    return `${offer.discountValue}% Off`;
  }
  if (offer.discountType === "flat") {
    return `₹${offer.discountValue} Off`;
  }
  return "Special Offer";
}

export default function OffersDropdown({ offers: offersProp = [] }) {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  const offers = useMemo(() => {
    const source = offersProp.length
      ? offersProp
      : selectedSpace?.offers || [];

    return source.filter(isOfferActive);
  }, [offersProp, selectedSpace]);

  // ❌ Safety guard (normally never hit because parent controls rendering)
  if (!offers.length) return null;

  return (
    <div className="space-y-3 px-2">
      {/* Header */}
      <div className="rounded-2xl border border-slate-100 bg-white p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-orange-500">
          Special Offers
        </p>
        <h3 className="mt-1 text-sm font-semibold text-slate-900">
          Book now and save more
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Select a booking slot to unlock the best available discount.
        </p>
      </div>

      {/* Offers List */}
      <div className="space-y-2">
        {offers.map((item) => (
          <div
            key={item._id || item.code}
            className="rounded-2xl border border-orange-100 bg-orange-50 p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {item.title || formatDiscount(item)}
                </p>
                <p className="text-xs text-slate-600">
                  {item.description || "No description available"}
                </p>
              </div>

              {item.code && (
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-orange-600">
                  {item.code}
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-600">
              {item.discountType && (
                <span className="rounded-full bg-white px-2 py-1">
                  {formatDiscount(item)}
                </span>
              )}

              {item.applicablePlanTypes?.length > 0 && (
                <span className="rounded-full bg-white px-2 py-1">
                  For {item.applicablePlanTypes.join(", ")}
                </span>
              )}

              {item.stackable && (
                <span className="rounded-full bg-white px-2 py-1">
                  Stackable
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <button className="w-full rounded-full bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600">
        View All Offers
      </button>
    </div>
  );
}