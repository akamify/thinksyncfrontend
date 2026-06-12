import { normalizePlan, normalizePricing } from '../../../utils/booking';

function getDayName(date) {
  return date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
}

export function getOperatingHoursForDate(space, date) {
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
}

export function isDayClosed(space, date) {
  if (!space?.operatingHours || !date) return false;
  const dayName = getDayName(date);
  const dayConfig = space.operatingHours.find((item) => item.day === dayName);
  return Boolean(dayConfig && !dayConfig.isOpen);
}

function normalizeSelectedSlots(slots = []) {
  return slots.map((slot) => ({
    id: slot?.id || `${slot?.start || ''}-${slot?.end || ''}`,
    label: slot?.label || '',
    start: slot?.start ? new Date(slot.start).toISOString() : null,
    end: slot?.end ? new Date(slot.end).toISOString() : null,
  }));
}

function normalizeBookingSegments(segments = []) {
  return segments.map((segment) => ({
    ...segment,
    startDateTime: segment?.startDateTime
      ? new Date(segment.startDateTime).toISOString()
      : segment?.start
        ? new Date(segment.start).toISOString()
        : null,
    endDateTime: segment?.endDateTime
      ? new Date(segment.endDateTime).toISOString()
      : segment?.end
        ? new Date(segment.end).toISOString()
        : null,
  }));
}

