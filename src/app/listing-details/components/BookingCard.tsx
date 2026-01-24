'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface BookingCardProps {
  spaceName: string;
  basePrice: number;
  className?: string;
}

const BookingCard = ({ spaceName, basePrice, className = '' }: BookingCardProps) => {
  const [selectedPlan, setSelectedPlan] = useState<'hourly' | 'daily' | 'monthly'>('daily');
  const [quantity, setQuantity] = useState(1);

  const plans = {
    hourly: { label: 'Hourly', price: basePrice, unit: 'hour' },
    daily: { label: 'Daily', price: basePrice * 8, unit: 'day' },
    monthly: { label: 'Monthly', price: basePrice * 160, unit: 'month' },
  };

  const currentPlan = plans[selectedPlan];
  const subtotal = currentPlan.price * quantity;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta));
  };

  return (
    <div className={`sticky top-24 rounded-xl border border-border bg-card p-6 shadow-warm-xl ${className}`}>
      <div className="mb-6">
        <div className="mb-2 flex items-baseline space-x-2">
          <span className="font-heading text-3xl font-bold text-primary">
            ₹{currentPlan.price.toLocaleString('en-IN')}
          </span>
          <span className="font-caption text-sm text-muted-foreground">
            / {currentPlan.unit}
          </span>
        </div>
        <p className="font-caption text-sm text-muted-foreground">+ 18% GST</p>
      </div>

      {/* Plan Selection */}
      <div className="mb-6">
        <label className="mb-3 block font-body text-sm font-medium text-foreground">
          Select Plan
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(plans) as Array<keyof typeof plans>).map((plan) => (
            <button
              key={plan}
              onClick={() => setSelectedPlan(plan)}
              className={`rounded-lg border px-4 py-3 font-body text-sm font-medium transition-smooth ${
                selectedPlan === plan
                  ? 'border-primary bg-primary/10 text-primary' :'border-border bg-background text-foreground hover:border-primary/30 hover:bg-muted'
              }`}
            >
              {plans[plan].label}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity */}
      <div className="mb-6">
        <label className="mb-3 block font-body text-sm font-medium text-foreground">
          Quantity
        </label>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleQuantityChange(-1)}
            disabled={quantity <= 1}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-smooth hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="MinusIcon" size={18} />
          </button>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            className="h-10 w-20 rounded-lg border border-border bg-background px-3 text-center font-body text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => handleQuantityChange(1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-smooth hover:bg-muted"
          >
            <Icon name="PlusIcon" size={18} />
          </button>
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="mb-6 space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <span className="font-body text-sm text-muted-foreground">Subtotal</span>
          <span className="font-body text-sm font-medium text-foreground">
            ₹{subtotal.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-body text-sm text-muted-foreground">GST (18%)</span>
          <span className="font-body text-sm font-medium text-foreground">
            ₹{gst.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="font-body text-base font-medium text-foreground">Total</span>
          <span className="font-heading text-xl font-bold text-primary">
            ₹{total.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="space-y-3">
        <button className="w-full rounded-lg bg-primary px-6 py-3 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.98] hover:shadow-warm-lg focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 active:scale-95">
          Book Now
        </button>
        <button className="w-full rounded-lg border border-border bg-background px-6 py-3 font-body text-base font-medium text-foreground transition-smooth hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
          Check Availability
        </button>
      </div>

      {/* Contact Info */}
      <div className="mt-6 space-y-3 border-t border-border pt-6">
        <button className="flex w-full items-center justify-center space-x-2 rounded-lg border border-border bg-background px-4 py-3 font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted">
          <Icon name="PhoneIcon" size={18} />
          <span>Call Now</span>
        </button>
        <button className="flex w-full items-center justify-center space-x-2 rounded-lg border border-border bg-background px-4 py-3 font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted">
          <Icon name="EnvelopeIcon" size={18} />
          <span>Send Message</span>
        </button>
      </div>
    </div>
  );
};

export default BookingCard;