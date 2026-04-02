import { useEffect, useMemo, useState } from "react";
import { getSpaceBookings } from "../lib/api";
import {
  addDays,
  addMonths,
  buildHourlySlots,
  buildMonthGrid,
  endOfDay,
  formatLongDate,
  formatMonthYear,
  getBookingUnitsForDay,
  getBookingUnitsForSlot,
  fromInputDateValue,
  isPastDate,
  isPastTimeSlot,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  statusFromRemaining,
  toDateKey,
} from "../utils/calendar";

export function useAvailability({
  spaceId,
  resourceId,
  capacity = 10,
  openingHour = 9,
  closingHour = 21,
  onSelectionChange,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("Time Slots");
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

  useEffect(() => {
    let mounted = true;

    async function fetchBookings() {
      if (!spaceId) return;

      setLoading(true);
      setError("");

      try {
        const res = await getSpaceBookings(spaceId);
        const list = (res?.bookings || [])
          .map((booking) => {
            const start = new Date(booking.startDateTime);
            const end = new Date(booking.endDateTime);

            return {
              ...booking,
              start,
              end,
              quantity: Number(booking.quantity || 1),
              status: booking.status || "confirmed",
              paymentStatus: booking?.payment?.status || booking?.paymentStatus || "paid",
            };
          })
          .filter((booking) => !Number.isNaN(booking.start.getTime()) && !Number.isNaN(booking.end.getTime()));

        if (mounted) setBookings(list);
      } catch (err) {
        if (mounted) setError(err?.message || "Failed to load bookings");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchBookings();

    return () => {
      mounted = false;
    };
  }, [spaceId, resourceId]);

  useEffect(() => {
    if (selectedDate && !isSameMonth(selectedDate, currentMonth)) {
      setCurrentMonth(startOfMonth(selectedDate));
    }
  }, [selectedDate, currentMonth]);

  const monthCells = useMemo(() => buildMonthGrid(currentMonth), [currentMonth]);
  const weekStart = useMemo(() => startOfWeek(selectedDate), [selectedDate]);
  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);
  const hourlySlots = useMemo(
    () => buildHourlySlots(selectedDate, openingHour, closingHour),
    [selectedDate, openingHour, closingHour]
  );

  const dayStatusMap = useMemo(() => {
    const map = new Map();

    monthCells.forEach((day) => {
      const dayBookings = getBookingUnitsForDay(day, bookings);
      const bookedQuantity = dayBookings.reduce((sum, b) => sum + (b.quantity || 1), 0);
      const remaining = Math.max(0, capacity - bookedQuantity);

      map.set(toDateKey(day), {
        bookedQuantity,
        remaining,
        status: statusFromRemaining(remaining, capacity),
      });
    });

    return map;
  }, [monthCells, bookings, capacity]);

  const selectedDayStatus = dayStatusMap.get(toDateKey(selectedDate)) || {
    status: "available",
    bookedQuantity: 0,
    remaining: capacity,
  };

  const selectedDayBookings = useMemo(() => getBookingUnitsForDay(selectedDate, bookings), [selectedDate, bookings]);

  const hourlyAvailability = useMemo(() => {
    return hourlySlots.map((slot) => {
      const slotBookings = getBookingUnitsForSlot(slot, bookings);
      const bookedQty = slotBookings.reduce((sum, b) => sum + (b.quantity || 1), 0);
      const remaining = Math.max(0, capacity - bookedQty);

      return {
        ...slot,
        bookedQty,
        remaining,
        available: remaining > 0,
        isPast: isSameDay(slot.start, new Date()) ? isPastTimeSlot(slot) : false,
      };
    });
  }, [hourlySlots, bookings, capacity]);

  const selectedHourlyBlocks = useMemo(() => {
    return selectedSlotIndexes
      .map((idx) => hourlyAvailability[idx])
      .filter(Boolean)
      .sort((a, b) => a.hour - b.hour);
  }, [selectedSlotIndexes, hourlyAvailability]);

  const selectedTimeRangeLabel =
    selectedHourlyBlocks.length > 0
      ? `${selectedHourlyBlocks[0].label} to ${selectedHourlyBlocks[selectedHourlyBlocks.length - 1].label}`
      : "No time selected";

  const selectedDateRangeLabel =
    rangeStart && rangeEnd
      ? `${formatLongDate(rangeStart)} - ${formatLongDate(rangeEnd)}`
      : rangeStart
        ? `From ${formatLongDate(rangeStart)}`
        : "No date range selected";

  useEffect(() => {
    if (typeof onSelectionChange !== "function") return;

    onSelectionChange({
      mode: activeTab,
      selectedDate,
      selectedSlots: selectedHourlyBlocks,
      selectedSlotCount: selectedHourlyBlocks.length,
      selectedTimeRangeLabel,
      rangeStart,
      rangeEnd,
      selectedDateRangeLabel,
      availableCount: selectedDayStatus.remaining,
      bookingCount: selectedDayBookings.length,
      spaceId,
      resourceId: resourceId || null,
    });
  }, [
    onSelectionChange,
    activeTab,
    selectedDate,
    selectedHourlyBlocks,
    selectedTimeRangeLabel,
    rangeStart,
    rangeEnd,
    selectedDateRangeLabel,
    selectedDayStatus.remaining,
    selectedDayBookings.length,
    spaceId,
    resourceId,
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
    if (activeTab === "Date Range") {
      setCurrentMonth((prev) => addMonths(prev, -1));
      return;
    }

    setSelectedDate((prev) => addDays(prev, -7));
    setCurrentMonth((prev) => startOfMonth(addDays(prev, -7)));
  }

  function handleNext() {
    if (activeTab === "Date Range") {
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

    if (anchorHourIndex === null) {
      setAnchorHourIndex(index);
      setSelectedSlotIndexes([index]);
      return;
    }

    const start = Math.min(anchorHourIndex, index);
    const end = Math.max(anchorHourIndex, index);
    const nextSelected = [];

    for (let i = start; i <= end; i += 1) {
      const s = hourlyAvailability[i];
      if (s && s.available && !s.isPast) nextSelected.push(i);
    }

    setSelectedSlotIndexes(nextSelected);
    setAnchorHourIndex(null);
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

    if (rangeEnd && date.getTime() > rangeEnd.getTime()) {
      setRangeEnd(null);
    }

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
    selectedHourlyBlocks,
    selectedTimeRangeLabel,
    selectedDateRangeLabel,
    rangeStart,
    rangeEnd,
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