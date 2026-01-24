'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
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
    description: "Get 30% off on all monthly memberships",
    code: "NEWYEAR2026",
    discount: "30% OFF",
    validUntil: "31st January 2026",
    type: "percentage",
    color: "from-primary to-accent"
  },
  {
    id: 2,
    title: "First Day Free",
    description: "Try any workspace for free on your first visit",
    code: "FIRSTDAY",
    discount: "FREE",
    validUntil: "Ongoing",
    type: "special",
    color: "from-secondary to-green-600"
  },
  {
    id: 3,
    title: "Weekend Warrior",
    description: "Flat ₹500 off on weekend day passes",
    code: "WEEKEND500",
    discount: "₹500 OFF",
    validUntil: "Every Weekend",
    type: "flat",
    color: "from-purple-600 to-pink-600"
  }
];

const OffersBanner = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mockOffers.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const currentOffer = mockOffers[currentIndex];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section className="bg-background px-4 py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Main Offer Card */}
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${currentOffer.color} p-6 shadow-warm-xl sm:p-8 md:p-12`}>
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '24px 24px'
            }} />
          </div>

          <div className="relative grid gap-6 sm:gap-8 md:grid-cols-[1fr,auto]">
            {/* Content */}
            <div>
              <div className="mb-3 inline-flex items-center space-x-2 rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm sm:mb-4 sm:px-4 sm:py-1.5">
                <Icon name="TagIcon" size={14} className="text-white sm:h-4 sm:w-4" variant="solid" />
                <span className="font-caption text-xs font-medium text-white sm:text-sm">Limited Time Offer</span>
              </div>

              <h2 className="mb-2 font-heading text-2xl font-bold text-white sm:mb-3 sm:text-3xl md:text-4xl">
                {currentOffer.title}
              </h2>
              <p className="mb-4 max-w-xl font-body text-base text-white/90 sm:mb-6 sm:text-lg">
                {currentOffer.description}
              </p>

              {/* Coupon Code */}
              <div className="mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <div className="flex items-center space-x-2 rounded-lg bg-white/20 px-3 py-2 backdrop-blur-sm sm:space-x-3 sm:px-4 sm:py-3">
                  <span className="font-caption text-xs text-white/80 sm:text-sm">Use Code:</span>
                  <span className="font-mono text-base font-bold text-white sm:text-lg">{currentOffer.code}</span>
                </div>
                <button
                  onClick={() => handleCopyCode(currentOffer.code)}
                  className="flex items-center justify-center space-x-2 rounded-lg bg-white px-4 py-2 font-body text-sm font-medium text-foreground transition-smooth hover:scale-[0.97] focus:outline-none focus:ring-3 focus:ring-white focus:ring-offset-2 sm:py-3"
                >
                  <Icon name={copiedCode === currentOffer.code ? "CheckIcon" : "ClipboardDocumentIcon"} size={16} />
                  <span>{copiedCode === currentOffer.code ? "Copied!" : "Copy Code"}</span>
                </button>
              </div>

              <div className="flex items-center space-x-2 text-white/80">
                <Icon name="ClockIcon" size={14} className="sm:h-4 sm:w-4" />
                <span className="font-caption text-xs sm:text-sm">Valid until: {currentOffer.validUntil}</span>
              </div>
            </div>

            {/* Discount Badge */}
            <div className="flex items-center justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-warm-lg sm:h-32 sm:w-32 md:h-40 md:w-40">
                <div className="text-center">
                  <div className="font-heading text-2xl font-bold text-primary sm:text-3xl md:text-4xl">
                    {currentOffer.discount}
                  </div>
                  <div className="font-caption text-xs text-muted-foreground">DISCOUNT</div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Dots */}
          <div className="relative mt-8 flex items-center justify-center space-x-2">
            {mockOffers.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-smooth ${
                  index === currentIndex ? 'w-8 bg-white' : 'w-2 bg-white/40'
                }`}
                aria-label={`Go to offer ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Additional Offers Grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mockOffers.filter((_, index) => index !== currentIndex).map((offer) => (
            <div
              key={offer.id}
              className="group cursor-pointer rounded-xl bg-card p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg"
              onClick={() => setCurrentIndex(mockOffers.findIndex(o => o.id === offer.id))}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon name="GiftIcon" size={20} className="text-primary" variant="solid" />
                </div>
                <span className="font-heading text-lg font-semibold text-primary">{offer.discount}</span>
              </div>
              <h3 className="mb-2 font-heading text-lg font-semibold text-foreground transition-smooth group-hover:text-primary">
                {offer.title}
              </h3>
              <p className="mb-3 font-body text-sm text-muted-foreground">{offer.description}</p>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-muted-foreground">{offer.code}</span>
                <Icon name="ArrowRightIcon" size={16} className="text-primary transition-smooth group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>

        {/* View All Link */}
        <div className="mt-8 text-center">
          <Link
            href="/offers-and-coupons"
            className="inline-flex items-center space-x-2 font-body text-base font-medium text-primary transition-smooth hover:underline"
          >
            <span>View All Offers & Coupons</span>
            <Icon name="ArrowRightIcon" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default OffersBanner;