"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchSpaceDetails } from "../../../api/spaceApi";
import { useSpaceStore } from "../../../store/useSpaceStore";

import {
  CalendarDays,
  ArrowRight,
  Ticket,
  Sparkles,
} from "lucide-react";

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
import BookingDrawer from "./BookingDrawer";
import OffersDropdown from "./OffersDropdown";
import PlatformSponsored from "./PlatformSponsored";

function toNum(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function resolvePositiveCapacity(entity) {
  if (!entity) return 1;
  const inventoryTotal = toNum(entity?.inventory?.total);
  if (inventoryTotal > 0) return inventoryTotal;
  const capacityMax = toNum(entity?.capacity?.max);
  if (capacityMax > 0) return capacityMax;
  return 1;
}

export default function ListingDetailsInteractive({ slug }) {
  const {
    selectedSpace,
    setSelectedSpace,
    selectedResourceId,
    setSelectedResourceId,
    bookingTarget,
    setBookingTarget,
  } = useSpaceStore();

  const [selection, setSelection] = useState(null);
  const [viewMode, setViewMode] = useState("workspace");

  const [isDesktop, setIsDesktop] = useState(false);
  const [desktopPanel, setDesktopPanel] = useState("offers");
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);

  const calendarRef = useRef(null);
  const openedSignatureRef = useRef("");
  const pricingRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ["space", slug],
    queryFn: () => fetchSpaceDetails(slug),
    enabled: !selectedSpace,
  });

  useEffect(() => {
    console.log("Selected Resource:", selectedResourceId);
  }, [selectedResourceId]);

  useEffect(() => {
    if (data) setSelectedSpace(data);
  }, [data, setSelectedSpace]);

  const space = selectedSpace || data || null;

  useEffect(() => {
    setSelectedResourceId(null);
    setSelection(null);
  }, [slug, setSelectedResourceId]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsDesktop(mq.matches);
      if (mq.matches) {
        setMobileBookingOpen(false);
        setDesktopPanel((prev) =>
          prev === "booking" || prev === "offers" || prev === "sponsored"
            ? prev
            : "offers"
        );
      } else {
        setMobileBookingOpen(false);
      }
    };
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    const onScrollToAvailability = (e) => {
      const resourceId = e?.detail?.resourceId || null;

      if (resourceId) {
        setSelectedResourceId(resourceId);
        setBookingTarget({
          mode: "resource",
          id: resourceId,
        });
      }

      setTimeout(() => {
        document.getElementById("availability-calendar")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    };

    const onResetAvailability = () => {
      setSelectedResourceId(null);
      setBookingTarget({
        mode: "space",
        id: space?._id || null,
        spaceType: space?.spaceType || null,
      });
    };

    const onOpenBookingDrawer = () => {
      if (isDesktop) setDesktopPanel("booking");
      else setMobileBookingOpen(true);
    };

    window.addEventListener("space:scroll-to-availability", onScrollToAvailability);
    window.addEventListener("space:reset-availability", onResetAvailability);
    window.addEventListener("open-booking-drawer", onOpenBookingDrawer);

    return () => {
      window.removeEventListener("space:scroll-to-availability", onScrollToAvailability);
      window.removeEventListener("space:reset-availability", onResetAvailability);
      window.removeEventListener("open-booking-drawer", onOpenBookingDrawer);
    };
  }, [isDesktop, setSelectedResourceId, setBookingTarget, space]);

  const selectedResource = useMemo(() => {
    if (!space?.resources?.length || !selectedResourceId) return null;
    return space.resources.find((r) => String(r._id) === String(selectedResourceId)) || null;
  }, [space?.resources, selectedResourceId]);

  const calendarCapacity = useMemo(() => {
    if (selectedResource) return resolvePositiveCapacity(selectedResource);
    return resolvePositiveCapacity(space);
  }, [selectedResource, space]);

  const selectionSignature = useMemo(() => {
    if (!selection) return "";
    return JSON.stringify({
      date: selection?.selectedDate || null,
      slot: selection?.selectedSlot?.label || null,
      start: selection?.selectedSlot?.start || null,
      end: selection?.selectedSlot?.end || null,
      durationCount: selection?.durationCount || null,
      quantity: selection?.quantity || null,
      rangeStart: selection?.rangeStart || null,
      rangeEnd: selection?.rangeEnd || null,
      activeTab: selection?.activeTab || null,
    });
  }, [selection]);

  useEffect(() => {
    if (openedSignatureRef.current === selectionSignature) return;
    openedSignatureRef.current = selectionSignature;
  }, [selectionSignature]);

  const handleSelectionChange = (data) => {
    setSelection((prev) => {
      if (JSON.stringify(prev) === JSON.stringify(data)) return prev;
      return data;
    });
  };

  useEffect(() => {
    if (!space) return;

    if (!bookingTarget) {
      setBookingTarget({
        mode: "space",
        id: space._id,
        spaceType: space.spaceType,
      });
    }
  }, [space, bookingTarget, setBookingTarget]);

  const openBooking = () => {
    if (isDesktop) setDesktopPanel("booking");
    else setMobileBookingOpen(true);

    setTimeout(() => {
      document.getElementById("availability-calendar")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 120);
  };

  const scrollToPlans = () => {
    document.getElementById("pricing-plans")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const closeBooking = () => {
    if (isDesktop) setDesktopPanel("offers");
    else setMobileBookingOpen(false);
  };

  const closeOffers = () => {
    if (isDesktop) setDesktopPanel("sponsored");
  };

  const showDesktopBooking = isDesktop && desktopPanel === "booking";
  const showDesktopOffers = isDesktop && desktopPanel === "offers";
  const showDesktopSponsored = isDesktop && desktopPanel === "sponsored";
  const showMobileBooking = !isDesktop && mobileBookingOpen;

  const bookingCard = useMemo(() => {
    if (!space) return null;
    return (
      <BookingCard
        spaceName={space.name}
        basePrice={space.listingPrices?.daily || 500}
        selection={selection}
        className="h-full"
      />
    );
  }, [space, selection]);

  if (isLoading && !space) return <p className="p-6">Loading...</p>;
  if (!space) return <p className="p-6">Space not found</p>;

  const desktopPanelWidth = isDesktop
    ? showDesktopBooking
      ? 420
      : showDesktopOffers
        ? 300
        : showDesktopSponsored
          ? 260
          : 0
    : 0;

  const BookingCTA = () => (
    <div className="rounded-[28px] border border-orange-100 bg-gradient-to-r from-white via-orange-50 to-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-[11px] font-semibold text-orange-700">
            <Sparkles className="h-3.5 w-3.5" />
            Quick action
          </div>

          <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            Ready to book this space?
          </h3>

          <p className="mt-1 text-sm text-slate-600">
            Check live availability, pick a slot, and review popular plans before you continue.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={openBooking}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
          >
            <CalendarDays className="h-4 w-4" />
            Book Now
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={scrollToPlans}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-orange-50"
          >
            <Ticket className="h-4 w-4" />
            View Plans
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative mx-auto max-w-9xl overflow-x-hidden px-4 py-8 md:px-6 lg:px-8">
      {viewMode === "workspace" && (
        <div className="relative">
          <div
            className="transition-[padding-right] duration-300 ease-in-out"
            style={{ paddingRight: `${desktopPanelWidth}px` }}
          >
            <main className="min-w-0 space-y-12">
              <ImageGallery />
              <SpaceOverview />
              <BookingCTA />

              <AmenitiesSection />
              <Resources />

              <div id="availability-calendar" ref={calendarRef} key={selectedResourceId || "space"}>
                <AvailabilityCalendar
                  spaceId={space._id}
                  bookingTarget={bookingTarget}
                  openingHour={9}
                  closingHour={21}
                  onSelectionChange={handleSelectionChange}
                />
              </div>

              <div id="pricing-plans" ref={pricingRef}>
                <PricingTable />
              </div>

              <Shop />
              <ReviewsSection />
              <LocationMap />
            </main>
          </div>

          <BookingDrawer
            variant="desktop"
            open={showDesktopBooking}
            onClose={closeBooking}
            title="My Booking"
            desktopWidth={420}
            closable={true}
          >
            {bookingCard}
          </BookingDrawer>

          <BookingDrawer
            variant="desktop"
            open={showDesktopOffers}
            onClose={closeOffers}
            title="Offers"
            desktopWidth={300}
            closable={true}
          >
            <OffersDropdown onContinueBooking={openBooking} />
          </BookingDrawer>

          <BookingDrawer
            variant="desktop"
            open={showDesktopSponsored}
            onClose={() => {}}
            title="Sponsored"
            desktopWidth={260}
            closable={false}
          >
            <PlatformSponsored onGoToBooking={openBooking} />
          </BookingDrawer>

          <div className="lg:hidden">
            <BookingDrawer
              variant="mobile"
              open={showMobileBooking}
              onClose={closeBooking}
              title="My Booking"
              closable={true}
            >
              {bookingCard}
            </BookingDrawer>
          </div>
        </div>
      )}

      {viewMode === "stay" && (
        <div className="space-y-10">
          <ImageGallery />

          <div className="grid gap-10 lg:grid-cols-[2fr,1fr]">
            <div className="space-y-10">
              <SpaceOverview />

              <BookingCTA />

              <AmenitiesSection />
              <Resources />
            </div>

            <div className="hidden lg:block">
              <div className="sticky top-24">
                <BookingCard
                  spaceName={space.name}
                  basePrice={space.listingPrices?.daily || 500}
                  selection={selection}
                />
              </div>
            </div>
          </div>

          <div id="availability-calendar">
            <AvailabilityCalendar
              key={selectedResourceId || "space"}
              spaceId={space._id}
              resourceId={selectedResourceId || null}
              capacity={calendarCapacity}
              onSelectionChange={handleSelectionChange}
            />
          </div>

          <div id="pricing-plans">
            <PricingTable />
          </div>

          <Shop />
          <ReviewsSection />
          <LocationMap />
        </div>
      )}
    </div>
  );
}