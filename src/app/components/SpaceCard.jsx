"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Clock3,
  LocateFixed,
  MapPin,
  MonitorPlay,
  MoveRight,
  Star,
  Users,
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
  getPrimaryImage,
  getResourcePricingEntries,
  getSeatingOptions,
  getSpaceVariant,
  getVideoUrl,
  getVirtualOfficeCategories,
} from "@/utils/workspaceExperience";

const FALLBACK_IMAGE = "/assets/images/no_image.png";

function RatingBadge({ listing }) {
  if (!listing?.averageRating) return null;

  return (
    <div className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      {Number(listing.averageRating).toFixed(1)}
      {listing?.reviewCount ? (
        <span className="font-normal text-slate-500">
          ({listing.reviewCount} Reviews)
        </span>
      ) : null}
    </div>
  );
}

function Chip({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border border-slate-200 px-2.5 py-1 text-xs text-slate-600 ${className}`}
    >
      {children}
    </span>
  );
}

function getTextValue(item) {
  if (item == null) return "";
  if (typeof item === "string" || typeof item === "number") return String(item);
  if (typeof item === "object") {
    return (
      item.label ||
      item.title ||
      item.name ||
      item.value ||
      item.text ||
      item.key ||
      ""
    );
  }
  return "";
}

function normalizeList(input) {
  const arr = Array.isArray(input) ? input : input ? [input] : [];
  return Array.from(
    new Set(
      arr
        .map(getTextValue)
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  );
}

export default function SpaceCard({
  listing,
  detail = null,
  isMapInteractive = false,
  isActive = false,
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

  const [imageSrc, setImageSrc] = useState(getPrimaryImage(space));

  useEffect(() => {
    setImageSrc(getPrimaryImage(space));
  }, [space]);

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

  const dynamicHighlights = useMemo(() => {
    const sources = [
      space?.amenities,
      space?.features,
      space?.highlights,
      space?.tags,
    ];

    const labels = sources.flatMap((source) => normalizeList(source));
    return labels.slice(0, 4);
  }, [space]);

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

  const mediaImage =
    (variant === "coworking_long_term" && seatOption?.images?.[0]?.url) ||
    (variant === "coworking_short_term" && resource?.images?.[0]?.url) ||
    imageSrc ||
    FALLBACK_IMAGE;

  const priceData = useMemo(() => {
    if (variant === "virtual_office") {
      const startingPlan =
        virtualCategories.find((item) => Number(item.monthlyPrice) > 0) ||
        virtualCategories[0] ||
        null;

      return {
        amount: startingPlan?.monthlyPrice ?? commercialPrice.amount ?? 0,
        currency: startingPlan?.currency || commercialPrice.currency || "INR",
        unit: "/ month",
        label: startingPlan ? "Starting from" : commercialPrice.label || "Price",
      };
    }

    if (variant === "coworking_short_term") {
      const primaryMode = resource?.primaryPrice || resourceModes[0] || null;

      return {
        amount: primaryMode?.value ?? commercialPrice.amount ?? 0,
        currency: primaryMode?.currency || commercialPrice.currency || "INR",
        unit: `/ ${primaryMode?.label || "hour"}`,
        label: primaryMode ? "Book now from" : commercialPrice.label || "Price",
      };
    }

    if (variant === "coworking_long_term") {
      const amount = seatOption?.pricing?.amount ?? commercialPrice.amount ?? 0;
      const currency = seatOption?.pricing?.currency || commercialPrice.currency || "INR";
      const unitLabel =
        seatOption?.pricing?.unit === "per_cabin" ? "cabin" : "desk";

      return {
        amount,
        currency,
        unit: `/ ${unitLabel} / month`,
        label: space?.priceBreakup?.isNegotiable
          ? "Quoted price"
          : seatOption
            ? "Starting price"
            : commercialPrice.label || "Price",
      };
    }

    return {
      amount: commercialPrice.amount ?? 0,
      currency: commercialPrice.currency || "INR",
      unit: commercialPrice.unit || "",
      label: commercialPrice.label || "Price",
    };
  }, [
    variant,
    virtualCategories,
    commercialPrice.amount,
    commercialPrice.currency,
    commercialPrice.label,
    resource?.primaryPrice,
    resourceModes,
    seatOption,
    space?.priceBreakup?.isNegotiable,
  ]);

  const hasVideo = Boolean(getVideoUrl(space));

  return (
    <article
      onMouseEnter={() => onHoverStart?.(space)}
      onMouseLeave={() => onHoverEnd?.(space)}
      onClick={() => onSelect?.(space)}
      className={[
        "group flex flex-col overflow-hidden rounded-xl border bg-white p-3 shadow-sm transition-all duration-200 sm:flex-row",
        isActive
          ? "border-blue-400 shadow-md"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md",
      ].join(" ")}
    >
      <div className="relative h-[220px] w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-auto sm:w-[280px]">
        <img
          src={mediaImage}
          alt={listing?.name || "Workspace"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImageSrc(FALLBACK_IMAGE)}
          onClick={handleOpenDetails}
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Chip className="border-transparent bg-white/95 text-slate-800 shadow-sm">
            {getDisplaySpaceTypeLabel(space)}
          </Chip>
          {listing?.isFeatured ? (
            <Chip className="border-transparent bg-white/95 text-slate-800 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              Featured
            </Chip>
          ) : null}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-1 pt-4 sm:px-5 sm:py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <RatingBadge listing={listing} />

          <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-600">
            {isMapInteractive && variant === "coworking_short_term" ? (
              <Chip className="border-sky-100 bg-sky-50 text-sky-700">
                <LocateFixed className="h-4 w-4" />
                Map synced
              </Chip>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenDetails}
          className="mt-3 truncate text-left text-lg font-bold text-slate-900 transition hover:text-blue-700 sm:text-xl"
        >
          {listing?.name}
        </button>

        <div className="mt-2.5 space-y-2 text-[13px] text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">
              {locationLabel || "Location not available"}
            </span>
          </div>

          {space?.access24x7 ? (
            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 shrink-0 text-slate-400" />
              <span>24x7 access</span>
            </div>
          ) : null}
        </div>

        {dynamicHighlights.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {dynamicHighlights.map((item) => (
              <Chip key={item}>{item}</Chip>
            ))}
          </div>
        ) : null}

        {variant === "virtual_office" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {virtualCategories.length > 0 ? (
              virtualCategories.map((item) => (
                <Chip key={item.key || item.label}>
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {item.label}
                  {item.monthlyPrice > 0 ? (
                    <span className="text-slate-400">
                      {formatCurrency(item.monthlyPrice)} / month
                    </span>
                  ) : null}
                </Chip>
              ))
            ) : (
              <Chip>Pricing available on request</Chip>
            )}
          </div>
        ) : variant === "coworking_long_term" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {seatOption?.title ? <Chip>{seatOption.title}</Chip> : null}
            {seatOption?.furnishing ? <Chip>{seatOption.furnishing}</Chip> : null}
            {space?.priceBreakup?.isNegotiable ? (
              <Chip>Negotiable pricing</Chip>
            ) : null}
            {seatingOptions.length > 0
              ? seatingOptions.map((item) => (
                  <Chip key={item.key || item.title}>{item.title}</Chip>
                ))
              : null}
          </div>
        ) : variant === "coworking_short_term" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {resource?.name || resource?.title ? (
              <Chip>{resource?.name || resource?.title}</Chip>
            ) : null}
            {resources.length > 0 ? (
              <Chip>{resources.length} resource options</Chip>
            ) : null}
            {resourceModes.length > 0 ? (
              resourceModes.map((mode) => (
                <Chip key={mode.key || mode.label}>
                  {formatCurrency(mode.value)} / {mode.label}
                </Chip>
              ))
            ) : (
              <Chip>Pricing available on request</Chip>
            )}
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              {priceData.label}
            </p>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span className="text-xl font-bold text-slate-900">
                {formatCurrency(priceData.amount, priceData.currency || "INR")}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {priceData.unit}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenDetails}
            className="rounded-md bg-[#1e2392] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#151973]"
          >
            {ctaLabel || "Get best price"}
          </button>
        </div>

        {variant === "private_office" || variant === "managed_office" ? (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
            {space?.privateOfficeDetails?.floorSize ? (
              <Chip>
                Floor size: {formatNumber(space.privateOfficeDetails.floorSize)} sq.ft.
              </Chip>
            ) : space?.centerDetails?.totalCenterArea ? (
              <Chip>
                Floor size: {space.centerDetails.totalCenterArea} sq.ft.
              </Chip>
            ) : null}

            <Chip>
              Furnishing: {space?.privateOfficeDetails?.furnishing || "Ready to occupy"}
            </Chip>

            <Chip>
              Lock-in: {formatMonths(space?.privateOfficeDetails?.lockInPeriodMonths)}
            </Chip>

            {space?.centerDetails?.totalSeats ? (
              <Chip>
                <Users className="h-3.5 w-3.5" />
                {space.centerDetails.totalSeats} seats
              </Chip>
            ) : null}

            {hasVideo ? (
              <Chip>
                <MonitorPlay className="h-3.5 w-3.5" />
                Video tour
              </Chip>
            ) : null}

            {space?.privateOfficeDetails?.floorConfiguration ? (
              <Chip>{space.privateOfficeDetails.floorConfiguration}</Chip>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          {space?.access24x7 ? (
            <Chip>
              <Clock3 className="h-3.5 w-3.5" />
              24x7 access
            </Chip>
          ) : null}

          {space?.centerDetails?.totalSeats ? (
            <Chip>
              <Users className="h-3.5 w-3.5" />
              {space.centerDetails.totalSeats} seats
            </Chip>
          ) : null}

          {space?.privateOfficeDetails?.lockInPeriodMonths ? (
            <Chip>
              <Building2 className="h-3.5 w-3.5" />
              {space.privateOfficeDetails.lockInPeriodMonths} mo lock-in
            </Chip>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleOpenDetails}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700 sm:hidden"
        >
          {ctaLabel || "Get best price"}
          <MoveRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}