export function buildLegacyCheckoutStateFromCartBundle(bundle, space, selection) {
  const primaryResource = Array.isArray(bundle?.resources) ? bundle.resources[0] : null;
  if (!primaryResource || !space || !selection?.canBook) return null;

  const resourcesCatalog = Array.isArray(space?.resources) ? space.resources : [];
  const addonsCatalog = Array.isArray(space?.addons) ? space.addons : [];
  const firstChargeLinePlan = Array.isArray(selection?.chargeLines)
    ? selection.chargeLines.find((line) => line?.planType)?.planType
    : '';
  const bookingType = normalizePlan(
    selection?.bookingType === 'mixed'
      ? firstChargeLinePlan || bundle?.selection?.bookingType || 'daily'
      : selection?.bookingType || bundle?.selection?.bookingType || 'daily'
  );
  const resourceId = String(
    primaryResource?.resourceId || bundle?.selection?.primaryItem?.id || ''
  );
  const catalogResource =
    resourcesCatalog.find((item) => String(item?._id || item?.id || '') === resourceId) || null;
  const pricing = normalizePricing(
    catalogResource?.prices || bundle?.selection?.primaryItem?.pricing,
    primaryResource?.unitPriceSnapshot || bundle?.selection?.primaryItem?.unitPrice || 0
  );

  const baseItem = {
    _id: resourceId,
    id: resourceId,
    source: 'resource',
    name:
      catalogResource?.name ||
      primaryResource?.name ||
      bundle?.selection?.primaryItem?.name ||
      'Resource',
    type:
      catalogResource?.type ||
      primaryResource?.type ||
      bundle?.selection?.primaryItem?.type ||
      'resource',
    qty: Math.max(1, Number(primaryResource?.quantity || 1)),
    unitPrice: Number(
      pricing?.[bookingType] ||
        primaryResource?.unitPriceSnapshot ||
        bundle?.selection?.primaryItem?.unitPrice ||
        0
    ),
    pricing,
    meta: {
      ...(catalogResource || {}),
      pricing,
      prices: pricing,
      selectedPlan: bookingType,
      bookingType,
      spaceId: space?._id || bundle?.space?.spaceId || null,
      space: space?._id || bundle?.space?.spaceId || null,
      spaceType: space?.spaceType || bundle?.space?.spaceType || null,
    },
  };

  const cart = [];

  (Array.isArray(bundle?.resources) ? bundle.resources.slice(1) : []).forEach((resource) => {
    const extraResourceId = String(resource?.resourceId || '');
    const catalogResource =
      resourcesCatalog.find((item) => String(item?._id || item?.id || '') === extraResourceId) ||
      null;
    const extraPricing = normalizePricing(
      catalogResource?.prices || bundle?.selection?.primaryItem?.pricing,
      resource?.unitPriceSnapshot || 0
    );

    cart.push({
      _id: extraResourceId,
      id: extraResourceId,
      source: 'resource',
      name: catalogResource?.name || resource?.name || 'Resource',
      type: catalogResource?.type || resource?.type || 'resource',
      qty: Math.max(1, Number(resource?.quantity || 1)),
      unitPrice: Number(extraPricing?.[bookingType] || resource?.unitPriceSnapshot || 0),
      pricing: extraPricing,
      meta: {
        ...(catalogResource || resource || {}),
        pricing: extraPricing,
        prices: extraPricing,
        selectedPlan: bookingType,
        bookingType,
        spaceId: space?._id || bundle?.space?.spaceId || null,
        space: space?._id || bundle?.space?.spaceId || null,
        spaceType: space?.spaceType || bundle?.space?.spaceType || null,
      },
    });
  });

  (Array.isArray(bundle?.addons) ? bundle.addons : []).forEach((addon) => {
    const addonId = String(addon?.addonId || '');
    const catalogAddon =
      addonsCatalog.find((item) => String(item?._id || item?.id || '') === addonId) || null;

    cart.push({
      _id: addonId,
      id: addonId,
      source: 'addon',
      name: catalogAddon?.title || addon?.name || 'Add-on',
      title: catalogAddon?.title || addon?.name || 'Add-on',
      type: catalogAddon?.type || addon?.type || 'addon',
      qty: Math.max(1, Number(addon?.quantity || 1)),
      unitPrice: Number(catalogAddon?.price || addon?.unitPriceSnapshot || 0),
      meta: {
        ...(catalogAddon || addon || {}),
        price: Number(catalogAddon?.price || addon?.unitPriceSnapshot || 0),
        spaceId: space?._id || bundle?.space?.spaceId || null,
      },
    });
  });

  const normalizedSelectedSlots = normalizeSelectedSlots(selection?.selectedSlots || []);
  const normalizedBookingSegments = normalizeBookingSegments(selection?.bookingSegments || []);
  const firstSelectedSlot = normalizedSelectedSlots[0] || null;
  const lastSelectedSlot =
    normalizedSelectedSlots[normalizedSelectedSlots.length - 1] || firstSelectedSlot;

  const selectedBooking = {
    mode: selection?.mode || null,
    date: selection?.selectedDate
      ? new Date(selection.selectedDate).toISOString().slice(0, 10)
      : selection?.selectedDateKeys?.[0] || null,
    startTime: selection?.startDateTime
      ? new Date(selection.startDateTime).toTimeString().slice(0, 5)
      : firstSelectedSlot?.start
        ? new Date(firstSelectedSlot.start).toTimeString().slice(0, 5)
        : null,
    endTime: selection?.endDateTime
      ? new Date(selection.endDateTime).toTimeString().slice(0, 5)
      : lastSelectedSlot?.end
        ? new Date(lastSelectedSlot.end).toTimeString().slice(0, 5)
        : null,
    bookingType,
    durationCount: Number(selection?.durationCount || 1),
    quantity: 1,
    resourceId,
    spaceId: String(space?._id || bundle?.space?.spaceId || ''),
    startDateTime: selection?.startDateTime || null,
    endDateTime: selection?.endDateTime || null,
    displayStart: selection?.displayStart || null,
    displayEnd: selection?.displayEnd || null,
    summaryLabel: selection?.summaryLabel || null,
    chargeLines: Array.isArray(selection?.chargeLines) ? selection.chargeLines : [],
    bookingSegments: normalizedBookingSegments,
    selectedDateKeys: Array.isArray(selection?.selectedDateKeys) ? selection.selectedDateKeys : [],
    selectedSlots: normalizedSelectedSlots,
    selectedTimeRangeLabel: selection?.selectedTimeRangeLabel || '',
    selectedDateRangeLabel: selection?.selectedDateRangeLabel || '',
  };

  return {
    baseItem,
    cart,
    selectedBooking,
    selectedResourceId: resourceId,
    bookingTarget: {
      id: resourceId,
      resourceId,
      mode: 'resource',
      spaceType: space?.spaceType || bundle?.space?.spaceType || null,
    },
  };
}
