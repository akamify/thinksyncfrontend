"use client";

import { useEffect, useState } from "react";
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

  const [selection, setSelection] = useState(null);
  const [viewMode, setViewMode] = useState("workspace");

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
    <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-6 lg:px-8 relative">
      
      {/* 🔄 View Toggle */}
      <button
        onClick={() =>
          setViewMode((prev) =>
            prev === "workspace" ? "stay" : "workspace"
          )
        }
        className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-md border hover:shadow-lg transition"
      >
        {viewMode === "workspace" ? "🏡 Stay View" : "🏢 Workspace"}
      </button>

      {/* ================= WORKSPACE VIEW ================= */}
      {viewMode === "workspace" && (
        <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
          
          {/* LEFT CONTENT */}
          <div className="space-y-12">
            <ImageGallery />

            {/* 📱 Tablet pe yahin show hoga booking */}
            <div className="lg:hidden">
              <BookingCard
                spaceName={space.name}
                basePrice={space.listingPrices?.daily || 500}
                selection={selection}
              />
            </div>

            <SpaceOverview />
            <AmenitiesSection />
            <Resources />

            <AvailabilityCalendar
              spaceId={space._id}
              pricing={space.listingPrices}
              onSelectionChange={setSelection}
            />

            <PricingTable />
            <Shop />
            <ReviewsSection />
            <LocationMap />
          </div>

          {/* RIGHT SIDEBAR (DESKTOP ONLY) */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <div className="w-[280px]">
                <BookingCard
                  spaceName={space.name}
                  basePrice={space.listingPrices?.daily || 500}
                  selection={selection}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= STAY VIEW ================= */}
      {viewMode === "stay" && (
        <div className="space-y-10">
          <ImageGallery />

          <div className="grid lg:grid-cols-[2fr_280px] gap-10">
            
            <div className="space-y-10">
              
              {/* Tablet booking */}
              <div className="lg:hidden">
                <BookingCard
                  spaceName={space.name}
                  basePrice={space.listingPrices?.daily || 500}
                  selection={selection}
                />
              </div>

              <SpaceOverview />
              <AmenitiesSection />
              <Resources />
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
              <div className="sticky top-24">
                <div className="w-[280px]">
                  <BookingCard
                    spaceName={space.name}
                    basePrice={space.listingPrices?.daily || 500}
                    selection={selection}
                  />
                </div>
              </div>
            </div>
          </div>

          <AvailabilityCalendar
            spaceId={space._id}
            pricing={space.listingPrices}
            onSelectionChange={setSelection}
          />

          <PricingTable />
          <Shop />
          <ReviewsSection />
          <LocationMap />
        </div>
      )}

      {/* ================= MOBILE FLOATING BOOKING ================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t shadow-md p-3 flex items-center justify-between">
        
        <div>
          <p className="text-sm text-gray-500">Starting from</p>
          <p className="font-semibold text-lg">
            ₹{space.listingPrices?.daily || 500}
          </p>
        </div>

        <button className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium">
          Book Now
        </button>
      </div>
    </div>
  );
}