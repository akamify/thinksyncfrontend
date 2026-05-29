'use client';

import type {
  AddOnItem,
  Amenity,
  GalleryImage,
  PricingPlan,
  RatingBreakdown,
  Review,
  SpaceDetails,
} from '@/types/listing';

import AddOnSection from './AddOnSection';
import AmenitiesSection from './AmenitiesSection';
import AvailabilityCalendar from './AvailabilityCalendar';
import BookingCard from './BookingCard';
import ImageGallery from './ImageGallery';
import LocationMap from './LocationMap';
import PricingTable from './PricingTable';
import ReviewsSection from './ReviewsSection';
import SpaceOverview from './SpaceOverview';

interface ListingDetailsInteractiveProps {
  spaceName: string;
  images: GalleryImage[];
  details: SpaceDetails;
  addOns: AddOnItem[];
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

export default function ListingDetailsInteractive({
  spaceName,
  images,
  details,
  addOns,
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
}: ListingDetailsInteractiveProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-10">
        <ImageGallery images={images} spaceName={spaceName} />
        <SpaceOverview details={details} description={description} />
        <AmenitiesSection amenities={amenities} />
        <PricingTable plans={pricingPlans} />
        <AvailabilityCalendar />
        <AddOnSection addOns={addOns} />
        <LocationMap
          address={address}
          latitude={latitude}
          longitude={longitude}
          directions={directions}
        />
        <ReviewsSection
          averageRating={averageRating}
          totalReviews={totalReviews}
          ratingBreakdown={ratingBreakdown}
          reviews={reviews}
        />
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <BookingCard spaceName={spaceName} basePrice={basePrice} />
      </aside>
    </div>
  );
}
