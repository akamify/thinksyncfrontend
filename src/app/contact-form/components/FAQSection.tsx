'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  {
    category: 'Bookings',
    question: 'How do I book a workspace?',
    answer: "Browse available spaces on our listings page, select your preferred location and time slot, and complete the booking through our secure checkout process. You'll receive instant confirmation via email and SMS."
  },
  {
    category: 'Bookings',
    question: 'Can I cancel or modify my booking?',
    answer: 'Yes, you can cancel or modify bookings up to 24 hours before your scheduled time. Full refunds are provided for cancellations made within this window.'
  },
  {
    category: 'Memberships',
    question: 'What membership plans do you offer?',
    answer: 'We offer flexible plans including Hourly Pass, Day Pass, Weekly Pass, Monthly Memberships, Flex Passes, and Corporate Plans.'
  },
  {
    category: 'Memberships',
    question: 'Do membership plans include GST?',
    answer: 'All prices displayed are exclusive of GST. An 18% GST will be added to your final invoice as per Indian tax regulations.'
  },
  {
    category: 'Technical',
    question: 'What amenities are included?',
    answer: 'Standard amenities include high-speed WiFi, power backup, air conditioning, printing facilities, and complimentary beverages.'
  },
  {
    category: 'Account',
    question: 'Can I list my space on ThinkSync?',
    answer: 'Yes! We welcome space owners to list their properties. Select "Space Listing Request" in the inquiry form above to start.'
  }
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(faqData.map(faq => faq.category)))];

  const filteredFAQs = selectedCategory === 'All' 
    ? faqData 
    : faqData.filter(faq => faq.category === selectedCategory);

  return (
    <div className="space-y-10">
      {/* --- Header --- */}
      <div className="text-center lg:text-left">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">
          Got <span className="text-indigo-600">Questions?</span>
        </h2>
        <p className="mt-2 text-sm font-bold uppercase tracking-widest text-slate-400">
          Everything you need to know about ThinkSync
        </p>
      </div>

      {/* --- Capsule Category Filter --- */}
      <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => { setSelectedCategory(category); setOpenIndex(null); }}
            className={`rounded-full px-6 py-2 text-xs font-black uppercase tracking-widest transition-all duration-300 ${
              selectedCategory === category
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white text-slate-400 hover:bg-slate-50 ring-1 ring-slate-100'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* --- Glass FAQ List --- */}
      <div className="grid gap-4">
        {filteredFAQs.map((faq, index) => (
          <div
            key={index}
            className={`group overflow-hidden rounded-[2rem] border transition-all duration-500 ${
              openIndex === index 
                ? 'border-indigo-100 bg-white shadow-xl' 
                : 'border-white/40 bg-white/40 backdrop-blur-md hover:bg-white/60 hover:border-slate-200'
            }`}
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="flex w-full items-center justify-between p-6 text-left"
            >
              <div className="flex-1 pr-6">
                <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
                   openIndex === index ? 'text-indigo-600' : 'text-slate-400'
                }`}>
                  {faq.category}
                </span>
                <h3 className={`mt-1 text-base font-bold transition-colors ${
                   openIndex === index ? 'text-slate-900' : 'text-slate-600'
                }`}>
                  {faq.question}
                </h3>
              </div>
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                openIndex === index ? 'bg-indigo-600 text-white rotate-180' : 'bg-slate-100 text-slate-400'
              }`}>
                <Icon name="ChevronDownIcon" size={16} strokeWidth={3} />
              </div>
            </button>
            
            <div className={`grid transition-all duration-500 ease-in-out ${
              openIndex === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}>
              <div className="overflow-hidden">
                <div className="border-t border-slate-50 p-6 pt-0">
                  <p className="text-sm leading-relaxed text-slate-500">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- Help Desk CTA --- */}
      <div className="relative mt-16 overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 text-center md:p-12">
        {/* Background Gradients */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
        
        <div className="relative flex flex-col items-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-white backdrop-blur-xl ring-1 ring-white/20">
            <Icon name="QuestionMarkCircleIcon" size={32} variant="solid" />
          </div>
          <h3 className="text-2xl font-black tracking-tight text-white">
            Still Have Questions?
          </h3>
          <p className="mt-3 max-w-sm text-sm font-medium text-slate-400">
            Our support experts are ready to help you navigate your journey.
          </p>
          <a
            href="mailto:support@thinksync.in"
            className="group mt-8 flex items-center gap-3 rounded-2xl bg-indigo-600 px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-indigo-500/20 transition-all hover:bg-indigo-500 hover:-translate-y-1 active:scale-95"
          >
            <Icon name="EnvelopeIcon" size={16} variant="solid" />
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAQSection;