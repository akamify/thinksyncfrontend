// src/components/listing/PricingTable.jsx
'use client';

import React from 'react';
import Icon from '../../../components/ui/AppIcon';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { getPlanPricingMap, normalizePlan } from '../../../utils/booking';

export default function PricingTable(props) {
  const onSelectPlan = props?.onSelectPlan;
  // prefer incoming props.plans, otherwise use selectedSpace.pricingPlans from store
  const selectedSpace = useSpaceStore((s) => s.selectedSpace) || null;
  const storePlans = useSpaceStore((s) => s.selectedSpace?.pricingPlans) || [];
  const incomingPlans = props?.plans && Array.isArray(props.plans) ? props.plans : storePlans;

  // store helpers
  const setBaseItem = useSpaceStore((s) => s.setBaseItem);
  const baseItem = useSpaceStore((s) => s.baseItem);
  const spacePricing = getPlanPricingMap(selectedSpace);

  // normalize plans with robust GST logic
  const plans = (incomingPlans || []).map((p, idx) => {
    const id = p._id || p.id || `plan-${idx}`;
    const label = p.title || p.type || `Plan ${idx + 1}`;
    const price = Number(p.price ?? p.priceSnapshot ?? 0) || 0;

    let gst = 0;
    let gstPercent = 18;

    // 1) explicit gstPercentage (preferred)
    if (typeof p.gstPercentage === 'number' && !Number.isNaN(p.gstPercentage)) {
      gstPercent = Number(p.gstPercentage);
      gst = Math.round((price * gstPercent) / 100);
    }
    // 2) if total provided, derive gst as total - price
    else if (typeof p.total === 'number' && !Number.isNaN(p.total)) {
      const totalNum = Number(p.total);
      gst = Math.max(0, Math.round(totalNum - price));
      gstPercent = price ? Math.round((gst / price) * 100) : 0;
    }
    // 3) if gst field provided: could be percent (<=100) or absolute (>100 or ambiguous)
    else if (typeof p.gst === 'number' && !Number.isNaN(p.gst)) {
      const rawGst = Number(p.gst);
      // If looks like a percent (1..100) and price present -> treat as percent
      if (rawGst > 0 && rawGst <= 100) {
        gstPercent = rawGst;
        gst = Math.round((price * gstPercent) / 100);
      } else {
        // otherwise treat as absolute GST amount
        gst = Math.round(rawGst);
        gstPercent = price ? Math.round((gst / price) * 100) : 0;
      }
    }
    // 4) fallback to default 18%
    else {
      gstPercent = 18;
      gst = Math.round((price * gstPercent) / 100);
    }

    const total = Number(p.total ?? price + gst) || price + gst;

    const features = Array.isArray(p.features)
      ? p.features
      : Array.isArray(p.inclusions)
        ? p.inclusions
        : [];

    return {
      id,
      raw: p,
      type: p.type || null, // enum like 'daily' (keeps original)
      label,
      price,
      gst,
      gstPercent,
      total,
      features,
      popular: Boolean(p.popular),
    };
  });

  if (!plans || plans.length === 0) return null;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">Popular Plans</h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const isSelected =
            baseItem &&
            baseItem.source === 'plan' &&
            (baseItem.id === plan.id || baseItem.meta?.id === plan.id);

          return (
            <div
              key={plan.id}
              className={`relative overflow-hidden rounded-xl border bg-card p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg ${
                plan.popular ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border-border'
              }`}
            >
              {plan.popular && (
                <div className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 font-caption text-xs font-medium text-primary-foreground">
                  Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="mb-2 font-heading text-xl font-semibold text-foreground">
                  {plan.label}
                </h3>

                <div className="flex items-baseline space-x-2">
                  <span className="font-heading text-3xl font-bold text-primary">
                    ₹{plan.price.toLocaleString('en-IN')}
                  </span>
                  <span className="font-caption text-sm text-muted-foreground">+ GST</span>
                </div>

                <div className="mt-2 space-y-1">
                  {plan.type && (
                    <p className="text-sm text-muted-foreground capitalize">{plan.type}</p>
                  )}
                </div>
              </div>

              <ul className="mb-6 space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Icon
                      name="CheckCircleIcon"
                      size={20}
                      className="mt-0.5 flex-shrink-0 text-success"
                      variant="solid"
                    />
                    <span className="font-body text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => {
                  const planType = normalizePlan(plan.type || plan.label);
                  const nextItem = {
                    id: plan.id,
                    source: 'plan',
                    name: plan.label,
                    type: 'plan',
                    unitPrice: plan.price,
                    qty: 1,
                    pricing: spacePricing,
                    meta: {
                      ...plan,
                      id: plan.id,
                      type: planType,
                      selectedPlan: planType,
                      planId: plan.id,
                      spaceType: selectedSpace?.spaceType || null,
                    },
                  };

                  setBaseItem(nextItem);
                  onSelectPlan?.(plan, nextItem);
                }}
                disabled={isSelected}
                className={`w-full rounded-lg px-6 py-3 font-body text-base font-medium shadow-warm-md transition-smooth ${
                  isSelected
                    ? 'bg-muted text-muted-foreground cursor-default'
                    : 'bg-primary text-primary-foreground hover:scale-[0.98] hover:shadow-warm-lg'
                }`}
              >
                {isSelected ? 'Selected' : 'Select Plan'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
