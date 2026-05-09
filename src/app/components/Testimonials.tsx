'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  image: string;
  alt: string;
  rating: number;
  review: string;
  location: string;
}

const mockTestimonials: Testimonial[] = [
  {
    id: 1,
    name: "Priya Sharma",
    role: "Freelance Designer",
    company: "Independent",
    image: "/testimonialsImg/image1.png",
    alt: "Priya Sharma",
    rating: 5,
    review: "ThinkSync has completely transformed how I work. The spaces are modern, well-maintained, and the community is incredibly supportive. I've found my perfect workspace in Bangalore!",
    location: "Bangalore"
  },
  {
    id: 2,
    name: "Rahul Mehta",
    role: "Startup Founder",
    company: "TechVenture",
    image: "/testimonialsImg/image2.png",
    alt: "Rahul Mehta",
    rating: 5,
    review: "As a startup founder, flexibility is crucial. ThinkSync's monthly membership gave us the perfect balance of professional space and cost-effectiveness. Highly recommend for growing teams!",
    location: "Mumbai"
  },
  {
    id: 3,
    name: "Anjali Reddy",
    role: "Content Writer",
    company: "Digital Media Co.",
    image: "/testimonialsImg/image3.png",
    alt: "Anjali Reddy",
    rating: 4,
    review: "The day pass option is perfect for my flexible schedule. Great WiFi, comfortable seating, and the complimentary coffee is a nice touch. The Hyderabad location is my go-to spot.",
    location: "Hyderabad"
  },
  {
    id: 4,
    name: "Vikram Singh",
    role: "Sales Manager",
    company: "Enterprise Solutions",
    image: "/testimonialsImg/image4.png",
    alt: "Vikram Singh",
    rating: 5,
    review: "The meeting rooms are excellent for client presentations. Professional ambiance, modern tech setup, and the booking process is seamless. ThinkSync has become our second office in Delhi.",
    location: "Delhi"
  },
  {
    id: 5,
    name: "Sneha Patel",
    role: "Marketing Consultant",
    company: "Brand Builders",
    image: "/testimonialsImg/image5.png",
    alt: "Sneha Patel",
    rating: 5,
    review: "I love the flexibility of the flex pass! I can work from different locations across the city depending on my client meetings. The amenities are top-notch and staff is always helpful.",
    location: "Pune"
  },
  {
    id: 6,
    name: "Arjun Kumar",
    role: "Software Developer",
    company: "CodeCraft",
    image: "/testimonialsImg/image6.png",
    alt: "Arjun Kumar",
    rating: 4,
    review: "Great workspace for developers. Fast internet, quiet zones for focused work, and the 24/7 access is perfect for my late-night coding sessions. The Chennai location has everything I need.",
    location: "Chennai"
  }
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrevious = () => {
    setActiveIndex((prev) => (prev === 0 ? mockTestimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === mockTestimonials.length - 1 ? 0 : prev + 1));
  };

  const active = mockTestimonials[activeIndex];

  return (
    <section className="relative overflow-hidden bg-white py-20 dark:bg-slate-950 sm:py-32">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 -z-10 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 -z-10 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />

      <div className="mx-auto max-w-8xl px-4">
        {/* Header */}
        <div className="mb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary"
          >
            <Icon name="ChatBubbleLeftRightIcon" size={14} variant="solid" />
            Member Stories
          </motion.div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Trusted by the <span className="text-primary">ThinkSync</span> Community
          </h2>
        </div>

        {/* Featured Testimonial Hero */}
        <div className="relative mx-auto max-w-5xl">
          {/* Big Quote Mark Ornament */}
          <div className="absolute -top-12 -left-8 hidden text-[12rem] font-black text-slate-100 dark:text-slate-900 lg:block select-none pointer-events-none">
            “
          </div>

          <div className="relative overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-md ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-12 md:p-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="grid gap-12 lg:grid-cols-[auto,1fr]"
              >
                {/* Image Section */}
                <div className="flex flex-col items-center gap-6">
                  <div className="relative">
                    <div className="absolute -inset-4 rounded-full border border-dashed border-primary/30 animate-spin-slow" />
                    <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-white shadow-xl dark:border-slate-800">
                      <img 
                        src={active.image} 
                        alt={active.alt} 
                        className="h-full w-full object-cover" 
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Icon 
                        key={i} 
                        name="StarIcon" 
                        size={20} 
                        variant="solid" 
                        className={i < active.rating ? 'text-yellow-400' : 'text-slate-200'} 
                      />
                    ))}
                  </div>
                </div>

                {/* Content Section */}
                <div className="flex flex-col justify-center">
                  <blockquote className="text-xl font-medium leading-relaxed text-slate-800 dark:text-slate-200 sm:text-2xl md:text-3xl">
                    "{active.review}"
                  </blockquote>
                  
                  <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
                    <div>
                      <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{active.name}</h4>
                      <p className="text-slate-500">{active.role} at <span className="text-primary font-semibold">{active.company}</span></p>
                      <div className="mt-2 flex items-center gap-1 text-xs font-bold uppercase tracking-tighter text-slate-400">
                        <Icon name="MapPinIcon" size={14} />
                        {active.location}
                      </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex gap-4">
                      <button
                        onClick={handlePrevious}
                        className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-900 transition-all hover:bg-primary hover:text-white dark:bg-slate-800 dark:text-white"
                      >
                        <Icon name="ChevronLeftIcon" size={24} />
                      </button>
                      <button
                        onClick={handleNext}
                        className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-900 transition-all hover:bg-primary hover:text-white dark:bg-slate-800 dark:text-white"
                      >
                        <Icon name="ChevronRightIcon" size={24} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Small Discovery Cards Grid */}
        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockTestimonials.filter((_, i) => i !== activeIndex).slice(0, 3).map((t, idx) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -8 }}
              onClick={() => setActiveIndex(mockTestimonials.findIndex(item => item.id === t.id))}
              className="group cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-6 flex items-center gap-4">
                <div className="h-14 w-14 overflow-hidden rounded-2xl">
                  <img src={t.image} alt={t.alt} className="h-full w-full object-cover" />
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 dark:text-white">{t.name}</h5>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
              <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 italic">
                "{t.review}"
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-4 dark:border-slate-800">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Icon key={i} name="StarIcon" size={12} variant="solid" className={i < t.rating ? 'text-yellow-400' : 'text-slate-100'} />
                  ))}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Read Full
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
        .text-gradient {
          background: linear-gradient(to right, var(--primary), #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>
    </section>
  );
};

export default Testimonials;