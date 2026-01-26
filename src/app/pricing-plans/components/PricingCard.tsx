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
  const isSpecial = plan.recommended || plan.popular;

  return (
    <div
      className={`group relative flex flex-col rounded-[2.5rem] transition-all duration-500 hover:-translate-y-2 ${isSpecial
          ? 'ring-2 ring-indigo-600 ring-offset-4 shadow-[0_40px_80px_-15px_rgba(79,70,229,0.15)]'
          : 'border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.04)] hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)]'
        }`}
    >
      <div className="relative flex h-full flex-col rounded-[2.4rem] bg-white p-8 lg:p-10">

        {/* Modern Badge - Sophisticated and Subtle */}
        {isSpecial && (
          <div className="absolute top-8 right-8">
            <span className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-pulse" />
              {plan.recommended ? 'Recommended' : 'Best Seller'}
            </span>
          </div>
        )}

        {/* Header Section */}
        <div className="mb-10">
          <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {plan.name}
          </h3>
          <p className="mt-3 max-w-[80%] text-sm font-medium leading-relaxed text-slate-500">
            {plan.description}
          </p>
        </div>

        {/* Pricing Area */}
        <div className="mb-10">
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-black tracking-tighter text-slate-900">
              {plan.price === 0 ? 'Custom' : `₹${plan.price.toLocaleString('en-IN')}`}
            </span>
            {plan.price > 0 && (
              <span className="text-lg font-bold text-slate-400">/{plan.period}</span>
            )}
          </div>

          {plan.price > 0 && (
            <div className="mt-4 flex flex-col gap-1 border-l-2 border-indigo-100 pl-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Tax: ₹{plan.gst} GST
              </span>
              <span className="text-sm font-bold text-indigo-600">
                Total: ₹{plan.totalPrice.toLocaleString('en-IN')} / month
              </span>
            </div>
          )}
        </div>

        {/* Usage Pill - Slick Info box */}
        <div className="mb-10 flex items-center gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-100/50">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm text-indigo-600">
            <Icon name="ClockIcon" size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Availability</p>
            <p className="text-sm font-bold text-slate-700 leading-tight">{plan.usageLimit}</p>
          </div>
        </div>

        {/* Features List */}
        <div className="flex-1 space-y-5">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
            Features Included
          </p>
          <ul className="space-y-4">
            {plan.features.slice(0, isExpanded ? undefined : 5).map((feature, index) => (
              <li key={index} className="flex items-center gap-4 text-sm group/item">
                <div className={`transition-colors ${feature.included ? 'text-emerald-500' : 'text-slate-200'}`}>
                  <Icon
                    name={feature.included ? 'CheckCircleIcon' : 'XCircleIcon'}
                    size={20}
                    variant="solid"
                  />
                </div>
                <span className={`font-medium ${feature.included ? 'text-slate-600' : 'text-slate-300 line-through'}`}>
                  {feature.text}
                </span>
              </li>
            ))}
          </ul>

          {plan.features.length > 5 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs font-black text-indigo-600 transition-colors hover:text-indigo-800"
            >
              {isExpanded ? 'SHOW LESS' : `+ VIEW ${plan.features.length - 5} MORE BENEFITS`}
            </button>
          )}
        </div>

        {/* CTA Button */}
        <button
          className={`mt-10 flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-base font-bold transition-all active:scale-[0.98] ${isSpecial
              ? 'bg-indigo-600 text-white shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:bg-indigo-700'
              : 'bg-slate-900 text-white hover:bg-black shadow-xl'
            }`}
        >
          <span>{plan.ctaText}</span>
          <Icon name="ArrowRightIcon" size={18} />
        </button>
      </div>
    </div>
  );
};

export default PricingCard;