'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface Partner {
  id: number;
  name: string;
  logo: string;
  alt: string;
}

const mockPartners: Partner[] = [
  { id: 1, name: "TechCorp India", logo: "/ourpartner/image1.png", alt: "TechCorp India logo" },
  { id: 2, name: "StartupHub", logo: "/ourpartner/image2.png", alt: "StartupHub logo" },
  { id: 3, name: "InnovateLabs", logo: "/ourpartner/image3.png", alt: "InnovateLabs logo" },
  { id: 4, name: "Digital Ventures", logo: "/ourpartner/image4.png", alt: "Digital Ventures logo" },
  { id: 5, name: "CloudSpace", logo: "/ourpartner/image5.png", alt: "CloudSpace logo" },
  { id: 6, name: "FutureWork", logo: "/ourpartner/image6.png", alt: "FutureWork logo" },
  { id: 7, name: "SmartOffice", logo: "/ourpartner/image7.png", alt: "SmartOffice logo" },
  { id: 8, name: "WorkHub Pro", logo: "/ourpartner/image8.png", alt: "WorkHub Pro logo" }
];

const PartnersCarousel = () => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) return null;

  // Duplicate list for seamless infinite scroll
  const duplicatedPartners = [...mockPartners, ...mockPartners, ...mockPartners];

  return (
    <section className="relative overflow-hidden bg-white py-16 dark:bg-slate-950 sm:py-24">
      {/* Background Accent */}
      <div className="absolute top-0 left-1/2 -z-10 h-[400px] w-full -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_0%,rgba(var(--primary-rgb),0.05)_0%,transparent_100%)]" />

      <div className="mx-auto max-w-7xl px-4">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-xs font-bold uppercase tracking-[0.2em] text-primary"
          >
            Our Network
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl"
          >
            Built for the <span className="text-primary text-gradient">Best.</span>
          </motion.h2>
        </div>

        {/* Carousel Container */}
        <div className="relative mt-10">
          {/* Gradient Fades for a "Slick" Look */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-white via-white/40 to-transparent dark:from-slate-950 md:w-48" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-white via-white/40 to-transparent dark:from-slate-950 md:w-48" />

          {/* Framer Motion Marquee */}
          <div className="flex overflow-hidden py-10">
            <motion.div
              className="flex space-x-8 sm:space-x-12"
              animate={{
                x: [0, -1920], // Adjust based on content width
              }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 30,
                  ease: "linear",
                },
              }}
            >
              {duplicatedPartners.map((partner, idx) => (
                <div
                  key={`${partner.id}-${idx}`}
                  className="flex h-24 w-40 shrink-0 items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 transition-transform duration-300 hover:scale-105"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-xl">
                    <Image
                      width={100}
                      height={100}
                      src={partner.logo}
                      alt={partner.alt}
                      className="h-full w-full object-cover brightness-100"
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Premium Stats Grid */}
        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-8">
          {[
            { label: "Trusted Partners", value: "200+", icon: "BuildingOfficeIcon" },
            { label: "Daily Members", value: "50,000+", icon: "UsersIcon" },
            { label: "Community Rating", value: "4.9/5", icon: "StarIcon" }
          ].map((stat, i) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              key={stat.label}
              className="group rounded-3xl border border-slate-100 bg-slate-50/50 p-8 text-center transition-all hover:bg-white  dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
            >
              <div className="text-3xl font-black text-slate-900 dark:text-white sm:text-4xl">
                {stat.value}
              </div>
              <div className="mt-2 text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersCarousel;