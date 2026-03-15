"use client";

import { useEffect } from "react";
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

  const { data, isLoading } = useQuery({
    queryKey: ["space", slug],
    queryFn: () => fetchSpaceDetails(slug),
    enabled: !selectedSpace, // ⭐ fallback logic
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
        <div className="space-y-12">
          <ImageGallery />
          <SpaceOverview />
          <AmenitiesSection />
          <Resources />
          <Shop />
          <PricingTable />
          <AvailabilityCalendar />
          <ReviewsSection />
          <LocationMap />
        </div>

        <div className="lg:block">
          <BookingCard />
        </div>
      </div>
    </div>
  );
}