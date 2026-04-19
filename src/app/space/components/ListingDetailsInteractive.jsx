'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSpaceDetails } from '../../../api/spaceApi';
import { useSpaceStore } from '../../../store/useSpaceStore';

import { Ticket, Sparkles, X } from 'lucide-react';

import ImageGallery from './ImageGallery';
import SpaceOverview from './SpaceOverview';
import AmenitiesSection from './AmenitiesSection';
import PricingTable from './PricingTable';
import AvailabilityCalendar from './AvailabilityCalender';
import ReviewsSection from './ReviewSection';
import BookingCard from './BookingCard';
import LocationMap from './LocationMap';
import Resources from './Resources';
import Shop from './Shop';
import BookingDrawer from './BookingDrawer';
import OffersDropdown from './OffersDropdown';
import PlatformSponsored from './PlatformSponsored';

function isOfferActive(offer) {
  if (!offer) return false;
  if (!offer.isActive) return false;

  const now = new Date();
  const from = offer.validFrom ? new Date(offer.validFrom) : null;
  const till = offer.validTill ? new Date(offer.validTill) : null;

  if (from && now < from) return false;
  if (till && now > till) return false;

  return true;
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
  const viewMode = 'workspace';

  const [isDesktop, setIsDesktop] = useState(false);
  const [desktopPanel, setDesktopPanel] = useState('sponsored');
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);
  const [plansModalOpen, setPlansModalOpen] = useState(false);

  const calendarRef = useRef(null);
  const pricingRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['space', slug],
    queryFn: () => fetchSpaceDetails(slug),
    enabled: !selectedSpace,
  });

  useEffect(() => {
    if (data) setSelectedSpace(data);
  }, [data, setSelectedSpace]);

  const space = selectedSpace || data || null;

  useEffect(() => {
    setSelectedResourceId(null);
    setSelection(null);
  }, [slug, setSelectedResourceId]);

  const activeOffers = useMemo(() => {
    const offers = space?.offers || [];
    return offers.filter(isOfferActive);
  }, [space?.offers]);

  const hasActiveOffers = activeOffers.length > 0;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');

    const sync = () => {
      setIsDesktop(mq.matches);
      if (!mq.matches) {
        setMobileBookingOpen(false);
      }
    };

    sync();
    mq.addEventListener?.('change', sync);

    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = plansModalOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [plansModalOpen]);

  useEffect(() => {
    if (!space || !isDesktop) return;

    setDesktopPanel((prev) => {
      if (prev === 'booking') return prev;
      return hasActiveOffers ? 'offers' : 'sponsored';
    });
  }, [space?._id, isDesktop, hasActiveOffers]);

  useEffect(() => {
    const onScrollToAvailability = (e) => {
      const resourceId = e?.detail?.resourceId || null;

      if (resourceId) {
        setSelectedResourceId(resourceId);
        setBookingTarget({
          mode: 'resource',
          id: resourceId,
        });
      }

      setTimeout(() => {
        document.getElementById('availability-calendar')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 150);
    };

    const onResetAvailability = () => {
      setSelectedResourceId(null);
      setBookingTarget({
        mode: 'space',
        id: space?._id || null,
        spaceType: space?.spaceType || null,
      });
    };

    const onOpenBookingDrawer = () => {
      if (isDesktop) setDesktopPanel('booking');
      else setMobileBookingOpen(true);
    };

    window.addEventListener('space:scroll-to-availability', onScrollToAvailability);
    window.addEventListener('space:reset-availability', onResetAvailability);
    window.addEventListener('open-booking-drawer', onOpenBookingDrawer);

    return () => {
      window.removeEventListener('space:scroll-to-availability', onScrollToAvailability);
      window.removeEventListener('space:reset-availability', onResetAvailability);
      window.removeEventListener('open-booking-drawer', onOpenBookingDrawer);
    };
  }, [isDesktop, setSelectedResourceId, setBookingTarget, space]);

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
        mode: 'space',
        id: space._id,
        spaceType: space.spaceType,
      });
    }
  }, [space, bookingTarget, setBookingTarget]);

  const openPlansModal = () => {
    setPlansModalOpen(true);
  };

  const closePlansModal = () => {
    setPlansModalOpen(false);
  };

  const handlePlanSelected = () => {
    if (!space) return;

    setPlansModalOpen(false);
    setSelectedResourceId(null);
    setBookingTarget({
      mode: 'space',
      id: space._id,
      spaceType: space.spaceType,
    });

    if (isDesktop) setDesktopPanel('booking');
    else setMobileBookingOpen(true);

    setTimeout(() => {
      document.getElementById('availability-calendar')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 120);
  };

  const closeBooking = () => {
    if (isDesktop) {
      setDesktopPanel(hasActiveOffers ? 'offers' : 'sponsored');
    } else {
      setMobileBookingOpen(false);
    }
  };

  const closeOffers = () => {
    if (isDesktop) setDesktopPanel('sponsored');
  };

  const getDayName = (date) => date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  const getOperatingHoursForDate = (date) => {
    if (!space?.operatingHours || !date) {
      return { openingHour: 9, closingHour: 21 };
    }

    const dayName = getDayName(date);
    const dayConfig = space.operatingHours.find((d) => d.day === dayName);

    if (!dayConfig) {
      return { openingHour: 9, closingHour: 21 };
    }

    return {
      openingHour: Number(dayConfig.openTime?.split(':')?.[0] ?? 9),
      closingHour: Number(dayConfig.closeTime?.split(':')?.[0] ?? 21),
    };
  };

  const isDayClosed = (date) => {
    if (!space?.operatingHours || !date) return false;

    const dayName = getDayName(date);
    const dayConfig = space.operatingHours.find((d) => d.day === dayName);

    return Boolean(dayConfig && !dayConfig.isOpen);
  };

  const showDesktopBooking = isDesktop && desktopPanel === 'booking';
  const showDesktopOffers = isDesktop && desktopPanel === 'offers';
  const showDesktopSponsored = isDesktop && desktopPanel === 'sponsored';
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
            Explore bookable plans first
          </h3>

          <p className="mt-1 text-sm text-slate-600">
            The workspace page is a container only. Choose a pricing plan or a resource before
            continuing to booking.
          </p>
        </div>

        <button
          type="button"
          onClick={openPlansModal}
          className="inline-flex items-center justify-center gap-2 self-start rounded-2xl border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-orange-50"
        >
          <Ticket className="h-4 w-4" />
          View Plans
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative mx-auto max-w-9xl overflow-x-hidden px-4 py-8 md:px-6 lg:px-8">
      {viewMode === 'workspace' && (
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

              <div id="availability-calendar" ref={calendarRef} key={selectedResourceId || 'space'}>
                <AvailabilityCalendar
                  spaceId={space._id}
                  bookingTarget={bookingTarget}
                  getOperatingHoursForDate={getOperatingHoursForDate}
                  isDayClosed={isDayClosed}
                  onSelectionChange={handleSelectionChange}
                />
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

          {hasActiveOffers && (
            <BookingDrawer
              variant="desktop"
              open={showDesktopOffers}
              onClose={closeOffers}
              title="Offers"
              desktopWidth={300}
              closable={true}
            >
              <OffersDropdown offers={activeOffers} />
            </BookingDrawer>
          )}

          <BookingDrawer
            variant="desktop"
            open={showDesktopSponsored}
            onClose={() => {}}
            title="Sponsored"
            desktopWidth={260}
            closable={false}
          >
            <PlatformSponsored onViewPlans={openPlansModal} />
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

      {viewMode === 'stay' && (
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
              key={selectedResourceId || 'space'}
              spaceId={space._id}
              bookingTarget={bookingTarget}
              getOperatingHoursForDate={getOperatingHoursForDate}
              isDayClosed={isDayClosed}
              onSelectionChange={handleSelectionChange}
            />
          </div>

        

          <Shop />
          <ReviewsSection />
          <LocationMap />
        </div>
      )}

      {plansModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
          <div
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
            onClick={closePlansModal}
          />

          <div className="relative z-[71] max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/50 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-4 border-b border-orange-100 bg-gradient-to-r from-white via-orange-50 to-white px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
                  Pricing plans
                </p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">
                  Choose a plan before booking
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Space-level booking is disabled. Select a plan or book a resource to continue.
                </p>
              </div>

              <button
                type="button"
                onClick={closePlansModal}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-orange-100 bg-white text-slate-600 transition hover:bg-orange-50 hover:text-slate-900"
                aria-label="Close plans"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[calc(90vh-108px)] overflow-y-auto px-5 py-5 sm:px-6">
              <PricingTable onSelectPlan={handlePlanSelected} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
