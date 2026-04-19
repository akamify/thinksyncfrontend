'use client';

import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Plus,
  Users,
  Globe,
  Zap,
  Shield,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  ImageOff,
} from 'lucide-react';
import { useSpaceStore } from '../../../store/useSpaceStore';

const RESOURCE_FOCUS_EVENT = 'space:focus-resource';

function ImageSkeleton() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-200">
      <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <ImageOff className="h-7 w-7 opacity-70" />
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
        <ImageOff className="h-7 w-7 opacity-70" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Image unavailable</span>
      </div>
    </div>
  );
}

export default function Resources() {
  const space = useSpaceStore((s) => s.selectedSpace);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const clearBaseItem = useSpaceStore((s) => s.clearBaseItem);
  const clearCart = useSpaceStore((s) => s.clearCart);
  const clearSelectedBooking = useSpaceStore((s) => s.clearSelectedBooking);
  const setSelectedResourceId = useSpaceStore((s) => s.setSelectedResourceId);
  const setBookingTarget = useSpaceStore((s) => s.setBookingTarget);

  const scrollContainerRef = useRef(null);
  const cardRefs = useRef(new Map());
  const focusTimerRef = useRef(null);

  const [activeResourceId, setActiveResourceId] = useState(null);
  const [loadedImages, setLoadedImages] = useState({});
  const [erroredImages, setErroredImages] = useState({});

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
      .filter((r) => r && (r.type || '').toLowerCase() !== 'food')
      .filter((r) => r.isActive !== false);
  }, [space?.resources]);

  const resourcesSignature = useMemo(() => {
    return resources
      .map((r) => `${r?._id || r?.id || r?.name}:${r?.images?.[0]?.url || ''}:${r?.updatedAt || ''}`)
      .join('|');
  }, [resources]);

  useEffect(() => {
    setLoadedImages({});
    setErroredImages({});
  }, [resourcesSignature]);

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

      return resources.find((res) => {
        const candidates = [res?._id, res?.name, res?.type].map(normalize);
        return aliases.some((alias) => candidates.some((candidate) => candidate.includes(alias)));
      });
    },
    [normalize, resources]
  );

  const focusResourceCard = useCallback((resourceId) => {
    const el = cardRefs.current.get(resourceId);
    if (!el) return;

    el.scrollIntoView({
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

  if (!resources || resources.length === 0) return null;

  const getPricing = (res) => ({
    hourly: Number(res.prices?.hourly ?? res.meta?.prices?.hourly ?? 0),
    daily: Number(res.prices?.daily ?? res.meta?.prices?.daily ?? 0),
    weekly: Number(res.prices?.weekly ?? res.meta?.prices?.weekly ?? 0),
    monthly: Number(res.prices?.monthly ?? res.meta?.prices?.monthly ?? 0),
    currency: res.prices?.currency || res.meta?.prices?.currency || 'INR',
    show: {
      hourly: true,
      daily: true,
      weekly: true,
      monthly: true,
    },
  });

  const getResourceUnitPrice = (res, plan = 'daily') => {
    const pricing = getPricing(res);
    if (res.type === 'food') return Number(res.foodPrice || 0);

    return Number(
      pricing[plan] || pricing.daily || pricing.hourly || pricing.weekly || pricing.monthly || 0
    );
  };

  const handleBookNow = (res) => {
    clearBaseItem();
    clearCart();
    clearSelectedBooking?.();

    const pricing = getPricing(res);
    const unitPrice = getResourceUnitPrice(res, 'daily');

    const item = {
      id: res._id,
      source: 'resource',
      name: res.name,
      type: res.type,
      unitPrice,
      pricing,
      qty: 1,
      meta: {
        ...res,
        pricing,
      },
    };

    setBaseItem(item);

    setSelectedResourceId?.(res._id);
    setBookingTarget?.({
      mode: 'resource',
      id: res._id,
      name: res.name,
      type: res.type,
    });

    window.dispatchEvent(
      new CustomEvent('space:scroll-to-availability', {
        detail: { resourceId: res._id },
      })
    );

    window.dispatchEvent(
      new CustomEvent('open-booking-drawer', {
        detail: { source: 'resource', resourceId: res._id },
      })
    );
  };

  const handleAddOn = (res) => {
    const pricing = getPricing(res);
    const unitPrice = getResourceUnitPrice(res, 'daily');

    addToCart({
      id: res._id,
      source: 'resource',
      name: res.name,
      type: res.type,
      unitPrice,
      pricing,
      qty: 1,
      meta: {
        ...res,
        pricing,
      },
    });

    window.dispatchEvent(
      new CustomEvent('open-booking-drawer', {
        detail: { source: 'addon', resourceId: res._id },
      })
    );
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -420 : 420;
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            Workspace <span className="font-serif italic text-[#d97706]">Essentials</span>
          </h2>
          <p className="max-w-md text-base text-slate-500">
            High-performance tools and spaces designed for the modern professional.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="mr-4 flex items-center gap-1 text-sm font-semibold text-[#d97706] transition-colors hover:text-[#b45309]"
            type="button"
          >
            View all amenities <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll('left')}
            className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900"
            type="button"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900"
            type="button"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
        <div
          ref={scrollContainerRef}
          className="grid grid-flow-col gap-6 overflow-x-auto pb-8 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden auto-cols-[85%] sm:auto-cols-[55%] md:auto-cols-[48%] lg:auto-cols-[42%] xl:auto-cols-[38%]"
        >
          {resources.map((res, index) => {
            const imageUrl = res?.images?.[0]?.url || '';
            const displayPrice =
              (res.prices && (res.prices.hourly ?? res.prices.daily ?? res.prices.monthly)) ?? 0;

            const isActive = activeResourceId === res._id;
            const isLoaded = !!loadedImages[res._id];
            const isErrored = !!erroredImages[res._id];
            const hasImage = Boolean(imageUrl);

            return (
              <motion.div
                key={res._id}
                ref={(el) => {
                  if (el) {
                    cardRefs.current.set(res._id, el);
                  } else {
                    cardRefs.current.delete(res._id);
                  }
                }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className={`group relative w-full min-w-0 snap-start rounded-[1.5rem] border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                  isActive
                    ? 'border-[#d97706] ring-2 ring-[#d97706]/20 shadow-lg'
                    : 'border-slate-100'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[1.5rem] bg-slate-100">
                  {!hasImage ? (
                    <ImageErrorState />
                  ) : (
                    <>
                      {!isLoaded && !isErrored && <ImageSkeleton />}

                      <Image
                        key={`${res._id}-${imageUrl}`}
                        src={imageUrl}
                        alt={res.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                          isLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                        priority={index === 0}
                        onLoadingComplete={() => {
                          setLoadedImages((prev) => ({
                            ...prev,
                            [res._id]: true,
                          }));
                        }}
                        onError={() => {
                          setErroredImages((prev) => ({
                            ...prev,
                            [res._id]: true,
                          }));
                        }}
                      />

                      {isErrored && <ImageErrorState />}
                    </>
                  )}

                  <div className="absolute right-4 top-4 min-w-[80px] rounded-xl border border-slate-100 bg-white px-3 py-1.5 shadow-lg">
                    <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-widest text-slate-500">
                      Starts At
                    </span>
                    <span className="text-lg font-black leading-none text-slate-900">
                      ₹{Number(displayPrice).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4">
                    <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-md">
                      <Shield className="h-3.5 w-3.5 text-emerald-400" />
                      Fully Managed
                    </div>
                  </div>
                </div>

                <div className="flex flex-col p-5">
                  <div className="mb-2 flex items-start justify-between">
                    <div>
                      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-[#d97706]">
                        {res.type ? String(res.type).replace(/_/g, ' ') : 'Specialty'}
                      </span>
                      <h3 className="line-clamp-1 text-xl font-bold text-slate-900">{res.name}</h3>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-xs font-bold text-slate-700">
                        {res.capacity?.max ?? res.capacity ?? '1'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 mb-6 flex gap-4">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Globe className="h-4 w-4 text-slate-400" />
                      <span className="text-xs font-medium">Wi-Fi 6</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Zap className="h-4 w-4 text-slate-400" />
                      <span className="text-xs font-medium">Power</span>
                    </div>
                  </div>

                  <div className="mt-auto flex gap-3">
                    <button
                      onClick={() => handleBookNow(res)}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#0f172a] py-3.5 font-semibold text-white shadow-md transition-all active:scale-[0.98] hover:bg-slate-800 hover:shadow-lg"
                      type="button"
                    >
                      Book Now <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleAddOn(res)}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-slate-300 py-3.5 font-semibold text-slate-700 transition-all active:scale-[0.98] hover:border-slate-400"
                      type="button"
                    >
                      Add-ons
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}