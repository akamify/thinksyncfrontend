'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Eye, ImageOff, Users, X } from 'lucide-react';
import { useWorkingDraftStore } from '../../../store/useWorkingDraftStore';

const RESOURCE_FOCUS_EVENT = 'space:focus-resource';

function ImageSkeleton() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-200">
      <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <ImageOff className="h-6 w-6 opacity-70" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Loading</span>
        </div>
      </div>
    </div>
  );
}

function ImageErrorState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
      <div className="flex flex-col items-center gap-2 text-slate-400">
        <ImageOff className="h-6 w-6 opacity-70" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Unavailable</span>
      </div>
    </div>
  );
}

function normalizeTextLabel(value) {
  return String(value || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getResourceColumnCount() {
  if (typeof window === 'undefined') return 1;
  if (window.innerWidth >= 1536) return 4;
  if (window.innerWidth >= 1280) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

function ResourceDetailsModal({
  resource,
  open,
  onClose,
  onBookNow,
  onAddToBundle,
  isAddedToBundle,
  formatCurrency,
  getPricing,
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    setActiveImageIndex(0);
  }, [open, resource?._id]);

  if (!open || !resource) return null;

  const galleryImages = Array.isArray(resource?.images)
    ? resource.images.map((image) => image?.url).filter(Boolean)
    : [];
  const imageUrl = galleryImages[activeImageIndex] || galleryImages[0] || '';
  const pricing = getPricing(resource);
  const pricingLines = [
    ['Hourly', pricing.hourly],
    ['Daily', pricing.daily],
    ['Weekly', pricing.weekly],
    ['Monthly', pricing.monthly],
  ].filter(([, value]) => Number(value || 0) > 0);
  const capacityValue = resource?.capacity?.max ?? resource?.capacity ?? null;
  const amenities = [
    ...(Array.isArray(resource?.amenities) ? resource.amenities : []),
    ...(Array.isArray(resource?.features) ? resource.features : []),
    ...(Array.isArray(resource?.tags) ? resource.tags : []),
  ]
    .map((item) => {
      if (typeof item === 'string') return normalizeTextLabel(item);
      return normalizeTextLabel(item?.title || item?.name || item?.label || '');
    })
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .slice(0, 8);

  return (
    <div className="fixed inset-0 z-[120]">
      <button
        type="button"
        aria-label="Close resource details"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="absolute inset-x-0 bottom-0 top-[88px] overflow-y-auto px-3 pb-3 sm:top-[104px] sm:px-6 sm:pb-6">
        <div className="flex min-h-full items-start justify-center sm:items-center">
          <div className="relative flex w-full max-w-[1080px] flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:max-h-[calc(100vh-136px)]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-slate-900">{resource.name}</h3>
                <p className="text-sm text-slate-500">
                  Starting at {formatCurrency(resource.__startingPrice || 0)}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close details"
                autoFocus
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
                <div className="space-y-3">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={resource.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover"
                      />
                    ) : (
                      <ImageErrorState />
                    )}
                  </div>

                  {galleryImages.length > 1 ? (
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {galleryImages.slice(0, 5).map((url, index) => (
                        <button
                          key={`${resource._id}-thumb-${index}`}
                          type="button"
                          onClick={() => setActiveImageIndex(index)}
                          className={`relative aspect-[4/3] overflow-hidden rounded-xl border transition ${
                            index === activeImageIndex
                              ? 'border-slate-900 ring-2 ring-slate-900/10'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <Image
                            src={url}
                            alt={`${resource.name} ${index + 1}`}
                            fill
                            sizes="160px"
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {capacityValue ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700">
                        <Users className="h-4 w-4 text-slate-400" />
                        {capacityValue} seats
                      </div>
                    ) : null}

                    {resource?.type ? (
                      <div className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600">
                        {String(resource.type).replace(/[_-]+/g, ' ')}
                      </div>
                    ) : null}
                  </div>

                  {resource?.description ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <p className="text-sm leading-6 text-slate-600">{resource.description}</p>
                    </div>
                  ) : null}

                  {amenities.length > 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <h4 className="text-sm font-semibold text-slate-900">Amenities</h4>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {amenities.map((amenity) => (
                          <span
                            key={amenity}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {pricingLines.length > 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <h4 className="text-sm font-semibold text-slate-900">Pricing</h4>
                      <div className="mt-3 space-y-3">
                        {pricingLines.map(([label, value]) => (
                          <div
                            key={label}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <span className="font-medium text-slate-500">{label}</span>
                            <span className="font-semibold text-slate-900">
                              {formatCurrency(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-col gap-2 border-t border-slate-200 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onBookNow?.(resource)}
                      className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      Book Now
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToBundle?.(resource)}
                      disabled={isAddedToBundle}
                      className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isAddedToBundle ? 'Added to Bundle' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const formatLabel = (value) =>
  String(value || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatCurrency = (value) => `Rs. ${Number(value || 0).toLocaleString('en-IN')}`;

export default function Resources({ space: propSpace = null }) {
  const workingDraftResource = useWorkingDraftStore((s) => s.resource);
  const workingDraftAdditionalResources = useWorkingDraftStore((s) => s.additionalResources);
  const selectResource = useWorkingDraftStore((s) => s.selectResource);
  const addResourceToBundle = useWorkingDraftStore((s) => s.addResourceToBundle);
  const space = propSpace || null;

  const cardRefs = useRef(new Map());
  const focusTimerRef = useRef(null);

  const [activeResourceId, setActiveResourceId] = useState(null);
  const [activeTypeFilter, setActiveTypeFilter] = useState('all');
  const [loadedImages, setLoadedImages] = useState({});
  const [erroredImages, setErroredImages] = useState({});
  const [detailResource, setDetailResource] = useState(null);
  const [columnCount, setColumnCount] = useState(1);
  const [visibleCount, setVisibleCount] = useState(0);
  const loadMoreRef = useRef(null);

  const normalize = useCallback((value) => {
    return (value || '')
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ');
  }, []);

  const resources = useMemo(() => {
    const list = Array.isArray(space?.resources) ? space.resources : [];
    return list
      .filter((resource) => resource && (resource.type || '').toLowerCase() !== 'food')
      .filter((resource) => resource.isActive !== false);
  }, [space?.resources]);

  const resourcesSignature = useMemo(() => {
    return resources
      .map(
        (resource) =>
          `${resource?._id || resource?.id || resource?.name}:${resource?.images?.[0]?.url || ''}:${resource?.updatedAt || ''}`
      )
      .join('|');
  }, [resources]);

  const resourceTypes = useMemo(() => {
    const uniqueTypes = Array.from(
      new Set(resources.map((resource) => String(resource?.type || '').trim()).filter(Boolean))
    );

    return ['all', ...uniqueTypes];
  }, [resources]);

  const filteredResources = useMemo(() => {
    if (activeTypeFilter === 'all') return resources;
    return resources.filter((resource) => String(resource?.type || '') === activeTypeFilter);
  }, [activeTypeFilter, resources]);

  const activeSelectionId = workingDraftResource?.id || null;
  const additionalResourceIds = useMemo(
    () => new Set((Array.isArray(workingDraftAdditionalResources) ? workingDraftAdditionalResources : []).map((item) => String(item?.id || ''))),
    [workingDraftAdditionalResources]
  );

  useEffect(() => {
    setLoadedImages({});
    setErroredImages({});
  }, [resourcesSignature]);

  useEffect(() => {
    if (!resourceTypes.includes(activeTypeFilter)) {
      setActiveTypeFilter('all');
    }
  }, [activeTypeFilter, resourceTypes]);

  useEffect(() => {
    const updateColumnCount = () => {
      setColumnCount(getResourceColumnCount());
    };

    updateColumnCount();
    window.addEventListener('resize', updateColumnCount);

    return () => {
      window.removeEventListener('resize', updateColumnCount);
    };
  }, []);

  const findMatchingResource = useCallback(
    (query) => {
      const normalizedQuery = normalize(query);
      if (!normalizedQuery) return null;

      const aliasMap = {
        'meeting room': ['meeting room', 'meeting_room'],
        'private cabin': ['private cabin', 'private_cabin'],
        'conference room': ['conference room', 'conference_room', 'conference area'],
        'open desk': ['open desk', 'open_desk'],
      };

      const aliases = aliasMap[normalizedQuery] || [normalizedQuery];

      return resources.find((resource) => {
        const candidates = [resource?._id, resource?.name, resource?.type].map(normalize);
        return aliases.some((alias) => candidates.some((candidate) => candidate.includes(alias)));
      });
    },
    [normalize, resources]
  );

  const focusResourceCard = useCallback((resourceId) => {
    const element = cardRefs.current.get(resourceId);
    if (!element) return;

    element.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });

    setActiveResourceId(resourceId);

    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);

    focusTimerRef.current = setTimeout(() => {
      setActiveResourceId((current) => (current === resourceId ? null : current));
    }, 2200);
  }, []);

  useEffect(() => {
    const onFocusResource = (event) => {
      const query = event?.detail?.query || '';
      const target = findMatchingResource(query);

      if (target?._id) {
        focusResourceCard(target._id);
      }
    };

    window.addEventListener(RESOURCE_FOCUS_EVENT, onFocusResource);

    return () => {
      window.removeEventListener(RESOURCE_FOCUS_EVENT, onFocusResource);
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, [findMatchingResource, focusResourceCard]);

  const getPricing = useCallback((resource) => {
    return {
      hourly: Number(resource.prices?.hourly ?? resource.meta?.prices?.hourly ?? 0),
      daily: Number(resource.prices?.daily ?? resource.meta?.prices?.daily ?? 0),
      weekly: Number(resource.prices?.weekly ?? resource.meta?.prices?.weekly ?? 0),
      monthly: Number(resource.prices?.monthly ?? resource.meta?.prices?.monthly ?? 0),
      currency: resource.prices?.currency || resource.meta?.prices?.currency || 'INR',
      show: {
        hourly: true,
        daily: true,
        weekly: true,
        monthly: true,
      },
    };
  }, []);

  const getPrimaryPricingMeta = useCallback(
    (resource) => {
      const pricing = getPricing(resource);
      const planKey =
        ['hourly', 'daily', 'weekly', 'monthly'].find((key) => Number(pricing[key] || 0) > 0) ||
        'daily';

      return {
        amount: Number(pricing[planKey] || 0),
        planKey,
        pricing,
      };
    },
    [getPricing]
  );

  const handleSelectResource = useCallback(
    (resource) => {
      selectResource({ space, resource });
      window.dispatchEvent(
        new CustomEvent('open-booking-drawer', {
          detail: { source: 'resource', resourceId: resource?._id || resource?.id || null },
        })
      );
    },
    [selectResource, space]
  );

  const handleAddResourceToBundle = useCallback(
    (resource) => {
      addResourceToBundle({ space, resource });
    },
    [addResourceToBundle, space]
  );

  const decoratedResources = useMemo(() => {
    return filteredResources.map((resource) => {
      const { amount, planKey } = getPrimaryPricingMeta(resource);
      return {
        ...resource,
        __startingPrice: amount,
        __startingPlan: planKey,
      };
    });
  }, [filteredResources, getPrimaryPricingMeta]);

  useEffect(() => {
    const initialCount = Math.max(columnCount * 2, columnCount);
    setVisibleCount(Math.min(decoratedResources.length, initialCount));
  }, [columnCount, decoratedResources.length, activeTypeFilter]);

  useEffect(() => {
    if (!decoratedResources.length) return undefined;

    const sentinel = loadMoreRef.current;
    if (!sentinel) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting) return;

        setVisibleCount((current) => {
          if (current >= decoratedResources.length) return current;
          return Math.min(decoratedResources.length, current + columnCount * 2);
        });
      },
      {
        root: null,
        rootMargin: '240px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [columnCount, decoratedResources.length]);

  const visibleResources = useMemo(() => {
    return decoratedResources.slice(0, visibleCount || columnCount * 2);
  }, [columnCount, decoratedResources, visibleCount]);

  if (!resources.length) return null;

  return (
    <>
      <section className="space-y-4">
        {resourceTypes.length > 2 ? (
          <div className="flex flex-wrap gap-2">
            {resourceTypes.map((type) => {
              const active = activeTypeFilter === type;

              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveTypeFilter(type)}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {type === 'all' ? 'All' : formatLabel(type)}
                </button>
              );
            })}
          </div>
        ) : null}

        {decoratedResources.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <div className="text-lg font-semibold text-slate-900">No resources available</div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {visibleResources.map((resource, index) => {
                const imageUrl = resource?.images?.[0]?.url || '';
                const isFocused = activeResourceId === resource._id;
                const isSelected = activeSelectionId === resource._id;
                const isAddedToBundle = additionalResourceIds.has(String(resource._id || resource.id || ''));
                const isLoaded = !!loadedImages[resource._id];
                const isErrored = !!erroredImages[resource._id];
                const hasImage = Boolean(imageUrl);
                const capacityValue = resource.capacity?.max ?? resource.capacity ?? null;

                return (
                  <motion.article
                    key={resource._id}
                    ref={(element) => {
                      if (element) {
                        cardRefs.current.set(resource._id, element);
                      } else {
                        cardRefs.current.delete(resource._id);
                      }
                    }}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: index * 0.03 }}
                    className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-[24px] border bg-white shadow-sm transition duration-200 ${
                      isSelected
                        ? 'border-slate-900 ring-2 ring-slate-900/10'
                        : isFocused
                          ? 'border-slate-300 ring-2 ring-slate-200'
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                    }`}
                    onClick={() => setDetailResource(resource)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setDetailResource(resource);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for ${resource.name}`}
                  >
                    <div className="relative aspect-[16/11] overflow-hidden bg-slate-100">
                      {!hasImage ? (
                        <ImageErrorState />
                      ) : (
                        <>
                          {!isLoaded && !isErrored ? <ImageSkeleton /> : null}

                          <Image
                            key={`${resource._id}-${imageUrl}`}
                            src={imageUrl}
                            alt={resource.name}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                            className={`object-cover transition duration-500 ease-out ${
                              isLoaded ? 'opacity-100' : 'opacity-0'
                            } ${isSelected ? 'scale-[1.02]' : 'group-hover:scale-[1.02]'}`}
                            priority={index < 4}
                            onLoadingComplete={() => {
                              setLoadedImages((previous) => ({
                                ...previous,
                                [resource._id]: true,
                              }));
                            }}
                            onError={() => {
                              setErroredImages((previous) => ({
                                ...previous,
                                [resource._id]: true,
                              }));
                            }}
                          />

                          {isErrored ? <ImageErrorState /> : null}
                        </>
                      )}

                      {capacityValue ? (
                        <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-sm">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {capacityValue}
                        </div>
                      ) : null}

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setDetailResource(resource);
                        }}
                        className="absolute left-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm transition hover:bg-white"
                        aria-label={`View details for ${resource.name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                      <div className="min-w-0 space-y-1">
                        {resource?.type ? (
                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                            {formatLabel(resource.type)}
                          </p>
                        ) : null}

                        <h3 className="line-clamp-1 text-base font-semibold text-slate-900 sm:text-[17px]">
                          {resource.name}
                        </h3>
                      </div>

                      <div className="text-[15px] text-slate-600">
                        <span className="font-semibold text-slate-900">
                          {formatCurrency(resource.__startingPrice)}
                        </span>{' '}
                        <span className="text-slate-500">starting</span>
                      </div>
                    </div>

                    <div className="mt-auto border-t border-slate-100 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleSelectResource(resource);
                          }}
                          className="inline-flex h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-slate-900 px-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          <span className="truncate">Book Now</span>
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleAddResourceToBundle(resource);
                          }}
                          disabled={isSelected || isAddedToBundle}
                          className="inline-flex h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <span className="truncate">
                            {isSelected || isAddedToBundle ? 'Added' : 'Add to Cart'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {visibleCount < decoratedResources.length ? (
              <div ref={loadMoreRef} className="h-4 w-full" aria-hidden="true" />
            ) : null}
          </>
        )}
      </section>

      <ResourceDetailsModal
        resource={detailResource}
        open={Boolean(detailResource)}
        onClose={() => setDetailResource(null)}
        onBookNow={(resource) => {
          handleSelectResource(resource);
          setDetailResource(null);
        }}
        onAddToBundle={(resource) => {
          handleAddResourceToBundle(resource);
        }}
        isAddedToBundle={
          activeSelectionId === String(detailResource?._id || detailResource?.id || '') ||
          additionalResourceIds.has(String(detailResource?._id || detailResource?.id || ''))
        }
        formatCurrency={formatCurrency}
        getPricing={getPricing}
      />
    </>
  );
}
