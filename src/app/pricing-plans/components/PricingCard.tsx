'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface PricingFeature {
  text: string;
  included: boolean;
}

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  period: string;
  gst: number;
  totalPrice: number;
  popular: boolean;
  recommended: boolean;
  features: PricingFeature[];
  usageLimit: string;
  bookingFlexibility: string;
  additionalPerks: string[];
  ctaText: string;
  ctaLink: string;
}

interface PricingCardProps {
  plan: PricingPlan;
}

const PricingCard = ({ plan }: PricingCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={`relative flex flex-col rounded-xl bg-card p-4 shadow-warm-md transition-smooth hover:shadow-warm-lg sm:p-6 lg:p-8 ${
        plan.popular ? 'ring-2 ring-primary' : ''
      }`}
    >
      {/* Badge */}
      {(plan.popular || plan.recommended) && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 sm:-top-3">
          <span className="inline-flex items-center space-x-1 rounded-full bg-primary px-3 py-0.5 font-caption text-xs font-medium text-primary-foreground shadow-warm-sm sm:px-4 sm:py-1">
            <Icon name="StarIcon" size={12} variant="solid" className="sm:h-3.5 sm:w-3.5" />
            <span>{plan.popular ? 'Most Popular' : 'Recommended'}</span>
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-4 text-center sm:mb-6">
        <h3 className="mb-1 font-heading text-xl font-semibold text-foreground sm:mb-2 sm:text-2xl">
          {plan.name}
        </h3>
        <p className="font-body text-xs text-muted-foreground sm:text-sm">{plan.description}</p>
      </div>

      {/* Pricing */}
      <div className="mb-4 text-center sm:mb-6">
        <div className="mb-1 flex items-baseline justify-center space-x-1 sm:mb-2">
          <span className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            ₹{plan.price.toLocaleString('en-IN')}
          </span>
          <span className="font-body text-sm text-muted-foreground sm:text-base">/{plan.period}</span>
        </div>
        <div className="flex items-center justify-center space-x-2 font-caption text-xs text-muted-foreground">
          <span>+ ₹{plan.gst.toLocaleString('en-IN')} GST (18%)</span>
          <button
            type="button"
            className="group relative"
            aria-label="GST information"
          >
            <Icon
              name="InformationCircleIcon"
              size={14}
              className="text-muted-foreground transition-smooth group-hover:text-foreground"
            />
          </button>
        </div>
        <div className="mt-1 font-body text-sm font-medium text-foreground">
          Total: ₹{plan.totalPrice.toLocaleString('en-IN')}
        </div>
      </div>

      {/* Usage Details */}
      <div className="mb-6 space-y-3 rounded-lg bg-muted/50 p-4">
        <div className="flex items-start space-x-3">
          <Icon name="ClockIcon" size={18} className="mt-0.5 text-primary" />
          <div className="flex-1">
            <p className="font-caption text-xs font-medium text-muted-foreground">
              Usage Limit
            </p>
            <p className="font-body text-sm text-foreground">{plan.usageLimit}</p>
          </div>
        </div>
        <div className="flex items-start space-x-3">
          <Icon name="CalendarIcon" size={18} className="mt-0.5 text-primary" />
          <div className="flex-1">
            <p className="font-caption text-xs font-medium text-muted-foreground">
              Booking Flexibility
            </p>
            <p className="font-body text-sm text-foreground">{plan.bookingFlexibility}</p>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mb-6 flex-1 space-y-3">
        {plan.features.slice(0, isExpanded ? undefined : 5).map((feature, index) => (
          <div key={index} className="flex items-start space-x-3">
            <Icon
              name={feature.included ? 'CheckCircleIcon' : 'XCircleIcon'}
              size={20}
              variant="solid"
              className={feature.included ? 'text-success' : 'text-muted-foreground/40'}
            />
            <span
              className={`font-body text-sm ${
                feature.included ? 'text-foreground' : 'text-muted-foreground line-through'
              }`}
            >
              {feature.text}
            </span>
          </div>
        ))}
        {plan.features.length > 5 && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 font-caption text-xs font-medium text-primary transition-smooth hover:text-primary/80"
          >
            <span>{isExpanded ? 'Show Less' : `Show ${plan.features.length - 5} More`}</span>
            <Icon
              name={isExpanded ? 'ChevronUpIcon' : 'ChevronDownIcon'}
              size={14}
            />
          </button>
        )}
      </div>

      {/* Additional Perks */}
      {plan.additionalPerks.length > 0 && (
        <div className="mb-6 space-y-2">
          <p className="font-caption text-xs font-medium text-muted-foreground">
            Additional Perks
          </p>
          <div className="flex flex-wrap gap-2">
            {plan.additionalPerks.map((perk, index) => (
              <span
                key={index}
                className="inline-flex items-center space-x-1 rounded-full bg-accent/10 px-3 py-1 font-caption text-xs text-accent-foreground"
              >
                <Icon name="SparklesIcon" size={12} variant="solid" />
                <span>{perk}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <button
        type="button"
        className={`flex h-12 w-full items-center justify-center space-x-2 rounded-lg font-body text-base font-medium shadow-warm-md transition-smooth hover:scale-[0.97] hover:shadow-warm-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 active:scale-95 ${
          plan.popular
            ? 'bg-primary text-primary-foreground'
            : 'bg-secondary text-secondary-foreground'
        }`}
      >
        <span>{plan.ctaText}</span>
        <Icon name="ArrowRightIcon" size={18} />
      </button>
    </div>
  );
};

export default PricingCard;