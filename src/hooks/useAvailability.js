'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getSpaceBookings } from '../lib/api';
import {
  addDays,
  addMonths,
  buildHourlySlots,
  buildMonthGrid,
  formatLongDate,
  fromInputDateValue,
  isPastDate,
  isSameDay,
  isSameMonth,
  overlaps,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toDateKey,
} from '../utils/calendar';

const DEBUG_AVAIL = false;

function normalizeBookings(bookings = []) {
  const getStatus = (booking) => String(booking?.status || 'confirmed').toLowerCase();

  const getHoldExpiry = (booking) => {
    if (!booking?.holdExpiresAt) return null;
    const d = new Date(booking.holdExpiresAt);
    return Number.isNaN(d.getTime()) ? null : d;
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
      .map((seg) => {
        const start = new Date(seg?.startDateTime || seg?.start || booking?.startDateTime);
        const end = new Date(seg?.endDateTime || seg?.end || booking?.endDateTime);

        return {
          ...baseMeta,
          start,
          end,
          segmentId: seg?.id || seg?._id || null,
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
    if (!booking.start || !booking.end) return false;
    if (Number.isNaN(booking.start.getTime()) || Number.isNaN(booking.end.getTime())) {
      return false;
    }

    // Keep confirmed + pending_hold; expiry is handled live below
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
    booking.resources.forEach((r) => {
      candidates.push(r?.resourceId, r?.id, r?._id, r?.resource?._id, r?.resource?.id);
    });
  }

  return candidates.some((id) => String(id || '') === target);
}

function isSpaceLevelBooking(booking) {
  return !booking?.resourceId && !booking?.resource && !booking?.resources?.length;
}

function getScopedBookings(bookings = [], bookingTarget) {
  if (bookingTarget?.mode === 'resource' && bookingTarget?.id) {
    return bookings.filter((b) => matchesResource(b, bookingTarget.id));
  }

  return bookings.filter((b) => isSpaceLevelBooking(b));
}

function getBookingsForDay(day, bookings) {
  const dayStart = startOfDay(day);
  const dayEnd = new Date(day);
  dayEnd.setHours(23, 59, 59, 999);
  return bookings.filter((b) => overlaps(b.start, b.end, dayStart, dayEnd));
}

function getBookingsForSlot(slot, bookings) {
  return bookings.filter((b) => overlaps(b.start, b.end, slot.start, slot.end));
}

function getDaySlotStatus(day, bookings, openingHour, closingHour, now) {
  const slots = buildHourlySlots(day, openingHour, closingHour);

  let bookedSlots = 0;
  let openSlots = 0;

  for (const slot of slots) {
    const isPast = isSameDay(slot.start, now) ? slot.end <= now : false;
    if (isPast) continue;

    openSlots += 1;

    const slotBookings = getBookingsForSlot(slot, bookings);
    if (slotBookings.length > 0) bookedSlots += 1;
  }

  const remaining = Math.max(0, openSlots - bookedSlots);

  return {
    bookedQuantity: bookedSlots,
    remaining,
    status: bookedSlots === 0 ? 'available' : bookedSlots >= openSlots ? 'full' : 'partial',
  };
}

function formatSelectedTimeLabel(blocks = []) {
  if (!blocks.length) return 'No time selected';

  const sorted = [...blocks].sort((a, b) => a.start - b.start);

  const isContiguous = sorted.every((item, idx) => {
    if (idx === 0) return true;
    return sorted[idx - 1].end.getTime() === item.start.getTime();
  });

  if (isContiguous) {
    return `${sorted[0].label} to ${sorted[sorted.length - 1].label}`;
  }

  if (sorted.length <= 3) {
    return sorted.map((s) => s.label).join(', ');
  }

  return `${sorted.length} slots selected`;
}

export function useAvailability({
  spaceId,
  bookingTarget,
  openingHour = 9,
  closingHour = 21,
  onSelectionChange,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [allBookings, setAllBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('Time Slots');
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [selectedSlotIndexes, setSelectedSlotIndexes] = useState([]);
  const [anchorHourIndex, setAnchorHourIndex] = useState(null);
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [now, setNow] = useState(() => new Date());

  const requestIdRef = useRef(0);

  const refreshBookings = useCallback(async () => {
    if (!spaceId) return;

    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');

    try {
      const res = await getSpaceBookings(spaceId);
      if (requestId !== requestIdRef.current) return;

      const normalized = normalizeBookings(res?.data?.bookings || res?.bookings || []);
      setAllBookings(normalized);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err?.message || 'Failed to load bookings');
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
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
      if (document.visibilityState === 'visible') refreshBookings();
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
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }, [bookingTarget, spaceId]);

  useEffect(() => {
    if (selectedDate && !isSameMonth(selectedDate, currentMonth)) {
      setCurrentMonth(startOfMonth(selectedDate));
    }
  }, [selectedDate, currentMonth]);

  const activeBookings = useMemo(
    () => allBookings.filter((b) => isBookingActive(b, now)),
    [allBookings, now]
  );

  const visibleBookings = useMemo(() => {
    return getScopedBookings(activeBookings, bookingTarget);
  }, [activeBookings, bookingTarget]);

  useEffect(() => {
    if (!DEBUG_AVAIL) return;

    console.log('[AVAIL] bookingTarget:', bookingTarget);
    console.log('[AVAIL] allBookings:', allBookings.length);
    console.log('[AVAIL] activeBookings:', activeBookings.length);
    console.log('[AVAIL] visibleBookings:', visibleBookings.length);
  }, [bookingTarget, allBookings, activeBookings, visibleBookings]);

  const monthCells = useMemo(() => buildMonthGrid(currentMonth), [currentMonth]);

  const weekStart = useMemo(() => startOfWeek(selectedDate), [selectedDate]);
  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const hourlySlots = useMemo(
    () => buildHourlySlots(selectedDate, openingHour, closingHour),
    [selectedDate, openingHour, closingHour]
  );

  const dayStatusMap = useMemo(() => {
    const map = new Map();

    monthCells.forEach((day) => {
      if (isPastDate(day)) {
        map.set(toDateKey(day), {
          bookedQuantity: 0,
          remaining: 0,
          status: 'past',
        });
        return;
      }

      const status = getDaySlotStatus(day, visibleBookings, openingHour, closingHour, now);

      map.set(toDateKey(day), status);
    });

    return map;
  }, [monthCells, visibleBookings, openingHour, closingHour, now]);

  const selectedDayStatus = dayStatusMap.get(toDateKey(selectedDate)) || {
    status: 'available',
    bookedQuantity: 0,
    remaining: 0,
  };

  const selectedDayBookings = useMemo(
    () => getBookingsForDay(selectedDate, visibleBookings),
    [selectedDate, visibleBookings]
  );

  const hourlyAvailability = useMemo(() => {
    return hourlySlots.map((slot) => {
      const slotBookings = getBookingsForSlot(slot, visibleBookings);
      const isPast = isSameDay(slot.start, now) ? slot.end <= now : false;
      const isBooked = slotBookings.length > 0;

      return {
        ...slot,
        available: !isPast && !isBooked,
        isPast,
        isBooked,
      };
    });
  }, [hourlySlots, visibleBookings, now]);

  const selectedHourlyBlocks = useMemo(() => {
    return selectedSlotIndexes
      .map((idx) => hourlyAvailability[idx])
      .filter(Boolean)
      .sort((a, b) => a.hour - b.hour);
  }, [selectedSlotIndexes, hourlyAvailability]);

  const selectedTimeRangeLabel = useMemo(
    () => formatSelectedTimeLabel(selectedHourlyBlocks),
    [selectedHourlyBlocks]
  );

  const selectedSlot =
    selectedHourlyBlocks.length > 0
      ? {
          start: selectedHourlyBlocks[0].start,
          end: selectedHourlyBlocks[selectedHourlyBlocks.length - 1].end,
          label: selectedTimeRangeLabel,
        }
      : null;

  const durationCount =
    activeTab === 'Time Slots'
      ? selectedHourlyBlocks.length
      : rangeStart && rangeEnd
        ? Math.max(
            1,
            Math.floor(
              (new Date(rangeEnd).setHours(0, 0, 0, 0) -
                new Date(rangeStart).setHours(0, 0, 0, 0)) /
                86400000
            ) + 1
          )
        : 1;

  const selectedDateRangeLabel =
    rangeStart && rangeEnd
      ? `${formatLongDate(rangeStart)} - ${formatLongDate(rangeEnd)}`
      : rangeStart
        ? `From ${formatLongDate(rangeStart)}`
        : 'No date range selected';

  useEffect(() => {
    if (typeof onSelectionChange !== 'function') return;

    onSelectionChange({
      mode: activeTab,
      selectedDate,
      selectedSlot,
      selectedSlots: selectedHourlyBlocks,
      selectedSlotCount: selectedHourlyBlocks.length,
      durationCount,
      selectedTimeRangeLabel,
      rangeStart,
      rangeEnd,
      selectedDateRangeLabel,
      bookingCount: selectedDayBookings.length,
      spaceId,
      bookingTarget: bookingTarget || null,
      refreshBookings,
    });
  }, [
    onSelectionChange,
    activeTab,
    selectedDate,
    selectedSlot,
    selectedHourlyBlocks,
    durationCount,
    selectedTimeRangeLabel,
    rangeStart,
    rangeEnd,
    selectedDateRangeLabel,
    selectedDayBookings.length,
    spaceId,
    bookingTarget,
    refreshBookings,
  ]);

  function handleToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setSelectedDate(today);
    setCurrentMonth(startOfMonth(today));
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }

  function handlePrev() {
    if (activeTab === 'Date Range') {
      setCurrentMonth((prev) => addMonths(prev, -1));
      return;
    }

    setSelectedDate((prev) => addDays(prev, -7));
    setCurrentMonth((prev) => startOfMonth(addDays(prev, -7)));
  }

  function handleNext() {
    if (activeTab === 'Date Range') {
      setCurrentMonth((prev) => addMonths(prev, 1));
      return;
    }

    setSelectedDate((prev) => addDays(prev, 7));
    setCurrentMonth((prev) => startOfMonth(addDays(prev, 7)));
  }

  function handleTimeDayClick(day) {
    if (isPastDate(day)) return;
    setSelectedDate(day);
    setCurrentMonth(startOfMonth(day));
    setSelectedSlotIndexes([]);
    setAnchorHourIndex(null);
  }

  function handleHourClick(index) {
    const slot = hourlyAvailability[index];
    if (!slot || !slot.available || slot.isPast) return;

    setSelectedSlotIndexes((prev) => {
      const alreadySelected = prev.includes(index);

      // Remove only the clicked slot, keep the rest selected.
      if (alreadySelected) {
        const next = prev.filter((i) => i !== index).sort((a, b) => a - b);

        if (next.length === 1) setAnchorHourIndex(next[0]);
        else if (next.length === 0) setAnchorHourIndex(null);

        return next;
      }

      // First selected slot.
      if (prev.length === 0) {
        setAnchorHourIndex(index);
        return [index];
      }

      // If only one slot exists, make a clean contiguous range.
      if (prev.length === 1) {
        const first = prev[0];
        const start = Math.min(first, index);
        const end = Math.max(first, index);

        const next = [];
        for (let i = start; i <= end; i += 1) {
          const s = hourlyAvailability[i];
          if (!s || !s.available || s.isPast) {
            // ❗ break range, but DO NOT reset previous selection
            const next = [...prev, index]
              .filter((v, i, arr) => arr.indexOf(v) === i)
              .sort((a, b) => a - b);

            setAnchorHourIndex(null);
            return next;
          }
          next.push(i);
        }

        setAnchorHourIndex(null);
        return next;
      }

      // If multiple are already selected, add this slot without clearing others.
      const next = [...prev, index]
        .filter((v, i, arr) => arr.indexOf(v) === i)
        .sort((a, b) => a - b);

      return next;
    });
  }

  function handleRangeDayClick(day) {
    if (isPastDate(day)) return;

    const clicked = startOfDay(day);

    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(clicked);
      setRangeEnd(null);
      setSelectedDate(clicked);
      setCurrentMonth(startOfMonth(clicked));
      return;
    }

    if (clicked.getTime() < rangeStart.getTime()) {
      setRangeEnd(rangeStart);
      setRangeStart(clicked);
      setSelectedDate(clicked);
    } else {
      setRangeEnd(clicked);
      setSelectedDate(rangeStart);
    }

    setCurrentMonth(startOfMonth(clicked));
  }

  function handleRangeStartInput(value) {
    const date = fromInputDateValue(value);
    if (!date || isPastDate(date)) return;

    if (rangeEnd && date.getTime() > rangeEnd.getTime()) setRangeEnd(null);
    setRangeStart(date);
    setSelectedDate(date);
    setCurrentMonth(startOfMonth(date));
  }

  function handleRangeEndInput(value) {
    const date = fromInputDateValue(value);
    if (!date || isPastDate(date)) return;

    if (rangeStart && date.getTime() < rangeStart.getTime()) {
      setRangeStart(date);
      setSelectedDate(date);
      setCurrentMonth(startOfMonth(date));
      return;
    }

    setRangeEnd(date);
    setCurrentMonth(startOfMonth(date));
  }

  return {
    loading,
    error,
    activeTab,
    setActiveTab,
    currentMonth,
    selectedDate,
    monthCells,
    weekDates,
    hourlySlots,
    hourlyAvailability,
    dayStatusMap,
    selectedDayStatus,
    selectedDayBookings,
    selectedSlotIndexes, // add this
    selectedHourlyBlocks,
    selectedSlot,
    durationCount,
    selectedTimeRangeLabel,
    selectedDateRangeLabel,
    rangeStart,
    rangeEnd,
    refreshBookings,
    handleToday,
    handlePrev,
    handleNext,
    handleTimeDayClick,
    handleHourClick,
    handleRangeDayClick,
    handleRangeStartInput,
    handleRangeEndInput,
    setSelectedDate,
  };
}
