'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getSpaceBookings } from '../lib/api';
import {
  addDays,
  addMonths,
  buildHourlySlots,
  buildMonthGrid,
  endOfMonth,
  endOfDay,
  formatLongDate,
  fromInputDateValue,
  isSameDay,
  isSameMonth,
  overlaps,
  startOfDay,
  startOfMonth,
  toDateKey,
} from '../utils/calendar';
import {
  areDatesContinuous,
  normalizePlan,
} from '../utils/booking';

const DEBUG_AVAIL = false;

function normalizeBookings(bookings = []) {
  const getStatus = (booking) => String(booking?.status || 'confirmed').toLowerCase();

  const getHoldExpiry = (booking) => {
    if (!booking?.holdExpiresAt) return null;
    const parsed = new Date(booking.holdExpiresAt);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const expandIntoIntervals = (booking) => {
    const status = getStatus(booking);
    const holdExpiresAt = getHoldExpiry(booking);

    const baseMeta = {
      ...booking,
      status,
      holdExpiresAt,
    };

    const segments = Array.isArray(booking?.bookingSegments) ? booking.bookingSegments : [];

    const validSegments = segments
      .map((segment) => {
        const start = new Date(segment?.startDateTime || segment?.start || booking?.startDateTime);
        const end = new Date(segment?.endDateTime || segment?.end || booking?.endDateTime);

        return {
          ...baseMeta,
          start,
          end,
          segmentId: segment?.id || segment?._id || null,
        };
      })
      .filter((item) => !Number.isNaN(item.start.getTime()) && !Number.isNaN(item.end.getTime()));

    if (validSegments.length > 0) return validSegments;

    const start = new Date(booking?.startDateTime);
    const end = new Date(booking?.endDateTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];

    start.setSeconds(0, 0);
    end.setSeconds(0, 0);

    return [{ ...baseMeta, start, end, segmentId: null }];
  };

  return bookings.flatMap(expandIntoIntervals).filter((booking) => {
    if (booking.purchaseIntent === 'PLAN_MEMBERSHIP') return false;
    if (!booking.start || !booking.end) return false;
    if (Number.isNaN(booking.start.getTime()) || Number.isNaN(booking.end.getTime())) return false;
    return booking.status === 'confirmed' || booking.status === 'pending_hold';
  });
}

function isBookingActive(booking, now) {
  const status = String(booking?.status || '').toLowerCase();
  if (status === 'confirmed') return true;

  if (status === 'pending_hold') {
    if (!booking?.holdExpiresAt) return true;
    return booking.holdExpiresAt > now;
  }

  return false;
}

function matchesResource(booking, resourceId) {
  if (!resourceId) return false;

  const target = String(resourceId);
  const candidates = [
    booking?.resourceId,
    booking?.resource?._id,
    booking?.resource?.id,
    booking?.resourceDetails?._id,
    booking?.resourceDetails?.id,
    booking?.resourceInfo?._id,
    booking?.resourceInfo?.id,
  ];

  if (Array.isArray(booking?.resources)) {
    booking.resources.forEach((resource) => {
      candidates.push(
        resource?.resourceId,
        resource?.id,
        resource?._id,
        resource?.resource?._id,
        resource?.resource?.id
      );
    });
  }

  return candidates.some((id) => String(id || '') === target);
}

function isSpaceLevelBooking(booking) {
  return (
    !booking?.resourceId &&
    !booking?.resource &&
    !booking?.resourceDetails &&
    !booking?.resourceInfo
  );
}

function getScopedBookings(bookings = [], bookingTarget) {
  if (bookingTarget?.mode === 'plan') {
    return [];
  }

  if (bookingTarget?.mode === 'resource' && bookingTarget?.id) {
    return bookings.filter((booking) => matchesResource(booking, bookingTarget.id));
  }

  return bookings.filter((booking) => isSpaceLevelBooking(booking));
}

function getBookingsForDay(day, bookings) {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);
  return bookings.filter((booking) => overlaps(booking.start, booking.end, dayStart, dayEnd));
}

function getBookingsForSlot(slot, bookings) {
  return bookings.filter((booking) => overlaps(booking.start, booking.end, slot.start, slot.end));
}

function formatSelectedTimeLabel(blocks = []) {
  if (!blocks.length) return 'No time selected';

  const sorted = [...blocks].sort((a, b) => a.start.getTime() - b.start.getTime());
  const isContiguous = sorted.every((item, index) => {
    if (index === 0) return true;
    return sorted[index - 1].end.getTime() === item.start.getTime();
  });

  if (isContiguous) {
    return `${sorted[0].label} to ${sorted[sorted.length - 1].label}`;
  }

  if (sorted.length <= 3) {
    return sorted.map((slot) => slot.label).join(', ');
  }

  return `${sorted.length} slots selected`;
}

function formatDateTime(value) {
  if (!value) return '';

  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value));
  } catch {
    return '';
  }
}

function createSegment(start, end, planType = 'hourly') {
  return {
    startDateTime: new Date(start).toISOString(),
    endDateTime: new Date(end).toISOString(),
    planType,
  };
}

function mergeContiguousSlots(slots = []) {
  if (!Array.isArray(slots) || slots.length === 0) return [];

  const sorted = [...slots].sort((a, b) => a.start.getTime() - b.start.getTime());
  const segments = [];

  let currentStart = sorted[0].start;
  let currentEnd = sorted[0].end;

  for (let index = 1; index < sorted.length; index += 1) {
    const slot = sorted[index];

    if (currentEnd.getTime() === slot.start.getTime()) {
      currentEnd = slot.end;
      continue;
    }

    segments.push({ start: currentStart, end: currentEnd });
    currentStart = slot.start;
    currentEnd = slot.end;
  }

  segments.push({ start: currentStart, end: currentEnd });
  return segments;
}

function hasSlotStarted(slot, referenceDate = new Date()) {
  if (!slot?.start) return false;
  const start = new Date(slot.start);
  if (Number.isNaN(start.getTime())) return false;
  return isSameDay(start, referenceDate) && start.getTime() <= referenceDate.getTime();
}

function buildDateKeysBetween(startDate, endDate) {
  const start = startOfDay(startDate);
  const end = startOfDay(endDate);
  const result = [];

  let cursor = new Date(start);
  while (cursor.getTime() <= end.getTime()) {
    result.push(toDateKey(cursor));
    cursor = addDays(cursor, 1);
  }

  return result;
}

function getMonthKey(date) {
  if (!date) return '';
  const normalized = startOfDay(date);
  return `${normalized.getFullYear()}-${String(normalized.getMonth() + 1).padStart(2, '0')}`;
}

function getDatesForMonth(monthStart) {
  const start = startOfMonth(monthStart);
  const end = endOfMonth(start);
  const dates = [];

  let cursor = new Date(start);
  while (cursor.getTime() <= end.getTime()) {
    dates.push(new Date(cursor));
    cursor = addDays(cursor, 1);
  }

  return dates;
}

function parseDateKey(value) {
  if (!value) return null;
  const [year, month, day] = String(value).split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function uniqueSortedDates(dates = []) {
  const map = new Map();

  dates.forEach((date) => {
    if (!date) return;
    const normalized = startOfDay(date);
    map.set(toDateKey(normalized), normalized);
  });

  return Array.from(map.values()).sort((a, b) => a.getTime() - b.getTime());
}

function buildRangeBlocks(selectedDates = [], getDayMeta) {
  const sorted = uniqueSortedDates(selectedDates);
  if (!sorted.length || typeof getDayMeta !== 'function') return [];

  const selectedKeySet = new Set(sorted.map((date) => toDateKey(date)));
  const blocks = [];

  let index = 0;
  while (index < sorted.length) {
    const start = sorted[index];
    let end = new Date(start);
    let cursor = new Date(start);

    while (true) {
      const key = toDateKey(cursor);
      const meta = getDayMeta(cursor);

      if (selectedKeySet.has(key) || meta.status === 'closed') {
        end = new Date(cursor);
        cursor = addDays(cursor, 1);
        continue;
      }

      break;
    }

    const dates = buildDateKeysBetween(start, end).map(parseDateKey).filter(Boolean);

    blocks.push({
      start,
      end,
      dates,
    });

    index = sorted.findIndex((date) => date.getTime() > end.getTime());
    if (index === -1) break;
  }

  return blocks;
}

function formatSelectedDateLabel(selectedDates = []) {
  if (selectedDates.length === 0) return 'No date range selected';
  if (selectedDates.length === 1) return formatLongDate(selectedDates[0]);

  const start = selectedDates[0];
  const end = selectedDates[selectedDates.length - 1];

  if (areDatesContinuous(selectedDates)) {
    return `${selectedDates.length} day${selectedDates.length === 1 ? '' : 's'} • ${formatLongDate(
      start
    )} - ${formatLongDate(end)}`;
  }

  return `${selectedDates.length} dates selected • ${formatLongDate(start)} - ${formatLongDate(end)}`;
}

function buildDailySegments(dates = []) {
  return dates.map((date) => createSegment(startOfDay(date), endOfDay(date), 'daily'));
}

function buildHourlySegments(metas = []) {
  return metas.flatMap((meta) =>
    mergeContiguousSlots(meta.availableSlots || []).map((segment) =>
      createSegment(segment.start, segment.end, 'hourly')
    )
  );
}

function getReadableLineLabel(line) {
  if (!line) return '';
  if (line.planType === 'weekly') return `${line.units} week${line.units === 1 ? '' : 's'}`;
  if (line.planType === 'monthly') return `${line.units} month${line.units === 1 ? '' : 's'}`;
  if (line.planType === 'hourly') return `${line.units} hourly slot${line.units === 1 ? '' : 's'}`;
  return `${line.units} day${line.units === 1 ? '' : 's'}`;
}

function isCompleteAllowedMonthSelection(dates = [], today = new Date()) {
  const sorted = uniqueSortedDates(dates);
  if (!sorted.length) return false;

  const currentMonthStart = startOfMonth(today);
  const nextMonthStart = addMonths(currentMonthStart, 1);
  const allowedMonths = [currentMonthStart, nextMonthStart];

  return allowedMonths.some((monthStart) => {
    const monthEnd = endOfMonth(monthStart);

    if (sorted.length !== monthEnd.getDate()) return false;
    if (!isSameDay(sorted[0], monthStart)) return false;
    if (!isSameDay(sorted[sorted.length - 1], monthEnd)) return false;

    return sorted.every((date, index) => isSameDay(date, addDays(monthStart, index)));
  });
}

function buildRangePricing({ selectedRangeDates = [], getDayMeta, today = new Date() }) {
  const empty = {
    bookingType: null,
    chargeLines: [],
    bookingSegments: [],
    startDateTime: null,
    endDateTime: null,
    displayStart: '',
    displayEnd: '',
    canBook: false,
    summaryLabel: 'Select one or more dates to continue',
    hasGaps: false,
    hasPartialDays: false,
    selectedDateCount: selectedRangeDates.length,
  };

  if (!selectedRangeDates.length || typeof getDayMeta !== 'function') return empty;

  const selectedDayMetas = selectedRangeDates.map((date) => getDayMeta(date));
  const hasBookableDays = selectedDayMetas.some((m) => m.status !== 'closed');
  if (!hasBookableDays) return empty;

  const blocks = buildRangeBlocks(selectedRangeDates, getDayMeta);
  if (!blocks.length) return empty;

  const chargeLines = [];
  const bookingSegments = [];
  let hasGaps = blocks.length > 1;
  let hasPartialDays = false;

  blocks.forEach((block) => {
    const dates = block.dates || [];
    if (!dates.length) return;

    const metas = dates.map((date) => getDayMeta(date));
    const blockHasPartial = metas.some((meta) => meta.status === 'partial');
    const blockHasClosed = metas.some((meta) => meta.status === 'closed');

    hasPartialDays = hasPartialDays || blockHasPartial;

    const isMonthlySelection =
      !blockHasPartial && !blockHasClosed && isCompleteAllowedMonthSelection(dates, today);

    if (isMonthlySelection) {
      chargeLines.push({
        planType: 'monthly',
        units: 1,
        dateKeys: dates.map((date) => toDateKey(date)),
        label: `1 month • ${formatLongDate(
          dates[0]
        )} - ${formatLongDate(dates[dates.length - 1])}`,
      });
      bookingSegments.push(...buildDailySegments(dates));
      return;
    }

    const fullDayDates = metas.filter((meta) => meta.isFullDayBookable).map((meta) => meta.date);
    const partialDayMetas = metas.filter((meta) => meta.status === 'partial');

    const canUseWeeklyPricing = !blockHasPartial && dates.length >= 7;
    if (canUseWeeklyPricing) {
      const weekUnits = Math.floor(dates.length / 7);
      const remainderDays = dates.length % 7;

      if (weekUnits > 0) {
        chargeLines.push({
          planType: 'weekly',
          units: weekUnits,
          dateKeys: dates.slice(0, weekUnits * 7).map((date) => toDateKey(date)),
          label: `${weekUnits} week${weekUnits === 1 ? '' : 's'} • ${formatLongDate(
            dates[0]
          )} - ${formatLongDate(dates[weekUnits * 7 - 1])}`,
        });
      }

      if (remainderDays > 0) {
        const dailyDates = dates.slice(weekUnits * 7);
        chargeLines.push({
          planType: 'daily',
          units: remainderDays,
          dateKeys: dailyDates.map((date) => toDateKey(date)),
          label: `${remainderDays} day${remainderDays === 1 ? '' : 's'} • ${formatLongDate(
            dailyDates[0]
          )} - ${formatLongDate(dailyDates[dailyDates.length - 1])}`,
        });
      }

      bookingSegments.push(...buildDailySegments(dates));
      return;
    }

    if (fullDayDates.length > 0) {
      chargeLines.push({
        planType: 'daily',
        units: fullDayDates.length,
        dateKeys: fullDayDates.map((date) => toDateKey(date)),
        label: `${fullDayDates.length} full day${fullDayDates.length === 1 ? '' : 's'} selected`,
      });
      bookingSegments.push(...buildDailySegments(fullDayDates));
    }

    if (partialDayMetas.length > 0) {
      const hourlyUnits = partialDayMetas.reduce(
        (sum, meta) => sum + (meta.availableSlots?.length || 0),
        0
      );

      if (hourlyUnits > 0) {
        chargeLines.push({
          planType: 'hourly',
          units: hourlyUnits,
          dateKeys: partialDayMetas.map((meta) => meta.dateKey),
          label: `${hourlyUnits} hourly slot${hourlyUnits === 1 ? '' : 's'} selected`,
        });
        bookingSegments.push(...buildHourlySegments(partialDayMetas));
      }
    }

    if (fullDayDates.length === 0 && partialDayMetas.length === 0) {
      chargeLines.push({
        planType: 'daily',
        units: dates.length,
        dateKeys: dates.map((date) => toDateKey(date)),
        label: `${dates.length} day${dates.length === 1 ? '' : 's'} selected`,
      });
      bookingSegments.push(...buildDailySegments(dates));
    }
  });

  if (chargeLines.length === 0 || bookingSegments.length === 0) return empty;

  const bookingType = chargeLines.length > 1 ? 'mixed' : chargeLines[0].planType || 'daily';
  const readableParts = chargeLines.map(getReadableLineLabel).filter(Boolean);
  const summaryLabel =
    readableParts.length > 1
      ? `Mixed pricing applied: ${readableParts.join(' + ')}`
      : `${readableParts[0] || 'Selected'} pricing applied automatically`;

  return {
    bookingType,
    chargeLines,
    bookingSegments,
    startDateTime: bookingSegments[0]?.startDateTime || null,
    endDateTime: bookingSegments[bookingSegments.length - 1]?.endDateTime || null,
    displayStart: formatDateTime(bookingSegments[0]?.startDateTime),
    displayEnd: formatDateTime(bookingSegments[bookingSegments.length - 1]?.endDateTime),
    canBook: bookingSegments.length > 0,
    summaryLabel,
    hasGaps,
    hasPartialDays,
    selectedDateCount: selectedRangeDates.length,
  };
}

function buildPlanPurchaseSelection({
  planType = 'daily',
  selectedRangeDates = [],
  getDayMeta,
}) {
  const type = normalizePlan(planType);
  const dates = uniqueSortedDates(selectedRangeDates);
  const empty = {
    bookingType: type,
    chargeLines: [],
    bookingSegments: [],
    startDateTime: null,
    endDateTime: null,
    displayStart: '',
    displayEnd: '',
    canBook: false,
    summaryLabel:
      type === 'weekly'
        ? 'Select a continuous 7-day plan week'
        : type === 'monthly'
          ? 'Full month will be selected automatically'
          : 'Select one date to continue',
    hasGaps: false,
    hasPartialDays: false,
    selectedDateCount: dates.length,
  };

  if (!dates.length || typeof getDayMeta !== 'function') return empty;

  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];
  const dateKeys = dates.map((date) => toDateKey(date));
  const bookingSegments = buildDailySegments(dates);
  const startDateTime = startOfDay(firstDate).toISOString();
  const endDateTime = endOfDay(lastDate).toISOString();

  if (type === 'monthly') {
    return {
      bookingType: 'monthly',
      chargeLines: [
        {
          planType: 'monthly',
          units: 1,
          dateKeys,
          label: `1 month - ${formatLongDate(firstDate)} - ${formatLongDate(lastDate)}`,
        },
      ],
      bookingSegments,
      startDateTime,
      endDateTime,
      displayStart: formatDateTime(startDateTime),
      displayEnd: formatDateTime(endDateTime),
      canBook: true,
      summaryLabel: `Monthly plan - ${formatLongDate(firstDate)} - ${formatLongDate(lastDate)}`,
      hasGaps: false,
      hasPartialDays: false,
      selectedDateCount: dates.length,
    };
  }

  if (type === 'weekly') {
    if (dates.length !== 7) return empty;

    return {
      bookingType: 'weekly',
      chargeLines: [
        {
          planType: 'weekly',
          units: 1,
          dateKeys,
          label: `1 week - ${formatLongDate(firstDate)} - ${formatLongDate(lastDate)}`,
        },
      ],
      bookingSegments,
      startDateTime,
      endDateTime,
      displayStart: formatDateTime(startDateTime),
      displayEnd: formatDateTime(endDateTime),
      canBook: true,
      summaryLabel: `Weekly plan • 7 available days selected`,
      hasGaps: false,
      hasPartialDays: false,
      selectedDateCount: dates.length,
    };
  }

  if (dates.length !== 1) return empty;

  const dayMeta = getDayMeta(firstDate);
  if (['closed', 'locked', 'past', 'full'].includes(dayMeta.status)) return empty;

  return {
    bookingType: type === 'hourly' ? 'hourly' : 'daily',
    chargeLines: [
      {
        planType: type === 'hourly' ? 'hourly' : 'daily',
        units: 1,
        dateKeys,
        label: `1 date - ${formatLongDate(firstDate)}`,
      },
    ],
    bookingSegments,
    startDateTime,
    endDateTime,
    displayStart: formatDateTime(startDateTime),
    displayEnd: formatDateTime(endDateTime),
    canBook: true,
    summaryLabel:
      type === 'hourly'
        ? `Hourly plan date - ${formatLongDate(firstDate)}`
        : `Daily plan - ${formatLongDate(firstDate)}`,
    hasGaps: false,
    hasPartialDays: false,
    selectedDateCount: 1,
  };
}

