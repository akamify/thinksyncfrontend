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

function buildPricingSummaryFromLineItems(lineItems = []) {
  const subtotal = Math.round(
    lineItems.reduce(
      (sum, item) => sum + Number(item.unit || 0) * Number(item.qty || 1),
      0,
    ),
  );
  const gstAmount = Math.round(subtotal * (GST_PERCENTAGE / 100));

  return {
    basePrice: subtotal,
    gstPercentage: GST_PERCENTAGE,
    gstAmount,
    discount: 0,
    totalAmount: Math.round(subtotal + gstAmount),
    couponCode: "",
    lineItems,
    currency: "INR",
  };
}

export function getPrimaryPlanForPricing(pricing = {}) {
  return (
    ["hourly", "daily", "weekly", "monthly"].find(
      (key) => Number(pricing?.[key] || 0) > 0 && pricing?.show?.[key] !== false,
    ) || "daily"
  );
}

export function buildWorkingDraftFromCartBundle(draft, space) {
  if (!draft || !space) return null;

  const primaryResource = Array.isArray(draft?.resources) ? draft.resources[0] : null;
  if (!primaryResource) return null;

  const catalogResources = Array.isArray(space?.resources) ? space.resources : [];
  const catalogAddons = Array.isArray(space?.addons) ? space.addons : [];

  const catalogResource =
    catalogResources.find(
      (resource) =>
        String(resource?._id || resource?.id || "") === String(primaryResource?.resourceId || ""),
    ) || null;

  const pricing = normalizePricing(
    catalogResource?.prices || draft?.selection?.primaryItem?.pricing,
    primaryResource?.unitPriceSnapshot || 0,
  );

  return {
    spaceId: String(space?._id || draft?.space?.spaceId || ""),
    spaceSlug: space?.slug || draft?.space?.slug || "",
    spaceName: space?.name || draft?.space?.name || "",
    spaceType: space?.spaceType || draft?.space?.spaceType || "",
    sourceBundleId: String(draft?.id || draft?._id || ""),
    resource: {
      id: String(primaryResource?.resourceId || catalogResource?._id || ""),
      name: catalogResource?.name || primaryResource?.name || "Resource",
      type: catalogResource?.type || primaryResource?.type || "resource",
      pricing,
      selectedPlan: normalizePlan(
        draft?.selection?.bookingType || draft?.selection?.primaryItem?.selectedPlan || getPrimaryPlanForPricing(pricing),
      ),
      meta: {
        ...(catalogResource || {}),
        spaceId: space?._id || draft?.space?.spaceId || null,
        spaceSlug: space?.slug || draft?.space?.slug || "",
        spaceType: space?.spaceType || draft?.space?.spaceType || "",
      },
    },
    additionalResources: (Array.isArray(draft?.resources) ? draft.resources.slice(1) : []).map(
      (bundleResource) => {
        const catalogMatch =
          catalogResources.find(
            (resource) =>
              String(resource?._id || resource?.id || "") ===
              String(bundleResource?.resourceId || ""),
          ) || null;
        const additionalPricing = normalizePricing(
          catalogMatch?.prices,
          bundleResource?.unitPriceSnapshot || 0,
        );

        return {
          id: String(bundleResource?.resourceId || catalogMatch?._id || ""),
          name: catalogMatch?.name || bundleResource?.name || "Resource",
          type: catalogMatch?.type || bundleResource?.type || "resource",
          pricing: additionalPricing,
          selectedPlan: normalizePlan(
            draft?.selection?.bookingType ||
              draft?.selection?.primaryItem?.selectedPlan ||
              getPrimaryPlanForPricing(additionalPricing),
          ),
          meta: {
            ...(catalogMatch || {}),
            spaceId: space?._id || draft?.space?.spaceId || null,
            spaceSlug: space?.slug || draft?.space?.slug || "",
            spaceType: space?.spaceType || draft?.space?.spaceType || "",
          },
        };
      },
    ),
    addons: (Array.isArray(draft?.addons) ? draft.addons : []).map((addon) => {
      const catalogAddon =
        catalogAddons.find(
          (item) => String(item?._id || item?.id || "") === String(addon?.addonId || ""),
        ) || null;

      return {
        id: String(addon?.addonId || catalogAddon?._id || ""),
        title: catalogAddon?.title || addon?.name || "Add-on",
        name: catalogAddon?.title || addon?.name || "Add-on",
        type: catalogAddon?.type || addon?.type || "shop",
        category: catalogAddon?.category || "",
        price: Number(catalogAddon?.price || addon?.unitPriceSnapshot || 0),
        unitPrice: Number(catalogAddon?.price || addon?.unitPriceSnapshot || 0),
        qty: Math.max(1, Number(addon?.quantity || 1)),
        stock:
          catalogAddon?.stock === null || catalogAddon?.stock === undefined
            ? null
            : Math.max(0, Number(catalogAddon?.stock || 0)),
        meta: catalogAddon || addon,
      };
    }),
  };
}

