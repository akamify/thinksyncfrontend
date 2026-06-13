import { addDays, endOfDay, startOfDay, toDateKey } from './calendar';

export const GST_RATE = 0.18;
export const MAX_BOOKING_ADVANCE_MONTHS = 1;

function addClampedCalendarMonths(date, amount = 1) {
  const source = startOfDay(date);
  const sourceDay = source.getDate();
  const targetYear = source.getFullYear();
  const targetMonth = source.getMonth() + Number(amount || 0);
  const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const safeDay = Math.min(sourceDay, lastDayOfTargetMonth);
  return new Date(targetYear, targetMonth, safeDay);
}

export function normalizePlan(value) {
  const plan = String(value || 'daily')
    .toLowerCase()
    .trim();

  if (['hour', 'hours', 'hr', 'hrs'].includes(plan)) return 'hourly';
  if (['day', 'days'].includes(plan)) return 'daily';
  if (['week', 'weeks'].includes(plan)) return 'weekly';
  if (['month', 'months'].includes(plan)) return 'monthly';

  return plan;
}

export function normalizePricing(pricing, fallbackBase = 0) {
  const source = pricing && typeof pricing === 'object' ? pricing : null;

  return {
    hourly: Number(source?.hourly ?? fallbackBase ?? 0),
    daily: Number(source?.daily ?? fallbackBase * 8 ?? 0),
    weekly: Number(source?.weekly ?? fallbackBase * 40 ?? 0),
    monthly: Number(source?.monthly ?? fallbackBase * 160 ?? 0),
    currency: source?.currency || 'INR',
    show: {
      hourly: Boolean(source?.show?.hourly ?? true),
      daily: Boolean(source?.show?.daily ?? true),
      weekly: Boolean(source?.show?.weekly ?? true),
      monthly: Boolean(source?.show?.monthly ?? true),
    },
  };
}

export function getPlanUnitLabel(planKey) {
  const normalized = normalizePlan(planKey);

  if (normalized === 'hourly') return 'hr';
  if (normalized === 'daily') return 'day';
  if (normalized === 'weekly') return 'week';
  return 'month';
}

export function getPlanQuantityLabel(planKey, units = 0) {
  const normalized = normalizePlan(planKey);
  const count = Math.max(0, Number(units || 0));

  if (normalized === 'hourly') return `${count} hour${count === 1 ? '' : 's'}`;
  if (normalized === 'daily') return `${count} day${count === 1 ? '' : 's'}`;
  if (normalized === 'weekly') return `${count} week${count === 1 ? '' : 's'}`;
  return `${count} month${count === 1 ? '' : 's'}`;
}

export function resolvePlanType(rawPlan = {}) {
  return normalizePlan(
    rawPlan?.type || rawPlan?.priceType || rawPlan?.key || rawPlan?.label || rawPlan?.title || ''
  );
}

export function getPlanPricingMap(space, fallbackBase = 0) {
  const basePricing = normalizePricing(space?.listingPrices, fallbackBase);
  const plans = Array.isArray(space?.pricingPlans) ? space.pricingPlans : [];

  return plans.reduce(
    (acc, plan) => {
      const type = resolvePlanType(plan);
      if (!type || !(type in acc)) return acc;

      const explicitPrice = Number(
        plan?.price ?? plan?.priceSnapshot ?? plan?.amount ?? plan?.pricing?.[type] ?? 0
      );

      if (explicitPrice > 0) {
        acc[type] = explicitPrice;
      }

      acc.show[type] = plan?.isActive !== false;
      return acc;
    },
    {
      ...basePricing,
      show: { ...basePricing.show },
    }
  );
}

