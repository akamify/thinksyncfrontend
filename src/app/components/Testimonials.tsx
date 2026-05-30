"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Icon from "@/components/ui/AppIcon";
import { getMarketplaceContent } from "@/lib/marketplaceContent";

interface Testimonial {
  _id?: string;
  id?: number;
  title?: string;
  personName?: string;
  role?: string;
  company?: string;
  location?: string;
  rating?: number;
  content?: string;
  excerpt?: string;
  image?: { url?: string; alt?: string };
}

const fallbackTestimonials: Testimonial[] = [
  {
    id: 1,
    personName: "Priya Sharma",
    role: "Founder",
    company: "Studio North",
    location: "Bengaluru",
    rating: 5,
    content: "ThinkSync helped us compare locations, shortlist offices, and book visits without losing a week to back-and-forth calls.",
    image: { url: "/testimonialsImg/image1.png", alt: "Priya Sharma" },
  },
  {
    id: 2,
    personName: "Rahul Mehta",
    role: "Operations Lead",
    company: "Vector Labs",
    location: "Mumbai",
    rating: 5,
    content: "The marketplace made private office discovery cleaner. We had pricing, location fit, and consultant support in one flow.",
    image: { url: "/testimonialsImg/image2.png", alt: "Rahul Mehta" },
  },
  {
    id: 3,
    personName: "Anjali Reddy",
    role: "Consultant",
    company: "Independent",
    location: "Hyderabad",
    rating: 4,
    content: "Short-term meeting rooms and team plans are easy to compare. The saved-space flow is especially useful for clients.",
    image: { url: "/testimonialsImg/image3.png", alt: "Anjali Reddy" },
  },
];

function getName(item: Testimonial) {
  return item.personName || item.title || "Workspace customer";
}

function getImage(item: Testimonial) {
  return item.image?.url || "/testimonialsImg/image1.png";
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(fallbackTestimonials);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let mounted = true;

    getMarketplaceContent("testimonials", { limit: 10 })
      .then(({ items }) => {
        if (mounted && items?.length) setTestimonials(items);
      })
      .catch(() => {
        if (mounted) setTestimonials(fallbackTestimonials);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (activeIndex > testimonials.length - 1) setActiveIndex(0);
  }, [activeIndex, testimonials.length]);

  const active = testimonials[activeIndex] || testimonials[0];
  if (!active) return null;

  return (
    <section className="bg-white px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
            Customer stories
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Workspace decisions made with more confidence.
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div
            key={active._id || active.id || getName(active)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white sm:p-8"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden rounded-2xl bg-slate-800">
                <img
                  src={getImage(active)}
                  alt={active.image?.alt || getName(active)}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-xl font-black">{getName(active)}</h3>
                <p className="mt-1 text-sm text-slate-300">
                  {[active.role, active.company].filter(Boolean).join(", ")}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
                  {active.location}
                </p>
              </div>
            </div>

            <blockquote className="mt-8 text-xl font-semibold leading-relaxed sm:text-2xl">
              "{active.content || active.excerpt}"
            </blockquote>

            <div className="mt-6 flex gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Icon
                  key={index}
                  name="StarIcon"
                  size={18}
                  variant="solid"
                  className={index < Number(active.rating || 5) ? "text-amber-400" : "text-slate-700"}
                />
              ))}
            </div>
          </motion.div>

          <div className="grid gap-3">
            {testimonials.map((testimonial, index) => (
              <button
                key={testimonial._id || testimonial.id || getName(testimonial)}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`rounded-2xl border p-5 text-left transition ${
                  index === activeIndex
                    ? "border-indigo-300 bg-indigo-50"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-black text-slate-950">{getName(testimonial)}</h4>
                    <p className="mt-1 text-sm text-slate-500">
                      {[testimonial.role, testimonial.company, testimonial.location].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">
                    <Icon name="StarIcon" size={13} variant="solid" />
                    {Number(testimonial.rating || 5).toFixed(1)}
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                  {testimonial.content || testimonial.excerpt}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