export function buildCartBundleDraftPayload({
  selectedSpace,
  resource,
  additionalResources = [],
  addons = [],
  selection = null,
  specialRequests = "",
} = {}) {
  if (!selectedSpace?._id || !resource?.id) return null;

  const firstChargeLinePlan = Array.isArray(selection?.chargeLines)
    ? selection.chargeLines.find((line) => line?.planType)?.planType
    : "";
  const selectedPlan = normalizePlan(
    selection?.bookingType === "mixed"
      ? firstChargeLinePlan || resource?.selectedPlan || getPrimaryPlanForPricing(resource?.pricing)
      : selection?.bookingType || resource?.selectedPlan || getPrimaryPlanForPricing(resource?.pricing),
  );
  const primaryPricing = normalizePricing(resource?.pricing, 0);
  const resourcePrice = Number(primaryPricing?.[selectedPlan] || 0);
  const chargeLines =
    Array.isArray(selection?.chargeLines) && selection.chargeLines.length > 0
      ? selection.chargeLines.map((line) => ({
          planType: normalizePlan(line?.planType || selectedPlan),
          units: Math.max(1, Number(line?.units || 1)),
          label: line?.label || getPlanQuantityLabel(normalizePlan(line?.planType || selectedPlan), Number(line?.units || 1)),
          dateKeys: Array.isArray(line?.dateKeys) ? line.dateKeys.filter(Boolean) : [],
        }))
      : [
          {
            planType: selectedPlan,
            units: 1,
            label: getPlanQuantityLabel(selectedPlan, 1),
            dateKeys: [],
          },
        ];
  const resourceLineItems = chargeLines.map((line, index) => ({
    id: `${resource.id}-${line.planType}-${index}`,
    refId: resource.id,
    source: "resource",
    name: resource.name || "Resource",
    type: line.planType,
    qty: Math.max(1, Number(line.units || 1)),
    unit: Number(primaryPricing?.[normalizePlan(line.planType)] || 0),
    detail: line.label || `${selectedPlan.charAt(0).toUpperCase()}${selectedPlan.slice(1)} rate`,
  }));
  const addonLineItems = addons
    .filter((addon) => String(addon?.type || "").toLowerCase() === "shop")
    .map((addon) => ({
      id: `${addon.id}-addon`,
      refId: addon.id,
      source: "addon",
      name: addon.title || addon.name || "Add-on",
      type: addon.type || "shop",
      qty: Math.max(1, Number(addon.qty || addon.quantity || 1)),
      unit: Number(addon.price || addon.unitPrice || 0),
      detail: "One-time add-on",
    }));
  const lineItems = [...resourceLineItems, ...addonLineItems];

  return {
    draftStage: "cart",
    sourceRoute: typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "",
    space: {
      spaceId: selectedSpace._id,
      slug: selectedSpace.slug || "",
      name: selectedSpace.name || selectedSpace.spaceType || "Workspace",
      spaceType: selectedSpace.spaceType || resource?.meta?.spaceType || "workspace",
    },
    selection: {
      mode: null,
      bookingType: selectedPlan,
      durationCount: 1,
      timezone: "Asia/Kolkata",
      startDateTime: selection?.startDateTime || null,
      endDateTime: selection?.endDateTime || null,
      selectedDateKeys: Array.isArray(selection?.selectedDateKeys) ? selection.selectedDateKeys : [],
      selectedSlots: Array.isArray(selection?.selectedSlots)
        ? selection.selectedSlots.map((slot) => ({
            id: slot?.id || `${slot?.start || ""}-${slot?.end || ""}`,
            label: slot?.label || "",
            start: slot?.start ? new Date(slot.start).toISOString() : null,
            end: slot?.end ? new Date(slot.end).toISOString() : null,
          }))
        : [],
      bookingSegments: Array.isArray(selection?.bookingSegments)
        ? selection.bookingSegments.map((segment) => ({
            ...segment,
            startDateTime: segment?.startDateTime
              ? new Date(segment.startDateTime).toISOString()
              : segment?.start
                ? new Date(segment.start).toISOString()
                : null,
            endDateTime: segment?.endDateTime
              ? new Date(segment.endDateTime).toISOString()
              : segment?.end
                ? new Date(segment.end).toISOString()
                : null,
          }))
        : [],
      chargeLines,
      selectedTimeRangeLabel: selection?.selectedTimeRangeLabel || "",
      selectedDateRangeLabel: selection?.selectedDateRangeLabel || "",
      summaryLabel: selection?.summaryLabel || "",
      planId: null,
      purchaseIntent: "BOOKING",
      primaryItem: {
        id: resource.id,
        source: "resource",
        name: resource.name || "Resource",
        type: resource.type || selectedPlan,
        qty: 1,
        unitPrice: resourcePrice,
        selectedPlan,
        pricing: primaryPricing,
      },
    },
    resources: [
      {
        resourceId: resource.id,
        name: resource.name || "Resource",
        type: resource.type || "",
        quantity: 1,
        unitPriceSnapshot: resourcePrice,
      },
    ],
    addons: addons
      .filter((addon) => String(addon?.type || "").toLowerCase() === "shop")
      .map((addon) => ({
        addonId: addon.id,
        name: addon.title || addon.name || "Add-on",
        type: addon.type || "shop",
        quantity: Math.max(1, Number(addon.qty || addon.quantity || 1)),
        unitPriceSnapshot: Number(addon.price || addon.unitPrice || 0),
      })),
    pricingSummary: buildPricingSummaryFromLineItems(lineItems),
    specialRequests,
    checkout: {
      paymentMethod: "upi",
    },
  };
}

