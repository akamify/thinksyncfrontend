'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

interface Offer {
  id: number;
  title: string;
  description: string;
  code: string;
  discount: string;
  validUntil: string;
  type: 'percentage' | 'flat' | 'special';
  color: string;
}

const mockOffers: Offer[] = [
  {
    id: 1,
    title: "New Year Special",
    description: "Start the year strong with professional workspace access.",
    code: "NEWYEAR2026",
    discount: "30% OFF",
    validUntil: "31st January 2026",
    type: "percentage",
    color: "from-indigo-600 via-blue-600 to-cyan-500"
  },
  {
    id: 2,
    title: "First Day Free",
    description: "New to the city? Your first day of productivity is on us.",
    code: "FIRSTDAY",
    discount: "FREE",
    validUntil: "Ongoing",
    type: "special",
    color: "from-emerald-600 via-teal-600 to-emerald-400"
  },
  {
    id: 3,
    title: "Weekend Warrior",
    description: "Fuel your side-hustle with discounted weekend access.",
    code: "WEEKEND500",
    discount: "₹500 OFF",
    validUntil: "Every Weekend",
    type: "flat",
    color: "from-violet-600 via-purple-600 to-fuchsia-500"
  }
];

const OffersBanner = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mockOffers.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const currentOffer = mockOffers[currentIndex];

  return (
    <section className="relative overflow-hidden bg-slate-50 px-4 py-16 dark:bg-slate-950">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-1/2 h-full w-full -translate-x-1/2 opacity-30 blur-[120px]">
         <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-blue-400" />
         <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-purple-400" />
      </div>

      <div className="relative mx-auto max-w-8xl">
        {/* Main Banner */}
        <div className={`relative min-h-[400px] overflow-hidden rounded-[2rem] bg-gradient-to-br ${currentOffer.color} shadow-2xl`}>
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-20" 
               style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2v-4h4v-2h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2v-4h4v-2H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} 
          />

          <div className="relative flex h-full flex-col justify-center p-8 sm:p-12 md:p-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentOffer.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="grid gap-12 lg:grid-cols-[1fr,auto]"
              >
                {/* Text Content */}
                <div className="flex flex-col justify-center">
                  <div className="mb-6 flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur-md w-fit ring-1 ring-white/20">
                    <Icon name="TagIcon" size={16} className="text-white" variant="solid" />
                    <span className="text-xs font-bold uppercase tracking-widest text-white">Exclusive Deal</span>
                  </div>
                  
                  <h2 className="text-4xl font-black text-white sm:text-5xl md:text-6xl">
                    {currentOffer.title}
                  </h2>
                  <p className="mt-6 max-w-lg text-lg text-white/80 md:text-xl">
                    {currentOffer.description}
                  </p>

                  <div className="mt-10 flex flex-wrap gap-4">
                    <div className="flex items-center overflow-hidden rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm">
                      <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-white/70 border-r border-white/20">
                        CODE
                      </div>
                      <div className="px-6 py-3 font-mono text-xl font-black text-white">
                        {currentOffer.code}
                      </div>
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => handleCopyCode(e, currentOffer.code)}
                      className="flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-slate-900 shadow-xl transition-colors hover:bg-slate-50"
                    >
                      <Icon name={copiedCode === currentOffer.code ? "CheckIcon" : "ClipboardDocumentIcon"} size={20} />
                      {copiedCode === currentOffer.code ? "Copied!" : "Copy Code"}
                    </motion.button>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-sm font-medium text-white/60">
                    <Icon name="ClockIcon" size={16} />
                    <span>Hurry! Offer ends: {currentOffer.validUntil}</span>
                  </div>
                </div>

                {/* Circular Discount Graphic */}
                <div className="hidden items-center justify-center lg:flex">
                  <motion.div 
                    initial={{ scale: 0.8, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="relative flex h-64 w-64 items-center justify-center rounded-full bg-white shadow-[0_0_50px_rgba(255,255,255,0.3)]"
                  >
                    <div className="text-center">
                      <div className="text-6xl font-black tracking-tighter text-slate-900">
                        {currentOffer.discount.split(' ')[0]}
                      </div>
                      <div className="text-lg font-bold text-primary">
                        {currentOffer.discount.split(' ')[1] || 'OFF'}
                      </div>
                    </div>
                    {/* Floating decorative elements inside the circle */}
                    <div className="absolute -right-4 top-1/4 animate-bounce rounded-full bg-yellow-400 p-2 shadow-lg">
                      <Icon name="StarIcon" size={20} className="text-white" variant="solid" />
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Pagination Controls */}
            <div className="mt-12 flex gap-3">
              {mockOffers.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`relative h-1.5 transition-all duration-500 rounded-full ${
                    index === currentIndex ? 'w-12 bg-white' : 'w-4 bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Offers Grid */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockOffers.map((offer, idx) => (
            <motion.div
              key={offer.id}
              whileHover={{ y: -5 }}
              onClick={() => setCurrentIndex(idx)}
              className={`group cursor-pointer rounded-2xl border p-6 transition-all ${
                idx === currentIndex 
                ? 'border-primary bg-primary/5 ring-1 ring-primary dark:bg-primary/10' 
                : 'border-slate-200 bg-white hover:border-primary/50 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="rounded-lg bg-slate-100 p-2.5 dark:bg-slate-800">
                  <Icon name="GiftIcon" size={20} className="text-primary" variant="solid" />
                </div>
                <span className="text-lg font-black text-primary">{offer.discount}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                {offer.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {offer.description}
              </p>
              <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <code className="text-xs font-bold text-slate-400 uppercase tracking-widest">{offer.code}</code>
                <div className="flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
                  ACTIVATE <Icon name="ArrowRightIcon" size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/offers-and-coupons"
            className="group inline-flex items-center gap-2 font-bold text-slate-600 transition-all hover:text-primary dark:text-slate-400 dark:hover:text-primary"
          >
            <span>Explore All Member Privileges</span>
            <Icon name="ArrowRightIcon" size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default OffersBanner;