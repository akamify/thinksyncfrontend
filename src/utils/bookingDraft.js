import {
  getPlanIdForSpace,
  getPlanQuantityLabel,
  normalizePlan,
  normalizePricing,
} from "./booking";

const GST_PERCENTAGE = 18;

function getItemKey(item) {
  return `${String(item?.source || "resource")}:${String(
    item?.id || item?._id || item?.name || "",
  )}`;
}

function getPricingObject(item) {
  return item?.pricing || item?.meta?.pricing || item?.meta?.prices || null;
}

export function getUnitPriceForDraftItem(item, bookingType = "daily") {
  if (!item) return 0;

  const type = String(item.type || "").toLowerCase();
  const plan = normalizePlan(bookingType);

  if (["food", "shop", "addon", "merchandise"].includes(type)) {
    return Number(
      item.unitPrice || item.meta?.foodPrice || item.meta?.price || item.price || 0,
    );
  }

  const pricing = getPricingObject(item);
  if (pricing && typeof pricing === "object") {
    const value = Number(
      pricing[plan] ??
        pricing.daily ??
        pricing.hourly ??
        pricing.weekly ??
        pricing.monthly ??
        0,
    );
    if (value > 0) return value;
  }

  return Number(item.unitPrice || item.meta?.price || item.price || 0);
}

function buildCheckoutLineItems({ mainItem, resourceItems, selectedSpace, chargeLines }) {
  const buildLinesForItem = (item) => {
    if (!item) return [];

    const type = String(item.type || "").toLowerCase();
    const qty = Math.max(1, Number(item.qty || 1));

    if (["food", "shop", "addon", "merchandise"].includes(type)) {
      return [
        {
          id: `${item.id || "addon"}-${type}`,
          refId: item._id || item.id,
          source: String(item.source || "addon").toLowerCase(),
          name: item.name || "Add-on",
          type,
          qty,
          unit: Number(item.unitPrice || item.meta?.foodPrice || item.meta?.price || item.price || 0),
          detail: "One-time add-on",
        },
      ];
    }

    return chargeLines.map((line, index) => ({
      id: `${item._id || item.id || item.name || "item"}-${line.planType}-${index}`,
      refId: item._id || item.id,
      source: String(item.source || "resource").toLowerCase(),
      name:
        item.name ||
        selectedSpace?.spaceType ||
        selectedSpace?.name ||
        "Workspace",
      type: line.planType,
      qty: Number(line.units || 0) * qty,
      unit: getUnitPriceForDraftItem(item, line.planType),
      detail: line.label || getPlanQuantityLabel(line.planType, line.units),
      inclusions: Array.isArray(item.meta?.inclusions) ? item.meta.inclusions : [],
    }));
  };

  const lines = [];
  if (mainItem) {
    lines.push(...buildLinesForItem(mainItem));
  }

  resourceItems.forEach((item) => {
    lines.push(...buildLinesForItem(item));
  });

  return lines;
}

export function buildBookingDraftPayloadFromSelection({
  selectedSpace,
  baseItem,
  cart = [],
  selectedBooking,
  specialRequests = "",
  paymentMethod = "upi",
  couponCode = "",
  sourceRoute = "",
} = {}) {
  const safeCart = Array.isArray(cart) ? cart : [];
  const mainItem =
    baseItem ||
    safeCart.find((item) => item?.source === "plan") ||
    safeCart.find((item) => item?.source === "resource") ||
    null;

  if (!mainItem) return null;

  const bookingType = normalizePlan(
    selectedBooking?.bookingType ||
      selectedBooking?.durationType ||
      baseItem?.meta?.selectedPlan ||
      baseItem?.meta?.type ||
      "daily",
  );

  const chargeLines =
    Array.isArray(selectedBooking?.chargeLines) && selectedBooking.chargeLines.length > 0
      ? selectedBooking.chargeLines.map((line) => ({
          ...line,
          planType: normalizePlan(line?.planType || bookingType),
          units: Math.max(1, Number(line?.units || 1)),
          label:
            line?.label ||
            getPlanQuantityLabel(
              normalizePlan(line?.planType || bookingType),
              Math.max(1, Number(line?.units || 1)),
            ),
        }))
      : [
          {
            planType: bookingType,
            units: 1,
            label: getPlanQuantityLabel(bookingType, 1),
          },
        ];

  const bookingWindow = {
    bookingType,
    startDateTime: selectedBooking?.startDateTime || null,
    endDateTime: selectedBooking?.endDateTime || null,
    bookingSegments: selectedBooking?.bookingSegments || [],
    displayStart: selectedBooking?.displayStart || null,
    displayEnd: selectedBooking?.displayEnd || null,
  };

  const resourceItems = safeCart.filter((item) => {
    const source = String(item?.source || "").toLowerCase();
    if (!["resource", "addon"].includes(source)) return false;
    if (mainItem && getItemKey(item) === getItemKey(mainItem)) return false;
    return true;
  });

  const lineItems = buildCheckoutLineItems({
    mainItem: {
      ...mainItem,
      name: mainItem.name || selectedSpace?.spaceType || selectedSpace?.name || "Workspace",
    },
    resourceItems,
    selectedSpace,
    chargeLines,
  });

  const subtotal = Math.round(
    lineItems.reduce(
      (sum, item) => sum + Number(item.unit || 0) * Number(item.qty || 1),
      0,
    ),
  );
  const gstAmount = Math.round(subtotal * (GST_PERCENTAGE / 100));
  const totalAmount = Math.round(subtotal + gstAmount);

  const resources = [];
  const addons = [];
  const isResourceBooking =
    String(mainItem?.source || "").toLowerCase() === "resource" &&
    String(mainItem?.type || "").toLowerCase() !== "food";
  const isPlanCheckout = String(mainItem?.source || "").toLowerCase() === "plan";
  const isAddonPrimary = String(mainItem?.source || "").toLowerCase() === "addon";

  if (isResourceBooking) {
    resources.push({
      resourceId: mainItem._id || mainItem.id,
      name: mainItem.name || "",
      type: mainItem.type || "",
      quantity: Math.max(1, Number(mainItem.qty || 1)),
      unitPriceSnapshot: Number(getUnitPriceForDraftItem(mainItem, bookingType) || 0),
    });
  }

  if (isAddonPrimary) {
    addons.push({
      addonId: mainItem._id || mainItem.id,
      name: mainItem.title || mainItem.name || "",
      type: mainItem.type || "",
      quantity: Math.max(1, Number(mainItem.qty || 1)),
      unitPriceSnapshot: Number(
        mainItem.unitPrice || mainItem.price || mainItem.meta?.price || mainItem.meta?.foodPrice || 0,
      ),
    });
  }

  resourceItems.forEach((item) => {
    const source = String(item?.source || "").toLowerCase();
    if (source === "resource") {
      resources.push({
        resourceId: item._id || item.id,
        name: item.name || "",
        type: item.type || "",
        quantity: Math.max(1, Number(item.qty || 1)),
        unitPriceSnapshot: Number(getUnitPriceForDraftItem(item, bookingType) || 0),
      });
    }

    if (source === "addon") {
      addons.push({
        addonId: item._id || item.id,
        name: item.title || item.name || "",
        type: item.type || "",
        quantity: Math.max(1, Number(item.qty || 1)),
        unitPriceSnapshot: Number(
          item.unitPrice || item.price || item.meta?.price || item.meta?.foodPrice || 0,
        ),
      });
    }
  });

  const selectedPlanId =
    mainItem?.meta?.planId || getPlanIdForSpace(selectedSpace, bookingType) || null;
  const spaceId =
    selectedSpace?._id ||
    mainItem?.meta?.spaceId ||
    mainItem?.meta?.space?._id ||
    mainItem?.meta?.space ||
    null;

  return {
    sourceRoute,
    space: {
      spaceId,
      slug: selectedSpace?.slug || "",
      name: selectedSpace?.name || selectedSpace?.spaceType || mainItem?.name || "Workspace",
      spaceType:
        selectedSpace?.spaceType ||
        mainItem?.meta?.spaceType ||
        mainItem?.type ||
        "workspace",
    },
    selection: {
      mode: selectedBooking?.mode || null,
      bookingType,
      durationCount:
        Number(selectedBooking?.durationCount || 0) ||
        chargeLines.reduce((sum, line) => sum + Number(line.units || 0), 0) ||
        1,
      timezone: "Asia/Kolkata",
      startDateTime: bookingWindow.startDateTime,
      endDateTime: bookingWindow.endDateTime,
      selectedDateKeys: selectedBooking?.selectedDateKeys || [],
      selectedSlots: selectedBooking?.selectedSlots || [],
      bookingSegments: bookingWindow.bookingSegments || [],
      chargeLines,
      selectedTimeRangeLabel: selectedBooking?.selectedTimeRangeLabel || "",
      selectedDateRangeLabel: selectedBooking?.selectedDateRangeLabel || "",
      summaryLabel: selectedBooking?.summaryLabel || "",
      planId: selectedPlanId,
      purchaseIntent: isPlanCheckout ? "PLAN_MEMBERSHIP" : "BOOKING",
      primaryItem: {
        id: mainItem._id || mainItem.id,
        source: String(mainItem.source || "").toLowerCase(),
        name: mainItem.name || selectedSpace?.name || "Workspace",
        type: mainItem.type || bookingType,
        qty: Math.max(1, Number(mainItem.qty || 1)),
        unitPrice: Number(getUnitPriceForDraftItem(mainItem, bookingType) || 0),
      },
    },
    resources,
    addons,
    pricingSummary: {
      basePrice: subtotal,
      gstPercentage: GST_PERCENTAGE,
      gstAmount,
      discount: 0,
      totalAmount,
      couponCode: couponCode || "",
      lineItems,
      currency: "INR",
    },
    specialRequests,
    checkout: {
      paymentMethod,
    },
  };
}

function toDateKeyFromDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function buildResourceDraftItem(resource, catalog = null, bookingType = "daily") {
  const pricing = normalizePricing(catalog?.prices || catalog?.pricing, resource?.unitPriceSnapshot || 0);
  return {
    id: String(resource?.resourceId || catalog?._id || ""),
    source: "resource",
    name: catalog?.name || resource?.name || "Resource",
    type: catalog?.type || resource?.type || "resource",
    unitPrice: Number(
      pricing?.[normalizePlan(bookingType)] || resource?.unitPriceSnapshot || 0,
    ),
    pricing,
    qty: Math.max(1, Number(resource?.quantity || 1)),
    meta: {
      ...(catalog || {}),
      pricing,
    },
  };
}

function buildAddonDraftItem(addon, catalog = null) {
  return {
    id: String(addon?.addonId || catalog?._id || ""),
    source: "addon",
    name: catalog?.title || addon?.name || "Add-on",
    title: catalog?.title || addon?.name || "Add-on",
    type: catalog?.type || addon?.type || "addon",
    unitPrice: Number(catalog?.price || addon?.unitPriceSnapshot || 0),
    qty: Math.max(1, Number(addon?.quantity || 1)),
    meta: catalog || addon || {},
  };
}

function buildPlanDraftItem(draft, space) {
  const bookingType = normalizePlan(draft?.selection?.bookingType || "daily");
  const rawPlan = Array.isArray(space?.pricingPlans)
    ? space.pricingPlans.find(
        (plan) =>
          String(plan?._id || plan?.id || "") === String(draft?.selection?.planId || "") ||
          normalizePlan(plan?.type) === bookingType,
      ) || null
    : null;

  const price = Number(
    rawPlan?.price ??
      draft?.selection?.primaryItem?.unitPrice ??
      draft?.pricingSummary?.basePrice ??
      0,
  );

  const pricing = {
    hourly: 0,
    daily: bookingType === "daily" ? price : 0,
    weekly: bookingType === "weekly" ? price : 0,
    monthly: bookingType === "monthly" ? price : 0,
    currency: rawPlan?.currency || "INR",
    show: {
      hourly: false,
      daily: bookingType === "daily",
      weekly: bookingType === "weekly",
      monthly: bookingType === "monthly",
    },
  };

  return {
    id: String(draft?.selection?.planId || rawPlan?._id || draft?._id || ""),
    source: "plan",
    name:
      draft?.selection?.primaryItem?.name ||
      rawPlan?.title ||
      `${bookingType.charAt(0).toUpperCase()}${bookingType.slice(1)} plan`,
    type: bookingType,
    unitPrice: price,
    qty: 1,
    pricing,
    meta: {
      ...(rawPlan || {}),
      planId: draft?.selection?.planId || rawPlan?._id || null,
      planName:
        draft?.selection?.primaryItem?.name ||
        rawPlan?.title ||
        `${bookingType.charAt(0).toUpperCase()}${bookingType.slice(1)} plan`,
      selectedPlan: bookingType,
      bookingType,
      type: bookingType,
      price,
      gstPercentage: Number(rawPlan?.gstPercentage ?? 18),
      purchaseIntent: "PLAN_MEMBERSHIP",
      membershipPlan: true,
      spaceId: space?._id || draft?.space?.spaceId || null,
      space: space?._id || draft?.space?.spaceId || null,
      spaceType: space?.spaceType || draft?.space?.spaceType || null,
      assignedResources: rawPlan?.assignedResources || [],
      resources: rawPlan?.resources || [],
    },
  };
}

