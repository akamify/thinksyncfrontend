"use client";

import React, { useEffect, useMemo, useState } from "react";
import Icon from "../../../components/ui/AppIcon";
import { useSpaceStore } from "../../../store/useSpaceStore";
import { getSpaceBookings } from "@/lib/api";
import {
  buildCapacityMaps,
  getLocalDateKey,
  parseDayLocal,
  getBookingRange,
} from "@/lib/bookingCapacity";

/* Helpers */
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const formatHourLabel = (hour) => {
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:00 ${suffix}`;
};

const AvailabilityCalendar = ({ className = "", bookings: propBookings } = {}) => {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  const [isHydrated, setIsHydrated] = useState(false);
  const [currentDate, setCurrentDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedHour, setSelectedHour] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [tab, setTab] = useState("availability");

  useEffect(() => {
    setIsHydrated(true);
    setCurrentDate(new Date());
  }, []);

  useEffect(() => {
    if (Array.isArray(propBookings)) {
      setBookings(propBookings);
      return;
    }

    if (selectedSpace) {
      if (Array.isArray(selectedSpace.bookings) && selectedSpace.bookings.length) {
        setBookings(selectedSpace.bookings);
        return;
      }
    }

    const spaceId = selectedSpace?._id || selectedSpace?.id;

    if (!spaceId) {
      setBookings(null);
      return;
    }

    setLoadingBookings(true);

    getSpaceBookings(spaceId)
      .then((json) => {
        console.log("🔥 BOOKINGS API:", json);
        const data = json?.bookings || [];
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("❌ BOOKINGS FETCH ERROR:", err);
        setBookings(null);
      })
      .finally(() => setLoadingBookings(false));
  }, [propBookings, selectedSpace]);

  const capacity = selectedSpace?.capacity?.max || 1;

  const bookingStats = useMemo(() => {
    const safeBookings = Array.isArray(bookings) ? bookings : [];
    return buildCapacityMaps(safeBookings, capacity);
  }, [bookings, capacity]);

  const bookingDayMap = bookingStats.dayUnitsMap;

  const selectedDayBookings = useMemo(() => {
    if (!selectedDate || !Array.isArray(bookings)) return [];

    const dayStart = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      0,
      0,
      0,
      0
    );
    const dayEnd = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      23,
      59,
      59,
      999
    );

    return bookings.filter((b) => {
      const status = String(b?.status || "").toLowerCase();
      const paymentStatus = String(b?.payment?.status || "").toLowerCase();
      if (!((status === "confirmed" || status === "completed") && (paymentStatus === "paid" || paymentStatus === ""))) {
        return false;
      }

      const { start, end } = getBookingRange(b);
      if (!start || !end) return false;

      return start < dayEnd && end > dayStart;
    });
  }, [bookings, selectedDate]);

  const hourSlots = useMemo(() => {
    if (!selectedDate) return [];

    const slots = [];

    for (let hour = 9; hour < 18; hour++) {
      const status = bookingStats.getHourStatus(selectedDate, hour);
      const bookedUnits = bookingStats.getHourBookedUnits(selectedDate, hour);

      slots.push({
        hour,
        label: formatHourLabel(hour),
        status,
        bookedUnits,
      });
    }

    return slots;
  }, [bookingStats, selectedDate]);

  const mockAvailability = useMemo(
    () => ({
      1: "booked", 2: "available", 3: "available", 4: "partial", 5: "available",
      6: "available", 7: "booked", 8: "available", 9: "available", 10: "partial",
      11: "available", 12: "available", 13: "booked", 14: "booked", 15: "available",
      16: "available", 17: "partial", 18: "available", 19: "available", 20: "booked",
      21: "available", 22: "available", 23: "available", 24: "partial", 25: "available",
      26: "available", 27: "booked", 28: "available", 29: "available", 30: "available",
      31: "available",
    }),
    []
  );

  if (!isHydrated || !currentDate) {
    return (
      <div className={`space-y-6 ${className}`}>
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          Availability Calendar
        </h2>
        <div className="animate-pulse rounded-xl border border-border bg-card p-6">
          <div className="h-64 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const getStatusForDay = (dayNumber) => {
    const dateObj = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      dayNumber
    );

    if (bookingDayMap && bookingDayMap.size > 0) {
      return bookingStats.getDayStatus(dateObj);
    }

    return mockAvailability[dayNumber] || "available";
  };

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDate(null);
    setSelectedHour(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDate(null);
    setSelectedHour(null);
  };

  const handleDateClick = (day) => {
    const status = getStatusForDay(day);
    if (status === "booked") return;
    setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    setSelectedHour(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "bg-success/20 text-success hover:bg-success/30";
      case "booked":
        return "bg-error/20 text-error cursor-not-allowed";
      case "partial":
        return "bg-warning/20 text-warning hover:bg-warning/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="aspect-square" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const status = getStatusForDay(day);
    const isSelected =
      selectedDate &&
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === currentDate.getMonth() &&
      selectedDate.getFullYear() === currentDate.getFullYear();

    const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const bookedUnits = bookingStats.getDayBookedUnits(dateObj);

    days.push(
      <button
        key={day}
        onClick={() => status !== "booked" && handleDateClick(day)}
        disabled={status === "booked"}
        className={`aspect-square rounded-lg font-body text-sm font-medium transition-smooth ${getStatusColor(
          status
        )} ${isSelected ? "ring-2 ring-primary ring-offset-2" : ""}`}
        title={`${bookedUnits}/${capacity} booked`}
      >
        <div className="flex h-full w-full flex-col items-center justify-center gap-1">
          <span>{day}</span>
          {bookedUnits > 0 && (
            <span className="text-[10px] opacity-80">
              {bookedUnits}/{capacity}
            </span>
          )}
        </div>
      </button>
    );
  }

  const bookingsList = Array.isArray(bookings) && bookings.length ? bookings : [];

  return (
    <div className={`space-y-6 ${className}`}>
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Availability Calendar
      </h2>

      <div className="mb-4 flex items-center justify-between">
        <div className="inline-flex space-x-2">
          <button
            onClick={() => setTab("availability")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              tab === "availability"
                ? "border border-primary bg-primary/10 text-primary"
                : "border border-border bg-background text-foreground"
            }`}
          >
            Availability
          </button>
          <button
            onClick={() => setTab("bookings")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              tab === "bookings"
                ? "border border-primary bg-primary/10 text-primary"
                : "border border-border bg-background text-foreground"
            }`}
          >
            Bookings {loadingBookings ? "…" : bookingsList.length ? `(${bookingsList.length})` : ""}
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handlePreviousMonth}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
            aria-label="Previous month"
          >
            <Icon name="ChevronLeftIcon" size={20} />
          </button>
          <button
            onClick={handleNextMonth}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
            aria-label="Next month"
          >
            <Icon name="ChevronRightIcon" size={20} />
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-warm-md">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <div className="text-sm text-muted-foreground">
            Capacity: {capacity}
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div
              key={d}
              className="text-center font-caption text-xs font-medium text-muted-foreground"
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">{days}</div>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-4">
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 rounded bg-success/20"></div>
            <span className="font-caption text-sm text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 rounded bg-warning/20"></div>
            <span className="font-caption text-sm text-muted-foreground">Partially Booked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 rounded bg-error/20"></div>
            <span className="font-caption text-sm text-muted-foreground">Fully Booked</span>
          </div>
        </div>

        {selectedDate && (
          <div className="mt-6 rounded-xl border border-border bg-background p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h4 className="font-medium text-foreground">
                  Slots for {selectedDate.toDateString()}
                </h4>
                <p className="text-sm text-muted-foreground">
                  9:00 AM to 6:00 PM
                </p>
              </div>
              <button
                className="rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted"
                onClick={() => {
                  setSelectedDate(null);
                  setSelectedHour(null);
                }}
              >
                Clear
              </button>
            </div>

            {selectedDayBookings.length > 0 && (
              <div className="mb-4 text-sm text-muted-foreground">
                {selectedDayBookings.length} booking(s) affect this day.
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
              {hourSlots.map((slot) => {
                const isActive = selectedHour === slot.hour;
                const isBooked = slot.status === "booked";

                return (
                  <button
                    key={slot.hour}
                    disabled={isBooked}
                    onClick={() => !isBooked && setSelectedHour(slot.hour)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${
                      isBooked
                        ? "cursor-not-allowed border-error/30 bg-error/10 text-error"
                        : isActive
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    <div>{slot.label}</div>
                    <div className="text-xs opacity-80">
                      {isBooked ? `Booked (${slot.bookedUnits})` : "Available"}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 text-sm text-muted-foreground">
              {selectedHour !== null
                ? `Selected slot: ${formatHourLabel(selectedHour)}`
                : "Select an available hour slot."}
            </div>
          </div>
        )}

        {tab === "bookings" && (
          <div className="mt-6">
            <h4 className="mb-3 font-medium">Incoming Bookings</h4>
            {loadingBookings ? (
              <div className="text-sm text-muted-foreground">Loading bookings…</div>
            ) : bookingsList.length === 0 ? (
              <div className="text-sm text-muted-foreground">No bookings found for this space.</div>
            ) : (
              <ul className="space-y-3">
                {bookingsList.map((b, idx) => {
                  const { start, end } = getBookingRange(b);
                  const s = start ? new Date(start) : null;
                  const e = end ? new Date(end) : null;
                  const label =
                    s && e
                      ? `${s.toDateString()} → ${e.toDateString()}`
                      : s
                      ? s.toDateString()
                      : "—";

                  const status = (b.status || b.bookingStatus || b.state || "booked").toString();
                  const units = b.quantity?.units || 1;

                  return (
                    <li
                      key={b._id ?? b.id ?? idx}
                      className="flex items-start justify-between rounded-lg border border-border bg-background p-3"
                    >
                      <div>
                        <div className="font-body text-sm font-medium text-foreground">
                          {b.title ?? b.name ?? `Booking #${idx + 1}`}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          Units: {units}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-foreground">{status}</div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AvailabilityCalendar;