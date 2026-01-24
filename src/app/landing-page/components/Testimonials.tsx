'use client';

import { useState } from 'react';
import AppImage from '@/components/ui/AppImage';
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
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1f10a419e-1763296115132.png",
  alt: "Professional headshot of Indian woman with long black hair wearing blue blazer smiling at camera",
  rating: 5,
  review: "ThinkSync has completely transformed how I work. The spaces are modern, well-maintained, and the community is incredibly supportive. I've found my perfect workspace in Bangalore!",
  location: "Bangalore"
},
{
  id: 2,
  name: "Rahul Mehta",
  role: "Startup Founder",
  company: "TechVenture",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_19d0e6f0d-1763295389190.png",
  alt: "Professional portrait of young Indian man with short black hair in navy suit with confident smile",
  rating: 5,
  review: "As a startup founder, flexibility is crucial. ThinkSync's monthly membership gave us the perfect balance of professional space and cost-effectiveness. Highly recommend for growing teams!",
  location: "Mumbai"
},
{
  id: 3,
  name: "Anjali Reddy",
  role: "Content Writer",
  company: "Digital Media Co.",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_11b90529b-1763295185421.png",
  alt: "Casual portrait of Indian woman with glasses and brown hair in creative workspace setting",
  rating: 4,
  review: "The day pass option is perfect for my flexible schedule. Great WiFi, comfortable seating, and the complimentary coffee is a nice touch. The Hyderabad location is my go-to spot.",
  location: "Hyderabad"
},
{
  id: 4,
  name: "Vikram Singh",
  role: "Sales Manager",
  company: "Enterprise Solutions",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1fc071616-1763291954306.png",
  alt: "Professional business portrait of Indian man with beard wearing gray suit and tie",
  rating: 5,
  review: "The meeting rooms are excellent for client presentations. Professional ambiance, modern tech setup, and the booking process is seamless. ThinkSync has become our second office in Delhi.",
  location: "Delhi"
},
{
  id: 5,
  name: "Sneha Patel",
  role: "Marketing Consultant",
  company: "Brand Builders",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1d71d6fc6-1763295655575.png",
  alt: "Bright professional photo of Indian woman with shoulder-length black hair in white blouse smiling warmly",
  rating: 5,
  review: "I love the flexibility of the flex pass! I can work from different locations across the city depending on my client meetings. The amenities are top-notch and staff is always helpful.",
  location: "Pune"
},
{
  id: 6,
  name: "Arjun Kumar",
  role: "Software Developer",
  company: "CodeCraft",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1cf987635-1763295184563.png",
  alt: "Casual portrait of young Indian man with short hair wearing black t-shirt in tech office environment",
  rating: 4,
  review: "Great workspace for developers. Fast internet, quiet zones for focused work, and the 24/7 access is perfect for my late-night coding sessions. The Chennai location has everything I need.",
  location: "Chennai"
}];


const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrevious = () => {
    setActiveIndex((prev) => prev === 0 ? mockTestimonials.length - 1 : prev - 1);
  };

  const handleNext = () => {
    setActiveIndex((prev) => prev === mockTestimonials.length - 1 ? 0 : prev + 1);
  };

  const activeTestimonial = mockTestimonials[activeIndex];

  return (
    <section className="bg-gradient-to-b from-background to-secondary/5 px-4 py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 text-center sm:mb-12">
          <div className="mb-2 inline-flex items-center space-x-2 rounded-full bg-accent/10 px-3 py-1 sm:mb-3 sm:px-4 sm:py-1.5">
            <Icon name="ChatBubbleLeftRightIcon" size={14} className="text-accent sm:h-4 sm:w-4" variant="solid" />
            <span className="font-caption text-xs font-medium text-accent-foreground sm:text-sm">Testimonials</span>
          </div>
          <h2 className="mb-3 text-2xl font-bold text-foreground sm:mb-4 sm:text-3xl md:text-4xl">
            What Our Members Say
          </h2>
          <p className="mx-auto max-w-2xl px-4 font-body text-base text-muted-foreground sm:text-lg">
            Real experiences from professionals who've found their perfect workspace with ThinkSync
          </p>
        </div>

        {/* Main Testimonial Card */}
        <div className="mx-auto max-w-4xl">
          <div className="overflow-hidden rounded-2xl bg-card shadow-warm-xl">
            <div className="grid gap-6 p-6 sm:gap-8 sm:p-8 md:grid-cols-[auto,1fr] md:p-12">
              {/* Profile Image */}
              <div className="flex justify-center md:justify-start">
                <div className="relative h-24 w-24 overflow-hidden rounded-full ring-4 ring-primary/20 sm:h-32 sm:w-32">
                  <AppImage
                    src={activeTestimonial.image}
                    alt={activeTestimonial.alt}
                    className="h-full w-full object-cover" />

                </div>
              </div>

              {/* Content */}
              <div>
                {/* Rating */}
                <div className="mb-3 flex items-center justify-center space-x-1 sm:mb-4 md:justify-start">
                  {[...Array(5)].map((_, index) =>
                  <Icon
                    key={index}
                    name="StarIcon"
                    size={18}
                    className={`${index < activeTestimonial.rating ? 'text-accent' : 'text-muted'} sm:h-5 sm:w-5`}
                    variant="solid" />

                  )}
                </div>

                {/* Review */}
                <blockquote className="mb-4 text-center font-body text-base leading-relaxed text-foreground sm:mb-6 sm:text-lg md:text-left md:text-xl">
                  "{activeTestimonial.review}"
                </blockquote>

                {/* Author Info */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-4 sm:flex-row sm:pt-6 md:items-center">
                  <div className="text-center md:text-left">
                    <div className="mb-0.5 font-heading text-lg font-semibold text-foreground sm:mb-1 sm:text-xl">
                      {activeTestimonial.name}
                    </div>
                    <div className="font-caption text-xs text-muted-foreground sm:text-sm">
                      {activeTestimonial.role} at {activeTestimonial.company}
                    </div>
                    <div className="mt-1 flex items-center justify-center space-x-1 text-muted-foreground md:justify-start">
                      <Icon name="MapPinIcon" size={12} className="sm:h-3.5 sm:w-3.5" />
                      <span className="font-caption text-xs">{activeTestimonial.location}</span>
                    </div>
                  </div>

                  {/* Navigation */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handlePrevious}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-smooth hover:bg-primary hover:text-primary-foreground focus:outline-none focus:ring-3 focus:ring-ring sm:h-10 sm:w-10"
                      aria-label="Previous testimonial">

                      <Icon name="ChevronLeftIcon" size={18} className="sm:h-5 sm:w-5" />
                    </button>
                    <button
                      onClick={handleNext}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-smooth hover:bg-primary hover:text-primary-foreground focus:outline-none focus:ring-3 focus:ring-ring sm:h-10 sm:w-10"
                      aria-label="Next testimonial">

                      <Icon name="ChevronRightIcon" size={18} className="sm:h-5 sm:w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="mt-6 flex items-center justify-center space-x-2 sm:mt-8">
            {mockTestimonials.map((_, index) =>
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`h-1.5 rounded-full transition-smooth sm:h-2 ${
              index === activeIndex ? 'w-6 bg-primary sm:w-8' : 'w-1.5 bg-muted sm:w-2'}`
              }
              aria-label={`Go to testimonial ${index + 1}`} />

            )}
          </div>
        </div>

        {/* Additional Testimonials Grid */}
        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockTestimonials.filter((_, index) => index !== activeIndex).slice(0, 3).map((testimonial) =>
          <div
            key={testimonial.id}
            className="group cursor-pointer rounded-xl bg-card p-6 shadow-warm-md transition-smooth hover:shadow-warm-lg"
            onClick={() => setActiveIndex(mockTestimonials.findIndex((t) => t.id === testimonial.id))}>

              <div className="mb-4 flex items-center space-x-4">
                <div className="h-12 w-12 overflow-hidden rounded-full">
                  <AppImage
                  src={testimonial.image}
                  alt={testimonial.alt}
                  className="h-full w-full object-cover" />

                </div>
                <div className="flex-1">
                  <div className="font-heading text-base font-semibold text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="font-caption text-xs text-muted-foreground">
                    {testimonial.role}
                  </div>
                </div>
              </div>
              <div className="mb-3 flex items-center space-x-1">
                {[...Array(5)].map((_, index) =>
              <Icon
                key={index}
                name="StarIcon"
                size={14}
                className={index < testimonial.rating ? 'text-accent' : 'text-muted'}
                variant="solid" />

              )}
              </div>
              <p className="line-clamp-3 font-body text-sm text-muted-foreground">
                "{testimonial.review}"
              </p>
            </div>
          )}
        </div>
      </div>
    </section>);

};

export default Testimonials;