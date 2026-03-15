"use client";

import React, { useEffect, useMemo, useState } from "react";
import Icon from "../../../components/ui/AppIcon";
import { useSpaceStore } from "../../../store/useSpaceStore";

/* Helpers */
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const parseISODay = (iso) => {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    // normalize to local midnight (remove time)
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  } catch {
    return null;
  }
};

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const rangeIncludesDay = (start, end, day) => {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return day.getTime() >= s.getTime() && day.getTime() <= e.getTime();
};

/* Component */
const AvailabilityCalendar = ({ className = "", bookings: propBookings } = {}) => {
  // store selector
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  // state hooks — declare BEFORE any early return
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentDate, setCurrentDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [tab, setTab] = useState("availability"); // 'availability' | 'bookings'

  // effects — still hooks; declared early
  useEffect(() => {
    setIsHydrated(true);
    setCurrentDate(new Date());
  }, []);

  useEffect(() => {
    // prefer propBookings if provided
    if (Array.isArray(propBookings)) {
      setBookings(propBookings);
      return;
    }

    // try store
    if (selectedSpace) {
      if (Array.isArray(selectedSpace.bookings) && selectedSpace.bookings.length) {
        setBookings(selectedSpace.bookings);
        return;
      }
      if (Array.isArray(selectedSpace.orders) && selectedSpace.orders.length) {
        setBookings(selectedSpace.orders);
        return;
      }
    }

    // attempt fetch by space id
    const spaceId = selectedSpace?._id || selectedSpace?.id;
    if (spaceId) {
      setLoadingBookings(true);
      fetch(`/api/spaces/${spaceId}/bookings`)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch bookings");
          return res.json();
        })
        .then((json) => {
          const data = Array.isArray(json) ? json : json?.data ?? json?.bookings ?? [];
          if (Array.isArray(data)) setBookings(data);
          else setBookings([]);
        })
        .catch(() => {
          // leave as null to fall back to mock
          setBookings(null);
        })
        .finally(() => setLoadingBookings(false));
    } else {
      setBookings(null);
    }
  }, [propBookings, selectedSpace]);

  // === Important: useMemo calls here so hooks order is stable across renders ===
  const bookingDayMap = useMemo(() => {
    const map = new Map(); // key 'YYYY-MM-DD' -> 'booked'|'partial'
    if (!Array.isArray(bookings)) return map;

    bookings.forEach((b) => {
      const startIso = b.startDate ?? b.from ?? b.date ?? b.start;
      const endIso = b.endDate ?? b.to ?? b.end ?? b.date;
      const statusRaw = b.status ?? b.bookingStatus ?? b.state ?? "booked";
      const status = String(statusRaw).toLowerCase();

      // single date
      if (startIso && (!endIso || startIso === endIso)) {
        const d = parseISODay(startIso);
        if (d) {
          const key = d.toISOString().slice(0, 10);
          map.set(key, status === "partial" ? "partial" : "booked");
        }
        return;
      }

      // range
      const start = startIso ? parseISODay(startIso) : null;
      const end = endIso ? parseISODay(endIso) : null;
      if (start && end) {
        for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
          const copy = new Date(dt);
          const key = copy.toISOString().slice(0, 10);
          const prev = map.get(key);
          const newVal = status === "partial" ? "partial" : "booked";
          // keep booked if already booked
          if (prev === "booked") continue;
          map.set(key, newVal);
        }
      }
    });

    return map;
  }, [bookings]);

  const mockAvailability = useMemo(
    () => ({
      1: "booked", 2: "available", 3: "available", 4: "partial", 5: "available",
      6: "available", 7: "booked", 8: "available", 9: "available", 10: "partial",
      11: "available", 12: "available", 13: "booked", 14: "booked", 15: "available",
      16: "available", 17: "partial", 18: "available", 19: "available", 20: "booked",
      21: "available", 22: "available", 23: "available", 24: "partial", 25: "available",
      26: "available", 27: "booked", 28: "available", 29: "available", 30: "available",
      31: "available"
    }),
    []
  );

  // Safe early-return after hooks have run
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

  // Calendar calculations
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const getStatusForDay = (dayNumber) => {
    if (bookingDayMap && bookingDayMap.size > 0) {
      const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNumber);
      const key = dateObj.toISOString().slice(0, 10);
      const val = bookingDayMap.get(key);
      if (val) return val;
      return "available";
    }
    return mockAvailability[dayNumber] || "available";
  };

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDate(null);
  };

  const handleDateClick = (day) => {
    const status = getStatusForDay(day);
    if (status === "booked") return;
    setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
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

  // Build day cells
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

    days.push(
      <button
        key={day}
        onClick={() => status !== "booked" && handleDateClick(day)}
        disabled={status === "booked"}
        className={`aspect-square rounded-lg font-body text-sm font-medium transition-smooth ${getStatusColor(status)} ${isSelected ? "ring-2 ring-primary ring-offset-2" : ""}`}
      >
        {day}
      </button>
    );
  }

  const bookingsList = (Array.isArray(bookings) && bookings.length) ? bookings : [];

  return (
    <div className={`space-y-6 ${className}`}>
      <h2 className="font-heading text-2xl font-semibold text-foreground">Availability Calendar</h2>

      {/* Tabs */}
      <div className="mb-4 flex items-center justify-between">
        <div className="inline-flex space-x-2">
          <button
            onClick={() => setTab("availability")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${tab === "availability" ? "border border-primary bg-primary/10 text-primary" : "border border-border bg-background text-foreground"}`}
          >
            Availability
          </button>
          <button
            onClick={() => setTab("bookings")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${tab === "bookings" ? "border border-primary bg-primary/10 text-primary" : "border border-border bg-background text-foreground"}`}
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

      {/* Card */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-warm-md">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="text-center font-caption text-xs font-medium text-muted-foreground">{d}</div>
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

        {/* Bookings tab */}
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
                  const s = parseISODay(b.startDate ?? b.from ?? b.date ?? b.start) || null;
                  const e = parseISODay(b.endDate ?? b.to ?? b.end ?? b.date) || null;
                  const label = s && e ? `${s.toDateString()} → ${e.toDateString()}` : (s ? s.toDateString() : (b.date ? String(b.date) : "—"));
                  const status = (b.status || b.bookingStatus || b.state || "booked").toString();
                  return (
                    <li key={b._id ?? b.id ?? idx} className="flex items-start justify-between rounded-lg border border-border bg-background p-3">
                      <div>
                        <div className="font-body text-sm font-medium text-foreground">{b.title ?? b.name ?? `Booking #${idx + 1}`}</div>
                        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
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