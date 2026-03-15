// src/components/listing/Shop.jsx
"use client";

import React from "react";
import AppImage from "../../../components/ui/AppImage";
import { useSpaceStore } from "../../../store/useSpaceStore";

export default function Shop() {
  const space = useSpaceStore((s) => s.selectedSpace);
  const addToCart = useSpaceStore((s) => s.addToCart);

  if (!space || !Array.isArray(space.resources)) return null;

  const foods = space.resources.filter((r) => (r.type || "").toLowerCase() === "food");
  if (foods.length === 0) return null;

  const handleAdd = (food) => {
    const unitPrice = food.foodPrice ?? food.prices?.daily ?? food.prices?.hourly ?? 0;
    addToCart({
      id: food._id,
      source: "resource",
      name: food.name,
      type: "food",
      unitPrice,
      qty: 1,
      meta: food,
    });
    const { drawerOpen, openDrawer } = useSpaceStore.getState();
    // 🔥 ONLY open if closed
    if (!drawerOpen) openDrawer();
  };

  return (
    <section className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">Shop</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {foods.map((f) => (
          <div key={f._id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
            <div className="h-16 w-16 overflow-hidden rounded-md">
              <AppImage src={(f.images && f.images[0] && f.images[0].url) || "/placeholder.png"} alt={f.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="font-body text-sm font-medium text-foreground">{f.name}</div>
              <div className="text-xs text-muted-foreground">₹{(f.foodPrice ?? 0).toLocaleString("en-IN")}</div>
            </div>
            <div>
              <button onClick={() => handleAdd(f)} className="inline-flex items-center rounded-md bg-primary px-3 py-1 text-sm font-medium text-white">
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}