function buildBookingsByDateMap(bookings = []) {
  const map = new Map();

  bookings.forEach((booking) => {
    const start = startOfDay(booking.start);
    const end = startOfDay(booking.end);

    if (!start || !end) return;
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;

    let cursor = new Date(start);
    while (cursor.getTime() <= end.getTime()) {
      const key = toDateKey(cursor);
      const current = map.get(key) || [];
      current.push(booking);
      map.set(key, current);
      cursor = addDays(cursor, 1);
    }
  });

  return map;
}

export function useAvailability({
  spaceId,
  bookingTarget,
  initialSelection = null,
  openingHour = 9,
  closingHour = 21,
  getOperatingHoursForDate,
  isDayClosed,
  onSelectionChange,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [allBookings, setAllBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('Time Slots');
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [selectedSlotIndexes, setSelectedSlotIndexes] = useState([]);
  const [, setAnchorHourIndex] = useState(null);
  const [selectedRangeKeys, setSelectedRangeKeys] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const [userAdjustedSelection, setUserAdjustedSelection] = useState(false);

  const requestIdRef = useRef(0);
  const dayMetaCacheRef = useRef(new Map());
  const planInitKeyRef = useRef('');
  const initialSelectionKeyRef = useRef('');
  const initialSlotsHydratedKeyRef = useRef('');

  const resolvedBookingTarget = useMemo(
    () =>
      bookingTarget
        ? {
            id: bookingTarget?.id || null,
            resourceId: bookingTarget?.resourceId || null,
            mode: bookingTarget?.mode || null,
            planId: bookingTarget?.planId || null,
            planType: bookingTarget?.planType || null,
            name: bookingTarget?.name || bookingTarget?.title || bookingTarget?.label || null,
            type: bookingTarget?.type || null,
            spaceType: bookingTarget?.spaceType || null,
          }
        : null,
    [
      bookingTarget?.id,
      bookingTarget?.mode,
      bookingTarget?.name,
      bookingTarget?.planId,
      bookingTarget?.planType,
      bookingTarget?.resourceId,
      bookingTarget?.spaceType,
      bookingTarget?.title,
      bookingTarget?.type,
    ]
  );
  const bookingTargetResetKey = useMemo(
    () =>
      JSON.stringify({
        spaceId: spaceId || '',
        mode: resolvedBookingTarget?.mode || '',
        id: resolvedBookingTarget?.id || '',
        planId: resolvedBookingTarget?.planId || '',
        planType: resolvedBookingTarget?.planType || resolvedBookingTarget?.type || '',
      }),
    [
      resolvedBookingTarget?.id,
      resolvedBookingTarget?.mode,
      resolvedBookingTarget?.planId,
      resolvedBookingTarget?.planType,
      resolvedBookingTarget?.type,
      spaceId,
    ]
  );

  const today = useMemo(() => startOfDay(now), [now]);
  const hourlyWindowStart = today;
  const hourlyWindowEnd = useMemo(() => startOfDay(addDays(today, 1)), [today]);
  const todayKey = useMemo(() => toDateKey(today), [today]);
  const isPlanPurchaseMode = resolvedBookingTarget?.mode === 'plan';
  const planPurchaseType = useMemo(
    () => normalizePlan(resolvedBookingTarget?.planType || resolvedBookingTarget?.type || 'daily'),
    [resolvedBookingTarget?.planType, resolvedBookingTarget?.type]
  );
  const planMonthStart = useMemo(() => startOfMonth(today), [today]);
  const planMonthEnd = useMemo(() => endOfMonth(today), [today]);
  const nextMonthStart = useMemo(() => addMonths(planMonthStart, 1), [planMonthStart]);
  const nextMonthEnd = useMemo(() => endOfMonth(nextMonthStart), [nextMonthStart]);
  const planInputMinDate = useMemo(
    () => (planPurchaseType === 'monthly' ? planMonthStart : today),
    [planMonthStart, planPurchaseType, today]
  );
  const planInputMaxDate = planMonthEnd;
  const planSelectionLocked = isPlanPurchaseMode && planPurchaseType === 'monthly';

  const refreshBookings = useCallback(async () => {
    if (!spaceId) return;

    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');

    try {
      const response = await getSpaceBookings(spaceId);
      if (requestId !== requestIdRef.current) return;

      const normalized = normalizeBookings(response?.data?.bookings || response?.bookings || []);
      setAllBookings(normalized);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err?.message || 'Failed to load bookings');
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [spaceId]);

  useEffect(() => {
    refreshBookings();
    return () => {
      requestIdRef.current += 1;
    };
  }, [refreshBookings]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshBookings();
      }
    };

    window.addEventListener('focus', refreshBookings);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshBookings);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refreshBookings]);

  useEffect(() => {
    setSelectedSlotIndexes((previous) => (previous.length > 0 ? [] : previous));
    setAnchorHourIndex(null);
    setSelectedRangeKeys((previous) => (previous.length > 0 ? [] : previous));
    const resetDate = startOfDay(new Date());
    setSelectedDate(resetDate);
    setCurrentMonth(startOfMonth(resetDate));
    initialSlotsHydratedKeyRef.current = '';
    initialSelectionKeyRef.current = '';
    setUserAdjustedSelection(false);
    setError('');
    setActiveTab(resolvedBookingTarget?.mode === 'plan' ? 'Date Range' : 'Time Slots');
  }, [bookingTargetResetKey, resolvedBookingTarget?.mode]);

  useEffect(() => {
    const selectionKey = JSON.stringify({
      spaceId,
      targetMode: resolvedBookingTarget?.mode || '',
      targetId: resolvedBookingTarget?.id || '',
      startDateTime: initialSelection?.startDateTime || '',
      endDateTime: initialSelection?.endDateTime || '',
      bookingType: initialSelection?.bookingType || '',
      selectedDateKeys: initialSelection?.selectedDateKeys || [],
      selectedSlots: (initialSelection?.selectedSlots || []).map((slot) => ({
        start: slot?.start || '',
        end: slot?.end || '',
      })),
    });

    if (!initialSelection?.startDateTime || initialSelectionKeyRef.current === selectionKey) {
      return;
    }

    initialSelectionKeyRef.current = selectionKey;
    initialSlotsHydratedKeyRef.current = '';

    const isTimeSlotsMode =
      initialSelection?.mode === 'Time Slots' ||
      (Array.isArray(initialSelection?.selectedSlots) &&
        initialSelection.selectedSlots.length > 0 &&
        normalizePlan(initialSelection?.bookingType) === 'hourly');

    const nextSelectedDate = initialSelection?.selectedDate
      ? new Date(initialSelection.selectedDate)
      : initialSelection?.startDateTime
      ? new Date(initialSelection.startDateTime)
      : new Date();

    if (!Number.isNaN(nextSelectedDate.getTime())) {
      nextSelectedDate.setHours(0, 0, 0, 0);
      setSelectedDate(nextSelectedDate);
      setCurrentMonth(startOfMonth(nextSelectedDate));
    }

    setActiveTab(isTimeSlotsMode ? 'Time Slots' : 'Date Range');
    setSelectedRangeKeys(
      Array.isArray(initialSelection?.selectedDateKeys)
        ? initialSelection.selectedDateKeys.filter(Boolean)
        : [],
    );
    setUserAdjustedSelection(false);

    if (!isTimeSlotsMode) {
      setSelectedSlotIndexes([]);
      setAnchorHourIndex(null);
    }
  }, [
    resolvedBookingTarget?.id,
    resolvedBookingTarget?.mode,
    initialSelection,
    spaceId,
  ]);

  useEffect(() => {
    if (!selectedDate || isSameMonth(selectedDate, currentMonth)) return;

    const targetMonth = startOfMonth(selectedDate);
    if (!isPlanPurchaseMode && activeTab === 'Date Range') {
      if (selectedRangeKeys.length === 0) return;
      if (targetMonth.getTime() < planMonthStart.getTime()) {
        setCurrentMonth(planMonthStart);
        return;
      }
      if (targetMonth.getTime() > nextMonthStart.getTime()) {
        setCurrentMonth(nextMonthStart);
        return;
      }
    }

    setCurrentMonth(targetMonth);
  }, [
    activeTab,
    currentMonth,
    isPlanPurchaseMode,
    nextMonthStart,
    planMonthStart,
    selectedDate,
    selectedRangeKeys.length,
  ]);

  useEffect(() => {
    if (isPlanPurchaseMode || activeTab !== 'Date Range') return;

    setCurrentMonth((previous) => {
      if (previous.getTime() < planMonthStart.getTime()) return planMonthStart;
      if (previous.getTime() > nextMonthStart.getTime()) return nextMonthStart;
      return previous;
    });
  }, [activeTab, isPlanPurchaseMode, nextMonthStart, planMonthStart]);

  const activeBookings = useMemo(
    () => allBookings.filter((booking) => isBookingActive(booking, now)),
    [allBookings, now]
  );

  const visibleBookings = useMemo(
    () => getScopedBookings(activeBookings, resolvedBookingTarget),
    [activeBookings, resolvedBookingTarget]
  );

  const visibleBookingsByDate = useMemo(
    () => buildBookingsByDateMap(visibleBookings),
    [visibleBookings]
  );

  useEffect(() => {
    dayMetaCacheRef.current.clear();
  }, [
    visibleBookingsByDate,
    now,
    openingHour,
    closingHour,
    getOperatingHoursForDate,
    isDayClosed,
    isPlanPurchaseMode,
    planMonthStart,
  ]);

  const resolveOperatingHours = useCallback(
    (date) => {
      if (typeof getOperatingHoursForDate === 'function') {
        const resolved = getOperatingHoursForDate(date) || {};
        return {
          openingHour: Number(resolved?.openingHour ?? openingHour),
          closingHour: Number(resolved?.closingHour ?? closingHour),
        };
      }

      return {
        openingHour: Number(openingHour),
        closingHour: Number(closingHour),
      };
    },
    [closingHour, getOperatingHoursForDate, openingHour]
  );

  const getDayInventoryMeta = useCallback(
    (day) => {
      const normalizedDay = startOfDay(day);
      const dateKey = toDateKey(normalizedDay);

      if (typeof isDayClosed === 'function' && isDayClosed(normalizedDay)) {
        return {
          date: normalizedDay,
          dateKey,
          status: 'closed',
          remaining: 0,
          totalSlots: 0,
          futureSlotsCount: 0,
          availableSlots: [],
          slots: [],
          isSelectable: false,
          isFullDayBookable: false,
          hasAnyBookableSlot: false,
          openingHour: null,
          closingHour: null,
        };
      }

      const { openingHour: startHour, closingHour: endHour } = resolveOperatingHours(normalizedDay);
      const dayBookings = visibleBookingsByDate.get(dateKey) || [];

      const slots = buildHourlySlots(normalizedDay, startHour, endHour).map((slot) => {
        const slotBookings = getBookingsForSlot(slot, dayBookings);
        const isPast = hasSlotStarted(slot, now);
        const isBooked = slotBookings.length > 0;

        return {
          ...slot,
          available: !isPast && !isBooked,
          isPast,
          isBooked,
        };
      });

      const futureSlots = slots.filter((slot) => !slot.isPast);
      const availableSlots = slots.filter((slot) => slot.available);
      const bookedSlots = slots.filter((slot) => slot.isBooked);

      let status = 'available';
      if (futureSlots.length === 0) {
        status = 'past';
      } else if (availableSlots.length === 0) {
        status = 'full';
      } else if (availableSlots.length < slots.length) {
        status = 'partial';
      }

      const meta = {
        date: normalizedDay,
        dateKey,
        status,
        remaining: availableSlots.length,
        totalSlots: slots.length,
        bookedQuantity: bookedSlots.length,
        futureSlotsCount: futureSlots.length,
        availableSlots,
        slots,
        isSelectable: availableSlots.length > 0,
        hasAnyBookableSlot: availableSlots.length > 0,
        isFullDayBookable: slots.length > 0 && availableSlots.length === slots.length,
        openingHour: startHour,
        closingHour: endHour,
      };

      return meta;
    },
    [isDayClosed, now, resolveOperatingHours, visibleBookingsByDate]
  );

  const dateRangeWindowStart = useMemo(() => {
    let cursor = startOfDay(today);
    const searchEnd = startOfDay(nextMonthEnd);

    while (cursor.getTime() <= searchEnd.getTime()) {
      const meta = getDayInventoryMeta(cursor);
      if (meta.isFullDayBookable) return cursor;
      cursor = addDays(cursor, 1);
    }

    return startOfDay(today);
  }, [getDayInventoryMeta, nextMonthEnd, today]);

  const dateRangeWindowEnd = nextMonthEnd;
  const availabilityWindowEnd = nextMonthEnd;
  const maxBookableDate = dateRangeWindowEnd;

  const getDayMeta = useCallback(
    (day) => {
      const normalizedDay = startOfDay(day);
      const dateKey = toDateKey(normalizedDay);

      const cached = dayMetaCacheRef.current.get(dateKey);
      if (cached) return cached;

      if (isPlanPurchaseMode && !isSameMonth(normalizedDay, planMonthStart)) {
        const meta = {
          date: normalizedDay,
          dateKey,
          status: 'locked',
          remaining: 0,
          totalSlots: 0,
          futureSlotsCount: 0,
          availableSlots: [],
          slots: [],
          isSelectable: false,
          isFullDayBookable: false,
          hasAnyBookableSlot: false,
          openingHour: null,
          closingHour: null,
        };

        dayMetaCacheRef.current.set(dateKey, meta);
        return meta;
      }

      if (
        normalizedDay.getTime() < today.getTime() ||
        normalizedDay.getTime() > availabilityWindowEnd.getTime()
      ) {
        const meta = {
          date: normalizedDay,
          dateKey,
          status: normalizedDay.getTime() < today.getTime() ? 'past' : 'locked',
          remaining: 0,
          totalSlots: 0,
          futureSlotsCount: 0,
          availableSlots: [],
          slots: [],
          isSelectable: false,
          isFullDayBookable: false,
          hasAnyBookableSlot: false,
          openingHour: null,
          closingHour: null,
        };

        dayMetaCacheRef.current.set(dateKey, meta);
        return meta;
      }

      const meta = getDayInventoryMeta(normalizedDay);
      dayMetaCacheRef.current.set(dateKey, meta);
      return meta;
    },
    [
      availabilityWindowEnd,
      getDayInventoryMeta,
      isPlanPurchaseMode,
      planMonthStart,
      today,
    ]
  );

  const isDateInHourlyWindow = useCallback(
    (date) => {
      if (!date) return false;
      const normalized = startOfDay(date).getTime();
      return (
        normalized >= hourlyWindowStart.getTime() &&
        normalized <= hourlyWindowEnd.getTime()
      );
    },
    [hourlyWindowEnd, hourlyWindowStart]
  );

  const isPlanSelectableDate = useCallback(
    (date) => {
      if (!date || !isPlanPurchaseMode) return false;
      const normalized = startOfDay(date);
      if (!isSameMonth(normalized, planMonthStart)) return false;
      const meta = getDayMeta(normalized);
      return !['closed', 'locked', 'past', 'full'].includes(meta.status);
    },
    [getDayMeta, isPlanPurchaseMode, planMonthStart]
  );

  const findNextPlanDateKey = useCallback(
    (fromDate = today) => {
      let cursor = startOfDay(fromDate);
      if (cursor.getTime() < today.getTime()) cursor = new Date(today);

      while (cursor.getTime() <= planMonthEnd.getTime()) {
        if (isPlanSelectableDate(cursor)) return toDateKey(cursor);
        cursor = addDays(cursor, 1);
      }

      return null;
    },
    [isPlanSelectableDate, planMonthEnd, today]
  );

  const buildPlanWeekKeys = useCallback(
    (startDate = today) => {
      const keys = [];
      let cursor = startOfDay(startDate);
      if (cursor.getTime() < today.getTime()) cursor = new Date(today);

      while (cursor.getTime() <= planMonthEnd.getTime() && keys.length < 7) {
        if (isPlanSelectableDate(cursor)) {
          keys.push(toDateKey(cursor));
        }
        cursor = addDays(cursor, 1);
      }

      return keys.length === 7 ? keys : [];
    },
    [isPlanSelectableDate, planMonthEnd, today]
  );

  const buildDefaultPlanRangeKeys = useCallback(() => {
    if (!isPlanPurchaseMode) return [];

    if (planPurchaseType === 'monthly') {
      return buildDateKeysBetween(planMonthStart, planMonthEnd);
    }

    if (planPurchaseType === 'weekly') {
      return buildPlanWeekKeys(today);
    }

    const dateKey = findNextPlanDateKey(today);
    return dateKey ? [dateKey] : [];
  }, [
    buildPlanWeekKeys,
    findNextPlanDateKey,
    isPlanPurchaseMode,
    planMonthEnd,
    planMonthStart,
    planPurchaseType,
    today,
  ]);

  const findNextBookableDate = useCallback(
    (fromDate = today) => {
      let cursor = startOfDay(fromDate);

      if (cursor.getTime() < today.getTime()) {
        cursor = new Date(today);
      }

      while (cursor.getTime() <= hourlyWindowEnd.getTime()) {
        const meta = getDayMeta(cursor);
        if (meta.hasAnyBookableSlot) return cursor;
        cursor = addDays(cursor, 1);
      }

      return null;
    },
    [getDayMeta, hourlyWindowEnd, today]
  );

  useEffect(() => {
    if (!isPlanPurchaseMode) {
      planInitKeyRef.current = '';
      return;
    }

    const planInitKey = [
      spaceId || '',
      resolvedBookingTarget?.planId || '',
      planPurchaseType,
      todayKey,
    ].join(':');

    if (planInitKeyRef.current === planInitKey) return;

    planInitKeyRef.current = planInitKey;
    const nextKeys = buildDefaultPlanRangeKeys();
    const firstDate = nextKeys[0] ? parseDateKey(nextKeys[0]) : today;

    setActiveTab('Date Range');
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
    setSelectedRangeKeys(nextKeys);
    setSelectedDate(firstDate || today);
    setCurrentMonth(planMonthStart);
  }, [
    resolvedBookingTarget?.planId,
    buildDefaultPlanRangeKeys,
    isPlanPurchaseMode,
    planMonthStart,
    planPurchaseType,
    spaceId,
    today,
    todayKey,
  ]);

  useEffect(() => {
    if (activeTab !== 'Time Slots') return;

    const currentMeta = getDayMeta(selectedDate);
    if (isDateInHourlyWindow(selectedDate) && currentMeta.hasAnyBookableSlot) return;

    const next = findNextBookableDate(
      !isDateInHourlyWindow(selectedDate) || selectedDate.getTime() <= today.getTime()
        ? today
        : selectedDate
    );
    if (!next || isSameDay(next, selectedDate)) return;

    setSelectedDate(next);
    setCurrentMonth(startOfMonth(next));
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }, [activeTab, findNextBookableDate, getDayMeta, isDateInHourlyWindow, selectedDate, today]);

  useEffect(() => {
    setSelectedRangeKeys((previous) => {
      if (activeTab !== 'Time Slots') return previous;

      return previous.filter((key) => {
        const date = parseDateKey(key);
        return date ? !['locked', 'past'].includes(getDayMeta(date).status) : false;
      });
    });
  }, [activeTab, getDayMeta, now, visibleBookingsByDate]);

  useEffect(() => {
    if (!DEBUG_AVAIL) return;
    console.log('[AVAIL] bookingTarget:', resolvedBookingTarget);
    console.log('[AVAIL] allBookings:', allBookings.length);
    console.log('[AVAIL] activeBookings:', activeBookings.length);
    console.log('[AVAIL] visibleBookings:', visibleBookings.length);
  }, [activeBookings.length, allBookings.length, resolvedBookingTarget, visibleBookings.length]);

  const monthCells = useMemo(() => buildMonthGrid(currentMonth), [currentMonth]);
  const datePickerMonths = useMemo(() => {
    const pickerStart = isPlanPurchaseMode ? planInputMinDate : planMonthStart;
    const pickerEnd = isPlanPurchaseMode ? planInputMaxDate : nextMonthEnd;

    if (!pickerStart || !pickerEnd) return [];

    const months = [];
    let cursor = startOfMonth(pickerStart);
    const endMonth = startOfMonth(pickerEnd);

    while (cursor.getTime() <= endMonth.getTime()) {
      const monthStart = new Date(cursor);

      months.push({
        key: toDateKey(monthStart),
        month: monthStart,
        cells: buildMonthGrid(monthStart).map((day) => {
          const normalizedDay = startOfDay(day);

          return {
            key: toDateKey(normalizedDay),
            day: normalizedDay,
            isCurrentMonth: isSameMonth(normalizedDay, monthStart),
            meta: getDayMeta(normalizedDay),
          };
        }),
      });

      cursor = addMonths(cursor, 1);
    }

    return months;
  }, [
    getDayMeta,
    isPlanPurchaseMode,
    nextMonthEnd,
    planInputMaxDate,
    planInputMinDate,
    planMonthStart,
  ]);
  const weekDates = useMemo(
    () => [hourlyWindowStart, hourlyWindowEnd],
    [hourlyWindowEnd, hourlyWindowStart]
  );

  const selectedRangeDates = useMemo(() => {
    return selectedRangeKeys
      .map((key) => parseDateKey(key))
      .filter(Boolean)
      .sort((a, b) => a.getTime() - b.getTime());
  }, [selectedRangeKeys]);

  const rangeSelectionMonthKey = useMemo(
    () => (selectedRangeDates[0] ? getMonthKey(selectedRangeDates[0]) : ''),
    [selectedRangeDates]
  );

  const trackedDateKeys = useMemo(() => {
    const map = new Map();
    [...monthCells, ...weekDates, selectedDate, ...selectedRangeDates].forEach((date) => {
      if (!date) return;
      map.set(toDateKey(date), startOfDay(date));
    });
    return Array.from(map.values());
  }, [monthCells, selectedDate, selectedRangeDates, weekDates]);

  const dayStatusMap = useMemo(() => {
    const map = new Map();
    trackedDateKeys.forEach((date) => {
      const meta = getDayMeta(date);
      map.set(meta.dateKey, meta);
    });
    return map;
  }, [getDayMeta, trackedDateKeys]);

  const selectedDayStatus =
    dayStatusMap.get(toDateKey(selectedDate)) || getDayMeta(selectedDate);

  const hourlyAvailability = useMemo(() => selectedDayStatus.slots || [], [selectedDayStatus]);

  useEffect(() => {
    setSelectedSlotIndexes((previous) => {
      const nextIndexes = previous.filter((index) => {
        const slotMeta = hourlyAvailability?.[index];
        return Boolean(slotMeta?.available);
      });

      if (
        nextIndexes.length === previous.length &&
        nextIndexes.every((value, index) => value === previous[index])
      ) {
        return previous;
      }

      return nextIndexes;
    });
  }, [hourlyAvailability]);

  useEffect(() => {
    if (
      !initialSelection?.startDateTime ||
      !Array.isArray(initialSelection?.selectedSlots) ||
      initialSelection.selectedSlots.length === 0 ||
      activeTab !== 'Time Slots' ||
      !hourlyAvailability.length
    ) {
      return;
    }

    const slotHydrationKey = JSON.stringify({
      spaceId,
      startDateTime: initialSelection.startDateTime,
      selectedSlots: initialSelection.selectedSlots.map((slot) => ({
        start: slot?.start || '',
        end: slot?.end || '',
      })),
    });

    if (initialSlotsHydratedKeyRef.current === slotHydrationKey) {
      return;
    }

    const desiredKeys = new Set(
      initialSelection.selectedSlots.map((slot) =>
        `${new Date(slot?.start || '').toISOString()}|${new Date(slot?.end || '').toISOString()}`,
      ),
    );

    const nextIndexes = hourlyAvailability
      .map((slot, index) => ({
        index,
        key: `${slot.start.toISOString()}|${slot.end.toISOString()}`,
      }))
      .filter((slot) => desiredKeys.has(slot.key))
      .map((slot) => slot.index);

    if (nextIndexes.length > 0) {
      setSelectedSlotIndexes(nextIndexes);
      setAnchorHourIndex(nextIndexes[0] ?? null);
      initialSlotsHydratedKeyRef.current = slotHydrationKey;
    }
  }, [activeTab, hourlyAvailability, initialSelection, spaceId]);

  const selectedHourlyBlocks = useMemo(() => {
    return selectedSlotIndexes
      .map((index) => hourlyAvailability[index])
      .filter(Boolean)
      .sort((a, b) => a.start.getTime() - b.start.getTime());
  }, [hourlyAvailability, selectedSlotIndexes]);

  const selectedTimeRangeLabel = useMemo(
    () => formatSelectedTimeLabel(selectedHourlyBlocks),
    [selectedHourlyBlocks]
  );

  const selectedSlot = useMemo(
    () =>
      selectedHourlyBlocks.length > 0
        ? {
            start: selectedHourlyBlocks[0].start,
            end: selectedHourlyBlocks[selectedHourlyBlocks.length - 1].end,
            label: selectedTimeRangeLabel,
          }
        : null,
    [selectedHourlyBlocks, selectedTimeRangeLabel]
  );

  const rangeStart = selectedRangeDates[0] || null;
  const rangeEnd = selectedRangeDates[selectedRangeDates.length - 1] || null;

  const selectedDayBookings = useMemo(
    () => getBookingsForDay(selectedDate, visibleBookings),
    [selectedDate, visibleBookings]
  );

  const selectedDateRangeLabel = useMemo(
    () => formatSelectedDateLabel(selectedRangeDates),
    [selectedRangeDates]
  );

  const restorationIssues = useMemo(() => {
    if (!initialSelection?.startDateTime || userAdjustedSelection) return [];

    const issues = [];
    const initialMode =
      initialSelection?.mode ||
      (Array.isArray(initialSelection?.selectedSlots) &&
      initialSelection.selectedSlots.length > 0
        ? 'Time Slots'
        : 'Date Range');

    if (initialMode === 'Time Slots') {
      const requestedSlots = Array.isArray(initialSelection?.selectedSlots)
        ? initialSelection.selectedSlots
        : [];

      const availableKeys = new Set(
        hourlyAvailability
          .filter((slot) => slot?.available && !slot?.isPast)
          .map((slot) => `${slot.start.toISOString()}|${slot.end.toISOString()}`),
      );

      const missingSlots = requestedSlots.filter((slot) => {
        const start = slot?.start ? new Date(slot.start) : null;
        const end = slot?.end ? new Date(slot.end) : null;
        if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
          return false;
        }
        return !availableKeys.has(`${start.toISOString()}|${end.toISOString()}`);
      });

      if (missingSlots.length > 0) {
        issues.push({
          code: 'restored_slots_unavailable',
          message:
            'Some previously selected time slots are no longer available. Review your saved selection before continuing.',
          blocking: true,
          severity: 'error',
          meta: {
            missingSlots: missingSlots.map((slot) => slot?.label || slot?.start || ''),
          },
        });
      }
    } else {
      const requestedKeys = Array.isArray(initialSelection?.selectedDateKeys)
        ? initialSelection.selectedDateKeys
        : [];

      const unavailableDates = requestedKeys.filter((key) => {
        const date = parseDateKey(key);
        if (!date) return false;
        const meta = getDayMeta(date);
        return ['closed', 'locked', 'past', 'full', 'partial'].includes(meta.status);
      });

      if (unavailableDates.length > 0) {
        issues.push({
          code: 'restored_dates_unavailable',
          message:
            'Some previously selected dates are no longer available. Review your saved date selection before continuing.',
          blocking: true,
          severity: 'error',
          meta: {
            unavailableDates,
          },
        });
      }
    }

    return issues;
  }, [getDayMeta, hourlyAvailability, initialSelection, userAdjustedSelection]);

  const isRangeDateSelectable = useCallback(
    (date) => {
      if (!date) return false;
      if (isPlanPurchaseMode) {
        return isPlanSelectableDate(date) || planPurchaseType === 'monthly';
      }
      const normalized = startOfDay(date);
      if (
        normalized.getTime() < dateRangeWindowStart.getTime() ||
        normalized.getTime() > dateRangeWindowEnd.getTime()
      ) {
        return false;
      }
      if (rangeSelectionMonthKey && getMonthKey(normalized) !== rangeSelectionMonthKey) {
        return false;
      }
      const meta = getDayMeta(date);
      return !['locked', 'past', 'full', 'partial'].includes(meta.status);
    },
    [
      dateRangeWindowEnd,
      dateRangeWindowStart,
      getDayMeta,
      isPlanPurchaseMode,
      isPlanSelectableDate,
      planPurchaseType,
      rangeSelectionMonthKey,
    ]
  );

  const isSelectableRangeBetween = useCallback(
    (startDate, endDate) => {
      if (!startDate || !endDate) return false;
      const keys = buildDateKeysBetween(startDate, endDate);
      return keys.every((key) => {
        const date = parseDateKey(key);
        return isRangeDateSelectable(date);
      });
    },
    [isRangeDateSelectable]
  );

  const selectionComputation = useMemo(() => {
    const emptySelection = {
      bookingType: null,
      chargeLines: [],
      bookingSegments: [],
      startDateTime: null,
      endDateTime: null,
      displayStart: '',
      displayEnd: '',
      canBook: false,
      summaryLabel:
        activeTab === 'Time Slots'
          ? 'Select one or more slots to continue'
          : 'Select one or more dates to continue',
      hasGaps: false,
      hasPartialDays: false,
      selectedDateCount: activeTab === 'Time Slots' ? 1 : selectedRangeDates.length,
    };

    if (isPlanPurchaseMode) {
      return buildPlanPurchaseSelection({
        planType: planPurchaseType,
        selectedRangeDates,
        getDayMeta,
      });
    }

    if (activeTab === 'Time Slots') {
      if (selectedHourlyBlocks.length === 0) return emptySelection;

      const selectedSlotKeySet = new Set(
        selectedHourlyBlocks.map((slot) => `${slot.start.toISOString()}|${slot.end.toISOString()}`)
      );
      const allBookableDaySlotsSelected =
        selectedDayStatus?.isFullDayBookable &&
        hourlyAvailability.length > 0 &&
        selectedHourlyBlocks.length === hourlyAvailability.length &&
        hourlyAvailability.every(
          (slot) =>
            slot?.available &&
            !slot?.isPast &&
            selectedSlotKeySet.has(`${slot.start.toISOString()}|${slot.end.toISOString()}`)
        );

      if (allBookableDaySlotsSelected) {
        const bookingSegments = buildDailySegments([selectedDate]);
        const dateKey = toDateKey(selectedDate);

        return {
          bookingType: 'daily',
          chargeLines: [
            {
              planType: 'daily',
              units: 1,
              dateKeys: [dateKey],
              label: `1 full day selected • ${formatLongDate(selectedDate)}`,
            },
          ],
          bookingSegments,
          startDateTime: bookingSegments[0]?.startDateTime || null,
          endDateTime: bookingSegments[bookingSegments.length - 1]?.endDateTime || null,
          displayStart: formatDateTime(bookingSegments[0]?.startDateTime),
          displayEnd: formatDateTime(bookingSegments[bookingSegments.length - 1]?.endDateTime),
          canBook: bookingSegments.length > 0,
          summaryLabel: `Daily pricing applied automatically • ${formatLongDate(selectedDate)}`,
          hasGaps: false,
          hasPartialDays: false,
          selectedDateCount: 1,
        };
      }

      const bookingType = 'hourly';
      const chargeLines = [
        {
          planType: bookingType,
          units: selectedHourlyBlocks.length,
          dateKeys: [toDateKey(selectedDate)],
          label: `${selectedHourlyBlocks.length} slot${
            selectedHourlyBlocks.length === 1 ? '' : 's'
          } • ${formatLongDate(selectedDate)}`,
        },
      ];

      const bookingSegments = mergeContiguousSlots(selectedHourlyBlocks).map((segment) =>
        createSegment(segment.start, segment.end, 'hourly')
      );

      return {
        bookingType,
        chargeLines,
        bookingSegments,
        startDateTime: bookingSegments[0]?.startDateTime || null,
        endDateTime: bookingSegments[bookingSegments.length - 1]?.endDateTime || null,
        displayStart: formatDateTime(bookingSegments[0]?.startDateTime),
        displayEnd: formatDateTime(bookingSegments[bookingSegments.length - 1]?.endDateTime),
        canBook: bookingSegments.length > 0,
        summaryLabel: `${selectedHourlyBlocks.length} hourly slot${
          selectedHourlyBlocks.length === 1 ? '' : 's'
        } selected`,
        hasGaps: false,
        hasPartialDays: false,
        selectedDateCount: 1,
      };
    }

    const hasPartialRangeDates = selectedRangeDates.some(
      (date) => getDayMeta(date).status === 'partial'
    );
    if (hasPartialRangeDates) {
      return {
        ...emptySelection,
        summaryLabel: 'Partial-day bookings are only available through Time Slot booking.',
        hasPartialDays: true,
      };
    }

    return buildRangePricing({
      selectedRangeDates,
      getDayMeta,
      today,
    });
  }, [
    activeTab,
    getDayMeta,
    isPlanPurchaseMode,
    planPurchaseType,
    hourlyAvailability,
    selectedDate,
    selectedDayStatus?.isFullDayBookable,
    selectedHourlyBlocks,
    selectedRangeDates,
    today,
  ]);

  const durationCount =
    isPlanPurchaseMode || activeTab === 'Date Range'
      ? selectedRangeDates.length
      : selectionComputation.bookingType === 'daily'
        ? 1
      : selectedHourlyBlocks.length;

  const canPrev = useMemo(() => {
    if (isPlanPurchaseMode) return false;
    if (activeTab === 'Date Range') {
      if (rangeSelectionMonthKey) return false;
      return currentMonth.getTime() > planMonthStart.getTime();
    }
    return selectedDate.getTime() > hourlyWindowStart.getTime();
  }, [
    activeTab,
    currentMonth,
    hourlyWindowStart,
    isPlanPurchaseMode,
    planMonthStart,
    rangeSelectionMonthKey,
    selectedDate,
  ]);

  const canNext = useMemo(() => {
    if (isPlanPurchaseMode) return false;
    if (activeTab === 'Date Range') {
      if (rangeSelectionMonthKey) return false;
      return currentMonth.getTime() < nextMonthStart.getTime();
    }
    return selectedDate.getTime() < hourlyWindowEnd.getTime();
  }, [
    activeTab,
    currentMonth,
    hourlyWindowEnd,
    isPlanPurchaseMode,
    nextMonthStart,
    rangeSelectionMonthKey,
    selectedDate,
  ]);

  const isCompleteMonthBookable = useCallback(
    (monthStart) => {
      return getDatesForMonth(monthStart).every((date) => {
        const meta = getDayMeta(date);
        return meta.isFullDayBookable && !['closed', 'locked', 'past', 'full', 'partial'].includes(meta.status);
      });
    },
    [getDayMeta]
  );

  const selectCompleteMonthOrShowError = useCallback(
    (monthStart) => {
      if (!monthStart) return false;

      const resourceName = resolvedBookingTarget?.name || 'Selected resource';
      const monthLabel = new Intl.DateTimeFormat('en-IN', {
        month: 'long',
        year: 'numeric',
      }).format(monthStart);

      if (!isCompleteMonthBookable(monthStart)) {
        setError(
          `${resourceName} monthly booking is unavailable for ${monthLabel}. Please choose current-month daily/weekly booking or another resource.`
        );
        return false;
      }

      const monthDates = getDatesForMonth(monthStart);
      setSelectedRangeKeys(monthDates.map((date) => toDateKey(date)));
      setSelectedDate(monthDates[0]);
      setCurrentMonth(startOfMonth(monthStart));
      setSelectedSlotIndexes([]);
      setAnchorHourIndex(null);
      setUserAdjustedSelection(true);
      setError('');
      setActiveTab('Date Range');
      return true;
    },
    [isCompleteMonthBookable, resolvedBookingTarget?.name]
  );

  const handleBookForMonth = useCallback(() => {
    if (isPlanPurchaseMode) return;

    const resourceName = resolvedBookingTarget?.name || 'Selected resource';
    const candidates = [planMonthStart, nextMonthStart];
    const monthToBook = candidates.find((monthStart) => isCompleteMonthBookable(monthStart));

    if (!monthToBook) {
      setError(
        `${resourceName} monthly booking is not available. Please select another resource or continue with daily/weekly booking.`
      );
      return;
    }

    selectCompleteMonthOrShowError(monthToBook);
  }, [
    isCompleteMonthBookable,
    isPlanPurchaseMode,
    nextMonthStart,
    planMonthStart,
    resolvedBookingTarget?.name,
    selectCompleteMonthOrShowError,
  ]);

  const handleToday = useCallback(() => {
    if (isPlanPurchaseMode) {
      const nextKeys = buildDefaultPlanRangeKeys();
      const firstDate = nextKeys[0] ? parseDateKey(nextKeys[0]) : today;
      setActiveTab('Date Range');
      setSelectedRangeKeys(nextKeys);
      setSelectedDate(firstDate || today);
      setCurrentMonth(planMonthStart);
      setSelectedSlotIndexes([]);
      setAnchorHourIndex(null);
      return;
    }

    if (activeTab === 'Date Range') {
      setSelectedDate(dateRangeWindowStart);
      setCurrentMonth(planMonthStart);
      setSelectedSlotIndexes([]);
      setAnchorHourIndex(null);
      return;
    }

    const next = findNextBookableDate(today) || today;
    setSelectedDate(next);
    setCurrentMonth(startOfMonth(next));
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }, [
    activeTab,
    buildDefaultPlanRangeKeys,
    dateRangeWindowStart,
    findNextBookableDate,
    isPlanPurchaseMode,
    planMonthStart,
    today,
  ]);

  const handlePrev = useCallback(() => {
    if (!canPrev) return;

    if (activeTab === 'Date Range') {
      setCurrentMonth((previous) => {
        const candidate = addMonths(previous, -1);
        const minimum = planMonthStart;
        return candidate.getTime() < minimum.getTime() ? minimum : candidate;
      });
      return;
    }

    setSelectedDate(hourlyWindowStart);
    setCurrentMonth(startOfMonth(hourlyWindowStart));
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }, [activeTab, canPrev, hourlyWindowStart, planMonthStart]);

  const handleNext = useCallback(() => {
    if (!canNext) return;

    if (activeTab === 'Date Range') {
      setCurrentMonth((previous) => {
        const candidate = addMonths(previous, 1);
        const maximum = nextMonthStart;
        return candidate.getTime() > maximum.getTime() ? maximum : candidate;
      });
      return;
    }

    setSelectedDate(hourlyWindowEnd);
    setCurrentMonth(startOfMonth(hourlyWindowEnd));
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }, [
    activeTab,
    canNext,
    hourlyWindowEnd,
    nextMonthStart,
  ]);

  const handleTimeDayClick = useCallback(
    (day) => {
      if (isPlanPurchaseMode) return;
      if (!isDateInHourlyWindow(day)) return;
      const meta = getDayMeta(day);
      if (!meta.hasAnyBookableSlot) return;

      setError('');
      setSelectedDate(startOfDay(day));
      setCurrentMonth(startOfMonth(day));
      setSelectedSlotIndexes([]);
      setAnchorHourIndex(null);
      setUserAdjustedSelection(true);
    },
    [getDayMeta, isDateInHourlyWindow, isPlanPurchaseMode]
  );

  const handleHourClick = useCallback(
    (index) => {
      if (isPlanPurchaseMode) return;
      if (!isDateInHourlyWindow(selectedDate)) return;
      const slot = hourlyAvailability[index];
      if (!slot || !slot.available || slot.isPast || hasSlotStarted(slot)) return;
      setUserAdjustedSelection(true);
      setError('');

      setSelectedSlotIndexes((previous) => {
        const alreadySelected = previous.includes(index);

        if (alreadySelected) {
          const next = previous.filter((value) => value !== index).sort((a, b) => a - b);

          if (next.length === 1) setAnchorHourIndex(next[0]);
          else if (next.length === 0) setAnchorHourIndex(null);

          return next;
        }

        if (previous.length === 0) {
          setAnchorHourIndex(index);
          return [index];
        }

        if (previous.length === 1) {
          const first = previous[0];
          const start = Math.min(first, index);
          const end = Math.max(first, index);
          const next = [];

          for (let cursor = start; cursor <= end; cursor += 1) {
            const availability = hourlyAvailability[cursor];
            if (!availability || !availability.available || availability.isPast || hasSlotStarted(availability)) {
              const merged = [...previous, index]
                .filter((value, valueIndex, array) => array.indexOf(value) === valueIndex)
                .sort((a, b) => a - b);

              setAnchorHourIndex(null);
              return merged;
            }

            next.push(cursor);
          }

          setAnchorHourIndex(null);
          return next;
        }

        return [...previous, index]
          .filter((value, valueIndex, array) => array.indexOf(value) === valueIndex)
          .sort((a, b) => a - b);
      });
    },
    [hourlyAvailability, isDateInHourlyWindow, isPlanPurchaseMode, selectedDate]
  );

  const handleRangeDayClick = useCallback(
    (day) => {
      const meta = getDayMeta(day);
      if (meta.status === 'partial') {
        setError('Partial-day bookings are only available through Time Slot booking.');
        return;
      }
      if (['closed', 'locked', 'past', 'full'].includes(meta.status)) return;

      const clickedDate = startOfDay(day);
      const key = meta.dateKey;
      if (!isPlanPurchaseMode && !isRangeDateSelectable(clickedDate) && !selectedRangeKeys.includes(key)) {
        setError('Choose dates within one calendar month for this booking.');
        return;
      }
      setUserAdjustedSelection(true);
      setError('');

      if (!isPlanPurchaseMode && isSameMonth(clickedDate, nextMonthStart)) {
        selectCompleteMonthOrShowError(nextMonthStart);
        return;
      }

      if (isPlanPurchaseMode) {
        if (planPurchaseType === 'monthly') return;

        if (planPurchaseType === 'weekly') {
          const weekKeys = buildPlanWeekKeys(clickedDate);
          if (weekKeys.length !== 7) return;

          setSelectedRangeKeys((previous) => {
            if (previous.includes(key)) return [];
            return weekKeys;
          });
          setSelectedDate(clickedDate);
          setCurrentMonth(planMonthStart);
          return;
        }

        setSelectedRangeKeys([key]);
        setSelectedDate(clickedDate);
        setCurrentMonth(planMonthStart);
        return;
      }

      setSelectedRangeKeys((previous) => {
        if (previous.includes(key)) {
          return previous.filter((value) => value !== key);
        }
        return [...previous, key].sort();
      });

      setSelectedDate(clickedDate);
      setCurrentMonth(startOfMonth(clickedDate));
    },
    [
      buildPlanWeekKeys,
      getDayMeta,
      isPlanPurchaseMode,
      isRangeDateSelectable,
      planMonthStart,
      planPurchaseType,
      nextMonthStart,
      selectCompleteMonthOrShowError,
      selectedRangeKeys,
    ]
  );

  const handleRangeStartInput = useCallback(
    (value) => {
      const date = fromInputDateValue(value);
      if (!date) return;
      setUserAdjustedSelection(true);

      const meta = getDayMeta(date);
      if (meta.status === 'partial') {
        setError('Partial-day bookings are only available through Time Slot booking.');
        return;
      }
      if (['closed', 'locked', 'past', 'full'].includes(meta.status)) return;
      setError('');

      if (isPlanPurchaseMode) {
        if (planPurchaseType === 'monthly') return;

        if (planPurchaseType === 'weekly') {
          const weekKeys = buildPlanWeekKeys(date);
          if (weekKeys.length !== 7) return;
          setSelectedRangeKeys(weekKeys);
        } else {
          setSelectedRangeKeys([meta.dateKey]);
        }

        setSelectedDate(date);
        setCurrentMonth(planMonthStart);
        return;
      }

      if (!isRangeDateSelectable(date) && !selectedRangeKeys.includes(meta.dateKey)) {
        setError('Choose dates within one calendar month for this booking.');
        return;
      }

      if (isSameMonth(date, nextMonthStart)) {
        selectCompleteMonthOrShowError(nextMonthStart);
        return;
      }

      if (rangeEnd && rangeEnd.getTime() >= date.getTime()) {
        if (!isSelectableRangeBetween(date, rangeEnd)) return;
        setSelectedRangeKeys(buildDateKeysBetween(date, rangeEnd));
      } else {
        setSelectedRangeKeys([meta.dateKey]);
      }

      setSelectedDate(date);
      setCurrentMonth(startOfMonth(date));
    },
    [
      buildPlanWeekKeys,
      getDayMeta,
      isPlanPurchaseMode,
      isRangeDateSelectable,
      isSelectableRangeBetween,
      planMonthStart,
      planPurchaseType,
      rangeEnd,
      nextMonthStart,
      selectCompleteMonthOrShowError,
      selectedRangeKeys,
    ]
  );

  const handleRangeEndInput = useCallback(
    (value) => {
      if (isPlanPurchaseMode) return;
      const date = fromInputDateValue(value);
      if (!date) return;
      setUserAdjustedSelection(true);

      const meta = getDayMeta(date);
      if (meta.status === 'partial') {
        setError('Partial-day bookings are only available through Time Slot booking.');
        return;
      }
      if (['closed', 'locked', 'past', 'full'].includes(meta.status)) return;
      setError('');

      if (!isRangeDateSelectable(date) && !selectedRangeKeys.includes(meta.dateKey)) {
        setError('Choose dates within one calendar month for this booking.');
        return;
      }

      if (isSameMonth(date, nextMonthStart)) {
        selectCompleteMonthOrShowError(nextMonthStart);
        return;
      }

      if (rangeStart) {
        const start = rangeStart.getTime() <= date.getTime() ? rangeStart : date;
        const end = rangeStart.getTime() <= date.getTime() ? date : rangeStart;

        if (!isSelectableRangeBetween(start, end)) return;

        setSelectedRangeKeys(buildDateKeysBetween(start, end));
        setSelectedDate(start);
        setCurrentMonth(startOfMonth(start));
        return;
      }

      setSelectedRangeKeys([meta.dateKey]);
      setSelectedDate(date);
      setCurrentMonth(startOfMonth(date));
    },
    [
      getDayMeta,
      isPlanPurchaseMode,
      isRangeDateSelectable,
      isSelectableRangeBetween,
      nextMonthStart,
      rangeStart,
      selectCompleteMonthOrShowError,
      selectedRangeKeys,
    ]
  );

  useEffect(() => {
    if (typeof onSelectionChange !== 'function') return;

    const blockingRestorationIssues = restorationIssues.filter(
      (issue) => issue?.blocking !== false,
    );

    onSelectionChange({
      mode: isPlanPurchaseMode ? 'Date Range' : activeTab,
      selectedDate,
      selectedSlot,
      selectedSlots: selectedHourlyBlocks,
      selectedSlotCount: selectedHourlyBlocks.length,
      selectedDates: selectedRangeDates,
      selectedDateKeys: selectedRangeDates.map((date) => toDateKey(date)),
      durationCount,
      selectedTimeRangeLabel,
      rangeStart,
      rangeEnd,
      selectedDateRangeLabel,
      bookingCount: selectedDayBookings.length,
      bookingType: selectionComputation.bookingType,
      chargeLines: selectionComputation.chargeLines,
      bookingSegments: selectionComputation.bookingSegments,
      startDateTime: selectionComputation.startDateTime,
      endDateTime: selectionComputation.endDateTime,
      displayStart: selectionComputation.displayStart,
      displayEnd: selectionComputation.displayEnd,
      summaryLabel: selectionComputation.summaryLabel,
      canBook: selectionComputation.canBook && blockingRestorationIssues.length === 0,
      autoSwitchedPlan: selectionComputation.bookingType,
      hasGaps: selectionComputation.hasGaps,
      hasPartialDays: selectionComputation.hasPartialDays,
      selectedDateCount: selectionComputation.selectedDateCount,
      validationIssues: restorationIssues,
      needsReview: blockingRestorationIssues.length > 0,
      spaceId,
      bookingTarget: resolvedBookingTarget,
      refreshBookings,
    });
  }, [
    activeTab,
    durationCount,
    isPlanPurchaseMode,
    onSelectionChange,
    rangeEnd,
    rangeStart,
    refreshBookings,
    selectedDate,
    selectedDateRangeLabel,
    selectedDayBookings.length,
    selectedHourlyBlocks,
    selectedRangeDates,
    selectedSlot,
    selectedTimeRangeLabel,
    restorationIssues,
    resolvedBookingTarget,
    selectionComputation,
    spaceId,
  ]);

  const setCalendarTab = useCallback(
    (nextTab) => {
      if (isPlanPurchaseMode) {
        setActiveTab('Date Range');
        return;
      }
      setActiveTab(nextTab);
    },
    [isPlanPurchaseMode]
  );

  return {
    loading,
    error,
    activeTab: isPlanPurchaseMode ? 'Date Range' : activeTab,
    setActiveTab: setCalendarTab,
    isPlanPurchaseMode,
    planPurchaseType,
    planSelectionLocked,
    planInputMinDate,
    planInputMaxDate,
    currentMonth,
    selectedDate,
    datePickerMonths,
    monthCells,
    weekDates,
    hourlyAvailability,
    dayStatusMap,
    selectedDayStatus,
    selectedDayBookings,
    selectedSlotIndexes,
    selectedHourlyBlocks,
    selectedSlot,
    durationCount,
    selectedTimeRangeLabel,
    selectedDateRangeLabel,
    rangeStart,
    rangeEnd,
    selectedRangeDates,
    rangeSelectionMonthKey,
    dateRangeWindowStart,
    dateRangeWindowEnd,
    maxBookableDate,
    canPrev,
    canNext,
    refreshBookings,
    handleToday,
    handlePrev,
    handleNext,
    handleTimeDayClick,
    handleHourClick,
    handleRangeDayClick,
    handleRangeStartInput,
    handleRangeEndInput,
    handleBookForMonth,
    setSelectedDate,
  };
}