export function doesBookingStateBelongToWorkspace({
  baseItem = null,
  selectedBooking = null,
  workspaceId = null,
} = {}) {
  const targetId = String(workspaceId || "");
  if (!targetId) return false;

  const candidateIds = [
    selectedBooking?.spaceId,
    baseItem?.meta?.spaceId,
    baseItem?.meta?.space?._id,
    baseItem?.meta?.space,
  ]
    .map((value) => String(value || ""))
    .filter(Boolean);

  return candidateIds.includes(targetId);
}

export function buildRestoredSelectionFromDraft(draft) {
  if (!draft?.selection?.startDateTime || !draft?.selection?.endDateTime) {
    return null;
  }

  const bookingType = normalizePlan(draft?.selection?.bookingType || "daily");
  const selectedSlots = Array.isArray(draft?.selection?.selectedSlots)
    ? draft.selection.selectedSlots.map((slot) => ({
        id: slot?.id || `${slot?.start || ""}-${slot?.end || ""}`,
        label: slot?.label || "",
        start: slot?.start || null,
        end: slot?.end || null,
      }))
    : [];
  const selectedDateKeys =
    Array.isArray(draft?.selection?.selectedDateKeys) && draft.selection.selectedDateKeys.length > 0
      ? draft.selection.selectedDateKeys
      : [toDateKeyFromDate(draft?.selection?.startDateTime)].filter(Boolean);
  const selectedDates = selectedDateKeys.map((key) => new Date(key));
  const hasSlots = selectedSlots.length > 0;
  const isTimeSlotsMode = hasSlots && bookingType === "hourly";

  return {
    mode: isTimeSlotsMode ? "Time Slots" : "Date Range",
    canBook: true,
    bookingType,
    chargeLines: Array.isArray(draft?.selection?.chargeLines) ? draft.selection.chargeLines : [],
    bookingSegments: Array.isArray(draft?.selection?.bookingSegments)
      ? draft.selection.bookingSegments
      : [],
    startDateTime: draft?.selection?.startDateTime,
    endDateTime: draft?.selection?.endDateTime,
    displayStart: new Date(draft.selection.startDateTime).toLocaleString("en-IN"),
    displayEnd: new Date(draft.selection.endDateTime).toLocaleString("en-IN"),
    summaryLabel:
      draft?.selection?.summaryLabel ||
      draft?.selection?.primaryItem?.name ||
      `${selectedDateKeys.length || 1} ${bookingType} booking`,
    durationCount: Number(draft?.selection?.durationCount || selectedDateKeys.length || selectedSlots.length || 1),
    selectedDateKeys,
    selectedDates,
    selectedDate: draft?.selection?.startDateTime,
    selectedSlots,
    selectedSlot: hasSlots
      ? {
          start: selectedSlots[0]?.start || null,
          end: selectedSlots[selectedSlots.length - 1]?.end || null,
          label: selectedSlots.map((slot) => slot.label).filter(Boolean).join(", "),
        }
      : null,
    selectedSlotCount: selectedSlots.length,
    selectedDateCount: selectedDateKeys.length,
    selectedTimeRangeLabel: hasSlots
      ? draft?.selection?.selectedTimeRangeLabel ||
        selectedSlots.map((slot) => slot.label).filter(Boolean).join(", ")
      : "",
    selectedDateRangeLabel:
      draft?.selection?.selectedDateRangeLabel ||
      (selectedDateKeys.length > 1
        ? `${selectedDateKeys[0]} - ${selectedDateKeys[selectedDateKeys.length - 1]}`
        : selectedDateKeys[0] || ""),
    resourceId:
      draft?.selection?.primaryItem?.source === "resource"
        ? String(draft?.selection?.primaryItem?.id || "")
        : String(draft?.resources?.[0]?.resourceId || ""),
    spaceId: String(draft?.space?.spaceId || ""),
  };
}

