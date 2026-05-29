'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Clock3,
  Heart,
  LocateFixed,
  MapPin,
  MoveRight,
  Star,
  SquareCenterlineDashedVertical,
} from 'lucide-react';

import { fetchSpaceDetails } from '@/lib/api';
import { useSpaceStore } from '@/store/useSpaceStore';
import {
  formatCurrency,
  formatNumber,
  formatMonths,
  getCheapestResource,
  getCheapestSeatingOption,
  getCommercialPrice,
  getDisplaySpaceTypeLabel,
  getLeadCtaLabel,
  getLocationLabel,
  getResourcePricingEntries,
  getSpaceVariant,
  getVirtualOfficeCategories,
} from '@/utils/workspaceExperience';
import { buildSpaceDetailHref } from '@/utils/breadcrumbs';

const FALLBACK_IMAGE = '/assets/images/no_image.png';

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

function capitalize(text = '') {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getImageList(space) {
  const urls = space?.images?.map((img) => img?.url).filter(Boolean) || [];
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

function Chip({ children, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 border border-slate-200 bg-white px-2 py-1 text-[12px] font-medium text-slate-700 shadow-sm',
        'whitespace-nowrap',
        className
      )}
    >
      {children}
    </span>
  );
}

function getAmenityLabel(amenity) {
  if (!amenity) return '';
  if (typeof amenity === 'string') return amenity.trim();

  return (amenity.label || amenity.title || amenity.name || amenity.key || amenity.value || '')
    .trim()
    .replace(/^2\s+/i, '2 ')
    .replace(/^4\s+/i, '4 ');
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

function getDisplayLabel(item) {
  if (!item) return '';
  if (typeof item === 'string') return item.trim();

  return (
    item.label ||
    item.title ||
    item.name ||
    item.type ||
    item.key ||
    item.value ||
    ''
  ).trim();
}

function uniqueDisplayLabels(items) {
  return Array.from(
    new Set((Array.isArray(items) ? items : []).map(getDisplayLabel).filter(Boolean))
  );
}

function InlineBulletList({ labels, maxItems = 3 }) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const cleanLabels = useMemo(() => uniqueDisplayLabels(labels), [labels]);
  const cappedCount = Math.min(cleanLabels.length, maxItems);
  const [visibleCount, setVisibleCount] = useState(cappedCount);

  useEffect(() => {
    setVisibleCount(cappedCount);
  }, [cappedCount]);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure || cappedCount === 0) return;

    let isActive = true;

    const updateVisibleCount = () => {
      if (!isActive) return;

      const availableWidth = container.clientWidth;
      const measuredItems = Array.from(measure.children).slice(0, cappedCount);
      const gap = Number.parseFloat(window.getComputedStyle(measure).columnGap || '0') || 0;

      let usedWidth = 0;
      let nextVisibleCount = 0;

      measuredItems.forEach((item, index) => {
        const itemWidth = item.getBoundingClientRect().width;
        const projectedWidth = usedWidth + (index > 0 ? gap : 0) + itemWidth;

        if (projectedWidth <= availableWidth) {
          usedWidth = projectedWidth;
          nextVisibleCount = index + 1;
        }
      });

      setVisibleCount((current) => (current === nextVisibleCount ? current : nextVisibleCount));
    };

    updateVisibleCount();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateVisibleCount) : null;

    resizeObserver?.observe(container);
    window.addEventListener('resize', updateVisibleCount);

    if (document.fonts?.ready) {
      document.fonts.ready.then(updateVisibleCount).catch(() => {});
    }

    return () => {
      isActive = false;
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateVisibleCount);
    };
  }, [cappedCount, cleanLabels]);

  if (cleanLabels.length === 0) {
    return <span className="text-[13px] font-medium text-slate-500">Not available</span>;
  }

  const visibleLabels = cleanLabels.slice(0, visibleCount);
  const measurableLabels = cleanLabels.slice(0, cappedCount);

  return (
    <div
      ref={containerRef}
      className="relative min-w-0 flex-1 overflow-hidden"
      aria-label={cleanLabels.join(', ')}
    >
      <div className="flex items-center gap-1 whitespace-nowrap">
        {visibleLabels.map((label, index) => (
          <span key={`${label}-${index}`} className="inline-flex shrink-0 items-center gap-1">
            {index > 0 ? <span className="text-slate-300">•</span> : null}
            <span className="text-[13px] font-medium text-slate-700">{label}</span>
          </span>
        ))}
      </div>

      <div
        ref={measureRef}
        aria-hidden="true"
        className="invisible pointer-events-none absolute left-0 top-0 flex items-center gap-1 whitespace-nowrap"
      >
        {measurableLabels.map((label, index) => (
          <span key={`${label}-${index}`} className="inline-flex shrink-0 items-center gap-1">
            {index > 0 ? <span className="text-slate-300">•</span> : null}
            <span className="text-[13px] font-medium text-slate-700">{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function getPrimaryHighlights(space) {
  const variant = getSpaceVariant(space);

  if (variant === 'coworking_short_term') {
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

    if (space?.access24x7) labels.push('24×7 access');

    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  if (variant === 'coworking_long_term') {
    const seatTypes = space?.pricingSummary?.seatTypes || [];
    const labels = seatTypes.map((seat) => seat?.label || seat?.type).filter(Boolean);
    return [...new Set(labels)].slice(0, 3);
  }

  if (variant === 'virtual_office') {
    const plans = Array.isArray(space?.pricingSummary?.categories)
      ? space.pricingSummary.categories
      : [];

    const labels = [];
    if (plans[0]?.label) labels.push(plans[0].label);
    if (plans[1]?.label) labels.push(plans[1].label);
    if (plans[0]?.monthlyPrice > 0) labels.push(`${formatCurrency(plans[0].monthlyPrice)}/mo`);
    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  if (variant === 'private_office' || variant === 'managed_office') {
    const details = space?.privateOfficeDetails || {};
    const pricing = space?.pricingSummary || {};
    const labels = [];

    if (details.floorSize) labels.push(`${formatNumber(details.floorSize)} sq.ft`);
    if (details.buildingGrade) labels.push(`Grade ${details.buildingGrade}`);
    if (details.furnishing) labels.push(details.furnishing);
    if (details.lockInPeriodMonths)
      labels.push(`${formatMonths(details.lockInPeriodMonths)} lock-in`);

    if (!labels.length && pricing.pricePerSqFt) {
      labels.push(`${formatCurrency(pricing.pricePerSqFt)}/sq.ft`);
    }

    return Array.from(new Set(labels)).filter(Boolean).slice(0, 3);
  }

  return [];
}

function buildPriceData(
  space,
  variant,
  seatOption,
  resource,
  resourceModes,
  virtualCategories,
  commercialPrice
) {
  if (variant === 'virtual_office') {
    const startingPlan =
      virtualCategories.find((item) => Number(item.monthlyPrice) > 0) ||
      virtualCategories[0] ||
      null;

    return {
      amount: startingPlan?.monthlyPrice ?? commercialPrice.amount ?? 0,
      currency: startingPlan?.currency || commercialPrice.currency || 'INR',
      unit: '/ month',
      label: 'QUOTED PRICE',
    };
  }

  if (variant === 'coworking_short_term') {
    const primaryMode = resource?.primaryPrice || resourceModes[0] || null;

    return {
      amount: primaryMode?.value ?? commercialPrice.amount ?? 0,
      currency: primaryMode?.currency || commercialPrice.currency || 'INR',
      unit: `/ ${primaryMode?.label || 'hour'}`,
      label: 'QUOTED PRICE',
    };
  }

  if (variant === 'coworking_long_term') {
    const amount =
      seatOption?.pricing?.amount ??
      space?.pricingSummary?.startingFrom ??
      commercialPrice.amount ??
      0;

    const currency = seatOption?.pricing?.currency || commercialPrice.currency || 'INR';
    const unitLabel = seatOption?.pricing?.unit === 'per_cabin' ? 'cabin' : 'desk';

    return {
      amount,
      currency,
      unit: `/ ${unitLabel} / month`,
      label: 'QUOTED PRICE',
    };
  }

  if (variant === 'private_office' || variant === 'managed_office') {
    const amount =
      space?.pricingSummary?.startingPrice ??
      space?.pricingSummary?.pricePerSqFt ??
      space?.priceBreakup?.totalPerSqFt ??
      commercialPrice.amount ??
      0;

    return {
      amount,
      currency: space?.pricingSummary?.currency || space?.priceBreakup?.currency || 'INR',
      unit: space?.priceBreakup?.totalPerSqFt ? '/ sq.ft' : '',
      label: 'STARTING FROM',
    };
  }

  return {
    amount: commercialPrice.amount ?? 0,
    currency: commercialPrice.currency || 'INR',
    unit: commercialPrice.unit || '',
    label: 'QUOTED PRICE',
  };
}

export default function SpaceCard({
  listing,
  detail = null,
  isMapInteractive = false,
  isActive = false,
  isShortlisted = false,
  isCompared = false,
  isCompareDisabled = false,
  compareDisabledReason = 'Please compare spaces from the same category.',
  onToggleShortlist,
  onToggleCompare,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const setSelectedSpace = useSpaceStore((state) => state.setSelectedSpace);

  const space = detail || listing;
  const variant = getSpaceVariant(space);
  const locationLabel = getLocationLabel(space);
  const ctaLabel = getLeadCtaLabel(space);

  const images = useMemo(() => getImageList(space), [space]);
  const [imageIndex, setImageIndex] = useState(0);
  const [imageSrc, setImageSrc] = useState(() => images[0] || FALLBACK_IMAGE);
  const [viewportWidth, setViewportWidth] = useState(1024);

  useEffect(() => {
    setImageIndex(0);
    setImageSrc(images[0] || FALLBACK_IMAGE);
  }, [space?.slug, images]);

  useEffect(() => {
    setImageSrc(images[imageIndex] || FALLBACK_IMAGE);
  }, [imageIndex, images]);

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const seatOption = useMemo(() => getCheapestSeatingOption(space), [space]);
  const resource = useMemo(() => getCheapestResource(space), [space]);
  const resourceModes = useMemo(() => {
    if (!resource) return [];
    return getResourcePricingEntries(resource);
  }, [resource]);
  const virtualCategories = useMemo(() => getVirtualOfficeCategories(space), [space]);
  const commercialPrice = useMemo(() => getCommercialPrice(space), [space]);

  const filteredAmenities = useMemo(() => {
    return (space?.amenities || []).filter((item) => item?.isHighlighted || item?.isPremium);
  }, [space]);

  const displayName = listing?.name || space?.name || 'Workspace';
  const currentRoute = useMemo(() => {
    if (!pathname) return '';

    const query = searchParams?.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);
  const detailHref = useMemo(
    () => buildSpaceDetailHref(listing?.slug, currentRoute),
    [currentRoute, listing?.slug]
  );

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

  const seatTypeLabels = useMemo(() => {
    const seatTypes = space?.pricingSummary?.seatTypes || [];
    return uniqueDisplayLabels(seatTypes);
  }, [space]);

  const resourceTypeLabels = useMemo(
    () => uniqueDisplayLabels(space?.pricingSummary?.resourceTypes || []),
    [space]
  );

  const visibleAmenityCount = viewportWidth < 640 ? 5 : 4;

  const handleOpenDetails = async () => {
    if (!listing?.slug) return;

    try {
      const full = detail || (await fetchSpaceDetails(listing.slug));
      setSelectedSpace(full);
    } catch (error) {
      console.error('Failed to prefetch space details:', error);
    } finally {
      router.push(detailHref);
    }
  };

  const hasMultiImage = images.length > 1;
  const nextImage = () => setImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setImageIndex((prev) => (prev - 1 + images.length) % images.length);

  const isVirtualOffice = variant === 'virtual_office';

  const imageStatusLabel = useMemo(() => {
    if (variant === 'coworking_long_term') {
      if (seatOption?.furnishing) return capitalize(seatOption.furnishing);
      return space?.access24x7 ? '24×7 access' : 'Not furnished';
    }

    if (space?.access24x7) return '24×7 access';
    return null;
  }, [variant, seatOption, space]);

  return (
    <article
      onMouseEnter={() => onHoverStart?.(space)}
      onMouseLeave={() => onHoverEnd?.(space)}
      onClick={() => onSelect?.(space)}
      className={cn(
        'group rounded-[22px] border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl',
        'flex flex-col sm:flex-row min-h-[340px] sm:min-h-[290px]',
        isActive
          ? 'border-indigo-500 ring-2 ring-indigo-200'
          : 'border-slate-200 hover:border-slate-300'
      )}
    >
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
            className="rounded-l-sm object-cover"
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

        {imageStatusLabel ? (
          <div className="absolute right-3 top-3 z-[2]">
            <Chip
              className={cn(
                'border-white/70 bg-white/95 shadow-md backdrop-blur',
                imageStatusLabel === '24×7 access' ? 'text-emerald-700' : 'text-slate-700'
              )}
            >
              {imageStatusLabel}
            </Chip>
          </div>
        ) : null}

        {listing?.isFeatured && (
          <div className="absolute left-3 top-12 z-[2]">
            <Chip className="border-transparent bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-md">
              <Star className="h-3.5 w-3.5 shrink-0 fill-white" />
              Featured
            </Chip>
          </div>
        )}

        {isMapInteractive && variant === 'coworking_short_term' && (
          <div className="absolute right-3 top-12 z-[2]">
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

      <div className="flex min-w-0 flex-1 flex-col p-3">
        <div className="flex w-full items-start">
          <RatingBadge listing={listing} />

          <div className="ml-auto flex shrink-0 items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleShortlist?.(space);
              }}
              aria-pressed={Boolean(isShortlisted)}
              title={isShortlisted ? 'Remove from Shortlist' : 'Add to My Shortlist'}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition',
                isShortlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', isShortlisted && 'fill-current')} />
              {isShortlisted ? 'Saved' : 'Shortlist'}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (isCompareDisabled && !isCompared) return;
                onToggleCompare?.(space);
              }}
              aria-pressed={Boolean(isCompared)}
              disabled={isCompareDisabled && !isCompared}
              title={isCompareDisabled && !isCompared ? compareDisabledReason : 'Compare workspace'}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition',
                isCompareDisabled && !isCompared
                  ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                  : isCompared
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              )}
            >
              <SquareCenterlineDashedVertical className="h-3.5 w-3.5" />
              Compare
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenDetails}
          className="mt-2 text-left text-[14px] font-semibold tracking-tight text-slate-900 transition-colors hover:text-indigo-700 sm:text-[18px]"
        >
          <span className="block line-clamp-1 break-words">{displayName}</span>
        </button>

        <div className="mt-2 flex min-w-0 items-start gap-2 text-sm text-slate-500">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="block line-clamp-1 break-words">
            {locationLabel || 'Location not available'}
          </span>
        </div>

        {isVirtualOffice ? (
          <div className="flex h-full flex-col">
            <div className="mt-2 flex items-center gap-1.5 text-[14px] text-slate-700">
              <Clock3 className="h-4 w-4 shrink-0 text-slate-500" />
              <span>Get your documents in just 1 working days</span>
            </div>

            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[12px] text-slate-500">Solutions</span>
                <span className="text-[12px] text-slate-500">Prices starting at</span>
              </div>

              <div className="space-y-px">
                {virtualCategories.slice(0, 3).map((plan, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="truncate text-[14px] text-slate-700">
                      {plan.label || plan.title || plan.name}
                    </span>

                    <div className="shrink-0">
                      <span className="text-[15px] font-semibold text-slate-900">
                        {formatCurrency(plan.monthlyPrice || 0)}
                      </span>

                      <span className="ml-1 text-[12px] text-slate-400">/month</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-4">
              <button
                type="button"
                onClick={handleOpenDetails}
                className="text-[16px] font-medium text-indigo-700 hover:text-indigo-800"
              >
                Get Quote for {displayName} →
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ONLY FOR PRIVATE OFFICE / MANAGED OFFICE */}
            {variant === 'private_office' || variant === 'managed_office' ? (
              <>
                {/* MYHQ STYLE COMMERCIAL DETAILS */}
                <div className="mt-3 rounded-sm border border-slate-200 bg-slate-50 p-3">
                  <div className="grid grid-cols-3 gap-x-6 gap-y-2">
                    {space?.privateOfficeDetails?.floorSize ? (
                      <div>
                        <p className="text-[11px] text-slate-500">Floor size</p>

                        <p className="mt-1 text-[15px] font-semibold text-slate-900">
                          {formatNumber(space.privateOfficeDetails.floorSize)} sq. ft.
                        </p>
                      </div>
                    ) : null}

                    {space?.privateOfficeDetails?.furnishing ? (
                      <div>
                        <p className="text-[11px] text-slate-500">Furnishing</p>

                        <p className="mt-1 text-[15px] font-semibold capitalize text-slate-900">
                          {space.privateOfficeDetails.furnishing}
                        </p>
                      </div>
                    ) : null}

                    {space?.privateOfficeDetails?.lockInPeriodMonths ? (
                      <div>
                        <p className="text-[11px] text-slate-500">Expected lock-in</p>

                        <p className="mt-1 text-[15px] font-semibold text-slate-900">
                          {space.privateOfficeDetails.lockInPeriodMonths} months
                        </p>
                      </div>
                    ) : null}

                    {space?.privateOfficeDetails?.floorConfiguration ? (
                      <div>
                        <p className="text-[11px] text-slate-500">Floor configuration</p>

                        <p className="mt-1 text-[15px] font-semibold text-slate-900">
                          {space.privateOfficeDetails.floorConfiguration}
                        </p>
                      </div>
                    ) : null}

                    {space?.privateOfficeDetails?.buildingGrade ? (
                      <div>
                        <p className="text-[11px] text-slate-500">Building grade</p>

                        <p className="mt-1 text-[15px] font-semibold text-slate-900">
                          {space.privateOfficeDetails.buildingGrade}
                        </p>
                      </div>
                    ) : null}

                    {space?.privateOfficeDetails?.securityDepositMonths ? (
                      <div>
                        <p className="text-[11px] text-slate-500">Security deposit</p>

                        <p className="mt-1 text-[15px] font-semibold text-slate-900">
                          {space.privateOfficeDetails.securityDepositMonths} months
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* MYHQ STYLE PRICE + CTA */}
                <div className="mt-auto flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-end sm:pt-5">
                  <div className="min-w-0">
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-[28px] font-bold leading-none text-slate-900">
                        {formatCurrency(priceData.amount, priceData.currency || 'INR')}
                      </span>

                      <span className="text-[15px] font-medium text-slate-500">
                        / sq. ft. / month
                      </span>
                    </div>

                    {space?.privateOfficeDetails?.securityDepositMonths ? (
                      <p className="mt-2 text-[13px] text-slate-500">
                        {space.privateOfficeDetails.securityDepositMonths} months security deposit
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenDetails}
                    className="h-[48px] rounded-xl bg-[#2F2DBF] px-7 text-[15px] font-semibold text-white transition hover:bg-[#2624a8]"
                  >
                    Get best price
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mt-2 rounded-xl bg-slate-50 px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      {variant === 'coworking_short_term' ? 'Workspace' : 'Seat Types'}
                    </span>

                    <InlineBulletList
                      labels={
                        variant === 'coworking_short_term' ? resourceTypeLabels : seatTypeLabels
                      }
                    />
                  </div>
                </div>

                {filteredAmenities.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 overflow-hidden">
                    {filteredAmenities.slice(0, visibleAmenityCount).map((amenity) => (
                      <Chip
                        key={amenity.key || amenity.label}
                        className="border-slate-200 bg-white text-slate-700"
                      >
                        {amenity.label}
                      </Chip>
                    ))}

                    {filteredAmenities.length > visibleAmenityCount && (
                      <span className="text-xs font-semibold text-slate-500">
                        +{filteredAmenities.length - visibleAmenityCount}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-auto flex flex-col justify-between gap-4 pt-4 sm:flex-row sm:items-end sm:pt-5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {priceData.label}
                      </p>

                      {space?.priceBreakup?.isNegotiable && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                          Negotiable
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-[22px] font-semibold leading-none text-slate-900 sm:text-[24px]">
                        {formatCurrency(priceData.amount, priceData.currency || 'INR')}
                      </span>
                      <span className="text-sm font-medium text-slate-400">{priceData.unit}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenDetails}
                    className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-indigo-700 hover:to-blue-700 active:scale-95 sm:w-auto"
                  >
                    <span className="inline-flex items-center gap-2">
                      {ctaLabel || 'Get Best Price'}
                      <MoveRight className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </article>
  );
}
