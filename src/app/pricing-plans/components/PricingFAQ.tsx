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
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <h2 className="mb-4 font-heading text-3xl font-semibold text-foreground lg:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="font-body text-base text-muted-foreground lg:text-lg">
          Everything you need to know about our pricing and membership plans
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg bg-card shadow-warm-sm transition-smooth hover:shadow-warm-md"
          >
            <button
              type="button"
              onClick={() => toggleFAQ(index)}
              className="flex w-full items-center justify-between p-6 text-left transition-smooth hover:bg-muted/50"
            >
              <span className="flex-1 pr-4 font-heading text-base font-semibold text-foreground lg:text-lg">
                {faq.question}
              </span>
              <Icon
                name={openIndex === index ? 'ChevronUpIcon' : 'ChevronDownIcon'}
                size={20}
                className="text-muted-foreground transition-smooth"
              />
            </button>
            {openIndex === index && (
              <div className="border-t border-border px-6 pb-6 pt-4">
                <p className="font-body text-sm leading-relaxed text-muted-foreground lg:text-base">
                  {faq.answer}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg bg-muted/50 p-6 text-center">
        <p className="mb-4 font-body text-sm text-muted-foreground">
          Still have questions? Our support team is here to help.
        </p>
        <button
          type="button"
          className="inline-flex items-center space-x-2 rounded-lg bg-primary px-6 py-3 font-body text-sm font-medium text-primary-foreground shadow-warm-sm transition-smooth hover:scale-[0.97] hover:shadow-warm-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 active:scale-95"
        >
          <Icon name="ChatBubbleLeftRightIcon" size={18} />
          <span>Contact Support</span>
        </button>
      </div>
    </div>
  );
};

export default PricingFAQ;