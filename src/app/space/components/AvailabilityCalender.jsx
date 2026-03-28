"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getSpaceBookings } from "../../../lib/api";

const DURATION_TYPES = ["Hourly", "Daily", "Weekly", "Monthly"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, amount) {
  const d = new Date(date);
  d.setDate(d.getDate() + amount);
  return d;
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a, b) {
  return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function overlaps(startA, endA, startB, endB) {
  return startA <= endB && endA >= startB;
}

function formatCurrency(amount, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${Math.round(amount)}`;
  }
}

function formatTime(date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatMonthYear(date) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function buildMonthGrid(date) {
  const firstDay = startOfMonth(date);
  const lastDay = endOfMonth(date);
  const gridStart = startOfWeek(firstDay);
  const gridEnd = addDays(startOfWeek(lastDay), 6);

  const cells = [];
  let current = new Date(gridStart);
  while (current <= gridEnd) {
    cells.push(new Date(current));
    current = addDays(current, 1);
  }
  return cells;
}

function buildHourlySlots(date, openingHour = 9, closingHour = 21) {
  const slots = [];
  const day = startOfDay(date);

  for (let hour = openingHour; hour < closingHour; hour += 1) {
    const start = new Date(day);
    start.setHours(hour, 0, 0, 0);

    const end = new Date(day);
    end.setHours(hour + 1, 0, 0, 0);

    slots.push({
      id: `${toDateKey(date)}-${hour}`,
      start,
      end,
      label: `${formatTime(start)} - ${formatTime(end)}`,
    });
  }

  return slots;
}

function normalizeBookings(bookings = []) {
  return bookings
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
    .filter(
      (booking) =>
        !Number.isNaN(booking.start.getTime()) &&
        !Number.isNaN(booking.end.getTime())
    );
}

function getBookingUnitsForDay(day, bookings) {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);
  return bookings.filter((b) => overlaps(b.start, b.end, dayStart, dayEnd));
}

function getBookingUnitsForSlot(slot, bookings) {
  return bookings.filter((b) => overlaps(b.start, b.end, slot.start, slot.end));
}

function getUnitPrice(durationType, pricing, basePrice) {
  const key = durationType.toLowerCase();
  if (pricing && typeof pricing[key] === "number") return pricing[key];
  if (key === "hourly") return Math.max(1, Math.round((basePrice || 0) / 8));
  if (key === "weekly") return Math.round((basePrice || 0) * 6);
  if (key === "monthly") return Math.round((basePrice || 0) * 24);
  return basePrice || 0;
}

function isPastDate(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  return d < today;
}

function isPastTimeSlot(slot) {
  const now = new Date();
  return slot.end <= now;
}

export default function AvailabilityCalender({
  spaceId,
  resourceId,
  capacity = 10,
  currency = "INR",
  basePrice = 500,
  pricing,
  openingHour = 9,
  closingHour = 21,
  defaultDurationType = "Daily",
  defaultDurationCount = 1,
  defaultQuantity = 1,
  onSelectionChange,
  className = "",
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [durationType, setDurationType] = useState(defaultDurationType);
  const [durationCount, setDurationCount] = useState(defaultDurationCount);
  const [quantity, setQuantity] = useState(defaultQuantity);
  const [selectedSlotId, setSelectedSlotId] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function fetchBookings() {
      if (!spaceId) return;
      setLoading(true);
      setError("");
      try {
        const res = await getSpaceBookings(spaceId);
        const list = normalizeBookings(res?.bookings || []);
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

  const selectedDayBookings = useMemo(
    () => getBookingUnitsForDay(selectedDate, bookings),
    [selectedDate, bookings]
  );

  const hourlySlots = useMemo(
    () => (durationType === "Hourly" ? buildHourlySlots(selectedDate, openingHour, closingHour) : []),
    [selectedDate, durationType, openingHour, closingHour]
  );

  const selectedSlot = useMemo(
    () => hourlySlots.find((slot) => slot.id === selectedSlotId) || null,
    [hourlySlots, selectedSlotId]
  );

  const unitPrice = useMemo(
    () => getUnitPrice(durationType, pricing, basePrice),
    [durationType, pricing, basePrice]
  );

  const subtotal = Math.max(0, unitPrice * durationCount * quantity);
  const gstPercent = 18;
  const gstAmount = Math.round(subtotal * (gstPercent / 100));
  const total = subtotal + gstAmount;

  const dayStatusMap = useMemo(() => {
    const map = new Map();
    monthCells.forEach((day) => {
      const dayBookings = getBookingUnitsForDay(day, bookings);
      const bookedQuantity = dayBookings.reduce((sum, b) => sum + (b.quantity || 1), 0);
      let status = "available";
      if (bookedQuantity >= capacity) status = "full";
      else if (bookedQuantity > 0) status = "partial";
      map.set(toDateKey(day), {
        status,
        bookedQuantity,
        remaining: Math.max(0, capacity - bookedQuantity),
      });
    });
    return map;
  }, [monthCells, bookings, capacity]);

  useEffect(() => {
    if (typeof onSelectionChange !== "function") return;

    const selectedDayStatus =
      dayStatusMap.get(toDateKey(selectedDate)) || {
        status: "available",
        remaining: capacity,
        bookedQuantity: 0,
      };

    onSelectionChange({
      selectedDate,
      durationType,
      durationCount,
      quantity,
      selectedSlot,
      unitPrice,
      subtotal,
      gstAmount,
      total,
      availableCount: selectedDayStatus.remaining,
      bookingCount: selectedDayBookings.length,
      spaceId,
      resourceId: resourceId || null,
    });
  }, [
    onSelectionChange,
    selectedDate,
    durationType,
    durationCount,
    quantity,
    selectedSlot,
    unitPrice,
    subtotal,
    gstAmount,
    total,
    dayStatusMap,
    selectedDayBookings.length,
    capacity,
    spaceId,
    resourceId,
  ]);

  function handlePrevMonth() {
    setCurrentMonth((prev) => addMonths(prev, -1));
  }

  function handleNextMonth() {
    setCurrentMonth((prev) => addMonths(prev, 1));
  }

  function handleDayClick(day) {
    if (isPastDate(day)) return;
    setSelectedDate(day);
    setSelectedSlotId(null);
  }

  function handleDurationType(type) {
    setDurationType(type);
    setSelectedSlotId(null);
  }

  const selectedDayStatus = dayStatusMap.get(toDateKey(selectedDate)) || {
    status: "available",
    bookedQuantity: 0,
    remaining: capacity,
  };

  return (
    <section className={`rounded-[28px] border border-orange-100 bg-[#fcfaf7] p-5 shadow-sm ${className}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="text-3xl font-semibold tracking-tight text-slate-900">
            {formatMonthYear(currentMonth)}
          </div>
          <div className="mt-1 text-sm text-slate-500">Real-time occupancy for this space / resource</div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            aria-label="Previous month"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setCurrentMonth(startOfMonth(new Date()))}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Today
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {DURATION_TYPES.map((type) => {
          const active = durationType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => handleDurationType(type)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                active
                  ? "border border-orange-400 bg-white text-orange-600 shadow-sm"
                  : "border border-orange-100 bg-white text-slate-700 hover:border-orange-200"
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-7 gap-2 text-center text-xs font-medium text-slate-500">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-2">
        {monthCells.map((day) => {
          const key = toDateKey(day);
          const meta = dayStatusMap.get(key) || {
            status: "available",
            bookedQuantity: 0,
            remaining: capacity,
          };
          const isSelected = isSameDay(day, selectedDate);
          const inMonth = isSameMonth(day, currentMonth);
          const past = isPastDate(day);

          const statusClass =
            meta.status === "full"
              ? "border-red-200 bg-red-50 text-red-700"
              : meta.status === "partial"
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700";

          return (
            <button
              key={key}
              type="button"
              disabled={past}
              onClick={() => handleDayClick(day)}
              className={`min-h-[96px] rounded-2xl border p-3 text-left transition ${
                past
                  ? "cursor-not-allowed border-slate-100 bg-slate-100 opacity-35"
                  : "hover:scale-[0.99] hover:shadow-sm"
              } ${
                isSelected
                  ? "border-orange-400 bg-white shadow-sm ring-2 ring-orange-200"
                  : "border-transparent bg-white"
              } ${!inMonth ? "opacity-35" : "opacity-100"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`text-sm font-semibold ${isSelected ? "text-orange-600" : "text-slate-900"}`}>
                  {day.getDate()}
                </div>
                {past ? (
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Past
                  </span>
                ) : meta.status !== "available" ? (
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusClass}`}>
                    {meta.status}
                  </span>
                ) : null}
              </div>

              <div className="mt-5 text-[11px] text-slate-500">
                {past
                  ? "Booking closed"
                  : meta.status === "full"
                    ? "No slots left"
                    : meta.status === "partial"
                      ? `${meta.remaining} left / ${capacity}`
                      : `${capacity} available`}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-emerald-500" /> Available
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-amber-500" /> Partially booked
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" /> Fully booked
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-slate-400" /> Past date
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-orange-100 bg-white p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900">Selected date</div>
            <div className="mt-1 text-sm text-slate-600">{formatLongDate(selectedDate)}</div>
          </div>
          <div className="text-sm text-slate-600">
            {selectedDayStatus.status === "full"
              ? "Fully booked"
              : selectedDayStatus.status === "partial"
                ? `${selectedDayStatus.remaining} of ${capacity} left`
                : `All ${capacity} slots open`}
          </div>
        </div>

        {loading ? <div className="mt-4 text-sm text-slate-500">Loading bookings…</div> : null}
        {error ? <div className="mt-4 text-sm text-red-600">{error}</div> : null}

        {durationType === "Hourly" ? (
          <div className="mt-4">
            <div className="mb-3 text-sm font-medium text-slate-900">Choose a slot</div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {hourlySlots.map((slot) => {
                const slotBookings = getBookingUnitsForSlot(slot, bookings);
                const bookedQty = slotBookings.reduce((sum, b) => sum + (b.quantity || 1), 0);
                const remaining = Math.max(0, capacity - bookedQty);
                const full = remaining <= 0;
                const active = selectedSlotId === slot.id;
                const past = isSameDay(slot.start, new Date()) ? isPastTimeSlot(slot) : false;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={full || past}
                    onClick={() => {
                      if (full || past) return;
                      setSelectedSlotId(slot.id);
                    }}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      active
                        ? "border-orange-400 bg-orange-50 shadow-sm"
                        : full || past
                          ? "cursor-not-allowed border-red-100 bg-red-50 opacity-60"
                          : "border-slate-200 bg-white hover:border-orange-200 hover:bg-orange-50"
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900">{slot.label}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {past ? "Past slot" : full ? "Fully booked" : `${remaining} available`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="text-sm text-slate-500">Existing bookings on this day</div>
            <div className="mt-2 text-xl font-semibold text-slate-900">{selectedDayBookings.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="text-sm text-slate-500">Remaining capacity</div>
            <div className="mt-2 text-xl font-semibold text-slate-900">{selectedDayStatus.remaining}</div>
          </div>
        </div>

        {selectedSlot ? (
          <div className="mt-4 rounded-2xl border border-orange-100 bg-orange-50 p-4 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">Selected slot:</span> {selectedSlot.label}
          </div>
        ) : null}
      </div>
    </section>
  );
}