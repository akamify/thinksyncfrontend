// components/ListingDetailsInteractive.tsx
'use client';

import React, { useState } from 'react';
import ImageGallery from './ImageGallery';
import SpaceOverview from './SpaceOverview';
import AmenitiesSection from './AmenitiesSection';
import PricingTable from './PricingTable';
import AvailabilityCalendar from './AvailabilityCalendar';
import ReviewsSection from './ReviewsSection';
import BookingCard from './BookingCard';
import LocationMap from './LocationMap';
import AddOnSection from './AddOnSection';
import type {
  GalleryImage,
  SpaceDetails,
  Amenity,
  PricingPlan,
  Review,
  RatingBreakdown,
  AddOnItem,
} from '@/types/listing';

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
  addOns?: AddOnItem[]; // <-- expect addOns from page
}

type CartEntry = {
  type: 'addon' | 'unit';
  id: string;
  name: string;
  price: number;
  qty: number;
};

const ListingDetailsInteractive: React.FC<ListingDetailsInteractiveProps> = ({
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
  addOns = [],
}) => {
  // local cart: keep it minimal and focused on add-ons (you said cart 3 he rakhne hain)
  const [cart, setCart] = useState<CartEntry[]>([]);

  /**
   * Add or merge add-on into cart.
   * Rules:
   * - Merge quantities if same addon id already in cart.
   * - Max distinct addon items in cart = 3.
   * - Quantities per item are allowed (no extra limit other than item.maxQuantity handled in child).
   */
  const handleAddAddOn = (item: AddOnItem, qty: number) => {
    setCart((prev) => {
      // Find existing entry
      const existingIndex = prev.findIndex((p) => p.type === 'addon' && p.id === item.id);

      if (existingIndex !== -1) {
        // Merge quantity for same item
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: updated[existingIndex].qty + qty,
        };
        return updated;
      }

      // Count distinct addon entries currently in cart
      const distinctAddonCount = prev.filter((p) => p.type === 'addon').length;

      if (distinctAddonCount >= 3) {
        // limit reached — do not add new distinct addon
        // minimal UX: alert (ke tum apna toast yahan integrate kar sakte ho)
        window.alert('Cart already has 3 distinct add-ons. Remove one before adding another.');
        return prev;
      }

      // Add new add-on entry
      return [
        ...prev,
        {
          type: 'addon',
          id: item.id,
          name: item.name,
          price: item.price,
          qty,
        },
      ];
    });

    // debug console (optional)
    console.log('Attempted to add add-on', item.id, 'qty', qty);
  };

  // Optional helpers to remove or update qty (ke tum chaho to enable remove/update)
  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((p) => !(p.type === 'addon' && p.id === id)));
  };

  const handleUpdateQty = (id: string, newQty: number) => {
    setCart((prev) =>
      prev.map((p) => (p.type === 'addon' && p.id === id ? { ...p, qty: newQty } : p))
    );
  };

  return (
    <div className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr,400px]">
        <div className="space-y-12">
          <ImageGallery images={images} spaceName={spaceName} />
          <SpaceOverview details={details} description={description} />
          <AmenitiesSection amenities={amenities} />
          {/* Add-on section receives addOns and calls back to handleAddAddOn */}
          <AddOnSection addOns={addOns} onAdd={handleAddAddOn} />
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

        {/* Sidebar unchanged — kept booking card + small cart debug (no design change) */}
        <div className="lg:block">
          <BookingCard spaceName={spaceName} basePrice={basePrice} />
          {/* Cart debug — keeps layout same */}
          <div className="mt-6 rounded-md border border-border bg-card p-4">
            <h4 className="mb-2 font-medium">Cart (demo)</h4>
            {cart.length === 0 ? (
              <div className="text-sm text-muted-foreground">No items added</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {cart.map((it) => (
                  <li key={it.id} className="flex justify-between">
                    <div>
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-muted-foreground">qty: {it.qty}</div>
                    </div>
                    <div className="text-sm">₹{(it.price * it.qty).toLocaleString('en-IN')}</div>
                  </li>
                ))}
              </ul>
            )}

            {/* small management links (no design change, optional) */}
            {cart.length > 0 && (
              <div className="mt-3 text-xs text-muted-foreground">
                Tip: remove or update quantities from cart to add a different add-on (max 3 distinct).
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetailsInteractive;
