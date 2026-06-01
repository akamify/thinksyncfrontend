'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Icon from '../../../components/ui/AppIcon';
import AppImage from '../../../components/ui/AppImage';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { getSpaceReviews } from '../../../lib/api';

/**
 * ReviewsSection.jsx
 *
 * Priority:
 * 1. props
 * 2. store.selectedSpace.reviews
 * 3. fetch /api/reviews/space/:id
 */

const ReviewsSection = ({
  averageRating: propAvg,
  totalReviews: propTotal,
  ratingBreakdown: propBreakdown,
  reviews: propReviews,
  space = null,
}) => {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  const [reviews, setReviews] = useState(null);
  const [remoteSummary, setRemoteSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ----------------------------- */
  /* LOAD DATA (props → store → api)
  /* ----------------------------- */
  useEffect(() => {
    if (propReviews?.length) {
      setReviews(propReviews);
      return;
    }

    if (selectedSpace?.reviews?.length) {
      setReviews(selectedSpace.reviews);
      return;
    }

    const spaceId = space?._id || space?.id || selectedSpace?._id || selectedSpace?.id;
    if (!spaceId) return;

    setLoading(true);

    getSpaceReviews(spaceId, { limit: 6 })
      .then((json) => {
        const data = json?.data || {};
        const reviewList = Array.isArray(data.reviews) ? data.reviews : [];

        setReviews(
          reviewList.map((review) => ({
            ...review,
            userName: review?.user?.username || review?.userName || 'Anonymous',
            verified: review?.verifiedBooking || review?.verified || false,
            date: review?.createdAt || review?.date || null,
          })),
        );
        setRemoteSummary(data);
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [propReviews, selectedSpace, space]);

  /* ----------------------------- */
  /* DERIVED DATA
  /* ----------------------------- */

  const totalReviews =
    propTotal ??
    space?.reviewCount ??
    remoteSummary?.pagination?.total ??
    reviews?.length ??
    0;

  const averageRating =
    propAvg ??
    space?.averageRating ??
    (reviews?.length
      ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length
      : 0);

  const ratingBreakdown = useMemo(() => {
    if (propBreakdown?.length) return propBreakdown;

    if (remoteSummary?.ratingDistribution?.length) {
      return remoteSummary.ratingDistribution.map((item) => ({
        stars: Number(item.rating || item.stars || 0),
        count: Number(item.count || 0),
        percentage: totalReviews
          ? Math.round((Number(item.count || 0) / totalReviews) * 100)
          : 0,
      }));
    }

    if (!reviews?.length) return [];

    const map = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    reviews.forEach((r) => {
      const star = Math.round(r.rating || 0);
      if (map[star] !== undefined) map[star]++;
    });

    return Object.keys(map)
      .reverse()
      .map((star) => ({
        stars: Number(star),
        count: map[star],
        percentage: totalReviews
          ? Math.round((map[star] / totalReviews) * 100)
          : 0,
      }));
  }, [propBreakdown, remoteSummary?.ratingDistribution, reviews, totalReviews]);

  /* ----------------------------- */
  /* HELPERS
  /* ----------------------------- */

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, index) => (
      <Icon
        key={index}
        name="StarIcon"
        size={18}
        variant={index < rating ? 'solid' : 'outline'}
        className={index < rating ? 'text-accent' : 'text-muted-foreground'}
      />
    ));

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          Customer Reviews
        </h2>
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="animate-pulse h-40 bg-muted rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!reviews || reviews.length === 0) return null;

  /* ----------------------------- */
  /* UI (UNCHANGED)
  /* ----------------------------- */

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Customer Reviews
      </h2>

      <div className="grid gap-6 lg:grid-cols-[300px,1fr]">
        {/* Rating Summary */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-warm-md">
          <div className="mb-6 text-center">
            <div className="mb-2 font-heading text-5xl font-bold text-foreground">
              {averageRating.toFixed(1)}
            </div>

            <div className="mb-2 flex justify-center space-x-1">
              {renderStars(Math.round(averageRating))}
            </div>

            <p className="font-caption text-sm text-muted-foreground">
              Based on {totalReviews.toLocaleString('en-IN')} reviews
            </p>
          </div>

          <div className="space-y-3">
            {ratingBreakdown.map((item) => (
              <div key={item.stars} className="flex items-center space-x-3">
                <span className="w-12 font-caption text-sm font-medium text-foreground">
                  {item.stars} star
                </span>

                <div className="flex-1">
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>

                <span className="w-12 text-right font-caption text-sm text-muted-foreground">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.map((review, i) => (
            <div
              key={review._id || review.id || i}
              className="rounded-xl border border-border bg-card p-6 shadow-warm-sm transition-smooth hover:shadow-warm-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-full">
                    <AppImage
                      src={review.userImage || '/placeholder-avatar.png'}
                      alt={review.userName || 'User'}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-body text-base font-medium text-foreground">
                        {review.userName || 'Anonymous'}
                      </h4>

                      {review.verified && (
                        <Icon
                          name="CheckBadgeIcon"
                          size={18}
                          variant="solid"
                          className="text-primary"
                        />
                      )}
                    </div>

                    <p className="font-caption text-sm text-muted-foreground">
                      {review.date
                        ? new Date(review.date).toLocaleDateString('en-IN')
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex space-x-1">
                  {renderStars(review.rating)}
                </div>
              </div>

              <p className="font-body text-base leading-relaxed text-foreground">
                {review.comment}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReviewsSection;
