"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Icon from "@/components/ui/AppIcon";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface Offer {
  _id?: string;
  id?: string | number;
  title: string;
  excerpt?: string;
  content?: string;
  code?: string;
  discountType?: "percentage" | "flat" | "special";
  discountValue?: number;
  validTill?: string;
  firstBookingOnly?: boolean;
}

const fallbackOffers: Offer[] = [
  {
    id: "first-booking",
    title: "First booking discount",
    excerpt: "A platform-wide welcome offer for new workspace bookings.",
    code: "FIRSTBOOKING",
    discountType: "percentage",
    discountValue: 10,
    firstBookingOnly: true,
  },
  {
    id: "team-plan",
    title: "Team plan savings",
    excerpt: "Save more when your team books managed or long-term workspace plans.",
    code: "TEAM20",
    discountType: "percentage",
    discountValue: 20,
  },
];

function getDiscountLabel(offer: Offer) {
  if (offer.discountType === "flat") return `INR ${offer.discountValue || 0} Off`;
  if (offer.discountType === "special") return offer.code || "Special";
  return `${offer.discountValue || 0}% Off`;
}

function formatDate(value?: string) {
  if (!value) return "Ongoing";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Ongoing";
  
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OffersBanner() {
  const [offers, setOffers] = useState<Offer[]>(fallbackOffers);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    let mounted = true;
    setIsMounted(true);

    getMarketplaceContent("offers", { limit: 8 })
      .then(({ items }) => {
        if (mounted && items?.length) setOffers(items);
      })
      .catch(() => {
        if (mounted) setOffers(fallbackOffers);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Timer resets whenever activeIndex changes (fixes the rapid-switch glitch on manual click)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % Math.max(offers.slice(0, 4).length, 1));
    }, 6000);

    return () => window.clearInterval(interval);
  }, [offers.length, activeIndex]);

  useEffect(() => {
    if (activeIndex > offers.length - 1) setActiveIndex(0);
  }, [activeIndex, offers.length]);

  const activeOffer = offers[activeIndex] || offers[0];
  const offerCards = useMemo(() => offers.slice(0, 4), [offers]);

  const copyCode = async (code = "") => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(""), 2000);
  };

  if (!activeOffer || !isMounted) return null;

  return (
    <section className="bg-white px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Premium Gradient Background */}
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white shadow-2xl shadow-indigo-900/10">
          
          {/* Subtle glow effect behind the text */}
          <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-500/20 blur-[100px]" />

          <div className="relative z-10 grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
            
            {/* Left: Active Offer Display */}
            <div className="flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeOffer._id || activeOffer.id || activeOffer.title}
                  initial={{ opacity: 0, y: 15, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -15, filter: "blur(4px)" }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-300 backdrop-blur-md">
                    <Icon name="TagIcon" size={14} variant="solid" />
                    Platform-wide offer
                  </div>

                  <h2 className="max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
                    {activeOffer.title}
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                    {activeOffer.excerpt || activeOffer.content}
                  </p>

                  <div className="mt-10 flex flex-wrap items-center gap-4">
                    {activeOffer.code && (
                      <div className="inline-flex items-center overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
                        <span className="border-r border-white/10 px-4 py-3.5 text-xs font-bold uppercase tracking-widest text-slate-400">
                          Code
                        </span>
                        <code className="px-5 py-3.5 text-lg font-black tracking-wider text-indigo-200">
                          {activeOffer.code}
                        </code>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => copyCode(activeOffer.code)}
                      disabled={!activeOffer.code}
                      className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 transition-all hover:bg-slate-100 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Icon
                        name={copiedCode === activeOffer.code ? "CheckIcon" : "ClipboardDocumentIcon"}
                        size={18}
                        className={copiedCode === activeOffer.code ? "text-green-600" : "text-slate-900"}
                      />
                      {copiedCode === activeOffer.code ? "Copied!" : "Copy Code"}
                    </button>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-medium text-slate-400">
                    <span className="inline-flex items-center gap-2">
                      <Icon name="SparklesIcon" size={16} className="text-amber-300" />
                      <span className="text-slate-200">{getDiscountLabel(activeOffer)}</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Icon name="ClockIcon" size={16} />
                      Valid till {formatDate(activeOffer.validTill)}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: Offer Selection List */}
            <div className="flex flex-col justify-center gap-3">
              {offerCards.map((offer, index) => {
                const isActive = index === activeIndex;

                return (
                  <button
                    key={offer._id || offer.id || `offer-${index}`}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="group relative w-full rounded-2xl p-4 text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    {/* Animated Active Background */}
                    {isActive && (
                      <motion.div
                        layoutId="active-offer-card"
                        className="absolute inset-0 rounded-2xl border border-indigo-500/30 bg-white/[0.08] shadow-[0_0_30px_rgba(99,102,241,0.15)] backdrop-blur-md"
                        initial={false}
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    
                    {/* Idle Background */}
                    {!isActive && (
                      <div className="absolute inset-0 rounded-2xl border border-white/5 bg-transparent transition-colors group-hover:bg-white/[0.03]" />
                    )}

                    <div className="relative z-10 flex items-start justify-between gap-4">
                      <div>
                        <h3 className={`text-base font-bold transition-colors ${isActive ? "text-white" : "text-slate-300 group-hover:text-white"}`}>
                          {offer.title}
                        </h3>
                        <p className={`mt-1.5 line-clamp-2 text-sm transition-colors ${isActive ? "text-indigo-200" : "text-slate-500"}`}>
                          {offer.excerpt || offer.content}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                          isActive
                            ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/25"
                            : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {getDiscountLabel(offer)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}