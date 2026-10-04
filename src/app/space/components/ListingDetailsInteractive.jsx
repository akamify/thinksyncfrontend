'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../context/AuthContext';
import { fetchSpaceDetails, getBookingDraft } from '../../../lib/api';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useWorkingDraftStore } from '../../../store/useWorkingDraftStore';
import { buildContextualDetailBreadcrumbItems } from '../../../utils/breadcrumbs';
import { getSpaceVariant } from '../../../utils/workspaceExperience';

import ImageGallery from './ImageGallery';
import SpaceOverview from './SpaceOverview';
import AmenitiesSection from './AmenitiesSection';
import ReviewsSection from './ReviewSection';
import BookingCard from './BookingCard';
import DirectBookingCalendarSection from './DirectBookingCalendarSection';
import LocationMap from './LocationMap';
import Resources from './Resources';
import AddonsSection from './AddonsSection';
import Enquiry from './Enquiry';
import SeatingOptionsSection from './SeatingOptionsSection';
import TourBookingModal from './TourBookingModal';
import VirtualOfficePlansSection from './VirtualOfficePlansSection';
import VirtualOfficeAddress from './VirtualOfficeAddress';
import DocumentsSample from './DocumentsSample';
import ListingLeadPanel from '../../components/ListingLeadPanel';
import MarketplaceFaq from '../../components/MarketplaceFaq';
import AboutSection from './AboutSection';
import Breadcrumb from '../../../components/common/Breadcrumb';
import ListingHeroHeader from './ListingHeroHeader';
import ListingDetailsSkeleton from './ListingDetailsSkeleton';

function getUIVisibility(space, { isWorkspaceEmployeeFlow = false } = {}) {
  const variant = getSpaceVariant(space);
  const isShortTerm = variant === 'coworking_short_term';

  return {
    resources: isShortTerm || isWorkspaceEmployeeFlow,
    calendar: false,
    booking: isShortTerm || isWorkspaceEmployeeFlow,
    addons: isShortTerm || isWorkspaceEmployeeFlow,
    pricing: false,
    offers: false,
    sponsored: false,
    leadLayout: !isWorkspaceEmployeeFlow && !isShortTerm,
    seatingOptions:
      !isWorkspaceEmployeeFlow &&
      ['coworking_long_term', 'private_office', 'managed_office'].includes(variant),
    virtualPlans: variant === 'virtual_office',
  };
}

function getSpaceCityLabel(space) {
  return space?.location?.cityName || space?.address?.city?.name || space?.city || '';
}

function getFaqListingMode(space, variant) {
  if (variant === 'coworking_short_term') return 'short-term';
  if (['coworking_long_term', 'private_office', 'managed_office'].includes(variant)) {
    return 'long-term';
  }
  if (space?.listingModes?.longTerm && !space?.listingModes?.shortTerm) {
    return 'long-term';
  }
  if (space?.listingModes?.shortTerm && !space?.listingModes?.longTerm) {
    return 'short-term';
  }
  return '';
}

