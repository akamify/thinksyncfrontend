'use client';

import ImageGallery from './ImageGallery';
import SpaceOverview from './SpaceOverview';
import AmenitiesSection from './AmenitiesSection';
import PricingTable from './PricingTable';
import AvailabilityCalendar from './AvailabilityCalendar';
import ReviewsSection from './ReviewsSection';
import BookingCard from './BookingCard';
import LocationMap from './LocationMap';

interface GalleryImage {
  id: number;
  url: string;
  alt: string;
}

interface SpaceDetails {
  location: string;
  capacity: string;
  operatingHours: string;
  spaceType: string;
  area: string;
}

interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
}

interface PricingPlan {
  id: number;
  type: string;
  price: number;
  gst: number;
  total: number;
  features: string[];
  popular?: boolean;
}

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

interface ListingDetailsInteractiveProps {
  spaceName: string;
  images: GalleryImage[];
  details: SpaceDetails;
  description: string;
  amenities: Amenity[];
  pricingPlans: PricingPlan[];
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: RatingBreakdown[];
  reviews: Review[];
  basePrice: number;
  address: string;
  latitude: number;
  longitude: number;
  directions: string;
}

const ListingDetailsInteractive = ({
  spaceName,
  images,
  details,
  description,
  amenities,
  pricingPlans,
  averageRating,
  totalReviews,
  ratingBreakdown,
  reviews,
  basePrice,
  address,
  latitude,
  longitude,
  directions,
}: ListingDetailsInteractiveProps) => {
  return (
    <div className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr,400px]">
        {/* Main Content */}
        <div className="space-y-12">
          <ImageGallery images={images} spaceName={spaceName} />
          <SpaceOverview details={details} description={description} />
          <AmenitiesSection amenities={amenities} />
          <PricingTable plans={pricingPlans} />
          <AvailabilityCalendar />
          <ReviewsSection
            averageRating={averageRating}
            totalReviews={totalReviews}
            ratingBreakdown={ratingBreakdown}
            reviews={reviews}
          />
          <LocationMap
            address={address}
            latitude={latitude}
            longitude={longitude}
            directions={directions}
          />
        </div>

        {/* Sidebar */}
        <div className="lg:block">
          <BookingCard spaceName={spaceName} basePrice={basePrice} />
        </div>
      </div>
    </div>
  );
};

export default ListingDetailsInteractive;