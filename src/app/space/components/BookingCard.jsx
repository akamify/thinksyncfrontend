"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { useSpaceStore } from "../../../store/useSpaceStore";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation";

const GST_RATE = 0.18;

const getSlugFromUrl = (searchParams) => {
  try {
    const qSlug = searchParams?.get("slug") || searchParams?.get("id");
    if (qSlug) return qSlug;

    if (typeof window !== "undefined") {
      const parts = window.location.pathname.split("/").filter(Boolean);
      return parts.length ? parts[parts.length - 1] : null;
    }
    return null;
  } catch {
    return null;
  }
};

const fetchSpaceBySlug = async (slug) => {
  if (!slug) return null;
  const res = await axios.get(`/api/space/${slug}`);
  return res.data?.data || null;
};

const normalizePlan = (value) => {
  const plan = String(value || "daily").toLowerCase();
  if (plan === "hour" || plan === "hrs" || plan === "hr") return "hourly";
  if (plan === "day" || plan === "days") return "daily";
  if (plan === "week" || plan === "weeks") return "weekly";
  if (plan === "month" || plan === "months") return "monthly";
  return plan;
};

const normalizePricing = (pricing, fallbackBase = 0) => {
  const p = pricing && typeof pricing === "object" ? pricing : null;

  return {
    hourly: Number(p?.hourly ?? fallbackBase),
    daily: Number(p?.daily ?? fallbackBase * 8),
    weekly: Number(p?.weekly ?? fallbackBase * 40),
    monthly: Number(p?.monthly ?? fallbackBase * 160),
    currency: p?.currency || "INR",
    show: {
      hourly: Boolean(p?.show?.hourly ?? true),
      daily: Boolean(p?.show?.daily ?? true),
      weekly: Boolean(p?.show?.weekly ?? true),
      monthly: Boolean(p?.show?.monthly ?? true),
    },
  };
};

const planUnitLabel = (planKey) => {
  if (planKey === "hourly") return "hr";
  if (planKey === "daily") return "day";
  if (planKey === "weekly") return "week";
  return "month";
};

