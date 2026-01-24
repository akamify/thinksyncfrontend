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
    answer: 'Browse available spaces on our listings page, select your preferred location and time slot, and complete the booking through our secure checkout process. You\'ll receive instant confirmation via email and SMS.'
  },
  {
    category: 'Bookings',
    question: 'Can I cancel or modify my booking?',
    answer: 'Yes, you can cancel or modify bookings up to 24 hours before your scheduled time. Full refunds are provided for cancellations made within this window. For modifications within 24 hours, please contact our support team.'
  },
  {
    category: 'Memberships',
    question: 'What membership plans do you offer?',
    answer: 'We offer flexible plans including Hourly Pass, Day Pass, Weekly Pass, Monthly Memberships, Flex Passes, and Corporate Plans. Each plan provides different benefits and pricing structures to suit various needs.'
  },
  {
    category: 'Memberships',
    question: 'Do membership plans include GST?',
    answer: 'All prices displayed are exclusive of GST. An 18% GST will be added to your final invoice as per Indian tax regulations. Corporate clients can claim GST input credit.'
  },
  {
    category: 'Technical',
    question: 'What amenities are included?',
    answer: 'Standard amenities include high-speed WiFi, power backup, air conditioning, printing facilities, complimentary beverages, and meeting rooms. Premium locations may offer additional facilities like parking, cafeteria, and event spaces.'
  },
  {
    category: 'Technical',
    question: 'Is there parking available?',
    answer: 'Most of our locations offer dedicated parking spaces. Availability and charges vary by location. Check the specific listing details or contact the space directly for parking information.'
  },
  {
    category: 'Account',
    question: 'How do I reset my password?',
    answer: 'Click on "Forgot Password" on the login page, enter your registered email address, and follow the instructions sent to your email to reset your password securely.'
  },
  {
    category: 'Account',
    question: 'Can I list my space on ThinkSync?',
    answer: 'Yes! We welcome space owners to list their properties. Select "Space Listing Request" in the inquiry form above, and our partnership team will guide you through the onboarding process.'
  }
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(faqData.map(faq => faq.category)))];

  const filteredFAQs = selectedCategory === 'All' 
    ? faqData 
    : faqData.filter(faq => faq.category === selectedCategory);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 font-heading text-2xl font-semibold text-foreground">
          Frequently Asked Questions
        </h2>
        <p className="font-body text-base text-muted-foreground">
          Find quick answers to common questions about our services.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`rounded-lg px-4 py-2 font-caption text-sm font-medium transition-smooth ${
              selectedCategory === category
                ? 'bg-primary text-primary-foreground shadow-warm-sm'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* FAQ List */}
      <div className="space-y-3">
        {filteredFAQs.map((faq, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-border bg-card shadow-warm-sm transition-smooth hover:shadow-warm-md"
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="flex w-full items-center justify-between p-5 text-left transition-smooth hover:bg-muted/50"
            >
              <div className="flex-1 pr-4">
                <span className="mb-1 inline-block rounded bg-primary/10 px-2 py-0.5 font-caption text-xs font-medium text-primary">
                  {faq.category}
                </span>
                <h3 className="font-body text-base font-medium text-foreground">
                  {faq.question}
                </h3>
              </div>
              <Icon
                name="ChevronDownIcon"
                size={20}
                className={`flex-shrink-0 text-muted-foreground transition-smooth ${
                  openIndex === index ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openIndex === index && (
              <div className="border-t border-border bg-muted/30 px-5 py-4">
                <p className="font-body text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Still Have Questions */}
      <div className="rounded-xl border border-border bg-gradient-to-br from-primary/5 to-accent/5 p-6 text-center">
        <Icon
          name="QuestionMarkCircleIcon"
          size={48}
          className="mx-auto mb-3 text-primary"
        />
        <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">
          Still Have Questions?
        </h3>
        <p className="mb-4 font-body text-sm text-muted-foreground">
          Can't find what you're looking for? Our support team is here to help.
        </p>
        <a
          href="mailto:support@thinksync.in"
          className="inline-flex items-center space-x-2 rounded-lg bg-primary px-6 py-2.5 font-body text-sm font-medium text-primary-foreground shadow-warm-sm transition-smooth hover:scale-[0.98] hover:shadow-warm-md"
        >
          <Icon name="EnvelopeIcon" size={18} />
          <span>Contact Support</span>
        </a>
      </div>
    </div>
  );
};

export default FAQSection;