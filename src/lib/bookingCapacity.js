export const getLocalDateKey = (date) => {
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
};

export const parseDateSafe = (iso) => {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d;
  } catch {
    return null;
  }
};

export const parseDayLocal = (iso) => {
  const d = parseDateSafe(iso);
  if (!d) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

export const getBookingRange = (booking) => {
  const startIso =
    booking?.bookingDuration?.startDate ||
    booking?.startDate ||
    booking?.from ||
    booking?.date ||
    booking?.start;

  const endIso =
    booking?.bookingDuration?.endDate ||
    booking?.endDate ||
    booking?.to ||
    booking?.date ||
    booking?.end;

  return {
    start: startIso ? parseDateSafe(startIso) : null,
    end: endIso ? parseDateSafe(endIso) : null,
  };
};

export const overlaps = (aStart, aEnd, bStart, bEnd) => {
  if (!aStart || !aEnd || !bStart || !bEnd) return false;
  return aStart < bEnd && aEnd > bStart;
};

export const getBookingUnits = (booking) => {
  return Number(booking?.quantity?.units || 1);
};

export const isBookingActive = (booking) => {
  const status = String(booking?.status || "").toLowerCase();
  const paymentStatus = String(booking?.payment?.status || "").toLowerCase();

  return (
    (status === "confirmed" || status === "completed") &&
    (paymentStatus === "paid" || paymentStatus === "")
  );
};

export const buildCapacityMaps = (bookings = [], capacity = 1) => {
  const dayUnitsMap = new Map(); // YYYY-MM-DD -> total units booked
  const hourUnitsMap = new Map(); // YYYY-MM-DD|HH -> total units booked

  bookings.forEach((booking) => {
    if (!isBookingActive(booking)) return;

    const units = getBookingUnits(booking);
    const { start, end } = getBookingRange(booking);
    if (!start || !end) return;

    const dayStart = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const dayEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate());

    for (let dt = new Date(dayStart); dt <= dayEnd; dt.setDate(dt.getDate() + 1)) {
      const dayKey = getLocalDateKey(dt);
      dayUnitsMap.set(dayKey, (dayUnitsMap.get(dayKey) || 0) + units);
    }

    // hour map for 9AM–6PM style UI
    const cursorStart = new Date(start);
    const cursorEnd = new Date(end);

    for (let cursor = new Date(cursorStart); cursor < cursorEnd; cursor = new Date(cursor.getTime() + 60 * 60 * 1000)) {
      const hourKey = `${getLocalDateKey(cursor)}|${String(cursor.getHours()).padStart(2, "0")}`;
      hourUnitsMap.set(hourKey, (hourUnitsMap.get(hourKey) || 0) + units);
    }
  });

  const getDayStatus = (date) => {
    const key = getLocalDateKey(date);
    const booked = dayUnitsMap.get(key) || 0;

    if (booked >= capacity) return "booked";
    if (booked > 0) return "partial";
    return "available";
  };

  const getDayBookedUnits = (date) => {
    const key = getLocalDateKey(date);
    return dayUnitsMap.get(key) || 0;
  };

  const getHourStatus = (date, hour) => {
    const slotStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hour,
      0,
      0,
      0
    );
    const slotEnd = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hour + 1,
      0,
      0,
      0
    );

    let bookedUnits = 0;

    bookings.forEach((booking) => {
      if (!isBookingActive(booking)) return;
      const units = getBookingUnits(booking);
      const { start, end } = getBookingRange(booking);
      if (overlaps(start, end, slotStart, slotEnd)) {
        bookedUnits += units;
      }
    });

    if (bookedUnits >= capacity) return "booked";
    if (bookedUnits > 0) return "partial";
    return "available";
  };

  const getHourBookedUnits = (date, hour) => {
    const key = `${getLocalDateKey(date)}|${String(hour).padStart(2, "0")}`;
    return hourUnitsMap.get(key) || 0;
  };

  return {
    dayUnitsMap,
    hourUnitsMap,
    getDayStatus,
    getDayBookedUnits,
    getHourStatus,
    getHourBookedUnits,
  };
};