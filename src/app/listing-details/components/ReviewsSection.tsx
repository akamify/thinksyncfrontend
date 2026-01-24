import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

interface Review {
  id: number;
  userName: string;
  userImage: string;
  userImageAlt: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

interface RatingBreakdown {
  stars: number;
  count: number;
  percentage: number;
}

interface ReviewsSectionProps {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: RatingBreakdown[];
  reviews: Review[];
}

const ReviewsSection = ({
  averageRating,
  totalReviews,
  ratingBreakdown,
  reviews,
}: ReviewsSectionProps) => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Icon
        key={index}
        name="StarIcon"
        size={18}
        variant={index < rating ? 'solid' : 'outline'}
        className={index < rating ? 'text-accent' : 'text-muted-foreground'}
      />
    ));
  };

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
                      className="h-full rounded-full bg-accent transition-smooth"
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
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-border bg-card p-6 shadow-warm-sm transition-smooth hover:shadow-warm-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-full">
                    <AppImage
                      src={review.userImage}
                      alt={review.userImageAlt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-body text-base font-medium text-foreground">
                        {review.userName}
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
                      {review.date}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-1">{renderStars(review.rating)}</div>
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