export function getPlanIdForSpace(space, wantedType) {
  const normalized = normalizePlan(wantedType);
  const plans = Array.isArray(space?.pricingPlans) ? space.pricingPlans : [];
  if (!normalized || plans.length === 0) return null;

  let match = plans.find((plan) => resolvePlanType(plan) === normalized);
  if (match?._id) return match._id;

  const aliasMap = {
    hourly: ['hr', 'hour', 'hours', 'hourly'],
    daily: ['day', 'days', 'daily'],
    weekly: ['week', 'weeks', 'weekly'],
    monthly: ['month', 'months', 'monthly'],
  };

  const aliases = aliasMap[normalized] || [];
  match = plans.find((plan) => {
    const text = String(
      plan?.type || plan?.priceType || plan?.key || plan?.label || plan?.title || ''
    ).toLowerCase();

    return aliases.some((alias) => text.includes(alias));
  });

  if (match?._id) return match._id;
  if (plans.length === 1) return plans[0]?._id || null;

  return plans.find((plan) => plan?.isActive !== false)?._id || null;
}

export function getMaxBookableDate(baseDate = new Date()) {
  const start = startOfDay(baseDate);
  return endOfDay(addClampedCalendarMonths(start, MAX_BOOKING_ADVANCE_MONTHS));
}

export function isWithinBookingWindow(date, baseDate = new Date()) {
  if (!date) return false;

  const candidate = startOfDay(date).getTime();
  const min = startOfDay(baseDate).getTime();
  const max = startOfDay(getMaxBookableDate(baseDate)).getTime();

  return candidate >= min && candidate <= max;
}

export function sortUniqueDates(dates = []) {
  const unique = new Map();

  dates.forEach((value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return;

    const normalized = startOfDay(date);
    unique.set(toDateKey(normalized), normalized);
  });

  return Array.from(unique.values()).sort((a, b) => a.getTime() - b.getTime());
}

export function areDatesContinuous(dates = []) {
  const sorted = sortUniqueDates(dates);
  if (sorted.length <= 1) return true;

  return sorted.every((date, index) => {
    if (index === 0) return true;
    return sorted[index - 1].getTime() === startOfDay(addDays(date, -1)).getTime();
  });
}

export function coversFullMonth(dates = []) {
  const sorted = sortUniqueDates(dates);
  if (sorted.length === 0) return false;

  const first = sorted[0];
  const month = first.getMonth();
  const year = first.getFullYear();

  if (!sorted.every((date) => date.getMonth() === month && date.getFullYear() === year)) {
    return false;
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  if (sorted.length !== daysInMonth) return false;

  return sorted.every((date, index) => date.getDate() === index + 1);
}

export function buildChargeBreakdown(pricing, chargeLines = []) {
  const normalizedPricing = normalizePricing(pricing, 0);

  const lines = chargeLines
    .map((line) => {
      const planType = normalizePlan(line?.planType);
      const units = Math.max(0, Number(line?.units || 0));
      const unitPrice = Number(normalizedPricing?.[planType] || 0);

      return {
        ...line,
        planType,
        units,
        unitPrice,
        total: Math.round(unitPrice * units),
        label: line?.label || getPlanQuantityLabel(planType, units),
      };
    })
    .filter((line) => line.units > 0);

  const subtotal = lines.reduce((sum, line) => sum + Number(line.total || 0), 0);
  const gstAmount = Math.round(subtotal * GST_RATE);

  return {
    lines,
    subtotal: Math.round(subtotal),
    gstAmount,
    total: Math.round(subtotal + gstAmount),
  };
}

export function createBookingSignature({
  itemId,
  bookingType,
  chargeLines = [],
  bookingSegments = [],
}) {
  const normalizedCharges = chargeLines.map((line) => ({
    planType: normalizePlan(line?.planType),
    units: Number(line?.units || 0),
    dateKeys: Array.isArray(line?.dateKeys) ? line.dateKeys : [],
  }));

  const normalizedSegments = bookingSegments.map((segment) => ({
    startDateTime: segment?.startDateTime || null,
    endDateTime: segment?.endDateTime || null,
  }));

  return JSON.stringify({
    itemId: itemId || null,
    bookingType: normalizePlan(bookingType),
    charges: normalizedCharges,
    segments: normalizedSegments,
  });
}
