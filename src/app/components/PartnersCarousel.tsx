"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface Partner {
  _id?: string;
  id?: number;
  title?: string;
  partnerName?: string;
  logo?: { url?: string; alt?: string };
  logoUrl?: string;
  excerpt?: string;
}

const fallbackPartners: Partner[] = [
  { id: 1, partnerName: "Enterprise Teams", logo: { url: "/ourpartner/image1.png", alt: "Enterprise Teams" } },
  { id: 2, partnerName: "Startup Networks", logo: { url: "/ourpartner/image2.png", alt: "Startup Networks" } },
  { id: 3, partnerName: "Founder Communities", logo: { url: "/ourpartner/image3.png", alt: "Founder Communities" } },
  { id: 4, partnerName: "Managed Office Providers", logo: { url: "/ourpartner/image4.png", alt: "Managed Office Providers" } },
  { id: 5, partnerName: "Business Services", logo: { url: "/ourpartner/image5.png", alt: "Business Services" } },
  { id: 6, partnerName: "Space Operators", logo: { url: "/ourpartner/image6.png", alt: "Space Operators" } },
];

function getLogo(partner: Partner) {
  return partner.logo?.url || partner.logoUrl || "/thinkSyncLogo.png";
}

function getName(partner: Partner) {
  return partner.partnerName || partner.title || "ThinkSync partner";
}

export default function PartnersCarousel() {
  const [partners, setPartners] = useState<Partner[]>(fallbackPartners);

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("partners", { limit: 16 })
      .then(({ items }) => {
        if (mounted && items?.length) setPartners(items);
      })
      .catch(() => {
        if (mounted) setPartners(fallbackPartners);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const duplicatedPartners = useMemo(
    () => [...partners, ...partners, ...partners],
    [partners],
  );

  if (!partners.length) return null;

  return (
    <section className="overflow-hidden bg-slate-50 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
              Partner network
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Trusted by workspace operators and growth teams.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            A curated ecosystem of workplace, service, and operator partners across key business districts.
          </p>
        </div>

        <div className="overflow-hidden">
          <motion.div
            className="flex gap-4"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
          >
            {duplicatedPartners.map((partner, index) => (
              <div
                key={`${partner._id || partner.id || getName(partner)}-${index}`}
                className="flex h-24 w-44 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="h-full w-full">
                  <img
                    src={getLogo(partner)}
                    alt={partner.logo?.alt || getName(partner)}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
