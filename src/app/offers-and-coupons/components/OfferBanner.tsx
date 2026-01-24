'use client';

import { useState, useEffect } from 'react';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface OfferBannerProps {
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  image: string;
  alt: string;
  ctaText: string;
  ctaLink: string;
}

export default function OfferBanner({
  title,
  description,
  discount,
  validUntil,
  image,
  alt,
  ctaText,
  ctaLink,
}: OfferBannerProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    return (
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-primary/80 p-8 shadow-warm-xl lg:p-12">
        <div className="relative z-10 grid gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col justify-center space-y-4">
            <div className="inline-flex w-fit items-center space-x-2 rounded-full bg-accent px-4 py-2">
              <Icon name="SparklesIcon" size={20} className="text-accent-foreground" variant="solid" />
              <span className="font-caption text-sm font-medium text-accent-foreground">{discount}</span>
            </div>
            <h2 className="font-heading text-3xl font-semibold text-primary-foreground lg:text-4xl">
              {title}
            </h2>
            <p className="font-body text-base text-primary-foreground/90 lg:text-lg">
              {description}
            </p>
            <div className="flex items-center space-x-2 text-primary-foreground/80">
              <Icon name="ClockIcon" size={18} />
              <span className="font-caption text-sm">Valid until {validUntil}</span>
            </div>
          </div>
          <div className="relative h-64 overflow-hidden rounded-lg lg:h-auto">
            <AppImage
              src={image}
              alt={alt}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-primary/80 p-8 shadow-warm-xl lg:p-12">
      <div className="relative z-10 grid gap-6 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col justify-center space-y-4">
          <div className="inline-flex w-fit items-center space-x-2 rounded-full bg-accent px-4 py-2">
            <Icon name="SparklesIcon" size={20} className="text-accent-foreground" variant="solid" />
            <span className="font-caption text-sm font-medium text-accent-foreground">{discount}</span>
          </div>
          <h2 className="font-heading text-3xl font-semibold text-primary-foreground lg:text-4xl">
            {title}
          </h2>
          <p className="font-body text-base text-primary-foreground/90 lg:text-lg">
            {description}
          </p>
          <div className="flex items-center space-x-2 text-primary-foreground/80">
            <Icon name="ClockIcon" size={18} />
            <span className="font-caption text-sm">Valid until {validUntil}</span>
          </div>
          <div className="pt-2">
            <a
              href={ctaLink}
              className="inline-flex items-center space-x-2 rounded-lg bg-accent px-6 py-3 font-body text-base font-medium text-accent-foreground shadow-warm-md transition-smooth hover:scale-[0.97] hover:shadow-warm-lg"
            >
              <span>{ctaText}</span>
              <Icon name="ArrowRightIcon" size={18} />
            </a>
          </div>
        </div>
        <div className="relative h-64 overflow-hidden rounded-lg lg:h-auto">
          <AppImage
            src={image}
            alt={alt}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}