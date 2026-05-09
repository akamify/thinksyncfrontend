'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

interface Package {
  id: number;
  name: string;
  icon: string;
  description: string;
  price: number;
  duration: string;
  features: string[];
  popular: boolean;
  accentColor: string;
}

const mockPackages: Package[] = [
  {
    id: 1,
    name: "Hourly Pass",
    icon: "ClockIcon",
    description: "Perfect for quick meetings or short work sessions",
    price: 150,
    duration: "per hour",
    features: ["Access to hot desks", "High-speed WiFi", "Complimentary beverages", "Meeting room access (₹200/hr)"],
    popular: false,
    accentColor: "blue"
  },
  {
    id: 2,
    name: "Day Pass",
    icon: "SunIcon",
    description: "Full day access to all workspace amenities",
    price: 800,
    duration: "per day",
    features: ["9 AM to 6 PM access", "Dedicated desk space", "Unlimited tea & coffee", "1 hour meeting room", "Printing credits (50 pages)"],
    popular: true,
    accentColor: "indigo"
  },
  {
    id: 3,
    name: "Weekly Pass",
    icon: "CalendarDaysIcon",
    description: "Ideal for short-term projects and freelancers",
    price: 4500,
    duration: "per week",
    features: ["7 days unlimited access", "Reserved desk option", "All-day refreshments", "5 hours meeting room", "Locker facility", "Networking events"],
    popular: false,
    accentColor: "emerald"
  },
  {
    id: 4,
    name: "Monthly Membership",
    icon: "CalendarIcon",
    description: "Best value for regular co-workers",
    price: 12000,
    duration: "per month",
    features: ["24/7 access available", "Fixed dedicated desk", "Unlimited refreshments", "20 hours meeting room", "Personal locker", "Mail handling service"],
    popular: true,
    accentColor: "violet"
  },
  {
    id: 5,
    name: "Flex Pass",
    icon: "BoltIcon",
    description: "Flexible credits for on-demand usage",
    price: 5000,
    duration: "10 days/month",
    features: ["Use any 10 days/month", "Valid for 3 months", "Hot desk access", "WiFi & refreshments", "Meeting room credits", "Multi-location access"],
    popular: false,
    accentColor: "amber"
  },
  {
    id: 6,
    name: "Corporate Plan",
    icon: "BuildingOfficeIcon",
    description: "Customized solutions for teams",
    price: 8000,
    duration: "per seat/month",
    features: ["Minimum 5 seats", "Private cabin options", "Dedicated account manager", "Unlimited meeting rooms", "Invoicing & reporting", "Team collaboration tools"],
    popular: false,
    accentColor: "rose"
  }
];

const MembershipPackages = () => {
  return (
    <section className="relative overflow-hidden bg-slate-50 px-4 py-20 dark:bg-slate-950 sm:py-24">
      {/* Background Decorative Blobs */}
      <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-secondary/5 blur-3xl" />

      <div className="relative mx-auto max-w-8xl">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-primary shadow-sm ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
          >
            <Icon name="TicketIcon" size={16} className="text-primary" variant="solid" />
            <span>Pricing & Memberships</span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl"
          >
            Work your way, <span className="text-primary">pay your way.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400"
          >
            Whether you need a desk for an hour or a private office for a month, we have a plan designed for your productivity.
          </motion.p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {mockPackages.map((pkg, idx) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -8 }}
              className={`group relative flex flex-col justify-between rounded-3xl border p-8 transition-all duration-300 ${
                pkg.popular 
                ? 'border-primary bg-white shadow-2xl shadow-primary/10 ring-1 ring-primary dark:bg-slate-900' 
                : 'border-slate-200 bg-white/70 backdrop-blur-md hover:border-primary/50 dark:border-slate-800 dark:bg-slate-900/50'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-indigo-600 px-4 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg">
                  Recommended
                </div>
              )}

              <div>
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-${pkg.accentColor}-500/10 text-${pkg.accentColor}-600 dark:text-${pkg.accentColor}-400`}>
                  <Icon name={pkg.icon as any} size={28} variant="solid" />
                </div>

                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{pkg.name}</h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{pkg.description}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                    ₹{pkg.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-medium text-slate-500">{pkg.duration}</span>
                </div>

                <div className="my-8 h-px bg-slate-200 dark:bg-slate-800" />

                <ul className="space-y-4">
                  {pkg.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                      <Icon name="CheckCircleIcon" size={18} className="mt-0.5 shrink-0 text-emerald-500" variant="solid" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10">
                <Link
                  href="/pricing-plans"
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold transition-all ${
                    pkg.popular
                    ? 'bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/20'
                    : 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700'
                  }`}
                >
                  Choose Plan
                  <Icon name="ArrowRightIcon" size={16} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Support Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 rounded-3xl bg-slate-900 p-8 text-center text-white dark:bg-slate-800 sm:p-12"
        >
          <div className="mx-auto max-w-2xl">
            <h3 className="text-2xl font-bold sm:text-3xl">Need something custom?</h3>
            <p className="mt-4 text-slate-400">
              For teams of 20+ or specific infrastructure requirements, our enterprise experts can build a bespoke plan for you.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link 
                href="/contact-form"
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-bold text-white transition-all hover:scale-105"
              >
                Talk to Sales
                <Icon name="ChatBubbleLeftRightIcon" size={18} className="transition-transform group-hover:rotate-12" />
              </Link>
              <span className="text-sm text-slate-500">or call us at +91 1800-COWORK</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default MembershipPackages;