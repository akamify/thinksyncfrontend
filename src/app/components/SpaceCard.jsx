"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  Star,
  ImageOff,
  BadgeCheck,
} from "lucide-react";
import { useSpaceStore } from "@/store/useSpaceStore";
import { fetchSpaceDetails } from "@/lib/api";

const FALLBACK_IMAGE = "/assets/images/no_image.png";

function formatPrice(price) {
  return Number(price || 0).toLocaleString("en-IN");
}

function getLocationLabel(location) {
  if (!location) return "";

  if (typeof location === "string") return location;

  return (
    location.addressLine ||
    [location.cityName, location.state].filter(Boolean).join(", ") ||
    ""
  );
}

function getCardPriceMeta(listing) {
  const variant = listing?.cardVariant;
  const summary = listing?.pricingSummary || {};

  if (variant === "virtual_office") {
    const cheapest = summary.categories?.find((c) => c.monthlyPrice != null);
    return {
      label: "Prices starting at",
      amount: cheapest?.monthlyPrice ?? summary.startingFrom ?? 0,
      unit: "/month",
      cta: "Get Quote",
    };
  }

  if (variant === "coworking_long_term") {
    const featured = summary.featuredSeat;
    return {
      label: "Quoted price (negotiable)",
      amount: featured?.amount ?? summary.startingFrom ?? 0,
      unit:
        featured?.unit === "per_cabin"
          ? "/ cabin / month"
          : "/ desk / month",
      cta: "Get Best Price",
    };
  }

  if (variant === "coworking_short_term") {
    const featured = summary.featuredResource;
    return {
      label: "Quoted price (bookable)",
      amount: featured?.amount ?? summary.startingFrom ?? 0,
      unit:
        featured?.unit === "daily"
          ? "/ day"
          : featured?.unit === "weekly"
            ? "/ week"
            : "/ hr",
      cta: "Book Now",
    };
  }

  if (variant === "private_office" || variant === "managed_office") {
    return {
      label: "Starting from",
      amount:
        summary.startingPrice ??
        listing?.startingPrice ??
        summary.pricePerSqFt ??
        0,
      unit:
        summary.pricePerSqFt != null
          ? "/ sq. ft. / month"
          : "/ month",
      cta: "Get Best Price",
    };
  }

  return {
    label: "Starting from",
    amount: listing?.startingPrice ?? 0,
    unit: "/month",
    cta: "View Details",
  };
}

