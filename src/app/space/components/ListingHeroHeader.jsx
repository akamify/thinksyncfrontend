'use client';

import React from 'react';
import { Heart, Share2, MapPin, Star } from 'lucide-react';
import { getLocationLabel } from '@/utils/workspaceExperience';

function formatRating(value) {
  const rating = Number(value || 0);
  return rating > 0 ? rating.toFixed(1) : null;
}

export default function ListingHeroHeader({ space, onShare }) {
  const title = space?.name || 'Space details';
  const locationLabel = getLocationLabel(space);
  const rating = formatRating(space?.averageRating);
  const reviewCount = Number(space?.reviewCount || 0);

  const handleShare = async () => {
    if (typeof onShare === 'function') {
      onShare(space);
      return;
    }

    const shareData = {
      title,
      text: locationLabel ? `${title} — ${locationLabel}` : title,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    };

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (shareData.url && navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
      }
    } catch {
      // Silent fallback
    }
  };

  return (
    <section className="bg-white px-2 py-1 sm:px-3 sm:py-2">
      <div className="flex flex-col gap-3 sm:gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[30px] lg:text-[2.6rem]">
              {title}
            </h1>

            {locationLabel ? (
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600 sm:text-[15px]">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="min-w-0">{locationLabel}</span>

                {rating ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Star className="h-4 w-4 fill-current text-slate-900" />
                    {rating}
                  </span>
                ) : null}

                {reviewCount > 0 ? (
                  <span className="font-medium text-slate-700 underline underline-offset-2">
                    {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="hidden shrink-0 items-center gap-5 lg:flex">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 underline underline-offset-4 transition hover:text-slate-700"
              aria-label="Share listing"
              title="Share"
            >
              <Share2 className="h-4.5 w-4.5" />
              Share
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 underline underline-offset-4 transition hover:text-slate-700"
              aria-label="Save listing"
              title="Save"
            >
              <Heart className="h-4.5 w-4.5" />
              Save
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
              aria-label="Share listing"
              title="Share"
            >
              <Share2 className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
              aria-label="Save listing"
              title="Save"
            >
              <Heart className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:hidden">
          {rating ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm">
              <Star className="h-4 w-4 fill-current" />
              <span>{rating}</span>
            </div>
          ) : null}

          {reviewCount > 0 ? (
            <span className="text-sm font-medium text-slate-600">
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
