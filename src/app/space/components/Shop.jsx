"use client";

import React, { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Coffee, Zap, Sparkles, ShoppingBag, ArrowRight } from "lucide-react";
import AppImage from "../../../components/ui/AppImage";
import { useSpaceStore } from "../../../store/useSpaceStore";

export default function Shop() {
  const space = useSpaceStore((s) => s.selectedSpace);
  const addToCart = useSpaceStore((s) => s.addToCart);

  const foods = useMemo(() => {
    if (!space || !Array.isArray(space.resources)) return [];
    return space.resources
      .filter((r) => (r.type || "").toLowerCase() === "food")
      .filter((r) => r.isActive !== false);
  }, [space]);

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
    const { openDrawer } = useSpaceStore.getState();
    openDrawer?.();
  };

  if (foods.length === 0) return (
    <div className="py-20 text-center opacity-40">
       <ShoppingBag className="mx-auto h-12 w-12 mb-4" />
       <p className="font-medium">No refreshments available right now.</p>
    </div>
  );

  return (
    <section className="py-12 px-4 max-w-7xl mx-auto">
      {/* --- Header Section --- */}
      <div className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Freshly Prepared
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">
            Pantry & <span className="text-amber-600 italic font-serif">Cafe</span>
          </h2>
          <p className="max-w-md text-slate-500 font-medium leading-relaxed">
            Fuel your productivity with premium snacks and drinks delivered straight to your desk.
          </p>
        </div>

        <div className="hidden lg:block bg-slate-50 p-4 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Instant Delivery Active
            </div>
        </div>
      </div>

      {/* --- Products Grid --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {foods.map((f, index) => {
            const imageUrl = (f.images && f.images[0]?.url) || "/placeholder.png";
            const displayPrice = f.foodPrice ?? 0;

            return (
              <motion.div
                key={f._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative flex flex-col sm:flex-row items-center gap-5 rounded-[2.5rem] border border-slate-200/60 bg-white/70 p-4 backdrop-blur-md transition-all hover:border-amber-200 hover:shadow-[0_20px_50px_rgba(217,119,6,0.1)]"
              >
                {/* Product Image */}
                <div className="relative h-28 w-full sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[2rem] bg-slate-100 shadow-inner">
                  <AppImage
                    src={imageUrl}
                    alt={f.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Product Info */}
                <div className="flex flex-1 flex-col w-full">
                  <div className="mb-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <Zap className="h-3 w-3 fill-amber-500 text-amber-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-600">Popular</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 line-clamp-1 group-hover:text-amber-700 transition-colors">
                    {f.name}
                  </h3>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1">
                        <span className="text-xs font-bold text-slate-400">₹</span>
                        <span className="text-2xl font-black text-slate-900 tracking-tight">
                        {Number(displayPrice).toLocaleString("en-IN")}
                        </span>
                    </div>
                    
                    <button
                      onClick={() => handleAdd(f)}
                      className="group/btn flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white transition-all hover:bg-amber-600 hover:shadow-lg hover:shadow-amber-200 active:scale-95"
                    >
                      <Plus className="h-6 w-6 transition-transform group-hover/btn:rotate-90" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}