export default function SpaceCard({ listing }) {
  const router = useRouter();
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);

  const [imageSrc, setImageSrc] = useState(
    listing?.thumbnail || listing?.images?.[0]?.url || FALLBACK_IMAGE,
  );
  const [status, setStatus] = useState("loading");

  const priceMeta = useMemo(() => getCardPriceMeta(listing), [listing]);
  const locationLabel = getLocationLabel(listing?.location);

  useEffect(() => {
    setImageSrc(
      listing?.thumbnail || listing?.images?.[0]?.url || FALLBACK_IMAGE,
    );
    setStatus("loading");
  }, [
    listing?.thumbnail,
    listing?.images?.[0]?.url,
    listing?.slug,
  ]);
  
  const handleClick = async (e) => {
    e?.preventDefault?.();

    try {
      const full = await fetchSpaceDetails(listing.slug);
      setSelectedSpace(full);
    } catch (err) {
      console.error("Failed to prefetch space details:", err);
    } finally {
      router.push(`/space/${listing.slug}`);
    }
  };

  const handleLoad = () => setStatus("loaded");

  const handleError = () => {
    if (imageSrc !== FALLBACK_IMAGE) {
      setImageSrc(FALLBACK_IMAGE);
      setStatus("loading");
    } else {
      setStatus("error");
    }
  };

  const virtualSummary = listing?.pricingSummary?.categories || [];
  const seatSummary = listing?.pricingSummary?.seatTypes || [];
  const resourceSummary = listing?.pricingSummary?.resourceTypes || [];

  return (
    <a
      href={`/space/${listing?.slug}`}
      onClick={handleClick}
      className="group block overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-lg"
    >
      <div className="grid gap-0 md:grid-cols-[320px_minmax(0,1fr)]">
        <div className="relative aspect-[16/12] overflow-hidden bg-slate-100 md:aspect-auto">
          <AnimatePresence>
            {status === "loading" && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 flex items-center justify-center bg-slate-200"
              >
                <ImageOff className="h-8 w-8 text-slate-400" />
              </motion.div>
            )}

            {status === "error" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100"
              >
                <ImageOff className="h-8 w-8 text-slate-400" />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.img
            src={imageSrc}
            alt={listing?.name || "space"}
            onLoad={handleLoad}
            onError={handleError}
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: status === "loaded" ? 1 : 1.05, opacity: status === "loaded" ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            className="h-full w-full object-cover"
            draggable={false}
          />

          {listing?.isFeatured && (
            <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
              ★ Popular
            </div>
          )}
        </div>

        <div className="p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                {listing?.averageRating > 0 && (
                  <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
                    <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                    {listing.averageRating.toFixed(1)}
                    {listing.reviewCount ? <span>({listing.reviewCount})</span> : null}
                  </div>
                )}

                {listing?.cardVariant === "virtual_office" && (
                  <div className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Digital KYC & Agreement
                  </div>
                )}
              </div>

              <h3 className="text-xl font-semibold text-slate-900">
                {listing?.name}
              </h3>

              <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4" />
                <span>{locationLabel}</span>
              </div>

              {listing?.shortDescription && (
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                  {listing.shortDescription}
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-500">
              Compare
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" />
            </label>
          </div>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            {listing?.cardVariant === "virtual_office" ? (
              <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Solutions
                  </p>

                  <div className="space-y-2">
                    {virtualSummary.slice(0, 3).map((item) => (
                      <div key={item.category} className="flex items-center gap-2 text-sm text-slate-700">
                        <Check className="h-4 w-4 text-emerald-600" />
                        <span className="flex-1">{item.label}</span>
                        <span className="font-semibold text-slate-900">
                          ₹{formatPrice(item.monthlyPrice)} /month
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Prices starting at
                  </p>
                  <div className="mt-1 text-2xl font-bold text-slate-900">
                    ₹{formatPrice(priceMeta.amount)}
                  </div>
                  <p className="text-sm text-slate-600">{priceMeta.unit}</p>
                </div>
              </div>
            ) : listing?.cardVariant === "coworking_long_term" ? (
              <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Seat types
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {seatSummary.map((seat) => (
                      <span
                        key={seat.type}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {seat.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Quoted price (negotiable)
                  </p>
                  <div className="mt-1 text-2xl font-bold text-slate-900">
                    ₹{formatPrice(priceMeta.amount)}
                  </div>
                  <p className="text-sm text-slate-600">{priceMeta.unit}</p>
                </div>
              </div>
            ) : listing?.cardVariant === "coworking_short_term" ? (
              <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Bookable spaces
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {resourceSummary.map((item) => (
                      <span
                        key={item.type}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Quoted price
                  </p>
                  <div className="mt-1 text-2xl font-bold text-slate-900">
                    ₹{formatPrice(priceMeta.amount)}
                  </div>
                  <p className="text-sm text-slate-600">{priceMeta.unit}</p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Property stats
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-400">Floor size</p>
                      <p className="font-semibold text-slate-900">
                        {listing?.centerDetails?.totalCenterArea
                          ? `${formatPrice(listing.centerDetails.totalCenterArea)} sq. ft.`
                          : listing?.privateOfficeDetails?.floorSize
                            ? `${formatPrice(listing.privateOfficeDetails.floorSize)} sq. ft.`
                            : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-400">Furnishing</p>
                      <p className="font-semibold text-slate-900">
                        {listing?.privateOfficeDetails?.furnishing || "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-400">Lock-in</p>
                      <p className="font-semibold text-slate-900">
                        {listing?.privateOfficeDetails?.lockInPeriodMonths
                          ? `${listing.privateOfficeDetails.lockInPeriodMonths} months`
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-slate-400">Seats</p>
                      <p className="font-semibold text-slate-900">
                        {listing?.centerDetails?.totalSeats || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Starting from
                  </p>
                  <div className="mt-1 text-2xl font-bold text-slate-900">
                    ₹{formatPrice(priceMeta.amount)}
                  </div>
                  <p className="text-sm text-slate-600">{priceMeta.unit}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
            <div className="text-sm text-slate-500">
              <span className="font-medium text-slate-700">{priceMeta.label}</span>{" "}
              <span className="font-semibold text-slate-900">
                ₹{formatPrice(priceMeta.amount)} {priceMeta.unit}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition group-hover:bg-indigo-700">
              {priceMeta.cta}
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}