export function buildCheckoutDraftPayloadFromCartBundle({
  draft,
  selectedSpace,
  selection,
} = {}) {
  if (!draft || !selectedSpace || !selection?.canBook) return null;

  const primaryResource = Array.isArray(draft?.resources) ? draft.resources[0] : null;
  if (!primaryResource?.resourceId) return null;

  const catalogResource =
    (Array.isArray(selectedSpace?.resources) ? selectedSpace.resources : []).find(
      (item) =>
        String(item?._id || item?.id || "") === String(primaryResource?.resourceId || ""),
    ) || null;

  const resourcePricing = normalizePricing(catalogResource?.prices, primaryResource?.unitPriceSnapshot || 0);
  const bookingType = normalizePlan(selection?.bookingType || draft?.selection?.bookingType || "daily");
  const chargeLines =
    Array.isArray(selection?.chargeLines) && selection.chargeLines.length > 0
      ? selection.chargeLines.map((line) => ({
          ...line,
          planType: normalizePlan(line?.planType || bookingType),
          units: Math.max(1, Number(line?.units || 1)),
          label: line?.label || getPlanQuantityLabel(normalizePlan(line?.planType || bookingType), Number(line?.units || 1)),
        }))
      : [
          {
            planType: bookingType,
            units: Math.max(1, Number(selection?.durationCount || 1)),
            label: getPlanQuantityLabel(bookingType, Math.max(1, Number(selection?.durationCount || 1))),
          },
        ];

  const resourceLines = chargeLines.map((line, index) => ({
    id: `${primaryResource.resourceId}-${line.planType}-${index}`,
    refId: primaryResource.resourceId,
    source: "resource",
    name: primaryResource.name || catalogResource?.name || "Resource",
    type: line.planType,
    qty: Math.max(1, Number(line.units || 1)),
    unit: Number(resourcePricing?.[normalizePlan(line.planType)] || line?.unitPrice || primaryResource.unitPriceSnapshot || 0),
    detail: line.label || getPlanQuantityLabel(line.planType, line.units),
  }));

  const addonLines = (Array.isArray(draft?.addons) ? draft.addons : []).map((addon) => ({
    id: `${addon.addonId}-addon`,
    refId: addon.addonId,
    source: "addon",
    name: addon.name || "Add-on",
    type: addon.type || "shop",
    qty: Math.max(1, Number(addon.quantity || 1)),
    unit: Number(addon.unitPriceSnapshot || 0),
    detail: "One-time add-on",
  }));

  const slotSegments = (selection?.selectedSlots || []).map((slot) => ({
    id: slot.id,
    label: slot.label,
    start: slot.start ? new Date(slot.start).toISOString() : null,
    end: slot.end ? new Date(slot.end).toISOString() : null,
  }));

  return {
    draftStage: "checkout",
    sourceRoute: typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "",
    space: {
      spaceId: selectedSpace._id,
      slug: selectedSpace.slug || draft?.space?.slug || "",
      name: selectedSpace.name || draft?.space?.name || "Workspace",
      spaceType: selectedSpace.spaceType || draft?.space?.spaceType || "workspace",
    },
    selection: {
      mode: selection?.mode || null,
      bookingType,
      durationCount:
        Number(selection?.durationCount || 0) ||
        chargeLines.reduce((sum, line) => sum + Number(line.units || 0), 0) ||
        1,
      timezone: "Asia/Kolkata",
      startDateTime: selection?.startDateTime || null,
      endDateTime: selection?.endDateTime || null,
      selectedDateKeys: selection?.selectedDateKeys || [],
      selectedSlots: slotSegments,
      bookingSegments: selection?.bookingSegments || [],
      chargeLines,
      selectedTimeRangeLabel: selection?.selectedTimeRangeLabel || "",
      selectedDateRangeLabel: selection?.selectedDateRangeLabel || "",
      summaryLabel: selection?.summaryLabel || "",
      planId: null,
      purchaseIntent: "BOOKING",
      primaryItem: {
        id: String(primaryResource.resourceId),
        source: "resource",
        name: primaryResource.name || catalogResource?.name || "Resource",
        type: primaryResource.type || catalogResource?.type || bookingType,
        qty: 1,
        unitPrice: Number(resourcePricing?.[bookingType] || primaryResource.unitPriceSnapshot || 0),
      },
    },
    resources: draft?.resources || [],
    addons: draft?.addons || [],
    pricingSummary: buildPricingSummaryFromLineItems([...resourceLines, ...addonLines]),
  };
}

export function buildLegacyCheckoutStateFromWorkingDraft({
  selectedSpace,
  resource,
  additionalResources = [],
  addons = [],
  selection,
} = {}) {
  if (!selectedSpace || !resource?.id || !selection?.canBook) return null;

  const firstChargeLinePlan = Array.isArray(selection?.chargeLines)
    ? selection.chargeLines.find((line) => line?.planType)?.planType
    : "";
  const bookingType = normalizePlan(
    selection?.bookingType === "mixed"
      ? firstChargeLinePlan || resource?.selectedPlan || "daily"
      : selection?.bookingType || resource?.selectedPlan || "daily",
  );
  const pricing = normalizePricing(resource?.pricing, 0);

  const baseItem = {
    _id: resource.id,
    id: resource.id,
    source: "resource",
    name: resource.name || "Resource",
    type: resource.type || "resource",
    qty: 1,
    unitPrice: Number(pricing?.[bookingType] || 0),
    pricing,
    meta: {
      ...(resource?.meta || {}),
      pricing,
      prices: pricing,
      selectedPlan: bookingType,
      bookingType,
      spaceId: selectedSpace?._id || resource?.meta?.spaceId || null,
      space: selectedSpace?._id || resource?.meta?.spaceId || null,
      spaceType: selectedSpace?.spaceType || resource?.meta?.spaceType || null,
    },
  };

  const cart = (Array.isArray(addons) ? addons : [])
    .filter((addon) => String(addon?.type || "").toLowerCase() === "shop")
    .map((addon) => ({
      _id: addon.id,
      id: addon.id,
      source: "addon",
      name: addon.title || addon.name || "Add-on",
      title: addon.title || addon.name || "Add-on",
      type: addon.type || "addon",
      qty: Math.max(1, Number(addon.qty || addon.quantity || 1)),
      unitPrice: Number(addon.price || addon.unitPrice || 0),
      meta: {
        ...(addon?.meta || addon || {}),
        price: Number(addon.price || addon.unitPrice || 0),
        spaceId: selectedSpace?._id || resource?.meta?.spaceId || null,
      },
    }));

  (Array.isArray(additionalResources) ? additionalResources : []).forEach((item) => {
    const itemPricing = normalizePricing(item?.pricing, 0);
    cart.unshift({
      _id: item.id,
      id: item.id,
      source: "resource",
      name: item.name || "Resource",
      type: item.type || "resource",
      qty: 1,
      unitPrice: Number(itemPricing?.[bookingType] || 0),
      pricing: itemPricing,
      meta: {
        ...(item?.meta || {}),
        pricing: itemPricing,
        prices: itemPricing,
        selectedPlan: bookingType,
        bookingType,
        spaceId: selectedSpace?._id || item?.meta?.spaceId || null,
        space: selectedSpace?._id || item?.meta?.spaceId || null,
        spaceType: selectedSpace?.spaceType || item?.meta?.spaceType || null,
      },
    });
  });

  const normalizedSelectedSlots = (selection?.selectedSlots || []).map((slot) => ({
    id: slot?.id || `${slot?.start || ""}-${slot?.end || ""}`,
    label: slot?.label || "",
    start: slot?.start ? new Date(slot.start).toISOString() : null,
    end: slot?.end ? new Date(slot.end).toISOString() : null,
  }));
  const normalizedBookingSegments = (selection?.bookingSegments || []).map((segment) => ({
    ...segment,
    startDateTime: segment?.startDateTime
      ? new Date(segment.startDateTime).toISOString()
      : segment?.start
        ? new Date(segment.start).toISOString()
        : null,
    endDateTime: segment?.endDateTime
      ? new Date(segment.endDateTime).toISOString()
      : segment?.end
        ? new Date(segment.end).toISOString()
        : null,
  }));
  const firstSelectedSlot = normalizedSelectedSlots[0] || null;
  const lastSelectedSlot =
    normalizedSelectedSlots[normalizedSelectedSlots.length - 1] || firstSelectedSlot;

  const selectedBooking = {
    mode: selection?.mode || null,
    date: selection?.selectedDate
      ? new Date(selection.selectedDate).toISOString().slice(0, 10)
      : selection?.selectedDateKeys?.[0] || null,
    startTime: selection?.startDateTime
      ? new Date(selection.startDateTime).toTimeString().slice(0, 5)
      : firstSelectedSlot?.start
        ? new Date(firstSelectedSlot.start).toTimeString().slice(0, 5)
        : null,
    endTime: selection?.endDateTime
      ? new Date(selection.endDateTime).toTimeString().slice(0, 5)
      : lastSelectedSlot?.end
        ? new Date(lastSelectedSlot.end).toTimeString().slice(0, 5)
        : null,
    bookingType,
    durationCount: Number(selection?.durationCount || 1),
    quantity: 1,
    resourceId: resource.id,
    spaceId: String(selectedSpace?._id || resource?.meta?.spaceId || ""),
    startDateTime: selection?.startDateTime || null,
    endDateTime: selection?.endDateTime || null,
    displayStart: selection?.displayStart || null,
    displayEnd: selection?.displayEnd || null,
    summaryLabel: selection?.summaryLabel || null,
    chargeLines: Array.isArray(selection?.chargeLines) ? selection.chargeLines : [],
    bookingSegments: normalizedBookingSegments,
    selectedDateKeys: Array.isArray(selection?.selectedDateKeys) ? selection.selectedDateKeys : [],
    selectedSlots: normalizedSelectedSlots,
    selectedTimeRangeLabel: selection?.selectedTimeRangeLabel || "",
    selectedDateRangeLabel: selection?.selectedDateRangeLabel || "",
  };

  return {
    baseItem,
    cart,
    selectedBooking,
    selectedResourceId: resource.id,
    bookingTarget: {
      id: resource.id,
      resourceId: resource.id,
      mode: "resource",
      spaceType: selectedSpace?.spaceType || resource?.meta?.spaceType || null,
    },
  };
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

  const rawBookingType =
    selectedBooking?.bookingType ||
    selectedBooking?.durationType ||
    baseItem?.meta?.selectedPlan ||
    baseItem?.meta?.type ||
    "daily";
  const firstChargeLinePlan = Array.isArray(selectedBooking?.chargeLines)
    ? selectedBooking.chargeLines.find((line) => line?.planType)?.planType
    : "";
  const bookingType = normalizePlan(
    normalizePlan(rawBookingType) === "mixed"
      ? firstChargeLinePlan || baseItem?.meta?.selectedPlan || "daily"
      : rawBookingType,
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
    draftStage: "checkout",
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
    stock:
      catalog?.stock === null || catalog?.stock === undefined
        ? null
        : Math.max(0, Number(catalog?.stock || 0)),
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
