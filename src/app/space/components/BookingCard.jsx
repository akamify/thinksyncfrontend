"use client";

import React, { useEffect, useMemo, useState } from "react";
import Icon from "../../../components/ui/AppIcon"; // <- corrected path
import { useSpaceStore } from "../../../store/useSpaceStore"; // <- corrected path
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation";

/** helpers (unchanged) */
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



export default function BookingCard({
  spaceName: propSpaceName,
  basePrice: propBasePrice = 150,
  className = "",
}) {
  const router = useRouter();

  // store selectors
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);

  
  // cart / base helpers from store
  const cart = useSpaceStore((s) => s.cart);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const getCartSubtotal = useSpaceStore((s) => s.getCartSubtotal);

  const baseItem = useSpaceStore((s) => s.baseItem);
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const clearBaseItem = useSpaceStore((s) => s.clearBaseItem);

  // url
  const searchParams = useSearchParams();
  const slug = getSlugFromUrl(searchParams);

  // local UI state
  const [selectedPlan, setSelectedPlan] = useState("daily"); // "hourly" | "daily" | "monthly"
  const [quantity, setQuantity] = useState(1);

  const getPlanId = (planType) => {
  if (!space?.pricingPlans) return null;

  const found = space.pricingPlans.find(
    (p) => (p.type || p.priceType) === planType
  );

  return found?._id || null;
};

  /**
   * React Query v5 usage (fetch space if not in store)
   */
  const { data: fetchedSpace, isFetching } = useQuery({
    queryKey: ["space", slug],
    queryFn: ({ queryKey }) => fetchSpaceBySlug(queryKey[1]),
    enabled: !selectedSpace && Boolean(slug),
    onSuccess: (space) => {
      if (space) setSelectedSpace(space);
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });

  // derived space + listing prices
  const space = selectedSpace || fetchedSpace || null;
  const listingPrices = space?.listingPrices || null;

  // effective prices fallback logic (hourly/daily/monthly)
  const effectivePrices = useMemo(() => {
    const base = Number(propBasePrice || 0);

    if (!listingPrices) {
      return {
        hourly: base,
        daily: base * 8,
        monthly: base * 160,
        currency: "INR",
        show: { hourly: true, daily: true, monthly: true },
      };
    }

    return {
      hourly: Number(listingPrices.hourly || base),
      daily: Number(listingPrices.daily || base * 8),
      monthly: Number(listingPrices.monthly || base * 160),
      currency: listingPrices.currency || "INR",
      show: {
        hourly: Boolean(listingPrices.show?.hourly ?? true),
        daily: Boolean(listingPrices.show?.daily ?? true),
        monthly: Boolean(listingPrices.show?.monthly ?? true),
      },
    };
  }, [listingPrices, propBasePrice]);

  // ensure selectedPlan is visible option (if not, pick first available)
  useEffect(() => {
    if (!space || !setBaseItem) return;

    setBaseItem({
      id: space._id || space.id,
      source: "space",
      name: space.name || propSpaceName || "Space",
      unitPrice: effectivePrices[selectedPlan] || 0,
      qty: quantity || 1,
      meta: {
        type: selectedPlan,
        planId: getPlanId(selectedPlan),
      }
    });
  }, [space, selectedPlan, quantity]);

  // current plan object (derived for UI fallback)
  const currentPlan = useMemo(() => {
    const p = selectedPlan;
    return {
      price: effectivePrices[p] || 0,
      unit: p === "hourly" ? "hour" : p === "daily" ? "day" : "month",
      type: p,
    };
  }, [selectedPlan, effectivePrices]);

  /**
   * When space data arrives: if store doesn't have baseItem yet, set a default space baseItem
   * using the currently selectedPlan price (space booking default).
   *
   * NOTE: Do not overwrite an existing baseItem (user might have selected a plan).
   */
  useEffect(() => {
    if (!space) return;
    if (!setBaseItem) {
      console.warn("setBaseItem not found in store. Please add baseItem setters in useSpaceStore.");
      return;
    }
    if (baseItem) return; // don't overwrite existing baseItem (plan or user-chosen)
    // set default baseItem as space (pre-GST unit price)
    setBaseItem({
      id: space._id || space.id,
      source: "space", // mark as space
      name: space.name || propSpaceName || "Space",
      unitPrice: effectivePrices[selectedPlan] || 0, // pre-GST price per unit
      qty: quantity || 1,
      meta: {
        type: selectedPlan,
        planId: getPlanId(selectedPlan),
      }
    });
    // only run when space first appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, setBaseItem]);

  const handleSelectDuration = (planKey) => {
    if (!effectivePrices.show[planKey]) return;
    setSelectedPlan(planKey);

    if (!space || !setBaseItem) return;

    // set baseItem as a space booking (unit price is pre-GST)
    setBaseItem({
      id: space._id || space.id,
      source: "space",
      name: space.name || propSpaceName || "Space",
      unitPrice: effectivePrices[planKey] || 0,
      qty: quantity || 1,
      meta: {
        type: selectedPlan,
        planId: getPlanId(selectedPlan),
      },
    });
  };

  // subtotal/gst/total calculation: rely on store.getCartSubtotal which sums baseItem + addons
  const subtotal =
    baseItem?.source === "plan"
      ? (baseItem.meta?.price || 0) * (baseItem.qty || 1) +
      (baseItem.meta?.gst || 0) * (baseItem.qty || 1)
      : (baseItem?.unitPrice || 0) * (baseItem?.qty || 1);

  // GST / total logic:
  let gst = 0;
  let total = subtotal;

  if (baseItem?.source === "plan") {
    gst = baseItem.meta?.gst || 0;
  } else {
    gst = Math.round(subtotal * 0.18);
    total = subtotal + gst;
  }

  // quantity handler (synchronously compute next and update baseItem.qty)
  const handleQuantityChange = (delta) => {
    const next = Math.max(1, (quantity || 1) + delta);
    setQuantity(next);

    if (!setBaseItem || !baseItem) return;

    // update only qty (preserve unitPrice & meta)
    setBaseItem({
      ...baseItem,
      qty: next,
    });
  };

  // input change (direct number)
  const onQuantityInput = (value) => {
    const next = Math.max(1, parseInt(value, 10) || 1);
    setQuantity(next);

    // update baseItem qty if present
    if (setBaseItem && baseItem) {
      setBaseItem({
        ...baseItem,
        qty: next,
      });
    } else if (setBaseItem && space) {
      // fallback: ensure baseItem exists for space
      setBaseItem({
        id: space._id || space.id,
        source: "space",
        name: space.name || propSpaceName || "Space",
        unitPrice: effectivePrices[selectedPlan] || 0,
        qty: next,
        meta: { type: selectedPlan },
      });
    }
  };

  // helper: check whether an equivalent cart item exists already
  const isBaseInCart = () => {
    if (!baseItem || !Array.isArray(cart)) return false;
    const key = `${baseItem.source || "resource"}:${baseItem.id}`;
    return cart.some((c) => c._key === key || c.id === baseItem.id || `${c.source}:${c.id}` === key);
  };

  const handleAddToCart = () => {
    if (!baseItem) {
      window.alert("No item selected to add to cart.");
      return;
    }
    if (typeof addToCart !== "function") {
      window.alert("Cart is unavailable. Try again later.");
      return;
    }

    const entry = {
      id: baseItem.id,
      source: baseItem.source || "space",
      name: baseItem.name || propSpaceName || "Space",
      type: baseItem.meta?.type || baseItem.source || "space",
      unitPrice: Number(baseItem.unitPrice || 0),
      qty: Math.max(1, Number(baseItem.qty || 1)),
      meta: baseItem.meta || {},
    };

    try {
      addToCart(entry);
      if (typeof clearBaseItem === "function") clearBaseItem();
      // open cart drawer so user can see what was added
      setDrawerOpen(true);
    } catch (err) {
      console.error("addToCart error:", err);
      window.alert("Failed to add to cart");
    }
  };

  const handleBookNow = () => {
    if (!baseItem && (!cart || cart.length === 0)) {
      window.alert("Add an item to cart or select a plan before booking.");
      return;
    }

    // if baseItem exists and it's not already in cart, add it first
    if (baseItem && !isBaseInCart()) {
      if (typeof addToCart === "function") {
        const entry = {
          id: baseItem.id,
          source: baseItem.source || "space",
          name: baseItem.name || propSpaceName || "Space",
          type: baseItem.meta?.type || baseItem.source || "space",
          unitPrice: Number(baseItem.unitPrice || 0),
          qty: Math.max(1, Number(baseItem.qty || 1)),
          meta: baseItem.meta || {},
        };

        try {
          addToCart(entry);
          if (typeof clearBaseItem === "function") clearBaseItem();
        } catch (err) {
          console.error("addToCart error:", err);
          window.alert("Failed to add to cart");
          return;
        }
      } else {
        window.alert("Cart is unavailable. Try again later.");
        return;
      }
    }

    // navigate to checkout (checkout page should read store.cart and create booking)
    router.push("/checkout");
  };

  return (
    <>
      <div className={`sticky top-24 rounded-xl border border-border bg-card p-6 shadow-warm-xl ${className}`}>
        <div className="mb-6">
          <div className="mb-2 flex items-baseline space-x-2">
            <span className="font-heading text-3xl font-bold text-primary">
              ₹{(baseItem?.unitPrice ?? effectivePrices[selectedPlan] ?? 0).toLocaleString("en-IN")}{" "}
            </span>
            <span className="font-caption text-sm text-muted-foreground">
              / {baseItem?.meta?.type ? (baseItem.meta.type === "hourly" ? "hr" : baseItem.meta.type === "daily" ? "day" : "month") : currentPlan.unit}
            </span>
          </div>
          <p className="font-caption text-sm text-muted-foreground">
            {baseItem?.source === "plan"
              ? `GST (${baseItem?.meta?.gstPercent ?? baseItem?.meta?.gst ? Math.round(((baseItem?.meta?.gst ?? 0) / (baseItem?.meta?.price || 1)) * 100) : 0}%) included`
              : "+ 18% GST"}
          </p>
        </div>

        {/* Plan/Duration Tabs */}
        <div className="mb-6">
          <label className="mb-3 block font-body text-sm font-medium text-foreground">Select Duration</label>

          <div className="grid grid-cols-3 gap-2">
            {["hourly", "daily", "monthly"].map((planKey) => {
              if (!effectivePrices.show[planKey]) return null;
              const label = planKey.charAt(0).toUpperCase() + planKey.slice(1);
              const active =
                (baseItem?.meta?.type === planKey && baseItem?.source === "space") ||
                (!baseItem && selectedPlan === planKey) ||
                (baseItem?.source === "plan" && selectedPlan === planKey && baseItem?.meta?.type !== undefined && baseItem?.meta?.type === planKey);

              return (
                <button
                  key={planKey}
                  onClick={() => handleSelectDuration(planKey)}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium ${active ? "border-primary bg-primary/10 text-primary" : "border-border bg-background hover:bg-muted"}`}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity */}
        <div className="mb-6">
          <label className="mb-3 block font-body text-sm font-medium text-foreground">Quantity</label>

          <div className="flex items-center space-x-3">
            <button onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1} className="flex h-10 w-10 items-center justify-center rounded-lg border border-border">
              <Icon name="MinusIcon" size={18} />
            </button>

            <input type="number" value={quantity} onChange={(e) => onQuantityInput(e.target.value)} className="h-10 w-20 rounded-lg border border-border text-center" />

            <button onClick={() => handleQuantityChange(1)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-border">
              <Icon name="PlusIcon" size={18} />
            </button>
          </div>
        </div>

        {/* Total */}
        <div className="mb-6 border-t pt-4">
          {baseItem?.source === "plan" ? (
            <>
              <div className="flex justify-between text-sm">
                <span>Plan Price</span>
                <span>₹{((baseItem.meta?.price || 0) * (baseItem.qty || 1)).toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>GST ({baseItem.meta?.gstPercent ?? 0}%)</span>
                <span>₹{((baseItem.meta?.gst || 0) * (baseItem.qty || 1)).toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between font-bold text-lg border-t mt-2 pt-2">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>GST</span>
                <span>₹{gst.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between font-bold text-lg border-t mt-2 pt-2">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </>
          )}
        </div>

        {/* CTA Buttons: Add to Cart & Book Now */}
        <div className="space-y-3">
          <button
            onClick={handleAddToCart}
            className="w-full rounded-lg bg-primary px-6 py-3 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.98] hover:shadow-warm-lg"
          >
            Add to Cart
          </button>

          <button
            onClick={handleBookNow}
            className="w-full rounded-lg border border-border bg-background px-6 py-3 font-body text-base font-medium text-foreground transition-smooth hover:bg-muted"
          >
            Book Now
          </button>
        </div>
      </div>

    </>
  );
}