'use client';

import Icon from '@/components/ui/AppIcon';
import Image from 'next/image';

interface PartnerOffer {
  id: string;
  partnerName: string;
  partnerLogo: string;
  partnerLogoAlt: string;
  offerTitle: string;
  description: string;
  discount: string;
  category: string;
}

interface PartnerOffersProps {
  offers: PartnerOffer[];
}

export default function PartnerOffers({ offers }: PartnerOffersProps) {
  return (
    <section className="py-12">
      {/* Header Section */}
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Icon name="BuildingStorefrontIcon" size={20} variant="solid" />
            <span className="text-xs font-black uppercase tracking-[0.3em]">Exclusives</span>
          </div>
          <h2 className="font-heading text-3xl font-black tracking-tight text-slate-900 dark:text-white lg:text-4xl">
            Partner <span className="text-slate-400 dark:text-slate-500 text-2xl lg:text-3xl font-light">Ecosystem</span>
          </h2>
          <p className="mt-3 font-body text-base text-slate-500 dark:text-slate-400">
            Hand-picked deals from industry leaders to supercharge your workflow and lifestyle.
          </p>
        </div>
        
        <button className="hidden md:flex items-center gap-2 text-sm font-bold text-primary hover:underline">
          View All Partners <Icon name="ArrowTopRightOnSquareIcon" size={16} />
        </button>
      </div>

      {/* Offers Grid */}
      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-8 dark:border-white/5 dark:bg-slate-900 transition-all duration-500 hover:-translate-y-1 hover:shadow-sm hover:shadow-primary/10"
          >
            {/* Background Decorative Gradient */}
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl transition-colors group-hover:bg-primary/10" />

            {/* Top Row: Logo & Discount */}
            <div className="relative z-10 mb-8 flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center border border-blue-800 rounded-full bg-slate-50  shadow-inner dark:bg-white/5">
                <Image
                  width={100}
                  height={100}
                  src={offer.partnerLogo}
                  alt={offer.partnerLogoAlt}
                  className="h-full w-full rounded-full object-fit grayscale transition-all duration-500"
                />
              </div>
              <div className="rounded-full bg-emerald-500/10 px-4 py-1.5 border border-emerald-500/20">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  {offer.discount}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="relative z-10 flex-1">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-primary">
                {offer.partnerName}
              </p>
              <h3 className="mb-3 font-heading text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {offer.offerTitle}
              </h3>
              <p className="mb-6 font-body text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {offer.description}
              </p>
            </div>

            {/* Footer Row */}
            <div className="relative z-10 mt-4 flex items-center justify-between border-t border-slate-100 pt-6 dark:border-white/5">
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-tighter text-slate-500 dark:bg-white/5 dark:text-slate-400">
                {offer.category}
              </span>
              
              <button className="flex items-center gap-1.5 text-sm font-bold text-slate-900 transition-colors hover:text-primary dark:text-white dark:hover:text-primary">
                <span>Redeem</span>
                <Icon 
                  name="ArrowRightIcon" 
                  size={16} 
                  className="transition-transform group-hover:translate-x-1" 
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile-only View All */}
      <div className="mt-8 flex justify-center md:hidden">
        <button className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 dark:border-white/10 dark:text-slate-400">
          View All Partners
        </button>
      </div>
    </section>
  );
}