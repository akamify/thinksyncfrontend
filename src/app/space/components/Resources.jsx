"use client";

import React, { useMemo } from "react";
import AppImage from "../../../components/ui/AppImage";
import { useSpaceStore } from "../../../store/useSpaceStore";

export default function Resources() {
  const space = useSpaceStore((s) => s.selectedSpace);
  const addToCart = useSpaceStore((s) => s.addToCart);

  // always call useMemo so hooks order stays stable across renders
  const resources = useMemo(() => {
    const list = Array.isArray(space?.resources) ? space.resources : [];
    return list
      .filter((r) => r && (r.type || "").toLowerCase() !== "food")
      .filter((r) => r.isActive !== false); // show active by default (if field present)
  }, [space?.resources]);

  // nothing to render if no resources
  if (!resources || resources.length === 0) return null;

  const handleAdd = (res) => {
    const unitPrice =
      (res.prices && (res.prices.hourly ?? res.prices.daily ?? res.prices.monthly)) ??
      res.foodPrice ??
      0;

    const cartItem = {
      id: res._id,
      source: "resource",
      name: res.name,
      type: res.type,
      unitPrice,
      qty: 1,
      meta: res,
    };

    if (typeof addToCart === "function") {
      try {
        addToCart(cartItem);
        const { drawerOpen, openDrawer } = useSpaceStore.getState();
        if (!drawerOpen) openDrawer();


      } catch (err) {
        console.warn("addToCart threw:", err);
        fallbackSave(cartItem);
        window.alert(`${res.name} saved to local cart (fallback).`);
      }
    } else {
      fallbackSave(cartItem);
      window.alert(`${res.name} saved to local cart (fallback).`);
    }
  };

  const fallbackSave = (item) => {
    try {
      const key = "space_cart_fallback";
      const raw = window.localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      arr.push(item);
      window.localStorage.setItem(key, JSON.stringify(arr));
      console.info("Saved to local fallback cart", item);
    } catch (e) {
      console.warn("Failed to save fallback cart", e);
    }
  };

  return (
    <section className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">Resources</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {resources.map((res) => {
          const imageUrl =
            (res.images && res.images[0] && res.images[0].url) ||
            (res.images && res.images.url) ||
            "/placeholder.png";
          const displayPrice =
            (res.prices && (res.prices.hourly ?? res.prices.daily ?? res.prices.monthly)) ??
            res.foodPrice ??
            0;

          return (
            <div
              key={res._id}
              className="min-w-[260px] flex-shrink-0 rounded-lg border border-border bg-card p-4"
            >
              <div className="relative h-40 w-full overflow-hidden rounded-md">
                <AppImage
                  src={imageUrl}
                  alt={res.name || "resource image"}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-3">
                <h3 className="font-body text-sm font-semibold text-foreground">{res.name}</h3>

                <div className="mt-2 flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    {res.type ? String(res.type).replace(/_/g, " ") : "-"}
                  </div>
                  <div className="text-sm font-bold">
                    ₹{Number(displayPrice).toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <button
                    onClick={() => handleAdd(res)}
                    className="inline-flex items-center rounded-md bg-primary px-3 py-1 text-sm font-medium text-white"
                    aria-label={`Add ${res.name}`}
                  >
                    Add
                  </button>
                  <div className="text-xs text-muted-foreground">
                    Capacity: {res.capacity?.max ?? res.capacity ?? "-"}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}