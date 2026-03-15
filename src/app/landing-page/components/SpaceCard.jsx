'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { fetchSpaceDetails } from '../../../api/spaceApi';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotoIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Icon from '../../../components/ui/AppIcon';

export default function SpaceCard({ listing }) {
  const router = useRouter();
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);

  const handleClick = async (e) => {
    e?.preventDefault?.();
    try {
      const full = await fetchSpaceDetails(listing.slug);
      setSelectedSpace(full);
    } catch (err) {
      console.error('Failed to prefetch space details:', err);
    } finally {
      router.push(`/space/${listing.slug}`);
    }
  };

  // choose source (thumbnail > image > placeholder)
  const defaultFallback = '/assets/images/no_image.png'; // ensure this exists in /public
  const initialSrc = listing?.thumbnail || listing?.image || '/placeholder.png';

  const [imageSrc, setImageSrc] = useState(initialSrc);
  const [status, setStatus] = useState('loading'); // 'loading' | 'loaded' | 'error'

  // sync when listing changes
  useEffect(() => {
    const src = listing?.thumbnail || listing?.image || '/placeholder.png';
    setImageSrc(src);
    setStatus('loading');
  }, [listing?.thumbnail, listing?.image, listing?.slug]);

  const handleLoad = () => setStatus('loaded');

  const handleError = () => {
    // try fallback first, then show error state
    if (imageSrc !== defaultFallback) {
      setImageSrc(defaultFallback);
      setStatus('loading'); // attempt to load fallback
    } else {
      setStatus('error');
    }
  };

  const Shimmer = () => (
    <div className="absolute inset-0 overflow-hidden bg-slate-200 dark:bg-slate-800">
      <motion.div
        initial={{ translateX: '-100%' }}
        animate={{ translateX: '100%' }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <div className="flex h-full w-full items-center justify-center">
        <PhotoIcon className="h-10 w-10 text-slate-300 dark:text-slate-700" />
      </div>
    </div>
  );

  const ErrorState = () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 dark:bg-slate-900">
      <ExclamationTriangleIcon className="h-8 w-8 opacity-50" />
      <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Failed to load</span>
    </div>
  );

  return (
    <a
      href={`/space/${listing?.slug}`}
      onClick={handleClick}
      className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-border/50 bg-card transition-all duration-500 hover:border-primary/30 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)]"
      role="link"
      aria-label={listing?.name || 'space card'}
    >
      {/* Image Section */}
      <div className="relative aspect-[16/11] w-full overflow-hidden">
        {/* Loading & Error overlays */}
        <AnimatePresence>
          {status === 'loading' && (
            <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10">
              <Shimmer />
            </motion.div>
          )}
          {status === 'error' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10">
              <ErrorState />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Image with same classes/hover */}
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: status === 'loaded' ? 1 : 0, scale: status === 'loaded' ? 1 : 1.05 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          <img
            src={imageSrc}
            alt={listing?.name || 'space image'}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            onLoad={handleLoad}
            onError={handleError}
            draggable={false}
          // optional: eager for first images, lazy for others — adjust as desired
          // loading="lazy"
          />
        </motion.div>

        {/* Subtle hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />

        {/* Floating Badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          {listing?.isFeatured && (
            <div className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-lg">
              Featured
            </div>
          )}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="h-10 w-10 text-yellow-500"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.75.75 0 011.04 0l2.353 2.39 3.3.48a.75.75 0 01.416 1.279l-2.387 2.327.564 3.296a.75.75 0 01-1.088.791L12 12.347l-2.958 1.554a.75.75 0 01-1.088-.79l.564-3.297-2.387-2.327a.75.75 0 01.416-1.28l3.3-.48 2.353-2.39z"
            />
          </svg>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4">
          <h3 className="mb-2 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
            {listing?.name}
          </h3>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Icon name="MapPinIcon" size={14} className="text-primary/70" />
            <span className="text-sm font-medium">{listing?.location || listing?.city}</span>
          </div>
        </div>

        {/* Amenities Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(listing?.amenities || []).slice(0, 3).map((amenity, index) => (
            <span
              key={index}
              className="rounded-lg bg-muted/50 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground border border-border/50 transition-colors group-hover:bg-primary/5 group-hover:text-primary/80"
            >
              {typeof amenity === 'string' ? amenity : amenity?.label || ''}
            </span>
          ))}
        </div>

        {/* Footer: Price & CTA */}
        <div className="mt-auto flex items-center justify-between border-t border-border/40 pt-5">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-tighter text-muted-foreground/60">Starting from</span>
            <div className="flex items-baseline gap-1">
              {(() => {
                const prices = listing?.listingPrices || {};

                // ✅ priority logic
                const price =
                  prices.hourly ??
                  listing?.startingPrice ??
                  listing?.pricePerHour ??
                  0;

                const unit = prices.hourly
                  ? "hr"
                  : listing?.startingPrice
                    ? "day"
                    : "hr";

                return (
                  <>
                    <span className="text-2xl font-black text-foreground">
                      ₹{Number(price).toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">/{unit}</span>
                  </>
                );
              })()}
              <span className="text-xs font-medium text-muted-foreground">/hr</span>
            </div>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/30">
            <Icon name="ArrowRightIcon" size={20} />
          </div>
        </div>
      </div>
    </a>
  );
}