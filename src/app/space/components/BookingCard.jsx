'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { createInternalWorkspaceBooking } from '../../../lib/api';
import {
  buildChargeBreakdown,
  createBookingSignature,
  getPlanIdForSpace,
  getPlanPricingMap,
  getPlanQuantityLabel,
  getPlanUnitLabel,
  normalizePlan,
  normalizePricing,
} from '../../../utils/booking';

const GST_RATE = 0.18;

const getSlugFromUrl = () => {
  try {
    if (typeof window === 'undefined') return null;

    const searchParams = new URLSearchParams(window.location.search);
    const qSlug = searchParams.get('slug') || searchParams.get('id');
    if (qSlug) return qSlug;

    const parts = window.location.pathname.split('/').filter(Boolean);
    return parts.length ? parts[parts.length - 1] : null;
  } catch {
    return null;
  }
};

const fetchSpaceBySlug = async (slug) => {
  if (!slug) return null;
  const res = await axios.get(`/api/space/${slug}`);
  return res.data?.data || null;
};

const humanizeLabel = (value) => {
  if (value == null) return '';
  const text = String(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const getItemKey = (item) =>
  `${String(item?.source || 'resource')}:${String(item?.id || item?._id || item?.name || '')}`;

const formatMoney = (value) => Number(Math.round(Number(value || 0))).toLocaleString('en-IN');

const getPlanValidityWindow = (selection, planType, firstSlot = null, lastSlot = null) => {
  const selectedDates = Array.isArray(selection?.selectedDates)
    ? selection.selectedDates
        .map((date) => new Date(date))
        .filter((date) => !Number.isNaN(date.getTime()))
        .sort((a, b) => a.getTime() - b.getTime())
    : [];

  const startSource =
    selectedDates[0] ||
    selection?.startDateTime ||
    selection?.selectedDate ||
    firstSlot?.start ||
    null;

  if (!startSource) return null;

  const start = new Date(startSource);
  if (Number.isNaN(start.getTime())) return null;
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  const type = normalizePlan(planType);

  if ((type === 'weekly' || type === 'monthly') && selectedDates.length > 0) {
    const lastSelectedDate = selectedDates[selectedDates.length - 1];
    end.setFullYear(lastSelectedDate.getFullYear(), lastSelectedDate.getMonth(), lastSelectedDate.getDate());
  } else if (type === 'weekly') {
    end.setDate(end.getDate() + 6);
  } else if (type === 'monthly') {
    end.setMonth(end.getMonth() + 1);
    end.setDate(end.getDate() - 1);
  }

  end.setHours(23, 59, 59, 999);

  return {
    start,
    end,
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    displayStart: start.toLocaleString('en-IN'),
    displayEnd: end.toLocaleString('en-IN'),
  };
};

const getDisplayUnitLabel = (planType) => {
  const key = normalizePlan(planType);
  if (key === 'hourly') return 'hour';
  if (key === 'weekly') return 'week';
  if (key === 'monthly') return 'month';
  return 'day';
};

const buildSelectionBreakdown = (chargeLines = [], pricing = {}) => {
  const normalizedLines = (Array.isArray(chargeLines) ? chargeLines : [])
    .map((line) => {
      const units = Math.max(0, Number(line?.units || 0));
      const key = normalizePlan(line?.planType);
      const unitPrice = Number(pricing?.[key] ?? line?.unitPrice ?? 0);
      const total = Math.round(unitPrice * units);

      return {
        ...line,
        planType: key,
        units,
        unitPrice,
        total,
      };
    })
    .filter((line) => line.units > 0);

  const subtotal = normalizedLines.reduce((sum, line) => sum + Number(line.total || 0), 0);
  const gstAmount = Math.round(subtotal * GST_RATE);
  const total = subtotal + gstAmount;

  return {
    lines: normalizedLines,
    subtotal,
    gstAmount,
    total,
  };
};

export default function BookingCard({
  spaceName: propSpaceName,
  basePrice: propBasePrice = 150,
  selection = null,
  submissionMode = 'checkout',
  className = '',
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(null);

  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const cart = useSpaceStore((s) => s.cart);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const removeFromCart = useSpaceStore((s) => s.removeFromCart);
  const baseItem = useSpaceStore((s) => s.baseItem);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const clearSelectedBooking = useSpaceStore((s) => s.clearSelectedBooking);
  const setSelectedBooking = useSpaceStore((s) => s.setSelectedBooking);
  const clearBaseItem = useSpaceStore((s) => s.clearBaseItem);
  const clearCart = useSpaceStore((s) => s.clearCart);

  const [selectedPlan, setSelectedPlan] = useState('daily');
  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [addonsOpen, setAddonsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setSlug(getSlugFromUrl());
  }, []);

  const { data: fetchedSpace } = useQuery({
    queryKey: ['space', slug],
    queryFn: ({ queryKey }) => fetchSpaceBySlug(queryKey[1]),
    enabled: !selectedSpace && Boolean(slug),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (fetchedSpace && !selectedSpace) {
      setSelectedSpace(fetchedSpace);
    }
  }, [fetchedSpace, selectedSpace, setSelectedSpace]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAddonsOpen(false);
      }
    };

    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const space = selectedSpace || fetchedSpace || null;

  const isHourlyMode = selection?.mode === 'Time Slots';
  const isRangeMode = selection?.mode === 'Date Range';

  const isPlanBooking = baseItem?.source === 'plan';
  const isResourceBooking = baseItem?.source === 'resource' && baseItem?.type !== 'food';

  const spacePricing = useMemo(() => {
    return getPlanPricingMap(space, propBasePrice);
  }, [space, propBasePrice]);

  const resourcePricing = useMemo(() => {
    return normalizePricing(
      baseItem?.pricing || baseItem?.meta?.pricing || baseItem?.meta?.prices,
      0
    );
  }, [baseItem]);

  const activePrimaryPricing = isResourceBooking || isPlanBooking ? resourcePricing : spacePricing;

  const getPlanId = (planType) => getPlanIdForSpace(space, planType);

  const getItemPricing = useCallback((item) => {
    return normalizePricing(item?.pricing || item?.meta?.pricing || item?.meta?.prices, 0);
  }, []);

  const getItemPlanPrice = useCallback(
    (item, planKey) => {
      if (!item) return 0;

      const source = String(item?.source || "").toLowerCase();
      const itemType = String(item?.type || "").toLowerCase();

      // addons + shop items direct pricing
      if (
        source === "addon" ||
        itemType === "shop" ||
        itemType === "food"
      ) {
        return Number(
          item?.unitPrice ||
          item?.price ||
          item?.meta?.price ||
          0
        );
      }

      const p = getItemPricing(item);

      if (planKey in p) {
        return Number(p[planKey] || 0);
      }

      return Number(item?.unitPrice || 0);
    },
    [getItemPricing]
  );

  const currentPlanKey = useMemo(() => {
    if (isPlanBooking) {
      return normalizePlan(
        baseItem?.meta?.selectedPlan ||
        baseItem?.meta?.bookingType ||
        baseItem?.type ||
        selectedPlan
      );
    }

    return normalizePlan(
      selection?.bookingType ||
      baseItem?.meta?.selectedPlan ||
      baseItem?.meta?.type ||
      baseItem?.type ||
      selectedPlan
    );
  }, [
    baseItem?.meta?.selectedPlan,
    baseItem?.meta?.bookingType,
    baseItem?.meta?.type,
    baseItem?.type,
    isPlanBooking,
    selectedPlan,
    selection?.bookingType,
  ]);

  const headerTitle = useMemo(() => {
    if (isPlanBooking) {
      return humanizeLabel(baseItem?.name || baseItem?.meta?.planName || 'Membership Plan');
    }

    if (isResourceBooking) {
      return humanizeLabel(baseItem?.name || baseItem?.type || 'Resource');
    }

    return humanizeLabel(space?.spaceType || propSpaceName || 'Workspace');
  }, [
    isPlanBooking,
    isResourceBooking,
    baseItem,
    propSpaceName,
    space?.spaceType,
  ]);

  const headerSubtitle = useMemo(() => {
    if (isResourceBooking) {
      const raw = baseItem?.type || baseItem?.meta?.type || '';
      const text = humanizeLabel(raw);
      return text && text !== headerTitle ? text : '';
    }
    return '';
  }, [isResourceBooking, baseItem, headerTitle]);

  useEffect(() => {
    if (baseItem?.meta?.selectedPlan) {
      setSelectedPlan(normalizePlan(baseItem.meta.selectedPlan));
    }
  }, [baseItem?.meta?.selectedPlan]);

  useEffect(() => {
    if (!isPlanBooking && selection?.bookingType) {
      setSelectedPlan(normalizePlan(selection.bookingType));
    }
  }, [isPlanBooking, selection?.bookingType]);

  const primaryUnitPrice = useMemo(() => {
    if (baseItem) {
      return getItemPlanPrice(
        {
          ...baseItem,
          pricing: baseItem?.pricing || activePrimaryPricing,
        },
        currentPlanKey
      );
    }

    return Number(activePrimaryPricing[currentPlanKey] || 0);
  }, [activePrimaryPricing, baseItem, currentPlanKey, getItemPlanPrice]);

  const baseKey = baseItem ? getItemKey(baseItem) : null;

  const addonItems = useMemo(() => {
    if (isPlanBooking) return [];

    return (Array.isArray(cart) ? cart : []).filter((c) => {
      const source = String(c?.source || "").toLowerCase();

      // allow resource addons + shop addons
      const isAddon =
        source === "resource" ||
        source === "addon";

      if (!isAddon) return false;

      // prevent duplicate base item
      if (baseKey && getItemKey(c) === baseKey) {
        return false;
      }

      return true;
    });
  }, [cart, baseKey, isPlanBooking]);

  const isAddonCheckoutFlow = useMemo(() => {
    const baseSource = String(baseItem?.source || '').toLowerCase();
    const baseType = String(baseItem?.type || '').toLowerCase();

    if (
      baseSource === 'addon' ||
      baseType === 'shop' ||
      baseType === 'food'
    ) {
      return true;
    }

    return addonItems.some((item) => {
      const source = String(item?.source || '').toLowerCase();
      const type = String(item?.type || '').toLowerCase();
      return source === 'addon' || type === 'shop' || type === 'food';
    });
  }, [addonItems, baseItem]);

  const isInternalReservation =
    submissionMode === 'internal' && !isAddonCheckoutFlow;


  const selectionChargeLines = useMemo(() => {
    // nothing selected initially
    if (!baseItem || !selection?.canBook) {
      return [];
    }

    if (isPlanBooking) {
      const planType = normalizePlan(baseItem?.meta?.selectedPlan || baseItem?.type || selectedPlan);
      const unitPrice = Number(primaryUnitPrice || baseItem?.unitPrice || 0);

      return [
        {
          planType,
          units: 1,
          unitPrice,
          total: unitPrice,
          label: `${humanizeLabel(planType)} membership`,
        },
      ];
    }

    // actual selected booking lines
    if (
      Array.isArray(selection?.chargeLines) &&
      selection.chargeLines.length > 0
    ) {
      return selection.chargeLines;
    }

    return [];
  }, [
    baseItem,
    isPlanBooking,
    primaryUnitPrice,
    selectedPlan,
    selection?.canBook,
    selection?.chargeLines,
  ]);
  const selectionBreakdown = useMemo(
    () => buildSelectionBreakdown(selectionChargeLines, activePrimaryPricing),
    [activePrimaryPricing, selectionChargeLines]
  );

  const getChargeBreakdownForItem = useCallback(
    (item) => {
      if (!item) return { lines: [], subtotal: 0, gstAmount: 0, total: 0 };

      const source = String(item?.source || "").toLowerCase();
      const itemType = String(item?.type || "").toLowerCase();

      if (
        source === "addon" ||
        itemType === "shop" ||
        itemType === "food"
      ) {
        const qty = Math.max(1, Number(item.qty || 1));
        const itemPrice = Number(
          item?.unitPrice ||
          item?.price ||
          item?.meta?.price ||
          0
        );

        const subtotal = Math.round(itemPrice * qty);
        const gstAmount = Math.round(subtotal * GST_RATE);

        return {
          lines: [
            {
              planType: 'food',
              units: qty,
              unitPrice: Number(item.unitPrice || 0),
              total: subtotal,
              label: `${qty} item${qty === 1 ? '' : 's'}`,
            },
          ],
          subtotal,
          gstAmount,
          total: subtotal + gstAmount,
        };
      }

      const qty = Math.max(1, Number(item.qty || 1));
      return buildChargeBreakdown(
        getItemPricing(item),
        selectionBreakdown.lines.map((line) => ({
          ...line,
          units: Number(line.units || 0) * qty,
        }))
      );
    },
    [getItemPricing, selectionBreakdown.lines]
  );

  const visibleItems = useMemo(() => {
    const items = [];

    if (baseItem) {
      items.push({
        id: baseItem.id,
        name: baseItem.name || headerTitle,
        type: baseItem.type || baseItem.source || 'item',
        breakdown: getChargeBreakdownForItem(baseItem),
      });
    }

    addonItems.forEach((item) => {
      items.push({
        id: item.id,
        name: item.name || 'Addon',
        type: item.type || item.source || 'resource',
        breakdown: getChargeBreakdownForItem(item),
      });
    });

    return items;
  }, [addonItems, baseItem, getChargeBreakdownForItem, headerTitle]);

  const { subtotal, gstAmount, total } = useMemo(() => {
    const subtotalValue = visibleItems.reduce(
      (sum, item) => sum + Number(item.breakdown?.subtotal || 0),
      0
    );
    const gstValue = Math.round(subtotalValue * GST_RATE);

    return {
      subtotal: Math.round(subtotalValue),
      gstAmount: gstValue,
      total: Math.round(subtotalValue + gstValue),
    };
  }, [visibleItems]);

  const currentPlan = useMemo(() => {
    return {
      price: Number(primaryUnitPrice || 0),
      unit: getPlanUnitLabel(currentPlanKey),
    };
  }, [primaryUnitPrice, currentPlanKey]);

  const showPlanButtons = ['hourly', 'daily', 'weekly', 'monthly'].filter(
    (planKey) => activePrimaryPricing.show[planKey] && Number(activePrimaryPricing[planKey] || 0) > 0
  );

  const selectedSlots = selection?.selectedSlots || [];
  const firstSlot = selection?.selectedSlot || selectedSlots[0] || null;
  const lastSlot = selectedSlots[selectedSlots.length - 1] || firstSlot;

  const handleSelectDuration = (planKey) => {
    if (isPlanBooking) return;

    setLocalError('');

    const normalized = normalizePlan(planKey);
    if (!activePrimaryPricing.show[normalized]) return;

    clearSelectedBooking?.();
    setSelectedPlan(normalized);
    if (!baseItem) return;

    const planId = isResourceBooking ? null : getPlanId(normalized);

    setBaseItem({
      ...baseItem,
      id: isPlanBooking && planId ? planId : baseItem.id,
      unitPrice: getItemPlanPrice(
        {
          ...baseItem,
          pricing: baseItem?.pricing || activePrimaryPricing,
        },
        normalized
      ),
      pricing: baseItem?.pricing || activePrimaryPricing,
      meta: {
        ...(baseItem.meta || {}),
        type: normalized,
        selectedPlan: normalized,
        planId: planId || null,
        spaceType: baseItem?.meta?.spaceType || space?.spaceType || null,
      },
    });
  };

  const buildCartPayload = () => {
    if (!baseItem) return null;

    const bookingType = normalizePlan(
      isPlanBooking
        ? baseItem?.meta?.selectedPlan || baseItem?.meta?.bookingType || baseItem?.type || selectedPlan
        : selection?.bookingType || selectedPlan
    );
    const planId = isPlanBooking
      ? baseItem?.meta?.planId || baseItem.id
      : isResourceBooking
        ? null
        : getPlanId(bookingType);

    const slotSegments = (selection?.selectedSlots || []).map((slot) => ({
      id: slot.id,
      label: slot.label,
      start: slot.start ? new Date(slot.start).toISOString() : null,
      end: slot.end ? new Date(slot.end).toISOString() : null,
    }));

    const bookingSegments =
      selection?.bookingSegments?.length > 0
        ? selection.bookingSegments
        : slotSegments
          .filter((slot) => slot.start && slot.end)
          .map((slot) => ({
            startDateTime: slot.start,
            endDateTime: slot.end,
            planType: 'hourly',
          }));

    const selectedDates = (selection?.selectedDates || []).map((date) => new Date(date).toISOString());
    const planValidityWindow = isPlanBooking
      ? getPlanValidityWindow(selection, bookingType, firstSlot, lastSlot)
      : null;

    const bookingSignature = createBookingSignature({
      itemId: baseItem.id,
      bookingType,
      chargeLines: selectionChargeLines,
      bookingSegments,
    });

    return {
      id: isPlanBooking && planId ? planId : baseItem.id,
      source: baseItem.source || 'plan',
      name: baseItem.name || headerTitle,
      type: baseItem.type || baseItem.source || 'resource',
      unitPrice: Number(primaryUnitPrice || 0),
      qty: Math.max(1, Number(baseItem.qty || 1)),
      pricing: baseItem?.pricing || activePrimaryPricing,
      meta: {
        ...(baseItem.meta || {}),
        bookingType,
        bookingDate: selection?.selectedDate
          ? new Date(selection.selectedDate).toISOString()
          : selectedDates[0] || null,
        bookingSlot: selection?.selectedTimeRangeLabel || firstSlot?.label || null,
        startDateTime:
          planValidityWindow?.startIso ||
          selection?.startDateTime ||
          (firstSlot?.start ? new Date(firstSlot.start).toISOString() : null),
        endDateTime:
          planValidityWindow?.endIso ||
          selection?.endDateTime || (lastSlot?.end ? new Date(lastSlot.end).toISOString() : null),
        displayStart: planValidityWindow?.displayStart || selection?.displayStart || null,
        displayEnd: planValidityWindow?.displayEnd || selection?.displayEnd || null,
        selectedSlots: slotSegments,
        selectedDates,
        bookingSegments,
        chargeLines: selectionChargeLines,
        bookingSignature,
        durationCount:
          Number(selection?.durationCount || 0) ||
          selectionChargeLines.reduce((sum, line) => sum + Number(line.units || 0), 0) ||
          1,
        selectedSlotCount: Number(selection?.selectedSlotCount || selectedSlots.length || 0),
        planId: planId || null,
        purchaseIntent: isPlanBooking ? 'PLAN_MEMBERSHIP' : baseItem?.meta?.purchaseIntent || null,
        membershipPlan: isPlanBooking || Boolean(baseItem?.meta?.membershipPlan),
        selectedPlan: bookingType,
        type: bookingType,
        selectionSummary: isPlanBooking
          ? `${humanizeLabel(bookingType)} membership validity`
          : selection?.summaryLabel || getPlanQuantityLabel(bookingType, 1),
      },
    };
  };

  const handleAddToCart = () => {
    if (!baseItem) {
      setLocalError('Select a pricing plan or resource first.');
      return;
    }

    if (!selection?.canBook) {
      setLocalError(
        isRangeMode
          ? 'Please select one or more valid dates first.'
          : 'Please select valid time slots first.'
      );
      return;
    }

    addToCart(buildCartPayload());
    setLocalError('');
  };

  const handleBookNow = async () => {
    if (!baseItem) {
      setLocalError('Select a pricing plan or resource first.');
      return;
    }

    if (!selection?.canBook) {
      setLocalError(
        isRangeMode
          ? 'Please select one or more valid dates first.'
          : 'Please select valid time slots first.'
      );
      return;
    }

    const payload = buildCartPayload();
    if (!payload) return;

    if (isInternalReservation) {
      try {
        setSubmitting(true);
        setLocalError('');

        const startDateTime =
          payload?.meta?.startDateTime || selection?.startDateTime || null;
        const endDateTime =
          payload?.meta?.endDateTime || selection?.endDateTime || null;
        const bookingType = normalizePlan(
          selection?.bookingType || selectedPlan || 'daily',
        );

        const response = await createInternalWorkspaceBooking({
          space: space?._id,
          spaceType: space?.spaceType || null,
          bookingType,
          startDateTime,
          endDateTime,
          timezone: 'Asia/Kolkata',
          resources: [
            {
              resourceId: baseItem.id,
              name: baseItem.name,
              type: baseItem.type,
              quantity: Math.max(1, Number(baseItem.qty || 1)),
              unitPrice: Number(primaryUnitPrice || baseItem.unitPrice || 0),
            },
          ],
          bookingDuration: {
            startDate: startDateTime,
            endDate: endDateTime,
            startTime: selection?.startTime || null,
            endTime: selection?.endTime || null,
            totalDays:
              bookingType === 'daily' ||
              bookingType === 'weekly' ||
              bookingType === 'monthly'
                ? Number(selection?.durationCount || 1)
                : 0,
            totalHours:
              bookingType === 'hourly'
                ? Number(selection?.durationCount || selectedSlots.length || 1)
                : 0,
          },
          priceBreakdown: {
            basePrice: subtotal,
            gstPercentage: 18,
            gstAmount,
            totalAmount: total,
          },
          payment: {
            method: 'internal',
          },
        });

        if (!response?.success) {
          throw new Error(response?.error || response?.message || 'Internal booking failed');
        }

        clearSelectedBooking?.();
        clearBaseItem?.();
        clearCart?.();
        router.push('/dashboard/bookings');
        return;
      } catch (error) {
        setLocalError(error?.message || 'Failed to reserve this workspace resource.');
        return;
      } finally {
        setSubmitting(false);
      }
    }

    addToCart(payload);
    router.push('/checkout');
  };

  const handleRemoveAddon = (item) => {
    const key = getItemKey(item);
    removeFromCart?.(key);
  };

  useEffect(() => {
    if (!selection?.canBook) {
      clearSelectedBooking?.();
      return;
    }

    const bookingType = normalizePlan(
      isPlanBooking
        ? baseItem?.meta?.selectedPlan || baseItem?.meta?.bookingType || baseItem?.type || selectedPlan
        : selection?.bookingType || selectedPlan
    );
    const planValidityWindow = isPlanBooking
      ? getPlanValidityWindow(selection, bookingType, firstSlot, lastSlot)
      : null;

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
      resourceId: selection?.resourceId || null,
      spaceId: selection?.spaceId || null,
      startDateTime: planValidityWindow?.startIso || selection?.startDateTime || null,
      endDateTime: planValidityWindow?.endIso || selection?.endDateTime || null,
      displayStart: planValidityWindow?.displayStart || selection?.displayStart || null,
      displayEnd: planValidityWindow?.displayEnd || selection?.displayEnd || null,
      summaryLabel: isPlanBooking
        ? `${humanizeLabel(bookingType)} membership validity`
        : selection?.summaryLabel || null,
      chargeLines: isPlanBooking ? selectionChargeLines : selection?.chargeLines || [],
      bookingSegments: selection?.bookingSegments || [],
      selectedDateKeys: selection?.selectedDateKeys || [],
      selectedSlots: (selection?.selectedSlots || []).map((slot) => ({
        id: slot.id,
        label: slot.label,
        start: slot.start ? new Date(slot.start).toISOString() : null,
        end: slot.end ? new Date(slot.end).toISOString() : null,
      })),
    });
  }, [
    baseItem,
    clearSelectedBooking,
    firstSlot,
    isPlanBooking,
    lastSlot,
    selectedPlan,
    selection,
    selectionChargeLines,
    setSelectedBooking,
  ]);

  const bookingDateLabel = selection?.selectedDate
    ? new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(selection.selectedDate))
    : selection?.selectedDateRangeLabel || 'No date selected';

  const bookingSlotLabel =
    selection?.selectedTimeRangeLabel ||
    selection?.summaryLabel ||
    selection?.selectedSlot?.label ||
    'Not selected';

  const bookingModeLabel = selection?.bookingType
    ? `${humanizeLabel(selection.bookingType)} pricing`
    : isHourlyMode
      ? 'Hourly booking'
      : isRangeMode
        ? 'Date range booking'
        : 'Booking';

  const selectedCountLabel = useMemo(() => {
    if (!selection?.canBook) return 'Not selected';

    if (selection?.summaryLabel) {
      return selection.summaryLabel;
    }

    if (selection?.mode === 'Time Slots') {
      const count = Number(selection?.selectedSlotCount || selection?.durationCount || 0);
      if (!count) return 'Not selected';
      return `${count} hour${count === 1 ? '' : 's'} selected`;
    }

    const chargeLines = Array.isArray(selection?.chargeLines) ? selection.chargeLines : [];
    const totalUnits = chargeLines.reduce((sum, line) => sum + Number(line?.units || 0), 0);

    if (totalUnits > 0) {
      if (selection?.bookingType === 'weekly') {
        return `${totalUnits} week${totalUnits === 1 ? '' : 's'} selected`;
      }
      if (selection?.bookingType === 'monthly') {
        return `${totalUnits} month${totalUnits === 1 ? '' : 's'} selected`;
      }
      return `${totalUnits} day${totalUnits === 1 ? '' : 's'} selected`;
    }

    const count = Number(selection?.selectedDateCount || selection?.durationCount || 0);
    if (!count) return 'Not selected';
    return `${count} day${count === 1 ? '' : 's'} selected`;
  }, [selection]);

  return (
    <div
      className={`w-full rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-xl ${className}`}
    >
      <div className="mb-6 rounded-2xl border border-orange-100/80 bg-gradient-to-br from-orange-50 to-orange-100/50 p-5 shadow-inner">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-xl font-bold text-slate-900" title={headerTitle}>
              {headerTitle}
            </h3>

            {headerSubtitle ? (
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                {headerSubtitle}
              </p>
            ) : null}

            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              {bookingModeLabel}
            </p>
          </div>

          <div ref={dropdownRef} className="relative shrink-0">
            <button
              type="button"
              disabled={isPlanBooking}
              onClick={() => {
                if (isPlanBooking) return;
                setAddonsOpen((v) => !v);
              }}
              className="flex items-center gap-2 rounded-full border border-orange-200 bg-white/90 px-3 py-2 text-xs font-bold text-orange-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>Add-ons</span>
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-black text-orange-700">
                {addonItems.length}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${addonsOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {addonsOpen && (
              <div className="absolute right-0 z-30 mt-2 w-80 max-w-[92vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">Selected add-ons</p>
                  <button
                    type="button"
                    onClick={() => setAddonsOpen(false)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {addonItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                      No add-ons added yet.
                    </div>
                  ) : (
                    addonItems.map((item) => {
                      const price = getItemPlanPrice(item, currentPlanKey);
                      const qty = Math.max(1, Number(item.qty || 1));
                      return (
                        <div
                          key={getItemKey(item)}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {humanizeLabel(item.name || item.meta?.name || item.type || 'Addon')}
                            </p>
                            <p className="text-xs text-slate-500">
                              ₹{formatMoney(price)}
                              {qty > 1 ? ` × ${qty}` : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveAddon(item)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label={`Remove ${item.name || 'addon'}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {baseItem ? (
          <>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                ₹{formatMoney(primaryUnitPrice)}
              </span>

              <span className="text-base font-semibold text-slate-500">
                / {currentPlan.unit}
              </span>
            </div>


          </>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-orange-200 bg-white px-5 py-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-orange-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7V3m8 4V3m-9 8h10m-11 9h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v11a2 2 0 002 2z"
                />
              </svg>
            </div>

            <h4 className="text-base font-bold text-slate-900">
              Select a workspace to continue
            </h4>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Choose a desk, cabin, or meeting room to
              view pricing, availability, and booking options.
            </p>

            <div className="mt-5 inline-flex items-center rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-700">
              Pick a resource from the list below
            </div>
          </div>


        )}


      </div>

      {baseItem && (
        <div className="mb-6">
          <label className="mb-3 block text-sm font-bold text-slate-800">Select Duration</label>

          {!isPlanBooking && (
            <div className="flex w-full rounded-xl bg-slate-100 p-1 shadow-inner">
              {showPlanButtons.map((planKey) => {
                if (!activePrimaryPricing.show[planKey]) return null;

                const label = planKey.charAt(0).toUpperCase() + planKey.slice(1);
                const active = currentPlanKey === planKey;

                return (
                  <button
                    key={planKey}
                    type="button"
                    onClick={() => handleSelectDuration(planKey)}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all duration-200 ease-in-out ${active
                      ? 'bg-white text-orange-600 shadow-sm ring-1 ring-black/5'
                      : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'
                      }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {baseItem && (
        <div className="mb-6 rounded-2xl border border-slate-100 bg-slate-50 p-5">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-500">Subtotal</span>
              <span className="font-bold text-slate-700">₹{formatMoney(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-500">GST (18%)</span>
              <span className="font-bold text-slate-700">₹{formatMoney(gstAmount)}</span>
            </div>
          </div>

          <div className="my-4 border-t border-dashed border-slate-300" />

          <div className="flex items-center justify-between">
            <span className="text-base font-extrabold text-slate-900">Total Payable</span>
            <span className="text-xl font-extrabold text-orange-600">
              ₹{formatMoney(total)}
            </span>
          </div>
        </div>
      )}

      {localError && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-5 w-5 flex-shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          {localError}
        </div>
      )}

      {baseItem && (
        <div className="mt-auto flex flex-col gap-3">
          <button
            onClick={handleBookNow}
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-base font-bold text-white shadow-[0_4px_14px_0_rgba(249,115,22,0.39)] transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-[0_6px_20px_rgba(249,115,22,0.23)] active:scale-[0.98]"
            type="button"
          >
            {submitting
              ? 'Reserving...'
              : isInternalReservation
                ? 'Reserve Resource'
                : 'Book Now'}
          </button>

          {!isInternalReservation ? (
            <button
              onClick={handleAddToCart}
              className="w-full rounded-xl border-2 border-slate-200 bg-transparent py-3 text-base font-bold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
              type="button"
            >
              Add to Cart
            </button>
          ) : null}
        </div>
      )}

      {baseItem && selection?.canBook && (
        <div className="mt-6 space-y-3 rounded-2xl border border-slate-100 bg-white p-4">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-500">Date</span>
            <span className="max-w-[180px] truncate text-right font-bold text-slate-900">
              {bookingDateLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-500">Slot</span>
            <span className="max-w-[180px] truncate text-right font-bold text-slate-900">
              {bookingSlotLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-500">Selected</span>
            <span className="max-w-[180px] truncate text-right font-bold text-slate-900">
              {selectedCountLabel}
            </span>
          </div>

          {selection?.summaryLabel ? (
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
              {selection.summaryLabel}
            </div>
          ) : null}

          {selection?.bookingType === 'mixed' ? (
            <div className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-700">
              Mixed pricing applied automatically.
            </div>
          ) : null}

          <div className="pt-2">
            <div className="mb-2 text-sm font-semibold text-slate-900">Price breakdown</div>

            <div className="space-y-2">

              {visibleItems.length > 0 ? (
                visibleItems.map((item, itemIndex) => {
                  const breakdownLines = item?.breakdown?.lines || [];

                  return (
                    <div
                      key={`${item.id}-${itemIndex}`}
                      className="rounded-2xl border border-slate-100 bg-slate-50 p-3"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {item.name}
                          </p>

                          <p className="text-xs uppercase tracking-wide text-slate-500">
                            {humanizeLabel(item.type)}
                          </p>
                        </div>

                        <div className="text-sm font-bold text-orange-600">
                          ₹{formatMoney(item.breakdown?.total || 0)}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {breakdownLines.map((line, lineIndex) => {
                          const planKey = normalizePlan(line.planType);
                          const unitLabel = getDisplayUnitLabel(planKey);

                          return (
                            <div
                              key={`${line.planType}-${lineIndex}`}
                              className="flex items-start justify-between gap-3 rounded-xl bg-white px-3 py-2"
                            >
                              <div>
                                <div className="text-sm font-semibold text-slate-800">
                                  {line.label}
                                </div>

                                <div className="text-xs text-slate-500">
                                  ₹{formatMoney(line.unitPrice)} × {line.units} {unitLabel}
                                </div>
                              </div>

                              <div className="text-sm font-bold text-slate-900">
                                ₹{formatMoney(line.total)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (

                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-sm text-slate-500">
                  No booking charges selected yet.
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-500">Subtotal</span>
              <span className="font-bold text-slate-900">
                ₹{formatMoney(subtotal)}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-500">GST (18%)</span>
              <span className="font-bold text-slate-900">
                ₹{formatMoney(gstAmount)}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
              <span className="text-base font-extrabold text-slate-900">Total</span>
              <span className="text-xl font-extrabold text-orange-600">
                ₹{formatMoney(total)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