export function buildRestoredWorkspaceStateFromDraft(draft, space) {
  if (!draft || !space) return null;

  const bookingType = normalizePlan(draft?.selection?.bookingType || "daily");
  const resourcesCatalog = Array.isArray(space?.resources) ? space.resources : [];
  const addonsCatalog = Array.isArray(space?.addons) ? space.addons : [];
  const primarySource = String(draft?.selection?.primaryItem?.source || "").toLowerCase();

  let baseItem = null;
  const cart = [];

  if (draft?.selection?.purchaseIntent === "PLAN_MEMBERSHIP") {
    baseItem = buildPlanDraftItem(draft, space);
  } else if (primarySource === "addon") {
    const primaryAddon = Array.isArray(draft?.addons)
      ? draft.addons.find(
          (item) => String(item?.addonId || "") === String(draft?.selection?.primaryItem?.id || ""),
        ) || draft.addons[0]
      : null;
    const primaryCatalog = addonsCatalog.find(
      (item) => String(item?._id || item?.id || "") === String(primaryAddon?.addonId || ""),
    );
    baseItem = buildAddonDraftItem(primaryAddon, primaryCatalog);
  } else {
    const primaryResource = Array.isArray(draft?.resources)
      ? draft.resources.find(
          (item) => String(item?.resourceId || "") === String(draft?.selection?.primaryItem?.id || ""),
        ) || draft.resources[0]
      : null;
    const primaryCatalog = resourcesCatalog.find(
      (item) => String(item?._id || item?.id || "") === String(primaryResource?.resourceId || ""),
    );
    if (primaryResource) {
      baseItem = buildResourceDraftItem(primaryResource, primaryCatalog, bookingType);
    }
  }

  if (!baseItem && draft?.selection?.purchaseIntent !== "PLAN_MEMBERSHIP") {
    return null;
  }

  (Array.isArray(draft?.resources) ? draft.resources : []).forEach((resource) => {
    if (baseItem?.source === "resource" && String(baseItem.id) === String(resource?.resourceId || "")) {
      return;
    }
    const catalog = resourcesCatalog.find(
      (item) => String(item?._id || item?.id || "") === String(resource?.resourceId || ""),
    );
    cart.push(buildResourceDraftItem(resource, catalog, bookingType));
  });

  (Array.isArray(draft?.addons) ? draft.addons : []).forEach((addon) => {
    if (baseItem?.source === "addon" && String(baseItem.id) === String(addon?.addonId || "")) {
      return;
    }
    const catalog = addonsCatalog.find(
      (item) => String(item?._id || item?.id || "") === String(addon?.addonId || ""),
    );
    cart.push(buildAddonDraftItem(addon, catalog));
  });

  const selection = buildRestoredSelectionFromDraft(draft);
  const selectedBooking = selection
    ? {
        date: selection.selectedDateKeys?.[0] || null,
        startTime: selection.startDateTime
          ? new Date(selection.startDateTime).toTimeString().slice(0, 5)
          : null,
        endTime: selection.endDateTime
          ? new Date(selection.endDateTime).toTimeString().slice(0, 5)
          : null,
        bookingType,
        durationCount: Number(selection.durationCount || 1),
        quantity: 1,
        resourceId: selection.resourceId || null,
        spaceId: String(space?._id || draft?.space?.spaceId || ""),
        startDateTime: selection.startDateTime,
        endDateTime: selection.endDateTime,
        displayStart: selection.displayStart,
        displayEnd: selection.displayEnd,
        summaryLabel: selection.summaryLabel,
        chargeLines: selection.chargeLines || [],
        bookingSegments: selection.bookingSegments || [],
        selectedDateKeys: selection.selectedDateKeys || [],
        selectedSlots: selection.selectedSlots || [],
      }
    : null;

  const bookingTarget =
    draft?.selection?.purchaseIntent === "PLAN_MEMBERSHIP"
      ? {
          id: String(space?._id || draft?.space?.spaceId || ""),
          resourceId: null,
          mode: "plan",
          planId: draft?.selection?.planId || null,
          planType: bookingType,
          spaceType: space?.spaceType || draft?.space?.spaceType || null,
        }
      : baseItem?.source === "resource"
      ? {
          id: baseItem.id,
          resourceId: baseItem.id,
          mode: "resource",
          spaceType: space?.spaceType || draft?.space?.spaceType || null,
        }
      : createBookingTargetLike(space);

  return {
    baseItem,
    cart,
    selection,
    selectedBooking,
    selectedResourceId: baseItem?.source === "resource" ? baseItem.id : null,
    bookingTarget,
  };
}

function createBookingTargetLike(space) {
  return {
    id: space?._id || null,
    resourceId: null,
    mode: "space",
    spaceType: space?.spaceType || null,
  };
}
