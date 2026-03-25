"use client";

import React, { useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Plus, Users, Globe, Zap, Shield, ArrowRight, ChevronRight, ChevronLeft } from "lucide-react";
import AppImage from "../../../components/ui/AppImage";
import { useSpaceStore } from "../../../store/useSpaceStore";

export default function Resources() {
  const space = useSpaceStore((s) => s.selectedSpace);
  const addToCart = useSpaceStore((s) => s.addToCart);
  const scrollContainerRef = useRef(null);

  const resources = useMemo(() => {
    const list = Array.isArray(space?.resources) ? space.resources : [];
    return list
      .filter((r) => r && (r.type || "").toLowerCase() !== "food")
      .filter((r) => r.isActive !== false);
  }, [space?.resources]);

  if (!resources || resources.length === 0) return null;

  const handleAdd = (res) => {
    const unitPrice = (res.prices && (res.prices.hourly ?? res.prices.daily ?? res.prices.monthly)) ?? res.foodPrice ?? 0;
    const cartItem = { id: res._id, source: "resource", name: res.name, type: res.type, unitPrice, qty: 1, meta: res };

    try {
      if (typeof addToCart === "function") {
        addToCart(cartItem);
        const { openDrawer } = useSpaceStore.getState();
        openDrawer?.();
      }
    } catch (err) {
      console.warn("Cart error:", err);
    }
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === "left" ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section className="py-8">
      {/* Header Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            Workspace <span className="text-[#d97706] italic font-serif">Essentials</span>
          </h2>
          <p className="text-slate-500 max-w-md text-base">
            High-performance tools and spaces designed for the modern professional.
          </p>
        </div>
        
        {/* Custom Navigation Arrows for Horizontal Scroll */}
        <div className="flex items-center gap-3">
          <button className="text-sm font-semibold text-[#d97706] hover:text-[#b45309] flex items-center gap-1 mr-4 transition-colors">
            View all amenities <ArrowRight className="w-4 h-4" />
          </button>
          <button 
            onClick={() => scroll("left")}
            className="p-2 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => scroll("right")}
            className="p-2 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Container */}
      <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
        <div 
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
        >
          {resources.map((res, index) => {
            const imageUrl = (res.images && res.images[0]?.url) || "/placeholder.png";
            const displayPrice = (res.prices && (res.prices.hourly ?? res.prices.daily ?? res.prices.monthly)) ?? 0;

            return (
              <motion.div
                key={res._id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative flex flex-col min-w-[300px] w-[300px] sm:min-w-[320px] sm:w-[320px] flex-shrink-0 snap-start bg-white rounded-[1.5rem] border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
              >
                {/* Image & Badges Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[1.5rem] bg-slate-100">
                  <AppImage
                    src={imageUrl}
                    alt={res.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  
                  {/* High-Contrast Price Tag */}
                  <div className="absolute top-4 right-4 bg-white px-3 py-1.5 rounded-xl shadow-lg border border-slate-100 flex flex-col items-center min-w-[80px]">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">
                      Starts At
                    </span>
                    <span className="text-lg font-black text-slate-900 leading-none">
                      ₹{Number(displayPrice).toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Status Overlay */}
                  <div className="absolute bottom-4 left-4">
                    <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                      <Shield className="w-3.5 h-3.5 text-emerald-400" /> 
                      Fully Managed
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[#d97706] text-[10px] font-bold uppercase tracking-widest mb-1.5 block">
                        {res.type ? String(res.type).replace(/_/g, " ") : "Specialty"}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 line-clamp-1">
                        {res.name}
                      </h3>
                    </div>
                    {/* Capacity Badge */}
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg shrink-0">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-xs font-bold text-slate-700">
                        {res.capacity?.max ?? res.capacity ?? "1"}
                      </span>
                    </div>
                  </div>

                  {/* Amenity Icons */}
                  <div className="flex gap-4 mb-6 mt-2">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Globe className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-medium">Wi-Fi 6</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Zap className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-medium">Power</span>
                      </div>
                  </div>

                  {/* Dark "Reserve Now" Button */}
                  <button
                    onClick={() => handleAdd(res)}
                    className="mt-auto w-full flex items-center justify-center gap-2 bg-[#0f172a] hover:bg-slate-800 text-white font-semibold py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-md hover:shadow-lg"
                  >
                    Reserve Now
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}