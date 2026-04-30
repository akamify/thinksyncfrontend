'use client';

import { useState, useEffect } from 'react';
import PricingCard from './PricingCard';
import ComparisonTable from './ComparisonTable';
import CorporatePricing from './CorporatePricing';
import PricingFAQ from './PricingFAQ';
import SpecialOffers from './SpecialOffers';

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

interface ComparisonFeature {
  category: string;
  features: {
    name: string;
    hourly: boolean | string;
    daily: boolean | string;
    weekly: boolean | string;
    monthly: boolean | string;
    flex: boolean | string;
    corporate: boolean | string;
  }[];
}

interface CorporateBenefit {
  icon: string;
  title: string;
  description: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface SpecialOffer {
  id: string;
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  terms: string[];
  code: string;
}

const PricingPlansInteractive = () => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const pricingPlans: PricingPlan[] = [
    {
      id: 'hourly',
      name: 'Hourly Pass',
      description: 'Perfect for quick meetings or short work sessions',
      price: 150,
      period: 'hour',
      gst: 27,
      totalPrice: 177,
      popular: false,
      recommended: false,
      features: [
        { text: 'Access to hot desks', included: true },
        { text: 'High-speed WiFi', included: true },
        { text: 'Complimentary beverages', included: true },
        { text: 'Meeting room access', included: false },
        { text: 'Printing services', included: false },
        { text: 'Locker facility', included: false },
        { text: 'Mail handling', included: false },
      ],
      usageLimit: 'Minimum 2 hours, Maximum 8 hours per day',
      bookingFlexibility: 'Book 1 hour in advance',
      additionalPerks: ['First-time user discount'],
      ctaText: 'Book Hourly Pass',
      ctaLink: '/register',
    },
    {
      id: 'daily',
      name: 'Day Pass',
      description: 'Full day access to workspace facilities',
      price: 800,
      period: 'day',
      gst: 144,
      totalPrice: 944,
      popular: true,
      recommended: false,
      features: [
        { text: 'Access to hot desks', included: true },
        { text: 'High-speed WiFi', included: true },
        { text: 'Complimentary beverages', included: true },
        { text: 'Meeting room access (2 hours)', included: true },
        { text: 'Printing services (50 pages)', included: true },
        { text: 'Locker facility', included: true },
        { text: 'Mail handling', included: false },
        { text: 'Event space access', included: false },
      ],
      usageLimit: '9 AM to 7 PM access',
      bookingFlexibility: 'Book same day or in advance',
      additionalPerks: ['Free lunch', 'Networking events'],
      ctaText: 'Get Day Pass',
      ctaLink: '/register',
    },
    {
      id: 'weekly',
      name: 'Weekly Pass',
      description: 'Ideal for short-term projects and freelancers',
      price: 4500,
      period: 'week',
      gst: 810,
      totalPrice: 5310,
      popular: false,
      recommended: false,
      features: [
        { text: 'Access to hot desks', included: true },
        { text: 'High-speed WiFi', included: true },
        { text: 'Complimentary beverages', included: true },
        { text: 'Meeting room access (5 hours)', included: true },
        { text: 'Printing services (200 pages)', included: true },
        { text: 'Locker facility', included: true },
        { text: 'Mail handling', included: true },
        { text: 'Event space access', included: true },
        { text: 'Dedicated desk', included: false },
      ],
      usageLimit: '24/7 access for 7 consecutive days',
      bookingFlexibility: 'Book 24 hours in advance',
      additionalPerks: ['Free lunch daily', 'Priority support'],
      ctaText: 'Choose Weekly Pass',
      ctaLink: '/register',
    },
    {
      id: 'monthly',
      name: 'Monthly Membership',
      description: 'Best value for regular workspace users',
      price: 12000,
      period: 'month',
      gst: 2160,
      totalPrice: 14160,
      popular: false,
      recommended: true,
      features: [
        { text: 'Dedicated desk', included: true },
        { text: 'High-speed WiFi', included: true },
        { text: 'Complimentary beverages', included: true },
        { text: 'Meeting room access (20 hours)', included: true },
        { text: 'Printing services (500 pages)', included: true },
        { text: 'Locker facility', included: true },
        { text: 'Mail handling', included: true },
        { text: 'Event space access', included: true },
        { text: 'Business address', included: true },
        { text: 'Guest passes (5 per month)', included: true },
      ],
      usageLimit: '24/7 access for 30 days',
      bookingFlexibility: 'Flexible start date',
      additionalPerks: ['Free lunch daily', 'Priority support', 'Networking events'],
      ctaText: 'Start Monthly Plan',
      ctaLink: '/register',
    },
    {
      id: 'flex',
      name: 'Flex Pass',
      description: 'Flexible credits for occasional workspace needs',
      price: 8000,
      period: 'month',
      gst: 1440,
      totalPrice: 9440,
      popular: false,
      recommended: false,
      features: [
        { text: '10 day passes per month', included: true },
        { text: 'High-speed WiFi', included: true },
        { text: 'Complimentary beverages', included: true },
        { text: 'Meeting room access (10 hours)', included: true },
        { text: 'Printing services (300 pages)', included: true },
        { text: 'Locker facility', included: true },
        { text: 'Mail handling', included: false },
        { text: 'Event space access', included: true },
        { text: 'Rollover unused days', included: true },
      ],
      usageLimit: 'Use any 10 days within the month',
      bookingFlexibility: 'Book 12 hours in advance',
      additionalPerks: ['Flexible scheduling', 'Multi-location access'],
      ctaText: 'Get Flex Pass',
      ctaLink: '/register',
    },
    {
      id: 'corporate',
      name: 'Corporate Plan',
      description: 'Custom solutions for teams and enterprises',
      price: 0,
      period: 'custom',
      gst: 0,
      totalPrice: 0,
      popular: false,
      recommended: false,
      features: [
        { text: 'Private office spaces', included: true },
        { text: 'Dedicated team area', included: true },
        { text: 'High-speed WiFi', included: true },
        { text: 'Unlimited meeting rooms', included: true },
        { text: 'Unlimited printing', included: true },
        { text: 'Locker facility', included: true },
        { text: 'Mail handling', included: true },
        { text: 'Event space access', included: true },
        { text: 'Business address', included: true },
        { text: 'Dedicated account manager', included: true },
        { text: 'Custom branding', included: true },
      ],
      usageLimit: 'Customized based on requirements',
      bookingFlexibility: 'Flexible contract terms',
      additionalPerks: ['Volume discounts', 'Priority support', 'Custom amenities'],
      ctaText: 'Contact Sales',
      ctaLink: '/contact-form',
    },
  ];

