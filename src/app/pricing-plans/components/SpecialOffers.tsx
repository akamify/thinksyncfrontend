'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface SpecialOffer {
  id: string;
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  terms: string[];
  code: string;
}

interface SpecialOffersProps {
  offers: SpecialOffer[];
}

const SpecialOffers = ({ offers }: SpecialOffersProps) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleCopyCode = (code: string) => {
    if (!isHydrated) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (!isHydrated) {
    return (
      <div className="grid gap-8 md:grid-cols-2">
        {[1, 2].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-[2rem] bg-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="py-12">
      {/* Section Header */}
      <div className="mb-12 text-left">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600">
          <Icon name="TagIcon" size={14} variant="solid" />
          Exclusive Perks
        </div>
        <h2 className="text-3xl font-black tracking-tight text-slate-900 lg:text-4xl">
          Limited Time Offers
        </h2>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.03)] transition-all duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] hover:-translate-y-1"
          >
            {/* Left Decorative Edge (Ticket Effect) */}
            <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50 border-r border-slate-100" />
            {/* Right Decorative Edge (Ticket Effect) */}
            <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50 border-l border-slate-100" />

            <div className="flex h-full flex-col p-8 lg:p-10">
              {/* Top Row: Title & Discount */}
              <div className="mb-6 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-2xl font-black tracking-tight text-slate-900">
                    {offer.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-indigo-600">
                    <Icon name="CalendarIcon" size={14} />
                    Expires: {offer.validUntil}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-3xl font-black text-indigo-600">
                    {offer.discount}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="mb-8 text-sm font-medium leading-relaxed text-slate-500">
                {offer.description}
              </p>

              {/* Promo Code Box - "The Slick Part" */}
              <div className="relative mb-8 overflow-hidden rounded-2xl bg-slate-50 p-1">
                <div className="flex items-center justify-between gap-4 rounded-[calc(1rem-4px)] border-2 border-dashed border-slate-200 bg-white px-5 py-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Promo Code
                    </span>
                    <span className="font-mono text-xl font-black tracking-wider text-slate-900">
                      {offer.code}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => handleCopyCode(offer.code)}
                    className={`relative flex h-12 items-center justify-center gap-2 rounded-xl px-6 font-bold transition-all active:scale-95 ${
                      copiedCode === offer.code
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-900 text-white hover:bg-black'
                    }`}
                  >
                    <Icon
                      name={copiedCode === offer.code ? 'CheckIcon' : 'ClipboardDocumentIcon'}
                      size={18}
                      className={copiedCode === offer.code ? 'animate-bounce' : ''}
                    />
                    <span className="text-sm">
                      {copiedCode === offer.code ? 'COPIED' : 'COPY'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Terms Accordion style (Subtle) */}
              <div className="mt-auto border-t border-slate-50 pt-6">
                <p className="mb-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Offer Terms & Conditions
                </p>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {offer.terms.map((term, index) => (
                    <li key={index} className="flex items-start gap-2 text-[11px] font-medium text-slate-500">
                      <div className="mt-0.5 text-indigo-500">
                        <Icon name="CheckIcon" size={12} variant="solid" />
                      </div>
                      {term}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpecialOffers;