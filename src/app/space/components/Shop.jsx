'use client';

import React, { useMemo, useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Sparkles, ShoppingBag, Coffee } from 'lucide-react';
import { useSpaceStore } from '../../../store/useSpaceStore';

function ImageSkeleton() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-200">
      <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Coffee className="h-7 w-7 text-slate-400 opacity-60" />
      </div>
    </div>
  );
}

function ImageErrorState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
      <div className="flex flex-col items-center gap-2 text-slate-400">
        <Coffee className="h-7 w-7 opacity-70" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Image unavailable</span>
      </div>
    </div>
  );
}

export default function Shop() {
  const space = useSpaceStore((s) => s.selectedSpace);
  const addToCart = useSpaceStore((s) => s.addToCart);

  const [loadedImages, setLoadedImages] = useState({});
  const [erroredImages, setErroredImages] = useState({});

  const foods = useMemo(() => {
    const resources = Array.isArray(space?.resources) ? space.resources : [];
    return resources
      .filter((r) => (r?.type || '').toLowerCase() === 'food')
      .filter((r) => r.isActive !== false);
  }, [space?.resources]);

  const foodsSignature = useMemo(() => {
    return foods
      .map((f) => `${f._id || f.id || f.name}:${f?.images?.[0]?.url || ''}:${f.isActive !== false}`)
      .join('|');
  }, [foods]);

  useEffect(() => {
    setLoadedImages({});
    setErroredImages({});
  }, [foodsSignature]);

  const handleAdd = (food) => {
    const unitPrice = food.foodPrice ?? food.prices?.daily ?? food.prices?.hourly ?? 0;

    addToCart({
      id: food._id || food.id || food.name,
      source: 'resource',
      name: food.name,
      type: 'food',
      unitPrice,
      qty: 1,
      meta: food,
    });
  };

  if (foods.length === 0) {
    return (
      <div className="py-20 text-center opacity-40">
        <ShoppingBag className="mx-auto mb-4 h-12 w-12" />
        <p className="font-medium">No refreshments available right now.</p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-8xl px-4 py-12">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Freshly Prepared
            </span>
          </div>

          <h2 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Pantry & <span className="font-serif italic text-amber-600">Cafe</span>
          </h2>

          <p className="max-w-md font-medium leading-relaxed text-slate-500">
            Fuel your productivity with premium snacks and drinks delivered straight to your desk.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {foods.map((f, index) => {
            const imageUrl = f?.images?.[0]?.url || '';
            const displayPrice = f.foodPrice ?? 0;

            const isLoaded = !!loadedImages[f._id];
            const isErrored = !!erroredImages[f._id];

            return (
              <motion.div
                key={f._id || f.id || f.name}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative flex flex-col items-center gap-5 rounded-[2.5rem] border border-slate-200/60 bg-white/70 p-4 backdrop-blur-md transition-all hover:border-amber-200 hover:shadow-[0_20px_50px_rgba(217,119,6,0.1)] sm:flex-row"
              >
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-[2rem] bg-slate-100 shadow-inner sm:h-24 sm:w-24">
                  {!imageUrl ? (
                    <ImageErrorState />
                  ) : (
                    <>
                      {!isLoaded && !isErrored && <ImageSkeleton />}

                      <Image
                        key={`${f._id || f.id || f.name}-${imageUrl}`}
                        src={imageUrl}
                        alt={f.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 96px"
                        className={`object-cover transition-transform duration-700 group-hover:scale-110 ${
                          isLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                        priority={index < 2}
                        onLoadingComplete={() => {
                          setLoadedImages((prev) => ({
                            ...prev,
                            [f._id || f.id || f.name]: true,
                          }));
                        }}
                        onError={() => {
                          setErroredImages((prev) => ({
                            ...prev,
                            [f._id || f.id || f.name]: true,
                          }));
                        }}
                      />

                      {isErrored && <ImageErrorState />}
                    </>
                  )}
                </div>

                <div className="flex w-full flex-1 flex-col">
                  <h3 className="line-clamp-1 text-lg font-bold text-slate-900 transition-colors group-hover:text-amber-700">
                    {f.name}
                  </h3>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <span className="text-2xl font-black tracking-tight text-slate-900">
                        {Number(displayPrice).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAdd(f)}
                      className="group/btn flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white transition-all hover:bg-amber-600 hover:shadow-lg hover:shadow-amber-200 active:scale-95"
                      type="button"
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