  const comparisonData: ComparisonFeature[] = [
    {
      category: 'Workspace Access',
      features: [
        {
          name: 'Hot Desk Access',
          hourly: true,
          daily: true,
          weekly: true,
          monthly: false,
          flex: true,
          corporate: false,
        },
        {
          name: 'Dedicated Desk',
          hourly: false,
          daily: false,
          weekly: false,
          monthly: true,
          flex: false,
          corporate: true,
        },
        {
          name: 'Private Office',
          hourly: false,
          daily: false,
          weekly: false,
          monthly: false,
          flex: false,
          corporate: true,
        },
        {
          name: '24/7 Access',
          hourly: false,
          daily: false,
          weekly: true,
          monthly: true,
          flex: false,
          corporate: true,
        },
      ],
    },
    {
      category: 'Meeting Facilities',
      features: [
        {
          name: 'Meeting Room Hours',
          hourly: 'Not included',
          daily: '2 hours',
          weekly: '5 hours',
          monthly: '20 hours',
          flex: '10 hours',
          corporate: 'Unlimited',
        },
        {
          name: 'Conference Room',
          hourly: false,
          daily: false,
          weekly: true,
          monthly: true,
          flex: true,
          corporate: true,
        },
        {
          name: 'Video Conferencing',
          hourly: false,
          daily: true,
          weekly: true,
          monthly: true,
          flex: true,
          corporate: true,
        },
      ],
    },
    {
      category: 'Services & Amenities',
      features: [
        {
          name: 'High-Speed WiFi',
          hourly: true,
          daily: true,
          weekly: true,
          monthly: true,
          flex: true,
          corporate: true,
        },
        {
          name: 'Printing Pages',
          hourly: 'Not included',
          daily: '50 pages',
          weekly: '200 pages',
          monthly: '500 pages',
          flex: '300 pages',
          corporate: 'Unlimited',
        },
        {
          name: 'Mail Handling',
          hourly: false,
          daily: false,
          weekly: true,
          monthly: true,
          flex: false,
          corporate: true,
        },
        {
          name: 'Business Address',
          hourly: false,
          daily: false,
          weekly: false,
          monthly: true,
          flex: false,
          corporate: true,
        },
        {
          name: 'Locker Facility',
          hourly: false,
          daily: true,
          weekly: true,
          monthly: true,
          flex: true,
          corporate: true,
        },
      ],
    },
    {
      category: 'Support & Perks',
      features: [
        {
          name: 'Guest Passes',
          hourly: 'Not included',
          daily: 'Not included',
          weekly: 'Not included',
          monthly: '5 per month',
          flex: 'Not included',
          corporate: 'Unlimited',
        },
        {
          name: 'Priority Support',
          hourly: false,
          daily: false,
          weekly: true,
          monthly: true,
          flex: false,
          corporate: true,
        },
        {
          name: 'Networking Events',
          hourly: false,
          daily: true,
          weekly: true,
          monthly: true,
          flex: true,
          corporate: true,
        },
        {
          name: 'Account Manager',
          hourly: false,
          daily: false,
          weekly: false,
          monthly: false,
          flex: false,
          corporate: true,
        },
      ],
    },
  ];

