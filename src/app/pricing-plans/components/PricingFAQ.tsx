'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface FAQItem {
  question: string;
  answer: string;
}

interface PricingFAQProps {
  faqs: FAQItem[];
}

const PricingFAQ = ({ faqs }: PricingFAQProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-20">
      {/* --- Section Header --- */}
      <div className="mb-16 text-center">
        <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
          Got <span className="text-indigo-600">Questions?</span>
        </h2>
        <div className="mx-auto mt-4 h-1.5 w-20 rounded-full bg-indigo-100" />
        <p className="mt-6 text-base text-slate-500 lg:text-lg">
          Transparent answers for a transparent pricing model.
        </p>
      </div>

      {/* --- FAQ Accordion --- */}
      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                isOpen 
                ? 'border-indigo-200 bg-indigo-50/30 shadow-sm' 
                : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-md'
              }`}
            >
              {/* Highlight bar for open state */}
              <div className={`absolute left-0 top-0 h-full w-1.5 bg-indigo-600 transition-transform duration-300 ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
              }`} />

              <button
                type="button"
                onClick={() => toggleFAQ(index)}
                className="flex w-full items-center justify-between px-6 py-5 text-left md:px-8 md:py-6"
              >
                <span className={`pr-6 text-base font-bold transition-colors md:text-lg ${
                  isOpen ? 'text-indigo-900' : 'text-slate-700 group-hover:text-slate-900'
                }`}>
                  {faq.question}
                </span>
                
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  isOpen ? 'bg-indigo-600 text-white rotate-180' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'
                }`}>
                  <Icon name="ChevronDownIcon" size={18} strokeWidth={3} />
                </div>
              </button>

              <div className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}>
                <div className="overflow-hidden">
                  <div className="px-6 pb-6 pt-0 md:px-8 md:pb-8">
                    <p className="text-sm leading-relaxed text-slate-600 md:text-base">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* --- Contact / Support Card --- */}
      <div className="mt-12 overflow-hidden rounded-[2rem] bg-slate-900 p-8 text-center text-white shadow-2xl sm:p-12">
        <div className="relative isolate">
          {/* Subtle Glow Background */}
          <div className="absolute left-1/2 top-1/2 -z-10 h-32 w-32 -translate-x-1/2 -translate-y-1/2 bg-indigo-500/20 blur-[60px]" />
          
          <h3 className="text-xl font-bold md:text-2xl">Still need clarity?</h3>
          <p className="mt-2 text-sm text-slate-400 md:text-base">
            Can't find what you're looking for? Our experts are online.
          </p>
          
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-sm font-bold transition-all hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] active:scale-95 sm:w-auto">
              <Icon name="ChatBubbleLeftRightIcon" size={18} />
              Contact Support
            </button>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-8 py-3.5 text-sm font-bold text-white ring-1 ring-white/10 transition-all hover:bg-white/10 sm:w-auto">
              <Icon name="DocumentTextIcon" size={18} />
              Documentation
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingFAQ;