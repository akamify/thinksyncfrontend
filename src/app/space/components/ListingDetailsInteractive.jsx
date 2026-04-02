"use client";

import { useEffect, useState } from "react"; // ✅ add useState
import { useQuery } from "@tanstack/react-query";
import { fetchSpaceDetails } from "../../../api/spaceApi";
import { useSpaceStore } from "../../../store/useSpaceStore";

import ImageGallery from "./ImageGallery";
import SpaceOverview from "./SpaceOverview";
import AmenitiesSection from "./AmenitiesSection";
import PricingTable from "./PricingTable";
import AvailabilityCalendar from "./AvailabilityCalender";
import ReviewsSection from "./ReviewSection";
import BookingCard from "./BookingCard";
import LocationMap from "./LocationMap";
import Resources from "./Resources";
import Shop from "./Shop";

export default function ListingDetailsInteractive({ slug }) {
  const { selectedSpace, setSelectedSpace } = useSpaceStore();

  const [selection, setSelection] = useState(null); // ✅ IMPORTANT

  const { data, isLoading } = useQuery({
    queryKey: ["space", slug],
    queryFn: () => fetchSpaceDetails(slug),
    enabled: !selectedSpace,
  });

  useEffect(() => {
    if (data) setSelectedSpace(data);
  }, [data]);

  const space = selectedSpace || data;

  if (isLoading && !space) return <p className="p-6">Loading...</p>;
  if (!space) return <p className="p-6">Space not found</p>;

  return (
    <div className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr,400px]">

        <button className="flex absolute right-12
         top-24">Mode 1 </button>


        {/* LEFT SIDE */}
        <div className="space-y-12">
          <ImageGallery />
          <SpaceOverview />
          <AmenitiesSection />
          <Resources />

          {/* ✅ CONNECTED CALENDAR */}
          <AvailabilityCalendar
            spaceId={space._id}
            pricing={space.listingPrices}
            onSelectionChange={setSelection} // ✅ CRITICAL
          />

          <PricingTable />

          <Shop />




          <ReviewsSection />
          <LocationMap />
        </div>

        {/* RIGHT SIDE */}
        <div className="lg:block">
          <BookingCard
            spaceName={space.name}
            basePrice={space.listingPrices?.daily || 500}
            selection={selection} // ✅ CRITICAL
          />
        </div>

      </div>
    </div>
  );
}