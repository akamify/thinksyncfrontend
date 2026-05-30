"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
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
  if (offer.discountType === "flat") return `INR ${offer.discountValue || 0} off`;
  if (offer.discountType === "special") return offer.code || "Special";
  return `${offer.discountValue || 0}% off`;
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

  useEffect(() => {
    let mounted = true;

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

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % Math.max(offers.length, 1));
    }, 6000);

    return () => window.clearInterval(interval);
  }, [offers.length]);

  useEffect(() => {
    if (activeIndex > offers.length - 1) setActiveIndex(0);
  }, [activeIndex, offers.length]);

  const activeOffer = offers[activeIndex] || offers[0];

  const offerCards = useMemo(() => offers.slice(0, 4), [offers]);

  const copyCode = async (code = "") => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(""), 1800);
  };

  if (!activeOffer) return null;

  return (
    <section className="bg-white px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-slate-950 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:p-10">
            <motion.div
              key={activeOffer._id || activeOffer.id || activeOffer.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col justify-center"
            >
              <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-sky-100">
                <Icon name="TagIcon" size={14} variant="solid" />
                Platform-wide offer
              </div>

              <h2 className="max-w-2xl text-3xl font-black tracking-tight sm:text-5xl">
                {activeOffer.title}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                {activeOffer.excerpt || activeOffer.content}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {activeOffer.code ? (
                  <div className="inline-flex overflow-hidden rounded-2xl border border-white/15 bg-white/10">
                    <span className="border-r border-white/10 px-4 py-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                      Code
                    </span>
                    <code className="px-5 py-3 text-base font-black text-white">
                      {activeOffer.code}
                    </code>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => copyCode(activeOffer.code)}
                  disabled={!activeOffer.code}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icon
                    name={copiedCode === activeOffer.code ? "CheckIcon" : "ClipboardDocumentIcon"}
                    size={18}
                  />
                  {copiedCode === activeOffer.code ? "Copied" : "Copy code"}
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <Icon name="SparklesIcon" size={16} />
                  {getDiscountLabel(activeOffer)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Icon name="ClockIcon" size={16} />
                  Valid till {formatDate(activeOffer.validTill)}
                </span>
              </div>
            </motion.div>

            <div className="grid gap-3">
              {offerCards.map((offer, index) => (
                <button
                  key={offer._id || offer.id || offer.title}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    index === activeIndex
                      ? "border-sky-300 bg-white text-slate-950"
                      : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold">{offer.title}</h3>
                    <span className="shrink-0 rounded-full bg-sky-100 px-3 py-1 text-xs font-black text-sky-800">
                      {getDiscountLabel(offer)}
                    </span>
                  </div>
                  <p className={`mt-2 line-clamp-2 text-sm ${index === activeIndex ? "text-slate-600" : "text-slate-300"}`}>
                    {offer.excerpt || offer.content}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