  const corporateBenefits: CorporateBenefit[] = [
    {
      icon: 'UsersIcon',
      title: 'Scalable Solutions',
      description: 'Flexible workspace options that grow with your team size and business needs',
    },
    {
      icon: 'CurrencyRupeeIcon',
      title: 'Volume Discounts',
      description: 'Competitive pricing with significant savings for bulk bookings and long-term contracts',
    },
    {
      icon: 'ShieldCheckIcon',
      title: 'Dedicated Support',
      description: 'Personal account manager and priority assistance for all your workspace requirements',
    },
    {
      icon: 'BuildingOfficeIcon',
      title: 'Custom Branding',
      description: 'Personalize your workspace with company branding and custom interior design options',
    },
    {
      icon: 'CalendarDaysIcon',
      title: 'Flexible Terms',
      description: 'Customizable contract durations and payment schedules to match your business cycle',
    },
    {
      icon: 'ChartBarIcon',
      title: 'Usage Analytics',
      description: 'Detailed reports and insights on workspace utilization and team productivity metrics',
    },
  ];

  const faqs: FAQItem[] = [
    {
      question: 'Can I upgrade or downgrade my membership plan?',
      answer: 'Yes, you can upgrade or downgrade your membership plan at any time. When upgrading, you will be charged the prorated difference for the remaining period. When downgrading, the credit will be applied to your next billing cycle. Changes take effect immediately upon confirmation.',
    },
    {
      question: 'What is your cancellation and refund policy?',
      answer: 'For monthly and longer-term memberships, you can cancel with 30 days notice. Unused days will be refunded on a prorated basis. Day passes and hourly bookings can be cancelled up to 24 hours before the scheduled time for a full refund. No-shows or late cancellations are non-refundable.',
    },
    {
      question: 'Are there any additional charges beyond the membership fee?',
      answer: 'The membership fee includes all standard amenities listed in your plan. Additional charges may apply for extra printing beyond your quota, guest passes beyond your allocation, premium meeting room bookings, and special event space rentals. All additional services are clearly priced and require prior approval.',
    },
    {
      question: 'How does GST calculation work on membership plans?',
      answer: 'All our prices are exclusive of GST. An 18% GST is added to the base membership price as per Indian tax regulations. The total amount (base price + GST) is what you will be charged. GST invoices are provided for all transactions and can be downloaded from your account dashboard.',
    },
    {
      question: 'Can I use my membership at multiple locations?',
      answer: 'Flex Pass and Corporate Plan members have access to all our locations across the city. Monthly Membership holders can request multi-location access for an additional fee. Hourly, Daily, and Weekly passes are location-specific but can be purchased for different locations as needed.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit and debit cards, UPI payments, net banking, and digital wallets. For corporate plans, we also offer invoice-based billing with payment terms. All transactions are secured with industry-standard encryption and PCI DSS compliance.',
    },
    {
      question: 'Do you offer trial periods or day passes for first-time users?',
      answer: 'Yes! First-time users can book a complimentary 2-hour trial session to experience our workspace. We also offer a special discounted Day Pass for first-time visitors. This allows you to test our facilities before committing to a longer-term membership.',
    },
    {
      question: 'What happens if I exceed my meeting room hours or printing quota?',
      answer: 'If you exceed your allocated meeting room hours, additional hours can be booked at ₹200 per hour (subject to availability). Extra printing is charged at ₹2 per page for black & white and ₹5 per page for color. You will receive notifications when approaching your quota limits.',
    },
  ];

