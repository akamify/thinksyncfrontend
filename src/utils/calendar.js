export const VIEW_TYPES = ["Time Slots", "Date Range"];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function pad(n) {
  return String(n).padStart(2, "0");
}

export function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toInputDateValue(date) {
  if (!date) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromInputDateValue(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date, amount) {
  const d = new Date(date);
  d.setDate(d.getDate() + amount);
  return d;
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function isSameDay(a, b) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isSameMonth(a, b) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function overlaps(start1, end1, start2, end2) {
  return (
    new Date(start1).getTime() < new Date(end2).getTime() &&
    new Date(end1).getTime() > new Date(start2).getTime()
  );
}

export function formatLongDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatMonthYear(date) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDayShort(date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
}

export function formatTime(date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function buildMonthGrid(date) {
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

export function buildHourlySlots(date, openingHour = 9, closingHour = 21) {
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
      hour,
    });
  }

  return slots;
}

export function normalizeBookings(bookings = []) {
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
    .filter((booking) => !Number.isNaN(booking.start.getTime()) && !Number.isNaN(booking.end.getTime()));
}

export function getBookingUnitsForDay(day, bookings) {
  const dayStart = startOfDay(day);
  const dayEnd = endOfDay(day);
  return bookings.filter((b) => overlaps(b.start, b.end, dayStart, dayEnd));
}

export function getBookingUnitsForSlot(slot, bookings) {
  return bookings.filter((b) => overlaps(b.start, b.end, slot.start, slot.end));
}

export function isPastDate(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  return d < today;
}

export function isPastTimeSlot(slot) {
  const now = new Date();
  return slot.end <= now;
}

export function isWithinRange(date, start, end) {
  if (!start || !end) return false;
  const t = date.getTime();
  return t >= start.getTime() && t <= end.getTime();
}

export function isRangeStart(date, start, end) {
  return !!start && !!end && isSameDay(date, start);
}

export function isRangeEnd(date, start, end) {
  return !!start && !!end && isSameDay(date, end);
}

export function statusFromRemaining(remaining, capacity) {
  if (remaining <= 0) return "full";
  if (remaining < capacity) return "partial";
  return "available";
}