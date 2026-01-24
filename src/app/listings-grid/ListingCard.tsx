'use client';

import { useState } from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

export interface Listing {
  id: string;
  name: string;
  location: string;
  image: string;
  alt: string;
  hourlyPrice: number;
  dailyPrice: number;
  monthlyPrice: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  spaceType: string;
  capacity: number;
  availability: 'available' | 'limited' | 'full';
}

interface ListingCardProps {
  listing: Listing;
  viewMode: 'grid' | 'list';
}

const ListingCard = ({ listing, viewMode }: ListingCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available':
        return 'bg-success/10 text-success';
      case 'limited':
        return 'bg-warning/10 text-warning';
      case 'full':
        return 'bg-error/10 text-error';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getAvailabilityText = (availability: string) => {
    switch (availability) {
      case 'available':
        return 'Available';
      case 'limited':
        return 'Limited Slots';
      case 'full':
        return 'Fully Booked';
      default:
        return 'Unknown';
    }
  };

  if (viewMode === 'list') {
    return (
      <div className="group flex flex-col overflow-hidden rounded-xl bg-card shadow-warm-md transition-smooth hover:shadow-warm-lg lg:flex-row">
        {/* Image Section */}
        <div className="relative h-48 w-full overflow-hidden sm:h-56 lg:h-auto lg:w-80">
          <AppImage
            src={listing.image}
            alt={listing.alt}
            className="h-full w-full object-cover transition-smooth group-hover:scale-105"
          />
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className="absolute right-3 top-3 rounded-full bg-card/90 p-2 backdrop-blur-sm transition-smooth hover:scale-110"
          >
            <Icon
              name="HeartIcon"
              size={20}
              variant={isFavorite ? 'solid' : 'outline'}
              className={isFavorite ? 'text-error' : 'text-muted-foreground'}
            />
          </button>
          <div
            className={`absolute bottom-3 left-3 rounded-full px-3 py-1 font-caption text-xs font-medium ${getAvailabilityColor(
              listing.availability
            )}`}
          >
            {getAvailabilityText(listing.availability)}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex flex-1 flex-col justify-between p-6">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Link href="/listing-details">
                  <h3 className="font-heading text-xl font-semibold text-foreground transition-smooth hover:text-primary">
                    {listing.name}
                  </h3>
                </Link>
                <div className="mt-1 flex items-center space-x-2 text-muted-foreground">
                  <Icon name="MapPinIcon" size={16} />
                  <span className="font-body text-sm">{listing.location}</span>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <Icon name="StarIcon" size={16} variant="solid" className="text-accent" />
                <span className="font-data text-sm font-medium text-foreground">
                  {listing.rating}
                </span>
                <span className="font-caption text-xs text-muted-foreground">
                  ({listing.reviewCount})
                </span>
              </div>
            </div>

            {/* Space Type & Capacity */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Icon name="BuildingOfficeIcon" size={16} className="text-muted-foreground" />
                <span className="font-caption text-sm text-foreground">{listing.spaceType}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Icon name="UserGroupIcon" size={16} className="text-muted-foreground" />
                <span className="font-caption text-sm text-foreground">
                  Up to {listing.capacity} people
                </span>
              </div>
            </div>

            {/* Amenities */}
            <div className="flex flex-wrap gap-2">
              {listing.amenities.slice(0, 5).map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full bg-muted px-3 py-1 font-caption text-xs text-foreground"
                >
                  {amenity}
                </span>
              ))}
              {listing.amenities.length > 5 && (
                <span className="rounded-full bg-primary/10 px-3 py-1 font-caption text-xs text-primary">
                  +{listing.amenities.length - 5} more
                </span>
              )}
            </div>
          </div>

          {/* Pricing & Actions */}
          <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <div className="flex items-baseline space-x-2">
                <span className="font-heading text-xl font-semibold text-primary sm:text-2xl">
                  ₹{listing.hourlyPrice.toLocaleString('en-IN')}
                </span>
                <span className="font-caption text-xs text-muted-foreground sm:text-sm">/hour</span>
              </div>
              <div className="flex items-center space-x-3 font-caption text-xs text-muted-foreground">
                <span>₹{listing.dailyPrice.toLocaleString('en-IN')}/day</span>
                <span>•</span>
                <span>₹{listing.monthlyPrice.toLocaleString('en-IN')}/month</span>
              </div>
            </div>
            <div className="flex w-full items-center space-x-2 sm:w-auto">
              <Link href="/listing-details" className="flex-1 sm:flex-none">
                <button className="w-full rounded-lg border border-border bg-card px-3 py-2 font-body text-xs font-medium text-foreground transition-smooth hover:bg-muted sm:px-4 sm:text-sm">
                  View Details
                </button>
              </Link>
              <button className="flex-1 rounded-lg bg-primary px-3 py-2 font-body text-xs font-medium text-primary-foreground shadow-warm-sm transition-smooth hover:scale-[0.97] hover:shadow-warm-md sm:flex-none sm:px-4 sm:text-sm">
                Book Now
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div className="group overflow-hidden rounded-xl bg-card shadow-warm-md transition-smooth hover:shadow-warm-lg">
      {/* Image */}
      <div className="relative h-44 overflow-hidden sm:h-48">
        <AppImage
          src={listing.image}
          alt={listing.alt}
          className="h-full w-full object-cover transition-smooth group-hover:scale-105"
        />
        <button
          onClick={() => setIsFavorite(!isFavorite)}
          className="absolute right-3 top-3 rounded-full bg-card/90 p-2 backdrop-blur-sm transition-smooth hover:scale-110"
        >
          <Icon
            name="HeartIcon"
            size={20}
            variant={isFavorite ? 'solid' : 'outline'}
            className={isFavorite ? 'text-error' : 'text-muted-foreground'}
          />
        </button>
        <div
          className={`absolute bottom-3 left-3 rounded-full px-3 py-1 font-caption text-xs font-medium ${getAvailabilityColor(
            listing.availability
          )}`}
        >
          {getAvailabilityText(listing.availability)}
        </div>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4">
        <div className="mb-3 space-y-2">
          <div className="flex items-start justify-between">
            <Link href="/listing-details">
              <h3 className="font-heading text-lg font-semibold text-foreground transition-smooth hover:text-primary">
                {listing.name}
              </h3>
            </Link>
            <div className="flex items-center space-x-1">
              <Icon name="StarIcon" size={14} variant="solid" className="text-accent" />
              <span className="font-data text-xs font-medium text-foreground">
                {listing.rating}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Icon name="MapPinIcon" size={14} />
            <span className="font-body text-sm">{listing.location}</span>
          </div>
        </div>

        {/* Amenities */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {listing.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="rounded-full bg-muted px-2.5 py-1 font-caption text-xs text-foreground"
            >
              {amenity}
            </span>
          ))}
          {listing.amenities.length > 3 && (
            <span className="rounded-full bg-primary/10 px-2.5 py-1 font-caption text-xs text-primary">
              +{listing.amenities.length - 3}
            </span>
          )}
        </div>

        {/* Pricing */}
        <div className="mb-3 space-y-1 border-t border-border pt-3">
          <div className="flex items-baseline space-x-2">
            <span className="font-heading text-lg font-semibold text-primary sm:text-xl">
              ₹{listing.hourlyPrice.toLocaleString('en-IN')}
            </span>
            <span className="font-caption text-xs text-muted-foreground">/hr</span>
          </div>
          <div className="font-caption text-xs text-muted-foreground">
            ₹{listing.dailyPrice.toLocaleString('en-IN')}/day
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          <Link href="/listing-details" className="flex-1">
            <button className="w-full rounded-lg border border-border bg-card px-3 py-2 font-body text-xs font-medium text-foreground transition-smooth hover:bg-muted sm:text-sm">
              Details
            </button>
          </Link>
          <button className="flex-1 rounded-lg bg-primary px-3 py-2 font-body text-xs font-medium text-primary-foreground shadow-warm-sm transition-smooth hover:scale-[0.97] hover:shadow-warm-md sm:text-sm">
            Book
          </button>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;