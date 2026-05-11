"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Clock3,
  Heart,
  LocateFixed,
  MapPin,
  MoveRight,
  Star,
  Users,
  Building2,
  ShieldCheck,
  SquareCenterlineDashedVertical,
} from "lucide-react";

import { fetchSpaceDetails } from "@/lib/api";
import { useSpaceStore } from "@/store/useSpaceStore";
import {
  formatCurrency,
  formatNumber,
  formatMonths,
  getBookableResources,
  getCheapestResource,
  getCheapestSeatingOption,
  getCommercialPrice,
  getDisplaySpaceTypeLabel,
  getLeadCtaLabel,
  getLocationLabel,
  getResourcePricingEntries,
  getSeatingOptions,
  getSpaceVariant,
  getVideoUrl,
  getVirtualOfficeCategories,
} from "@/utils/workspaceExperience";

const FALLBACK_IMAGE = "/assets/images/no_image.png";

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function capitalize(text = "") {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getImageList(space) {
  const urls =
    space?.images
      ?.map((img) => img?.url)
      .filter(Boolean) || [];

  const unique = Array.from(new Set(urls));
  return unique.length > 0 ? unique : [space?.thumbnail || FALLBACK_IMAGE];
}

function RatingBadge({ listing }) {
  const rating = Number(listing?.averageRating || 0);
  const reviewCount = Number(listing?.reviewCount || 0);

  if (!rating) return null;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-100 bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md">
      <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
      <span>{rating.toFixed(1)}</span>
      {reviewCount > 0 ? (
        <span className="font-normal text-slate-500">({reviewCount} Reviews)</span>
      ) : null}
    </div>
  );
}

function StatusPill({ text, tone = "slate" }) {
  const tones = {
    emerald: "border-emerald-100 bg-emerald-50 text-emerald-700",
    slate: "border-slate-100 bg-slate-50 text-slate-700",
    amber: "border-amber-100 bg-amber-50 text-amber-700",
    sky: "border-sky-100 bg-sky-50 text-sky-700",
  };

  return (
    <div
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-2xl border px-3 py-1 text-xs font-medium shadow-sm",
        tones[tone] || tones.slate
      )}
    >
      {text}
    </div>
  );
}

function Chip({ children, className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1 text-[12px] font-medium text-slate-700 shadow-sm",
        "whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  );
}

function getTodayStatus(space) {
  if (space?.access24x7) {
    return { label: "24×7 access", tone: "emerald" };
  }

  const hours = Array.isArray(space?.operatingHours) ? space.operatingHours : [];
  const todayIndex = new Date().getDay();
  const todayKey = DAY_NAMES[todayIndex];
  const todayLabel = DAY_LABELS[todayIndex];

  const todayHours = hours.find((item) => item?.day === todayKey);

  if (!todayHours || todayHours.isOpen === false) {
    return { label: `${todayLabel}, Closed`, tone: "slate" };
  }

  const openTime = todayHours.openTime || "09:00";
  const closeTime = todayHours.closeTime || "18:00";
  return { label: `${todayLabel}, ${openTime} - ${closeTime}`, tone: "slate" };
}

function getAmenityLabel(amenity) {
  if (!amenity) return "";
  if (typeof amenity === "string") return amenity.trim();
  return (
    amenity.label ||
    amenity.title ||
    amenity.name ||
    amenity.key ||
    amenity.value ||
    ""
  )
    .trim()
    .replace(/^2\s+/i, "2 ")
    .replace(/^4\s+/i, "4 ");
}

function uniqueLabels(items) {
  return Array.from(
    new Set(
      (Array.isArray(items) ? items : [])
        .map(getAmenityLabel)
        .map((value) => value.trim())
        .filter(Boolean)
    )
  );
}

function getPrimaryHighlights(space) {
  const variant = getSpaceVariant(space);

  if (variant === "coworking_short_term") {
    const resource = getCheapestResource(space);
    const resourceTypes = space?.pricingSummary?.resourceTypes || [];
    const labels = [];

    if (resource?.label) labels.push(resource.label);
    else if (resource?.name) labels.push(resource.name);

    if (resourceTypes.length > 0) {
      labels.push(resourceTypes[0]?.label || resourceTypes[0]?.type);
    }

    const amenityLabels = uniqueLabels(space?.amenities).slice(0, 2);
    labels.push(...amenityLabels);

    if (space?.access24x7) labels.push("24×7 access");

    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  if (variant === "coworking_long_term") {
    const seatOption = getCheapestSeatingOption(space);
    const seatTypes = space?.pricingSummary?.seatTypes || [];
    const labels = [];

    if (seatOption?.label || seatOption?.title) {
      labels.push(seatOption.label || seatOption.title);
    }

    if (seatTypes.length > 0) {
      labels.push(seatTypes[0]?.label || seatTypes[0]?.type);
    }

    if (seatOption?.furnishing) labels.push(seatOption.furnishing);
    if (space?.priceBreakup?.isNegotiable) labels.push("Negotiable");

    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  if (variant === "virtual_office") {
    const plans = Array.isArray(space?.pricingSummary?.categories)
      ? space.pricingSummary.categories
      : [];

    const labels = [];
    if (plans[0]?.label) labels.push(plans[0].label);
    if (plans[1]?.label) labels.push(plans[1].label);
    if (plans[0]?.monthlyPrice > 0) labels.push(`${formatCurrency(plans[0].monthlyPrice)}/mo`);
    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  if (variant === "private_office" || variant === "managed_office") {
    const details = space?.privateOfficeDetails || {};
    const pricing = space?.pricingSummary || {};
    const labels = [];

    if (details.floorSize) labels.push(`${formatNumber(details.floorSize)} sq.ft`);
    if (details.buildingGrade) labels.push(`Grade ${details.buildingGrade}`);
    if (details.furnishing) labels.push(details.furnishing);
    if (details.lockInPeriodMonths) labels.push(`${formatMonths(details.lockInPeriodMonths)} lock-in`);

    if (!labels.length && pricing.pricePerSqFt) {
      labels.push(`${formatCurrency(pricing.pricePerSqFt)}/sq.ft`);
    }

    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  return [];
}

function buildPriceData(space, variant, seatOption, resource, resourceModes, virtualCategories, commercialPrice) {
  if (variant === "virtual_office") {
    const startingPlan =
      virtualCategories.find((item) => Number(item.monthlyPrice) > 0) ||
      virtualCategories[0] ||
      null;

    return {
      amount: startingPlan?.monthlyPrice ?? commercialPrice.amount ?? 0,
      currency: startingPlan?.currency || commercialPrice.currency || "INR",
      unit: "/ month",
      label: "QUOTED PRICE",
    };
  }

  if (variant === "coworking_short_term") {
    const primaryMode = resource?.primaryPrice || resourceModes[0] || null;

    return {
      amount: primaryMode?.value ?? commercialPrice.amount ?? 0,
      currency: primaryMode?.currency || commercialPrice.currency || "INR",
      unit: `/ ${primaryMode?.label || "hour"}`,
      label: "QUOTED PRICE",
    };
  }

  if (variant === "coworking_long_term") {
    const amount =
      seatOption?.pricing?.amount ??
      space?.pricingSummary?.startingFrom ??
      commercialPrice.amount ??
      0;

    const currency = seatOption?.pricing?.currency || commercialPrice.currency || "INR";
    const unitLabel = seatOption?.pricing?.unit === "per_cabin" ? "cabin" : "desk";

    return {
      amount,
      currency,
      unit: `/ ${unitLabel} / month`,
      label: "QUOTED PRICE",
    };
  }

  if (variant === "private_office" || variant === "managed_office") {
    const amount =
      space?.pricingSummary?.startingPrice ??
      space?.pricingSummary?.pricePerSqFt ??
      space?.priceBreakup?.totalPerSqFt ??
      commercialPrice.amount ??
      0;

    return {
      amount,
      currency: space?.pricingSummary?.currency || space?.priceBreakup?.currency || "INR",
      unit: space?.priceBreakup?.totalPerSqFt ? "/ sq.ft" : "",
      label: "STARTING FROM",
    };
  }

  return {
    amount: commercialPrice.amount ?? 0,
    currency: commercialPrice.currency || "INR",
    unit: commercialPrice.unit || "",
    label: "QUOTED PRICE",
  };
}

export default function SpaceCard({
  listing,
  detail = null,
  isMapInteractive = false,
  isActive = false,
  isShortlisted = false,
  isCompared = false,
  onToggleShortlist,
  onToggleCompare,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) {
  const router = useRouter();
  const setSelectedSpace = useSpaceStore((state) => state.setSelectedSpace);

  const space = detail || listing;
  const variant = getSpaceVariant(space);
  const locationLabel = getLocationLabel(space);
  const ctaLabel = getLeadCtaLabel(space);

  const images = useMemo(() => getImageList(space), [space]);
  const [imageIndex, setImageIndex] = useState(0);
  const [imageSrc, setImageSrc] = useState(() => images[0] || FALLBACK_IMAGE);

  useEffect(() => {
    setImageIndex(0);
    setImageSrc(images[0] || FALLBACK_IMAGE);
  }, [space?.slug, images]);

  useEffect(() => {
    setImageSrc(images[imageIndex] || FALLBACK_IMAGE);
  }, [imageIndex, images]);

  const seatOption = useMemo(() => getCheapestSeatingOption(space), [space]);
  const seatingOptions = useMemo(() => getSeatingOptions(space), [space]);
  const resource = useMemo(() => getCheapestResource(space), [space]);
  const resourceModes = useMemo(() => {
    if (!resource) return [];
    return getResourcePricingEntries(resource);
  }, [resource]);
  const resources = useMemo(() => getBookableResources(space), [space]);
  const virtualCategories = useMemo(() => getVirtualOfficeCategories(space), [space]);
  const commercialPrice = useMemo(() => getCommercialPrice(space), [space]);
  const hasVideo = Boolean(getVideoUrl(space));

  const displayName = listing?.name || space?.name || "Workspace";
  const todayStatus = getTodayStatus(space);
  const priceData = useMemo(
    () =>
      buildPriceData(
        space,
        variant,
        seatOption,
        resource,
        resourceModes,
        virtualCategories,
        commercialPrice
      ),
    [space, variant, seatOption, resource, resourceModes, virtualCategories, commercialPrice]
  );

  const highlights = useMemo(() => getPrimaryHighlights(space), [space]);

  const handleOpenDetails = async () => {
    if (!listing?.slug) return;

    try {
      const full = detail || (await fetchSpaceDetails(listing.slug));
      setSelectedSpace(full);
    } catch (error) {
      console.error("Failed to prefetch space details:", error);
    } finally {
      router.push(`/space/${listing.slug}`);
    }
  };

  const hasMultiImage = images.length > 1;
  const nextImage = () => setImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setImageIndex((prev) => (prev - 1 + images.length) % images.length);

  const isVirtualOffice = variant === "virtual_office";

  return (
    <article
      onMouseEnter={() => onHoverStart?.(space)}
      onMouseLeave={() => onHoverEnd?.(space)}
      onClick={() => onSelect?.(space)}
      className={cn(
        "group rounded-[22px] border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
        "flex flex-col sm:flex-row min-h-[340px] sm:min-h-[290px]",
        isActive
          ? "border-indigo-500 ring-2 ring-indigo-200"
          : "border-slate-200 hover:border-slate-300"
      )}
    >
      {/* Image - unchanged */}
      <div className="relative w-full shrink-0 bg-slate-100 sm:w-[330px] lg:w-[360px]">
        <button
          type="button"
          onClick={handleOpenDetails}
          className="absolute inset-0 z-10 cursor-pointer"
          aria-label={`Open ${displayName}`}
        >
          <span className="sr-only">Open details</span>
        </button>

        <div className="relative h-[210px] w-full sm:h-full">
          <Image
            src={imageSrc || FALLBACK_IMAGE}
            alt={displayName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 330px, 360px"
            className="object-cover rounded-l-sm"
            onError={() => setImageSrc(FALLBACK_IMAGE)}
            priority={false}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/3 bg-gradient-to-t from-black/30 to-transparent" />

        <div className="absolute left-3 top-3 z-[2]">
          <div className="rounded-2xl bg-white/95 px-3 py-1 text-xs font-semibold text-slate-800 shadow-md backdrop-blur">
            {getDisplaySpaceTypeLabel(space)}
          </div>
        </div>

        {listing?.isFeatured && (
          <div className="absolute left-3 top-12 z-[2]">
            <Chip className="border-transparent bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-md">
              <Star className="h-3.5 w-3.5 shrink-0 fill-white" />
              Featured
            </Chip>
          </div>
        )}

        {isMapInteractive && variant === "coworking_short_term" && (
          <div className="absolute right-3 top-3 z-[2]">
            <Chip className="border-sky-200 bg-sky-50 text-sky-700 shadow-md">
              <LocateFixed className="h-4 w-4 shrink-0" />
              Live map
            </Chip>
          </div>
        )}

        {hasMultiImage && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute left-3 top-1/2 z-[3] -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur hover:bg-black/65"
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute right-3 top-1/2 z-[3] -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur hover:bg-black/65"
              aria-label="Next image"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Content - Shortlist/Compare now top-right of card - unchanged */}
      <div className="flex min-w-0 flex-1 flex-col p-3">
        {/* top row - Shortlist & Compare at right side top - unchanged */}
        <div className="flex items-start justify-between gap-3">
          <RatingBadge listing={listing} />

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleShortlist?.(space);
              }}
              aria-pressed={Boolean(isShortlisted)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-medium transition",
                isShortlisted
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", isShortlisted && "fill-current")} />
              Shortlist
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare?.(space);
              }}
              aria-pressed={Boolean(isCompared)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-medium transition",
                isCompared
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              <SquareCenterlineDashedVertical className="h-3.5 w-3.5" />
              Compare
            </button>
          </div>
        </div>

        {/* title - unchanged for all types */}
        <button
          type="button"
          onClick={handleOpenDetails}
          className="mt-2 text-left text-[14px] font-semibold tracking-tight text-slate-900 transition-colors hover:text-indigo-700 sm:text-[18px]"
        >
          <span className="block line-clamp-1 break-words">{displayName}</span>
        </button>

        {/* location - unchanged for all types */}
        <div className="mt-2 flex min-w-0 items-start gap-2 text-sm text-slate-500">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="block line-clamp-1 break-words">
            {locationLabel || "Location not available"}
          </span>
        </div>

        {/* ONLY VIRTUAL OFFICE CHANGES START HERE */}
        {isVirtualOffice ? (
          <>
            {/* Premium badges - only for virtual office */}
            <div className="mt-3 flex gap-2">
              <Chip className="bg-blue-50 border-blue-200 text-blue-700">Premium Address</Chip>
              <Chip className="bg-emerald-50 border-emerald-200 text-emerald-700">Digital KYC &amp; Agreement</Chip>
            </div>

            {/* tagline - only for virtual office */}
            <div className="mt-3 flex items-center gap-2 text-emerald-600 text-sm">
              <Clock3 className="h-4 w-4 shrink-0" />
              <span className="font-medium">Get your documents in just 1 working days</span>
            </div>

            {/* Solutions list - only for virtual office */}
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">SOLUTIONS</p>
              <div className="space-y-4">
                {virtualCategories.slice(0, 3).map((plan, i) => (
                  <div key={i} className="flex justify-between items-baseline">
                    <span className="text-slate-700 text-[15px]">{plan.label || plan.title || plan.name}</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(plan.monthlyPrice || 0)}
                      <span className="text-xs font-normal text-slate-400 ml-1">/month</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* full width button for virtual office - only for virtual office */}
            <div className="mt-auto pt-6">
              <button
                type="button"
                onClick={handleOpenDetails}
                className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:from-indigo-700 hover:to-blue-700 active:scale-95"
              >
                <span className="inline-flex items-center gap-2">
                  Get Quote for {displayName}
                  <MoveRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </>
        ) : (
          /* ALL OTHER TYPES - EXACTLY SAME AS YOUR ORIGINAL CODE */
          <>
            <div className="mt-1 flex items-center gap-2 text-sm">
              {space?.access24x7 ? (
                <div className="flex items-center gap-2 text-emerald-600">
                  <Clock3 className="h-4 w-4 shrink-0" />
                  <span className="font-medium">24×7 access</span>
                </div>
              ) : (
                <StatusPill text={todayStatus.label} tone={todayStatus.tone} />
              )}
            </div>

            {/* key highlights */}
            <div className="mt-3 mb-2 flex min-h-[30px] flex-wrap gap-2 overflow-hidden">
              {highlights.slice(0, 3).map((item) => (
                <Chip key={item}>
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{item}</span>
                </Chip>
              ))}
            </div>

            {/* variant-specific compact row */}
            {variant === "private_office" || variant === "managed_office" ? (
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                {space?.privateOfficeDetails?.floorConfiguration ? (
                  <Chip>{space.privateOfficeDetails.floorConfiguration}</Chip>
                ) : null}
                {space?.privateOfficeDetails?.buildingGrade ? (
                  <Chip>Grade {space.privateOfficeDetails.buildingGrade}</Chip>
                ) : null}
                {space?.privateOfficeDetails?.possessionStatus ? (
                  <Chip>{capitalize(space.privateOfficeDetails.possessionStatus)}</Chip>
                ) : null}
                {hasVideo ? (
                  <Chip>
                    <Building2 className="h-3.5 w-3.5" />
                    Video tour
                  </Chip>
                ) : null}
              </div>
            ) : null}

            {variant === "coworking_short_term" && resource?.name ? (
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-1">
                  {resource.name}
                  {resourceModes?.length > 0 ? ` • ${resourceModes[0]?.label}` : ""}
                </span>
              </div>
            ) : null}

            {variant === "coworking_long_term" && seatOption?.title ? (
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-1">
                  {seatOption.title}
                  {seatOption?.furnishing ? ` • ${seatOption.furnishing}` : ""}
                </span>
              </div>
            ) : null}

            {/* bottom - full button & data on all devices - unchanged */}
            <div className="mt-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 sm:pt-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  {priceData.label}
                </p>

                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-[22px] font-semibold leading-none text-slate-900 sm:text-[24px]">
                    {formatCurrency(priceData.amount, priceData.currency || "INR")}
                  </span>
                  <span className="text-sm font-medium text-slate-400">{priceData.unit}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenDetails}
                className="w-full sm:w-auto rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-indigo-700 hover:to-blue-700 active:scale-95"
              >
                <span className="inline-flex items-center gap-2">
                  {ctaLabel || "Get Best Price"}
                  <MoveRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}