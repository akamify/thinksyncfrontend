'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { CalendarClock, ChevronDown, MapPin, Users, X } from 'lucide-react';

import {
  createBookingDraft,
  fetchSpaceDetails,
  getBookingDraft,
  listBookingDrafts,
  updateBookingDraft,
} from '../../../lib/api';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useAuth } from '../../../context/AuthContext';
import {
  buildChargeBreakdown,
  getPlanPricingMap,
  normalizePlan,
  normalizePricing,
} from '../../../utils/booking';
import { buildContextualDetailBreadcrumbItems } from '../../../utils/breadcrumbs';
import { getSpaceVariant } from '../../../utils/workspaceExperience';
import {
  buildBookingDraftPayloadFromSelection,
  buildRestoredWorkspaceStateFromDraft,
  doesBookingStateBelongToWorkspace,
} from '../../../utils/bookingDraft';

import ImageGallery from './ImageGallery';
import SpaceOverview from './SpaceOverview';
import AmenitiesSection from './AmenitiesSection';
import PricingTable from './PricingTable';
import AvailabilityCalendar from './AvailabilityCalender';
import ReviewsSection from './ReviewSection';
import BookingCard from './BookingCard';
import LocationMap from './LocationMap';
import Resources from './Resources';
import AddonsSection from './AddonsSection';
import PricingPlanBtn from './PricingPlanBtn';
import Enquiry from './Enquiry';
import SeatingOptionsSection from './SeatingOptionsSection';
import TourBookingModal from './TourBookingModal';

import VirtualOfficePlansSection from './VirtualOfficePlansSection';
import VirtualOfficeAddress from "./VirtualOfficeAddress"
import DocumentsSample from "./DocumentsSample"

import ListingLeadPanel from '../../components/ListingLeadPanel';
import MarketplaceFaq from '../../components/MarketplaceFaq';

import AboutSection from './AboutSection';

import Breadcrumb from '../../../components/common/Breadcrumb';
import ListingHeroHeader from './ListingHeroHeader';




function getUIVisibility(space, { isWorkspaceEmployeeFlow = false } = {}) {
  const variant = getSpaceVariant(space);
  const isShortTerm = variant === 'coworking_short_term';

  return {
    resources: isShortTerm || isWorkspaceEmployeeFlow,
    calendar: isShortTerm || isWorkspaceEmployeeFlow,
    booking: isShortTerm || isWorkspaceEmployeeFlow,
    addons: isShortTerm || isWorkspaceEmployeeFlow,
    pricing: isShortTerm,
    offers: false,
    sponsored: false,
    leadLayout: !isWorkspaceEmployeeFlow && !isShortTerm,
    seatingOptions:
      !isWorkspaceEmployeeFlow &&
      ['coworking_long_term', 'private_office', 'managed_office'].includes(variant),
    virtualPlans: variant === 'virtual_office',
  };
}

function createBookingTarget(space, resourceId = null) {
  if (!space) return null;

  return {
    id: resourceId || space._id || null,

    resourceId: resourceId || null,

    // ✅ IMPORTANT FIX
    mode: resourceId ? 'resource' : 'space',

    spaceType: space.spaceType || null,
  };
}

function formatMoney(value) {
  return Number(Math.round(Number(value || 0))).toLocaleString('en-IN');
}

function getSpaceCityLabel(space) {
  return (
    space?.location?.cityName ||
    space?.address?.city?.name ||
    space?.city ||
    ''
  );
}

function getFaqListingMode(space, variant) {
  if (variant === 'coworking_short_term') return 'short-term';
  if (
    ['coworking_long_term', 'private_office', 'managed_office'].includes(variant)
  ) {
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

export default function ListingDetailsInteractive({ slug, fromRoute = '' }) {
  const router = useRouter();
  const {
    selectedSpace,
    setSelectedSpace,
    selectedResourceId,
    setSelectedResourceId,
    bookingTarget,
    setBookingTarget,
    baseItem,
    setBaseItem,
    setSelectedBooking,

    clearBaseItem,
    clearSelectedBooking,
    clearCart,
  } = useSpaceStore();

  const auth = useAuth() || {};
  const role = auth.role || null;
  const accountType = auth.accountType || null;
  const isEmployee = accountType === 'employee' || auth.isEmployee === true;

  const [selection, setSelection] = useState(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const [openEnquiry, setOpenEnquiry] = useState(false);
  const [enquiryAddon, setEnquiryAddon] = useState(null);
  const [tourBookingOpen, setTourBookingOpen] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [leadConsultant, setLeadConsultant] = useState(null);
  const [leadContext, setLeadContext] = useState(null);
  const [draftAutosaveId, setDraftAutosaveId] = useState('');

  const calendarRef = useRef(null);
  const draftVersionRef = useRef(0);
  const draftSaveTimerRef = useRef(null);
  const restoreAttemptKeyRef = useRef('');

  const addToCart = useSpaceStore((s) => s.addToCart);
  const cart = useSpaceStore((s) => s.cart);
  const currentSelectedBooking = useSpaceStore((s) => s.selectedBooking);
  const [addonSelection, setAddonSelection] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['space', slug],
    queryFn: () => fetchSpaceDetails(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (data) setSelectedSpace(data);
  }, [data, setSelectedSpace]);

  useEffect(() => {
    if (typeof window === 'undefined' || !slug) return;
    const storedDraftId = window.sessionStorage.getItem(`thinksync-listing-draft:${slug}`) || '';
    setDraftAutosaveId(storedDraftId);
  }, [slug]);

  const space = data || (selectedSpace?.slug === slug ? selectedSpace : null) || null;
  const spaceType = space?.spaceType || null;
  const variant = useMemo(() => getSpaceVariant(space || { spaceType }), [space, spaceType]);
  const isInternalWorkspaceFlow =
    isEmployee &&
    Boolean(space?.workspaceAccess?.hasInternalWorkspaceAccess) &&
    ['private_office', 'coworking_long_term'].includes(variant);
  const ui = useMemo(
    () => getUIVisibility(space, { isWorkspaceEmployeeFlow: isInternalWorkspaceFlow }),
    [isInternalWorkspaceFlow, space],
  );
  const isLeadLayout = ui.leadLayout;

 

  const clearWorkspaceBookingState = useCallback(
    ({ clearDraftReference = false } = {}) => {
      setSelection(null);
      setAddonSelection(null);
      setSelectedResourceId(null);
      setBookingTarget(null);
      setMobileSummaryOpen(false);
      clearBaseItem();
      clearSelectedBooking();
      clearCart();

      if (clearDraftReference && typeof window !== 'undefined') {
        window.sessionStorage.removeItem(`thinksync-listing-draft:${slug}`);
        setDraftAutosaveId('');
        draftVersionRef.current = 0;
      }
    },
    [
      clearBaseItem,
      clearCart,
      clearSelectedBooking,
      setBookingTarget,
      setSelectedResourceId,
      slug,
    ],
  );

  const hydrateWorkspaceFromDraft = useCallback(
    (draftDocument) => {
      if (!draftDocument || !space) return false;

      const restored = buildRestoredWorkspaceStateFromDraft(draftDocument, space);
      if (!restored) return false;

      clearWorkspaceBookingState();
      setBaseItem(restored.baseItem || null);
      restored.cart.forEach((item) => addToCart(item));
      setSelectedBooking(restored.selectedBooking || null);
      setSelection(restored.selection || null);
      setSelectedResourceId(restored.selectedResourceId || null);
      setBookingTarget(restored.bookingTarget || null);
      setMobileSummaryOpen(Boolean(restored.selection?.canBook));
      setDraftAutosaveId(String(draftDocument.id || draftDocument._id || ''));
      draftVersionRef.current = Number(draftDocument.version || 0);

      if (typeof window !== 'undefined' && (draftDocument.id || draftDocument._id)) {
        window.sessionStorage.setItem(
          `thinksync-listing-draft:${slug}`,
          String(draftDocument.id || draftDocument._id),
        );
      }

      return true;
    },
    [
      addToCart,
      clearWorkspaceBookingState,
      setBaseItem,
      setBookingTarget,
      setSelectedBooking,
      setSelectedResourceId,
      slug,
      space,
    ],
  );

  useEffect(() => {
    if (!space?._id) return;

    const workspaceId = String(space._id);
    const hasLocalBookingState = Boolean(
      baseItem || cart.length > 0 || currentSelectedBooking?.startDateTime,
    );
    const localStateMatchesWorkspace = doesBookingStateBelongToWorkspace({
      baseItem,
      selectedBooking: currentSelectedBooking,
      workspaceId,
    });

    if (hasLocalBookingState && !localStateMatchesWorkspace) {
      clearWorkspaceBookingState();
      return;
    }

    if (hasLocalBookingState && localStateMatchesWorkspace) {
      return;
    }

    const restoreKey = `${slug}:${workspaceId}:${draftAutosaveId || 'lookup'}`;
    if (restoreAttemptKeyRef.current === restoreKey) {
      return;
    }

    restoreAttemptKeyRef.current = restoreKey;
    let active = true;

    const resolveDraftForWorkspace = async () => {
      try {
        let candidateDraft = null;

        if (draftAutosaveId) {
          const direct = await getBookingDraft(draftAutosaveId);
          candidateDraft = direct?.data?.draft || null;
        }

        if (!candidateDraft) {
          const draftList = await listBookingDrafts({
            status: 'active',
            limit: 20,
          });
          candidateDraft =
            (draftList?.data?.drafts || []).find(
              (draftItem) => String(draftItem?.space?.spaceId || '') === workspaceId,
            ) || null;
        }

        if (!active || !candidateDraft) return;

        if (
          candidateDraft.status !== 'active' ||
          String(candidateDraft?.space?.spaceId || '') !== workspaceId
        ) {
          clearWorkspaceBookingState({ clearDraftReference: true });
          return;
        }

        hydrateWorkspaceFromDraft(candidateDraft);
      } catch {
        // best-effort restore; empty state is safer than crashing the details page
      }
    };

    resolveDraftForWorkspace();

    return () => {
      active = false;
    };
  }, [
    baseItem,
    cart.length,
    clearWorkspaceBookingState,
    currentSelectedBooking,
    draftAutosaveId,
    hydrateWorkspaceFromDraft,
    slug,
    space?._id,
  ]);

  useEffect(() => {
    const payload = buildBookingDraftPayloadFromSelection({
      selectedSpace: space,
      baseItem,
      cart,
      selectedBooking: currentSelectedBooking,
      sourceRoute:
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : '',
    });

    if (!payload?.space?.spaceId || !payload?.selection?.startDateTime || !payload?.selection?.endDateTime) {
      return undefined;
    }

    if (draftSaveTimerRef.current) {
      clearTimeout(draftSaveTimerRef.current);
    }

    draftSaveTimerRef.current = setTimeout(async () => {
      try {
        const result = draftAutosaveId
          ? await updateBookingDraft(draftAutosaveId, {
              ...payload,
              version: draftVersionRef.current || 0,
            })
          : await createBookingDraft(payload);

        const savedDraft = result?.data?.draft || null;
        if (!savedDraft?.id || typeof window === 'undefined') return;

        setDraftAutosaveId(savedDraft.id);
        draftVersionRef.current = Number(savedDraft.version || 0);
        window.sessionStorage.setItem(`thinksync-listing-draft:${slug}`, savedDraft.id);
      } catch (error) {
        if (error?.response?.status === 409) {
          const latestDraft = error?.response?.data?.data?.draft || null;
          if (latestDraft?.id && typeof window !== 'undefined') {
            setDraftAutosaveId(latestDraft.id);
            draftVersionRef.current = Number(latestDraft.version || 0);
            window.sessionStorage.setItem(`thinksync-listing-draft:${slug}`, latestDraft.id);
          }
        }
      }
    }, 800);

    return () => {
      if (draftSaveTimerRef.current) {
        clearTimeout(draftSaveTimerRef.current);
      }
    };
  }, [baseItem, cart, currentSelectedBooking, draftAutosaveId, slug, space]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');

    const sync = () => {
      setIsDesktop(mediaQuery.matches);
      if (mediaQuery.matches) setMobileSummaryOpen(false);
    };

    sync();
    mediaQuery.addEventListener?.('change', sync);

    return () => mediaQuery.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = plansModalOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [plansModalOpen]);

  const scrollToResources = () => {
    document.getElementById('resources-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const scrollToAvailability = () => {
    document.getElementById('availability-calendar')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  useEffect(() => {
    const onScrollToAvailability = (event) => {
      if (!ui.calendar) return;

      const resourceId = event?.detail?.resourceId || null;

      if (resourceId) {
        setSelectedResourceId(resourceId);
        setBookingTarget(createBookingTarget(space, resourceId));
      }

      setTimeout(() => {
        scrollToAvailability();
      }, 150);
    };

    const onResetAvailability = () => {
      if (!ui.calendar) return;

      setSelectedResourceId(null);
      setBookingTarget(createBookingTarget(space));
      setMobileSummaryOpen(false);
    };

    const onOpenBookingDrawer = () => {
      if (!ui.booking) return;

      if (!selectedResourceId) {
        scrollToResources();
        return;
      }

      if (!selection?.canBook) {
        scrollToAvailability();
      }
    };

    window.addEventListener('space:scroll-to-availability', onScrollToAvailability);
    window.addEventListener('space:reset-availability', onResetAvailability);
    window.addEventListener('open-booking-drawer', onOpenBookingDrawer);

    return () => {
      window.removeEventListener('space:scroll-to-availability', onScrollToAvailability);
      window.removeEventListener('space:reset-availability', onResetAvailability);
      window.removeEventListener('open-booking-drawer', onOpenBookingDrawer);
    };
  }, [
    isDesktop,
    selectedResourceId,
    selection?.canBook,
    setBookingTarget,
    setSelectedResourceId,
    space,
    ui.booking,
    ui.calendar,
  ]);

  const handleSelectionChange = (nextSelection) => {
    setSelection((previous) => {
      if (JSON.stringify(previous) === JSON.stringify(nextSelection)) return previous;
      return nextSelection;
    });
  };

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

  useEffect(() => {
    if (!space || bookingTarget || selectedResourceId) return;

    // initially no auto resource selection
    setBookingTarget(null);
  }, [bookingTarget, selectedResourceId, space]);

  const openPlansModal = () => {
    if (!canOpenPlans) return;
    setPlansModalOpen(true);
  };

  const closePlansModal = () => {
    setPlansModalOpen(false);
  };

  const handlePlanSelected = (plan, planItem) => {
    if (!space || !ui.booking) return;

    setPlansModalOpen(false);
    setSelectedResourceId(null);
    setAddonSelection(null);
    if (planItem) {
      setBaseItem(planItem);
    }
    clearSelectedBooking?.();
    setBookingTarget({
      id: space._id || null,
      resourceId: null,
      mode: 'plan',
      planId: plan?.id || planItem?.meta?.planId || null,
      planType: plan?.type || planItem?.type || planItem?.meta?.selectedPlan || null,
      spaceType: space.spaceType || null,
    });

    setTimeout(() => {
      scrollToAvailability();
    }, 120);
  };

  const handleShopAddonAdd = (addon) => {
    if (!addon) return;

    const item = {
      id: addon._id || addon.id || addon.title,
      source: "addon",
      name: addon.title,
      type: "shop",

      pricing: {
        daily: Number(addon.price || 0),
        hourly: Number(addon.price || 0),
        weekly: Number(addon.price || 0),
        monthly: Number(addon.price || 0),

        show: {
          hourly: true,
          daily: true,
          weekly: false,
          monthly: false,
        },
      },

      unitPrice: Number(addon.price || 0),
      qty: 1,
      meta: addon,
    };

    setBaseItem(item);

    // cart add
    addToCart(item);

    // booking card sync
    setSelectedResourceId(null);

    setBookingTarget({
      id: item.id,
      resourceId: item.id,
      spaceType: space?.spaceType || null,
      source: "addon",
    });

    setAddonSelection({
      canBook: true,
      bookingType: "addon",
      summaryLabel: addon.title,

      chargeLines: [
        {
          planType: "addon",
          units: 1,
          label: `Rs. ${Number(addon.price || 0).toLocaleString("en-IN")}`,
          unitPrice: Number(addon.price || 0),
        },
      ],

      selectedSlots: [],
      total: Number(addon.price || 0),
    });

    // mobile sticky
    setMobileSummaryOpen(true);

    // scroll booking
    setTimeout(() => {
      document
        ?.querySelector("#availability-calendar")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 120);
  };

  const getDayName = (date) => date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  const getOperatingHoursForDate = (date) => {
    if (!space?.operatingHours || !date) {
      return { openingHour: 9, closingHour: 21 };
    }

    const dayName = getDayName(date);
    const dayConfig = space.operatingHours.find((item) => item.day === dayName);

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
    const dayConfig = space.operatingHours.find((item) => item.day === dayName);

    return Boolean(dayConfig && !dayConfig.isOpen);
  };

  const bookingCard = useMemo(() => {
    if (!space || !ui.booking) return null;

    return (
      <BookingCard
        space={space}
        spaceName={space.name}
        basePrice={space.listingPrices?.daily || 500}
        selection={addonSelection || selection}
        submissionMode={isInternalWorkspaceFlow ? 'internal' : 'checkout'}
      />
    );
  }, [addonSelection, isInternalWorkspaceFlow, selection, space, ui.booking]);

  const activeResourceId =
    selectedResourceId ||
    selection?.resourceId ||
    bookingTarget?.resourceId ||
    baseItem?.id ||
    null;

  const hasSelectedResource = Boolean(activeResourceId);
  const hasBookableSelection = Boolean(selection?.canBook);

  const spacePricing = useMemo(() => {
    return getPlanPricingMap(space, space?.listingPrices?.daily || 500);
  }, [space]);

  const resourcePricing = useMemo(() => {
    return normalizePricing(
      baseItem?.pricing || baseItem?.meta?.pricing || baseItem?.meta?.prices,
      0
    );
  }, [baseItem]);

  const activePricing = useMemo(() => {
    const isResourceBooking = baseItem?.source === 'resource' && baseItem?.type !== 'food';
    return isResourceBooking ? resourcePricing : spacePricing;
  }, [baseItem?.source, baseItem?.type, resourcePricing, spacePricing]);

  const selectionSummary = useMemo(() => {
    if (!selection?.canBook || !Array.isArray(selection?.chargeLines)) return null;

    const normalizedLines = selection.chargeLines
      .map((line) => ({
        ...line,
        planType: normalizePlan(line?.planType),
        units: Math.max(0, Number(line?.units || 0)),
      }))
      .filter((line) => line.units > 0);

    if (!normalizedLines.length) return null;

    const breakdown = buildChargeBreakdown(activePricing, normalizedLines);

    return {
      lines: normalizedLines,
      subtotal: Number(breakdown?.subtotal || 0),
      gstAmount: Number(breakdown?.gstAmount || 0),
      total: Number(breakdown?.total || 0),
      summaryLabel: selection?.summaryLabel || 'Selected slot',
      bookingType: selection?.bookingType || null,
    };
  }, [activePricing, selection]);

  useEffect(() => {
    if (!selection?.canBook) {
      setSelectedBooking(null);
      return;
    }

    const selectedSlots = Array.isArray(selection?.selectedSlots) ? selection.selectedSlots : [];
    const firstSlot = selectedSlots[0] || null;
    const lastSlot = selectedSlots[selectedSlots.length - 1] || firstSlot;
    const bookingType = normalizePlan(selection?.bookingType || 'daily');

    setSelectedBooking({
      date: selection?.selectedDate
        ? new Date(selection.selectedDate).toISOString().slice(0, 10)
        : selection?.selectedDateKeys?.[0] || null,
      startTime: selection?.startDateTime
        ? new Date(selection.startDateTime).toTimeString().slice(0, 5)
        : firstSlot?.start
          ? new Date(firstSlot.start).toTimeString().slice(0, 5)
          : null,
      endTime: selection?.endDateTime
        ? new Date(selection.endDateTime).toTimeString().slice(0, 5)
        : lastSlot?.end
          ? new Date(lastSlot.end).toTimeString().slice(0, 5)
          : null,
      bookingType,
      durationCount: Number(selection.durationCount || 1),
      quantity: 1,
      resourceId: activeResourceId || null,
      spaceId: space?._id || null,
      startDateTime:
        selection?.startDateTime ||
        (firstSlot?.start ? new Date(firstSlot.start).toISOString() : null),
      endDateTime:
        selection?.endDateTime || (lastSlot?.end ? new Date(lastSlot.end).toISOString() : null),
      displayStart: selection?.displayStart || null,
      displayEnd: selection?.displayEnd || null,
      summaryLabel: selection?.summaryLabel || null,
      chargeLines: selection?.chargeLines || [],
      bookingSegments: selection?.bookingSegments || [],
      selectedDateKeys: selection?.selectedDateKeys || [],
      selectedSlots: selectedSlots.map((slot) => ({
        id: slot.id,
        label: slot.label,
        start: slot.start ? new Date(slot.start).toISOString() : null,
        end: slot.end ? new Date(slot.end).toISOString() : null,
      })),
    });
  }, [activeResourceId, selection, setSelectedBooking, space?._id]);

  const handleMobilePrimaryAction = () => {
    if (isLeadLayout) {
      openWorkspaceEnquiry();
      return;
    }

    if (!hasSelectedResource) {
      scrollToResources();
      return;
    }

    if (!hasBookableSelection) {
      scrollToAvailability();
      return;
    }

    if (isInternalWorkspaceFlow) {
      setMobileSummaryOpen(true);
      return;
    }

    router.push(draftAutosaveId ? `/checkout/${draftAutosaveId}` : '/checkout');
  };

  const mobileStickyState = useMemo(() => {
    if (!space) return null;

    if (isLeadLayout) {
      return {
        mode: 'enquiry',
        icon: Users,
      };
    }

    if (!ui.booking) return null;

    if (!hasSelectedResource) {
      return {
        mode: 'need-resource',
        icon: MapPin,
      };
    }

    if (!hasBookableSelection) {
      return {
        mode: 'need-timeslot',
        icon: CalendarClock,
      };
    }

    if (isInternalWorkspaceFlow) {
      return {
        mode: 'internal-ready',
        icon: Users,
      };
    }

    return {
      mode: 'ready',
      icon: CalendarClock,
    };
  }, [
    hasBookableSelection,
    hasSelectedResource,
    isInternalWorkspaceFlow,
    isLeadLayout,
    space,
    draftAutosaveId,
    ui.booking,
  ]);

  const showMobileStickyBar = !isDesktop && !isLeadLayout && Boolean(mobileStickyState);
  const showStickyBookingSummary =
    mobileStickyState?.mode === 'ready' || mobileStickyState?.mode === 'internal-ready';
  const mobilePrimaryLabel = isLeadLayout
    ? 'Get Best Price'
    : isInternalWorkspaceFlow && hasBookableSelection
      ? 'Review slot'
      : 'Book Now';

  useEffect(() => {
    if (!hasBookableSelection) setMobileSummaryOpen(false);
  }, [hasBookableSelection]);

  const canOpenPlans =
    ui.pricing && Array.isArray(space?.pricingPlans) && space.pricingPlans.length > 0;
  const breadcrumbItems = useMemo(
    () =>
      buildContextualDetailBreadcrumbItems({
        fromRoute,
        slug,
        spaceName: space?.name,
      }),
    [fromRoute, slug, space?.name]
  );

  if (isLoading && !space) return <p className="p-6">Loading...</p>;
  if (!space) return <p className="p-6">Space not found</p>;

  const faqCityLabel = getSpaceCityLabel(space);
  const faqListingMode = getFaqListingMode(space, variant);

  const workspaceEvaluationContent = (
    <div className="min-w-0 w-full space-y-5 sm:space-y-12 lg:space-y-12">
      <div className="space-y-0">
        {/* MOBILE IMAGE FIRST */}
        <div className="-mx-2 overflow-hidden sm:mx-0 lg:hidden">
          <ImageGallery space={space} spaceType={spaceType} role={role} variant={variant} />
        </div>

        {/* MOBILE BREADCRUMB */}
        <div className="px-2 pt-3 lg:hidden">
          <Breadcrumb items={breadcrumbItems} />
        </div>

        {/* MOBILE HEADER */}
        <div className="px-2 lg:hidden">
          <ListingHeroHeader space={space} />
        </div>

        {/* DESKTOP FLOW */}
        <div className="hidden lg:block">
          <Breadcrumb items={breadcrumbItems} />

          <ListingHeroHeader space={space} />

          <div className="mt-3">
            <ImageGallery space={space} spaceType={spaceType} role={role} variant={variant} />
          </div>
        </div>
      </div>

      <SpaceOverview space={space} spaceType={spaceType} role={role} variant={variant} />

      {canOpenPlans && <PricingPlanBtn openPlansModal={openPlansModal} />}

      {ui.virtualPlans && (
        <>
          <VirtualOfficeAddress space={space} />
          <DocumentsSample spaceName={space?.name} documents={space?.documents || []} />
          <VirtualOfficePlansSection space={space} onEnquire={openWorkspaceEnquiry} />

        </>
      )}

      {ui.seatingOptions && (
        <SeatingOptionsSection
          space={space}
          onEnquire={openWorkspaceEnquiry}
          actionLabel="Get Best Price"
        />
      )}

      <AmenitiesSection space={space} spaceType={spaceType} role={role} variant={variant} />

      {ui.resources && (
        <div id="resources-section">
          <Resources space={space} spaceType={spaceType} role={role} variant={variant} />
        </div>
      )}

      {ui.calendar && (
        <div id="availability-calendar" ref={calendarRef} key={selectedResourceId || 'space'}>
          <AvailabilityCalendar
            spaceId={space._id}
            bookingTarget={bookingTarget}
            initialSelection={selection}
            getOperatingHoursForDate={getOperatingHoursForDate}
            isDayClosed={isDayClosed}
            onSelectionChange={handleSelectionChange}
            spaceType={spaceType}
            role={role}
          />
        </div>
      )}

      {ui.addons && (
        <div id="addons-section">
          <AddonsSection
            space={space}
            spaceType={spaceType}
            role={role}
            variant={variant}
            onEnquire={openAddonEnquiry}
            onShopAdd={handleShopAddonAdd}
          />
        </div>
      )}

      <AboutSection space={space} />

      <LocationMap space={space} spaceType={spaceType} role={role} variant={variant} />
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
              Browse marketplace guides, compare nearby options, and connect with workspace consultants
              before finalizing tours or commercial terms.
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
              href={faqCityLabel ? `/consultants/${String(faqCityLabel).toLowerCase().replace(/\s+/g, '-')}` : '/consultants'}
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              View city consultants
            </Link>
          </div>
        </div>
      </section>
    </div>
  );

  const desktopSidebar = isLeadLayout ? (
    <ListingLeadPanel
      space={space}
      pageType="listing_details"
      showTourAction
      onConsultantResolved={handleConsultantResolved}
      onPrimaryAction={openWorkspaceEnquiry}
      onSecondaryAction={() => setTourBookingOpen(true)}
    />
  ) : (
    bookingCard
  );

  const mobileSidebar = isLeadLayout ? (
    <ListingLeadPanel
      space={space}
      pageType="listing_details"
      showTourAction
      onConsultantResolved={handleConsultantResolved}
      onPrimaryAction={openWorkspaceEnquiry}
      onSecondaryAction={() => setTourBookingOpen(true)}
    />
  ) : (
    bookingCard
  );

  return (
    <div
      className={[
        'relative mx-auto w-full max-w-screen-2xl px-4 pb-10 pt-2 lg:px-8 xl:pb-14',
        showMobileStickyBar ? 'pb-28' : '',
      ].join(' ')}
    >
      <div className="space-y-8 xl:space-y-10">
        <div
          className={
            desktopSidebar
              ? 'grid gap-5 xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start'
              : ''
          }
        >
          <section className="min-w-0 self-start">{workspaceEvaluationContent}</section>

          {desktopSidebar ? (
            <aside className="relative hidden h-fit self-start xl:sticky xl:top-[132px] xl:block">
              {desktopSidebar}
            </aside>
          ) : null}
        </div>

        {mobileSidebar ? (
          <div className="xl:hidden">
            {mobileSidebar}
          </div>
        ) : null}

        <div className="pt-2">{postContentSections}</div>
      </div>

      {showMobileStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-[80] lg:hidden">
          <div className="w-full border-t border-slate-200 bg-white shadow-[0_-16px_50px_rgba(15,23,42,0.16)]">
            <div className="px-3 pb-[calc(env(safe-area-inset-bottom)+0.55rem)] pt-3">
              <div className="rounded-t-[22px] border border-b-0 border-slate-200 bg-white px-3 pb-3 pt-3 shadow-[0_-8px_30px_rgba(15,23,42,0.06)]">
                {!showStickyBookingSummary && (
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md">
                      {(() => {
                        const Icon = mobileStickyState.icon || CalendarClock;
                        return <Icon className="h-4 w-4" />;
                      })()}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-purple-600">
                        {mobileStickyState?.mode === 'enquiry'
                          ? 'Workspace support'
                          : 'Booking available'}
                      </p>

                      {mobileStickyState?.mode === 'enquiry' ? (
                        <p className="mt-1 text-[12px] font-medium leading-5 text-slate-700">
                          Talk to our team for pricing, tours, and space planning support.
                        </p>
                      ) : mobileStickyState?.mode === 'need-resource' ? (
                        <p className="mt-1 text-[12px] font-medium leading-5 text-slate-700">
                          Please select a resource to get price
                        </p>
                      ) : (
                        <p className="mt-1 text-[12px] font-medium leading-5 text-slate-700">
                          Please select a time slot
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {showStickyBookingSummary && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMobileSummaryOpen((value) => !value)}
                      className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
                      aria-label="Toggle booking summary"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${mobileSummaryOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    <div className="flex items-center gap-3 pr-10">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-md">
                        <CalendarClock className="h-4 w-4" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-purple-600">
                          {isInternalWorkspaceFlow ? 'Internal selection' : 'Total price'}
                        </p>
                        <p className="mt-1 text-[15px] font-bold leading-none text-slate-900">
                          {isInternalWorkspaceFlow
                            ? selectionSummary?.summaryLabel || 'Selected slot ready'
                            : `Rs. ${formatMoney(selectionSummary?.total || 0)}`}
                        </p>
                      </div>
                    </div>

                    {mobileSummaryOpen && (
                      <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                        <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                          {(selectionSummary?.lines || []).map((line, index) => (
                            <div
                              key={`${line.planType}-${index}`}
                              className="flex items-center justify-between gap-3 text-[12px]"
                            >
                              <span className="truncate text-slate-600">
                                {line.units} {line.planType}
                              </span>
                              <span className="shrink-0 font-semibold text-slate-900">
                                {line.label || `Rs. ${formatMoney(line.unitPrice || 0)}`}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm">
                          <span className="text-[12px] font-medium text-slate-600">
                            {isInternalWorkspaceFlow ? 'Selected' : 'Total'}
                          </span>
                          <span className="text-[15px] font-bold text-slate-900">
                            {isInternalWorkspaceFlow
                              ? selectionSummary?.summaryLabel || 'Selected slot'
                              : `Rs. ${formatMoney(selectionSummary?.total || 0)}`}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={[
                    'mt-3 flex gap-2',
                    showStickyBookingSummary ? 'items-stretch' : 'items-center',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={handleMobilePrimaryAction}
                    className="flex-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-95 active:scale-[0.99]"
                  >
                    {mobilePrimaryLabel}
                  </button>

                  {canOpenPlans && !isLeadLayout && (
                    <button
                      type="button"
                      onClick={openPlansModal}
                      className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      View Plans
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {plansModalOpen && canOpenPlans && (
        <div className="fixed inset-0 z-[9999] grid place-items-center overflow-y-auto p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md"
            onClick={closePlansModal}
          />

          <div className="relative z-[10000] my-auto max-h-[calc(100dvh-32px)] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/60 bg-white shadow-[0_28px_90px_rgba(15,23,42,0.32)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-600">
                  Pricing plans
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  Choose a plan before booking
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Select an available pricing plan before continuing with this booking flow.
                </p>
              </div>

              <button
                type="button"
                onClick={closePlansModal}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                aria-label="Close plans"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[calc(100dvh-128px)] overflow-y-auto px-4 py-4 sm:px-5">
              <PricingTable onSelectPlan={handlePlanSelected} />
            </div>
          </div>
        </div>
      )}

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