export default function ListingDetailsInteractive({ slug, fromRoute = '', recoverBundleId = '', recoverResourceId = '' }) {
  const { data, isError, isLoading } = useQuery({
    queryKey: ['space', slug],
    queryFn: () => fetchSpaceDetails(slug),
    enabled: !!slug,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  const setSelectedSpace = useSpaceStore((state) => state.setSelectedSpace);
  const clearIfDifferentSpace = useWorkingDraftStore((state) => state.clearIfDifferentSpace);
  const hydrateFromBundle = useWorkingDraftStore((state) => state.hydrateFromBundle);
  const selectedResource = useWorkingDraftStore((state) => state.resource);
  const selectedAddons = useWorkingDraftStore((state) => state.addons);
  const availabilitySelection = useWorkingDraftStore((state) => state.availabilitySelection);
  const addShopAddon = useWorkingDraftStore((state) => state.addShopAddon);
  const setShopAddonQuantity = useWorkingDraftStore((state) => state.setShopAddonQuantity);

  const auth = useAuth() || {};
  const role = auth.role || null;
  const accountType = auth.accountType || null;
  const isEmployee = accountType === 'employee' || auth.isEmployee === true;

  const [openEnquiry, setOpenEnquiry] = useState(false);
  const [enquiryAddon, setEnquiryAddon] = useState(null);
  const [tourBookingOpen, setTourBookingOpen] = useState(false);
  const [leadConsultant, setLeadConsultant] = useState(null);
  const [leadContext, setLeadContext] = useState(null);
  const recoveryHydratedRef = useRef(false);

  useEffect(() => {
    if (data) {
      setSelectedSpace(data);
    }
  }, [data, setSelectedSpace]);

  const recoveryDraftQuery = useQuery({
    queryKey: ['booking-draft-recovery', recoverBundleId],
    queryFn: () => getBookingDraft(recoverBundleId),
    enabled: Boolean(recoverBundleId),
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const space = data || null;
  const spaceType = space?.spaceType || null;
  const variant = useMemo(() => getSpaceVariant(space || { spaceType }), [space, spaceType]);
  const hasInternalWorkspaceAccess =
    Boolean(space?.workspaceAccess?.hasInternalWorkspaceAccess) ||
    Boolean(auth?.workspaceAccess?.hasInternalWorkspaceAccess);
  const isInternalWorkspaceFlow =
    isEmployee &&
    hasInternalWorkspaceAccess &&
    ['private_office', 'coworking_long_term', 'managed_office'].includes(variant);
  const ui = useMemo(
    () => getUIVisibility(space, { isWorkspaceEmployeeFlow: isInternalWorkspaceFlow }),
    [isInternalWorkspaceFlow, space]
  );
  const isLeadLayout = ui.leadLayout;

  useEffect(() => {
    if (space?._id) {
      clearIfDifferentSpace(space._id);
    }
  }, [clearIfDifferentSpace, space?._id]);

  useEffect(() => {
    recoveryHydratedRef.current = false;
  }, [recoverBundleId]);

  useEffect(() => {
    const recoveredDraft = recoveryDraftQuery?.data?.data?.draft || null;
    if (!recoverBundleId || !space?._id || !recoveredDraft || recoveryHydratedRef.current) {
      return;
    }

    if (String(recoveredDraft?.space?.spaceId || '') !== String(space._id || '')) {
      return;
    }

    hydrateFromBundle({ bundle: recoveredDraft, space });
    recoveryHydratedRef.current = true;

    const focusQuery =
      recoverResourceId ||
      recoveredDraft?.resources?.[0]?.resourceId ||
      recoveredDraft?.selection?.primaryItem?.id ||
      '';

    window.setTimeout(() => {
      if (focusQuery) {
        window.dispatchEvent(
          new CustomEvent('space:focus-resource', {
            detail: { query: String(focusQuery) },
          })
        );
      }

      const availabilitySection = document.getElementById('availability-section');
      availabilitySection?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 180);
  }, [
    hydrateFromBundle,
    recoverBundleId,
    recoverResourceId,
    recoveryDraftQuery?.data,
    space,
  ]);

  const handleConsultantResolved = useCallback((consultant, context) => {
    setLeadConsultant(consultant || null);
    setLeadContext(context || null);
  }, []);

  const openWorkspaceEnquiry = useCallback(() => {
    setEnquiryAddon(null);
    setOpenEnquiry(true);
  }, []);

  const openAddonEnquiry = useCallback((addon) => {
    setEnquiryAddon(addon || null);
    setOpenEnquiry(true);
  }, []);

  const breadcrumbItems = useMemo(
    () =>
      buildContextualDetailBreadcrumbItems({
        fromRoute,
        slug,
        spaceName: space?.name,
      }),
    [fromRoute, slug, space?.name]
  );

  if (!slug) return <p className="p-6">Space not found</p>;
  if (isLoading || (!data && !isError)) return <ListingDetailsSkeleton />;
  if (isError || !space) return <p className="p-6">Space not found</p>;

  const faqCityLabel = getSpaceCityLabel(space);
  const faqListingMode = getFaqListingMode(space, variant);
  const selectedAddonIds = selectedAddons.map((addon) => addon.id);
  const hasEmployeeAddonOnlySelection =
    isInternalWorkspaceFlow && !selectedResource && selectedAddons.length > 0;
  const selectedAddonQuantities = Object.fromEntries(
    selectedAddons.map((addon) => [String(addon.id), Number(addon.qty || 1)])
  );

  const listingHeroContent = (
    <div className="space-y-0">
      <div className="-mx-2 overflow-hidden sm:mx-0 lg:hidden">
        <ImageGallery
          space={space}
          spaceType={spaceType}
          role={role}
          variant={variant}
          useCompactGallery={isInternalWorkspaceFlow}
        />
      </div>

      <div className="px-2 pt-3 lg:hidden">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <div className="px-2 lg:hidden">
        <ListingHeroHeader space={space} />
      </div>

      <div className="hidden lg:block">
        <Breadcrumb items={breadcrumbItems} />
        <ListingHeroHeader space={space} />

        <div className="mt-3">
          <ImageGallery
            space={space}
            spaceType={spaceType}
            role={role}
            variant={variant}
            useCompactGallery={isInternalWorkspaceFlow}
          />
        </div>
      </div>
    </div>
  );

  const bookingSidebar = ui.booking ? (
    <div className="space-y-4">
      <BookingCard space={space} spaceName={space.name} />

      <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Cart-ready flow
        </p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Reserve directly from this page after selecting availability, or save the current bundle
          to cart for later review.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {selectedResource ? (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              Resource selected
            </span>
          ) : null}
          {selectedResource ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              Direct reserve enabled
            </span>
          ) : null}
          {selectedAddons.length > 0 ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              {selectedAddons.length} add-on{selectedAddons.length === 1 ? '' : 's'}
            </span>
          ) : null}
        </div>
      </section>
    </div>
  ) : null;

  const marketplaceSections =
    ui.resources || ui.addons || ui.booking ? (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
        <div className="min-w-0 space-y-6">
          {ui.resources ? (
            <section
              id="resources-section"
              className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <Resources space={space} spaceType={spaceType} role={role} variant={variant} />
            </section>
          ) : null}

          {ui.booking && (selectedResource || hasEmployeeAddonOnlySelection) ? (
            <section
              id="availability-section"
              className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <DirectBookingCalendarSection
                space={space}
                resource={selectedResource}
                bookingTargetOverride={
                  hasEmployeeAddonOnlySelection
                    ? {
                        id: 'employee-addon-only',
                        resourceId: 'employee-addon-only',
                        mode: 'addon_only',
                        name: 'Employee add-on order',
                        spaceType: space?.spaceType || null,
                      }
                    : null
                }
              />
            </section>
          ) : null}

          {ui.booking ? (
            <section className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm xl:hidden sm:p-5">
              <BookingCard space={space} spaceName={space.name} />
            </section>
          ) : null}

          {ui.addons ? (
            <section
              id="addons-section"
              className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <AddonsSection
                space={space}
                spaceType={spaceType}
                role={role}
                variant={variant}
                onEnquire={openAddonEnquiry}
                onShopAdd={(addon) =>
                  addShopAddon(addon, {
                    allowWithoutResource: isInternalWorkspaceFlow && !selectedResource,
                  })
                }
                onShopIncrease={(addon) =>
                  addShopAddon(addon, {
                    allowWithoutResource: isInternalWorkspaceFlow && !selectedResource,
                  })
                }
                onShopDecrease={(addon) =>
                  setShopAddonQuantity(
                    addon,
                    Math.max(0, Number(selectedAddonQuantities[String(addon?._id || addon?.id || '')] || 0) - 1)
                  )
                }
                selectedResource={selectedResource}
                selectedAddonIds={selectedAddonIds}
                selectedAddonQuantities={selectedAddonQuantities}
                allowAddonWithoutResource={isInternalWorkspaceFlow}
                hasActiveAddonOnlySelection={hasEmployeeAddonOnlySelection}
                availabilityReady={Boolean(availabilitySelection?.canBook)}
              />
            </section>
          ) : null}
        </div>

        {bookingSidebar ? (
          <aside className="relative hidden xl:block xl:sticky xl:top-[132px]">
            {bookingSidebar}
          </aside>
        ) : null}
      </div>
    ) : null;

  const workspaceEvaluationContent = (
    <div className="min-w-0 w-full space-y-6 sm:space-y-8 xl:space-y-10">
      {listingHeroContent}

      <SpaceOverview space={space} spaceType={spaceType} role={role} variant={variant} />

      {ui.virtualPlans ? (
        <>
          <VirtualOfficeAddress space={space} />
          <DocumentsSample spaceName={space?.name} documents={space?.documents || []} />
          <VirtualOfficePlansSection space={space} onEnquire={openWorkspaceEnquiry} />
        </>
      ) : null}

      {ui.seatingOptions ? (
        <SeatingOptionsSection
          space={space}
          onEnquire={openWorkspaceEnquiry}
          actionLabel="Get Best Price"
        />
      ) : null}

      {marketplaceSections}

      <div className="space-y-6">
        <AmenitiesSection space={space} spaceType={spaceType} role={role} variant={variant} />
        <AboutSection space={space} />
        <LocationMap space={space} spaceType={spaceType} role={role} variant={variant} />
      </div>
    </div>
  );

  const postContentSections = (
    <div className="space-y-5 sm:space-y-10">
      <ReviewsSection space={space} spaceType={spaceType} role={role} variant={variant} />

      <MarketplaceFaq
        cityLabel={faqCityLabel}
        spaceType={space?.spaceType || variant}
        listingMode={faqListingMode}
      />

      <section className="rounded-[30px] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-orange-50 px-6 py-8 shadow-sm sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
              More to explore
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Continue your workspace research with city guides and consultant support
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Browse marketplace guides, compare nearby options, and connect with workspace
              consultants before finalizing tours or commercial terms.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/blogs"
              className="inline-flex h-11 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
            >
              Read blogs and guides
            </Link>
            <Link
              href={
                faqCityLabel
                  ? `/consultants/${String(faqCityLabel).toLowerCase().replace(/\s+/g, '-')}`
                  : '/consultants'
              }
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              View city consultants
            </Link>
          </div>
        </div>
      </section>
    </div>
  );

  const leadSidebar = (
    <ListingLeadPanel
      space={space}
      pageType="listing_details"
      showTourAction
      onConsultantResolved={handleConsultantResolved}
      onPrimaryAction={openWorkspaceEnquiry}
      onSecondaryAction={() => setTourBookingOpen(true)}
    />
  );

  return (
    <div className="relative mx-auto w-full max-w-screen-2xl px-4 pb-10 pt-2 lg:px-8 xl:pb-14">
      <div className="space-y-8 xl:space-y-10">
        <div
          className={
            isLeadLayout
              ? 'grid gap-5 xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start'
              : ''
          }
        >
          <section className="min-w-0 self-start">{workspaceEvaluationContent}</section>

          {isLeadLayout ? (
            <aside className="relative hidden h-fit self-start xl:sticky xl:top-[132px] xl:block">
              {leadSidebar}
            </aside>
          ) : null}
        </div>

        {isLeadLayout ? <div className="xl:hidden">{leadSidebar}</div> : null}

        <div className="pt-2">{postContentSections}</div>
      </div>

      <Enquiry
        open={openEnquiry}
        onClose={() => {
          setOpenEnquiry(false);
          setEnquiryAddon(null);
        }}
        spaceId={space?._id}
        space={space}
        consultant={leadConsultant}
        addon={enquiryAddon}
        context={leadContext}
        pageType="listing_details"
      />
      <TourBookingModal
        open={tourBookingOpen}
        onClose={() => setTourBookingOpen(false)}
        space={space}
      />
    </div>
  );
}