const humanizeLabel = (value) => {
  if (value == null) return "";
  const text = String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const getItemKey = (item) =>
  `${String(item?.source || "resource")}:${String(item?.id || item?._id || item?.name || "")}`;

export default function BookingCard({
  spaceName: propSpaceName,
  basePrice: propBasePrice = 150,
  selection = null,
  className = "",
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = getSlugFromUrl(searchParams);

  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const cart = useSpaceStore((s) => s.cart);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const removeFromCart = useSpaceStore((s) => s.removeFromCart);
  const baseItem = useSpaceStore((s) => s.baseItem);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const clearSelectedBooking = useSpaceStore((s) => s.clearSelectedBooking);
  const setSelectedBooking = useSpaceStore((s) => s.setSelectedBooking);

  const [selectedPlan, setSelectedPlan] = useState("daily");
  const [localError, setLocalError] = useState("");
  const [addonsOpen, setAddonsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { data: fetchedSpace } = useQuery({
    queryKey: ["space", slug],
    queryFn: ({ queryKey }) => fetchSpaceBySlug(queryKey[1]),
    enabled: !selectedSpace && Boolean(slug),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (fetchedSpace && !selectedSpace) {
      setSelectedSpace(fetchedSpace);
    }
  }, [fetchedSpace, selectedSpace, setSelectedSpace]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAddonsOpen(false);
      }
    };

    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const space = selectedSpace || fetchedSpace || null;

  const isHourlyMode = selection?.mode === "Time Slots";
  const isRangeMode = selection?.mode === "Date Range";

  const isPlanBooking = baseItem?.source === "plan";
  const isResourceBooking =
    baseItem?.source === "resource" && baseItem?.type !== "food";

  const spacePricing = useMemo(() => {
    const listingPrices = space?.listingPrices || null;
    return normalizePricing(listingPrices, propBasePrice);
  }, [space?.listingPrices, propBasePrice]);

  const resourcePricing = useMemo(() => {
    return normalizePricing(
      baseItem?.pricing || baseItem?.meta?.pricing || baseItem?.meta?.prices,
      0
    );
  }, [baseItem]);

  const activePrimaryPricing = isResourceBooking ? resourcePricing : spacePricing;

  const getPlanId = (planType) => {
    try {
      if (!space?.pricingPlans || !Array.isArray(space.pricingPlans)) return null;

      const want = normalizePlan(planType);
      let found = space.pricingPlans.find((p) => {
        const t = String(
          p.type || p.priceType || p.key || p.label || p.title || ""
        ).toLowerCase();
        return t === want;
      });

      if (!found) {
        const aliasMap = {
          hourly: ["hr", "hour", "hours", "hourly"],
          daily: ["day", "days", "daily"],
          weekly: ["week", "weeks", "weekly"],
          monthly: ["month", "months", "monthly"],
        };

        const aliases = aliasMap[want] || [];
        found = space.pricingPlans.find((p) => {
          const t = String(
            p.type || p.priceType || p.key || p.label || p.title || ""
          ).toLowerCase();
          return aliases.some((a) => t.includes(a));
        });
      }

      if (!found && space.pricingPlans.length === 1) found = space.pricingPlans[0];
      return found?._id || null;
    } catch {
      return null;
    }
  };

  const getItemPricing = (item) => {
    return normalizePricing(
      item?.pricing || item?.meta?.pricing || item?.meta?.prices,
      0
    );
  };

  const getItemPlanPrice = (item, planKey) => {
    if (!item) return 0;

    if (String(item.type || "").toLowerCase() === "food") {
      return Number(item.unitPrice || 0);
    }

    const p = getItemPricing(item);
    if (planKey in p) return Number(p[planKey] || 0);

    return Number(item?.unitPrice || 0);
  };

  const currentPlanKey = useMemo(() => {
    if (isPlanBooking) {
      return normalizePlan(baseItem?.meta?.type || baseItem?.type || selectedPlan);
    }
    return selectedPlan;
  }, [isPlanBooking, baseItem?.meta?.type, baseItem?.type, selectedPlan]);

  const headerTitle = useMemo(() => {
    if (isPlanBooking) {
      return humanizeLabel(baseItem?.name || baseItem?.meta?.name || "Plan");
    }

    if (isResourceBooking) {
      return humanizeLabel(baseItem?.name || baseItem?.type || "Resource");
    }

    return humanizeLabel(space?.spaceType || propSpaceName || "Workspace");
  }, [isPlanBooking, isResourceBooking, baseItem, space?.spaceType, propSpaceName]);

  const headerSubtitle = useMemo(() => {
    if (isResourceBooking) {
      const raw = baseItem?.type || baseItem?.meta?.type || "";
      const text = humanizeLabel(raw);
      return text && text !== headerTitle ? text : "";
    }

    return "";
  }, [isResourceBooking, baseItem, headerTitle]);

  const primaryUnitPrice = isPlanBooking
    ? Number(baseItem?.unitPrice || 0)
    : isResourceBooking
      ? getItemPlanPrice(baseItem, selectedPlan)
      : Number(spacePricing[selectedPlan] || 0);

  const baseKey = baseItem ? getItemKey(baseItem) : null;

  const addonItems = useMemo(() => {
    return (Array.isArray(cart) ? cart : []).filter((c) => {
      if (c.source !== "resource") return false;
      if (baseKey && getItemKey(c) === baseKey) return false;
      return true;
    });
  }, [cart, baseKey]);

  const visibleItems = useMemo(() => {
    const items = [];

    if (baseItem) {
      items.push({
        id: baseItem.id,
        qty: Math.max(1, Number(baseItem.qty || 1)),
        unit: primaryUnitPrice,
      });
    }

    addonItems.forEach((r) => {
      items.push({
        id: r.id,
        qty: Math.max(1, Number(r.qty || 1)),
        unit: getItemPlanPrice(r, selectedPlan),
      });
    });

    return items;
  }, [baseItem, primaryUnitPrice, addonItems, selectedPlan]);

  const { subtotal, gstAmount, total } = useMemo(() => {
    const sub = visibleItems.reduce((sum, it) => sum + it.unit * it.qty, 0);
    const gst = Math.round(sub * GST_RATE);
    return {
      subtotal: Math.round(sub),
      gstAmount: gst,
      total: Math.round(sub + gst),
    };
  }, [visibleItems]);

  const currentPlan = useMemo(() => {
    return {
      price: Number(primaryUnitPrice || 0),
      unit: planUnitLabel(currentPlanKey),
    };
  }, [primaryUnitPrice, currentPlanKey]);

  const showPlanButtons = isPlanBooking
    ? []
    : ["hourly", "daily", "weekly", "monthly"];

  const selectedSlots = selection?.selectedSlots || [];
  const firstSlot = selection?.selectedSlot || selectedSlots[0] || null;
  const lastSlot = selectedSlots[selectedSlots.length - 1] || firstSlot;

  const handleSelectDuration = (planKey) => {
    setLocalError("");

    const normalized = normalizePlan(planKey);
    if (!activePrimaryPricing.show[normalized]) return;

    clearSelectedBooking?.();

    const planId = getPlanId(normalized);
    const currentPrice = Number(spacePricing[normalized] || 0);

    if (!isResourceBooking && !isPlanBooking && space) {
      setBaseItem({
        id: space._id || space.id,
        source: "space",
        name: humanizeLabel(space?.spaceType || propSpaceName || "Workspace"),
        type: "space",
        unitPrice: currentPrice,
        qty: 1,
        pricing: spacePricing,
        meta: {
          type: normalized,
          selectedPlan: normalized,
          planId: planId || null,
          spaceType: space?.spaceType || null,
        },
      });
    }

    setSelectedPlan(normalized);
  };

  useEffect(() => {
    if (!space) return;

    if (baseItem) return;

    handleSelectDuration(isHourlyMode ? "hourly" : "daily");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, isHourlyMode]);

  useEffect(() => {
    if (isHourlyMode) {
      setSelectedPlan("hourly");
      return;
    }

    if (isRangeMode) {
      setSelectedPlan("daily");
    }
  }, [isHourlyMode, isRangeMode]);

  const isBaseInCart = () => {
    if (!baseItem || !Array.isArray(cart)) return false;
    return cart.some((c) => getItemKey(c) === baseKey || c.id === baseItem.id);
  };

  const buildCartPayload = () => {
    const bookingType = isHourlyMode ? "hourly" : normalizePlan(selectedPlan);
    const planId = isResourceBooking ? null : baseItem?.meta?.planId || getPlanId(bookingType);

    const slotSegments = (selection?.selectedSlots || []).map((slot) => ({
      id: slot.id,
      label: slot.label,
      start: slot.start ? new Date(slot.start).toISOString() : null,
      end: slot.end ? new Date(slot.end).toISOString() : null,
    }));

    return {
      id: baseItem.id,
      source: baseItem.source || "space",
      name: baseItem.name || headerTitle,
      type: baseItem.type || baseItem.source || "space",
      unitPrice: Number(primaryUnitPrice || 0),
      qty: Math.max(1, Number(baseItem.qty || 1)),
      pricing: isPlanBooking ? baseItem?.pricing || {} : isResourceBooking ? resourcePricing : spacePricing,
      meta: {
        ...(baseItem.meta || {}),
        bookingType,
        bookingDate: selection?.selectedDate ? new Date(selection.selectedDate).toISOString() : null,
        bookingSlot: firstSlot?.label || null,
        startDateTime: firstSlot?.start ? new Date(firstSlot.start).toISOString() : null,
        endDateTime: lastSlot?.end ? new Date(lastSlot.end).toISOString() : null,
        selectedSlots: slotSegments,
        durationCount: Number(selection?.durationCount || 1),
        selectedSlotCount: Number(selection?.selectedSlotCount || selectedSlots.length || 0),
        planId,
        selectedPlan: bookingType,
        type: bookingType,
      },
    };
  };
  const handleAddToCart = () => {
    if (!baseItem) {
      setLocalError("Select a space first.");
      return;
    }

    if (isHourlyMode && selectedSlots.length === 0) {
      setLocalError("Please select hourly slots first.");
      return;
    }

    if (!selection?.selectedDate) {
      setLocalError("Please select a date from the calendar first.");
      return;
    }

    addToCart(buildCartPayload());
    setLocalError("");
  };

  const handleBookNow = () => {
    if (!baseItem) {
      setLocalError("Select a space first.");
      return;
    }

    if (isHourlyMode && selectedSlots.length === 0) {
      setLocalError("Please select hourly slots first.");
      return;
    }

    if (!selection?.selectedDate) {
      setLocalError("Please select a date first.");
      return;
    }

    const payload = buildCartPayload();
    if (!payload) return;

    if (!isBaseInCart()) {
      addToCart(payload);
    }

    router.push("/checkout");
  };

  const handleRemoveAddon = (item) => {
    const key = getItemKey(item);
    removeFromCart?.(key);
  };


  
  useEffect(() => {
    if (!selection) return;

    const toDateKey = (d) => {
      const dt = new Date(d);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, "0");
      const day = String(dt.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const bookingType = isHourlyMode ? "hourly" : normalizePlan(selectedPlan);

    setSelectedBooking({
      date: selection.selectedDate ? toDateKey(selection.selectedDate) : null,
      startTime: firstSlot?.start ? new Date(firstSlot.start).toTimeString().slice(0, 5) : null,
      endTime: lastSlot?.end ? new Date(lastSlot.end).toTimeString().slice(0, 5) : null,
      bookingType,
      durationCount: Number(selection.durationCount || 1),
      quantity: 1,
      resourceId: selection?.resourceId || null,
      spaceId: selection?.spaceId || null,
      selectedSlots: (selection?.selectedSlots || []).map((slot) => ({
        id: slot.id,
        label: slot.label,
        start: slot.start ? new Date(slot.start).toISOString() : null,
        end: slot.end ? new Date(slot.end).toISOString() : null,
      })),
    });
  }, [selection, selectedPlan, setSelectedBooking, isHourlyMode, firstSlot, lastSlot]);



  const bookingDateLabel = selection?.selectedDate
    ? new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(selection.selectedDate))
    : "No date selected";

  const bookingModeLabel =
    isHourlyMode ? "Hourly booking" : isRangeMode ? "Date range booking" : "Booking";

  return (
    <div
      className={`w-full rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-xl ${className}`}
    >
      <div className="mb-6 rounded-2xl border border-orange-100/80 bg-gradient-to-br from-orange-50 to-orange-100/50 p-5 shadow-inner">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-xl font-bold text-slate-900" title={headerTitle}>
              {headerTitle}
            </h3>

            {headerSubtitle ? (
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                {headerSubtitle}
              </p>
            ) : null}

            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              {bookingModeLabel}
            </p>
          </div>

          <div ref={dropdownRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAddonsOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-orange-200 bg-white/90 px-3 py-2 text-xs font-bold text-orange-700 transition hover:bg-white"
            >
              <span>Add-ons</span>
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-black text-orange-700">
                {addonItems.length}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${addonsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {addonsOpen && (
              <div className="absolute right-0 z-30 mt-2 w-80 max-w-[92vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">Selected add-ons</p>
                  <button
                    type="button"
                    onClick={() => setAddonsOpen(false)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {addonItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                      No add-ons added yet.
                    </div>
                  ) : (
                    addonItems.map((item) => {
                      const price = getItemPlanPrice(item, selectedPlan);
                      const qty = Math.max(1, Number(item.qty || 1));
                      return (
                        <div
                          key={getItemKey(item)}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {humanizeLabel(item.name || item.meta?.name || item.type || "Addon")}
                            </p>
                            <p className="text-xs text-slate-500">
                              ₹{Number(price).toLocaleString("en-IN")}
                              {qty > 1 ? ` × ${qty}` : ""}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveAddon(item)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label={`Remove ${item.name || "addon"}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold tracking-tight text-slate-900">
            ₹{Number(primaryUnitPrice).toLocaleString("en-IN")}
          </span>
          <span className="text-base font-semibold text-slate-500">
            / {currentPlan.unit}
          </span>
        </div>

        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-orange-600">
          + 18% GST Applicable
        </p>
      </div>

      <div className="mb-6">
        <label className="mb-3 block text-sm font-bold text-slate-800">
          Select Duration
        </label>

        <div className="flex w-full rounded-xl bg-slate-100 p-1 shadow-inner">
          {showPlanButtons.map((planKey) => {
            if (!activePrimaryPricing.show[planKey]) return null;

            const label = planKey.charAt(0).toUpperCase() + planKey.slice(1);
            const active = selectedPlan === planKey;

            return (
              <button
                key={planKey}
                type="button"
                onClick={() => handleSelectDuration(planKey)}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all duration-200 ease-in-out ${active
                  ? "bg-white text-orange-600 shadow-sm ring-1 ring-black/5"
                  : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-700"
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-100 bg-slate-50 p-5">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-slate-500">Subtotal</span>
            <span className="font-bold text-slate-700">
              ₹{subtotal.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="font-medium text-slate-500">GST (18%)</span>
            <span className="font-bold text-slate-700">
              ₹{gstAmount.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <div className="my-4 border-t border-dashed border-slate-300" />

        <div className="flex items-center justify-between">
          <span className="text-base font-extrabold text-slate-900">
            Total Payable
          </span>
          <span className="text-xl font-extrabold text-orange-600">
            ₹{total.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      {localError && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-5 w-5 flex-shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          {localError}
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3">
        <button
          onClick={handleBookNow}
          className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-base font-bold text-white shadow-[0_4px_14px_0_rgba(249,115,22,0.39)] transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-[0_6px_20px_rgba(249,115,22,0.23)] active:scale-[0.98]"
          type="button"
        >
          Book Now
        </button>

        <button
          onClick={handleAddToCart}
          className="w-full rounded-xl border-2 border-slate-200 bg-transparent py-3 text-base font-bold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          type="button"
        >
          Add to Cart
        </button>
      </div>

      <div className="mb-6 mt-6 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-500">Date</span>
          <span className="font-bold text-slate-900">{bookingDateLabel}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-500">Slot</span>
          <span className="font-bold text-slate-900">
            {selection?.selectedSlot?.label || "Not selected"}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-500">Selected</span>
          <span className="max-w-[160px] truncate text-right font-bold text-slate-900">
            {headerTitle}
          </span>
        </div>
      </div>
    </div>
  );
}