  const specialOffers: SpecialOffer[] = [
    {
      id: 'offer1',
      title: 'New Year Special',
      description: 'Get 25% off on your first month of Monthly Membership. Perfect time to start your productive workspace journey!',
      discount: '25% OFF',
      validUntil: '31st January 2026',
      terms: [
        'Valid only for new Monthly Membership sign-ups',
        'Cannot be combined with other offers',
        'Discount applies to first month only',
        'GST applicable on discounted price',
      ],
      code: 'NEWYEAR2026',
    },
    {
      id: 'offer2',
      title: 'Flex Pass Bundle',
      description: 'Buy 3 months of Flex Pass and get 1 month free. Ideal for freelancers and remote workers with flexible schedules.',
      discount: '1 Month FREE',
      validUntil: '15th February 2026',
      terms: [
        'Valid for Flex Pass purchases only',
        'Must purchase 3 months upfront',
        'Free month added automatically',
        'Non-transferable and non-refundable',
      ],
      code: 'FLEXBUNDLE',
    },
  ];

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-8xl px-4 py-12 md:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-xl bg-muted/50" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Pricing Plans Grid */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-8xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-primary">
              Pricing & Memberships
            </h2>
            <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-6xl">
              Ready to upgrade your <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                workflow?
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground/80">
              Choose a plan that fits your pace. No hidden fees—just premium space.
            </p>
          </div>

          {/* Responsive Grid - Adjusted for better visual flow */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {pricingPlans.map((plan) => (
              <PricingCard key={plan.id} plan={plan} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground">
              Need a custom enterprise solution? <a href="#" className="font-bold text-primary underline-offset-4 hover:underline">Talk to us.</a>
            </p>
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section>
        <SpecialOffers offers={specialOffers} />
      </section>

      {/* Comparison Table */}
      <section>
        <div className="mb-12 text-center">
          <h2 className="mb-4 font-heading text-3xl font-semibold text-foreground lg:text-4xl">
            Compare All Plans
          </h2>
          <p className="mx-auto max-w-2xl font-body text-base text-muted-foreground lg:text-lg">
            Detailed feature comparison to help you make the right choice
          </p>
        </div>
        <ComparisonTable data={comparisonData} />
      </section>

      {/* Corporate Pricing */}
      <section>
        <CorporatePricing benefits={corporateBenefits} />
      </section>

      {/* FAQ */}
      <section>
        <PricingFAQ faqs={faqs} />
      </section>
    </div>
  );
};

export default PricingPlansInteractive;