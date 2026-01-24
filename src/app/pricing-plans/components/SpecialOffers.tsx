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
      <div className="grid gap-6 md:grid-cols-2">
        {[1, 2].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-xl bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 text-center">
        <div className="mb-4 inline-flex items-center space-x-2 rounded-full bg-accent/10 px-4 py-2">
          <Icon name="SparklesIcon" size={20} variant="solid" className="text-accent" />
          <span className="font-caption text-sm font-medium text-accent-foreground">
            Limited Time Offers
          </span>
        </div>
        <h2 className="mb-4 font-heading text-3xl font-semibold text-foreground lg:text-4xl">
          Special Promotional Pricing
        </h2>
        <p className="mx-auto max-w-2xl font-body text-base text-muted-foreground lg:text-lg">
          Take advantage of our exclusive offers and save on your workspace bookings
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="relative overflow-hidden rounded-xl bg-gradient-to-br from-accent/10 via-card to-primary/10 p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg lg:p-8"
          >
            {/* Discount Badge */}
            <div className="absolute right-4 top-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent shadow-warm-md">
                <span className="font-heading text-lg font-bold text-accent-foreground">
                  {offer.discount}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="mb-6 pr-20">
              <h3 className="mb-2 font-heading text-xl font-semibold text-foreground lg:text-2xl">
                {offer.title}
              </h3>
              <p className="font-body text-sm text-muted-foreground lg:text-base">
                {offer.description}
              </p>
            </div>

            {/* Validity */}
            <div className="mb-4 flex items-center space-x-2 rounded-lg bg-card/50 px-4 py-2">
              <Icon name="ClockIcon" size={16} className="text-muted-foreground" />
              <span className="font-caption text-xs text-muted-foreground">
                Valid until: {offer.validUntil}
              </span>
            </div>

            {/* Coupon Code */}
            <div className="mb-4 flex items-center space-x-3 rounded-lg border-2 border-dashed border-primary/30 bg-card p-4">
              <div className="flex-1">
                <p className="mb-1 font-caption text-xs text-muted-foreground">
                  Coupon Code
                </p>
                <p className="font-mono text-lg font-bold text-primary">{offer.code}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCode(offer.code)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-smooth hover:scale-95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label="Copy coupon code"
              >
                <Icon
                  name={copiedCode === offer.code ? 'CheckIcon' : 'ClipboardDocumentIcon'}
                  size={18}
                />
              </button>
            </div>

            {/* Terms */}
            <div className="space-y-2">
              <p className="font-caption text-xs font-medium text-muted-foreground">
                Terms & Conditions:
              </p>
              <ul className="space-y-1">
                {offer.terms.map((term, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Icon
                      name="CheckCircleIcon"
                      size={14}
                      variant="solid"
                      className="mt-0.5 text-success"
                    />
                    <span className="font-body text-xs text-muted-foreground">{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpecialOffers;