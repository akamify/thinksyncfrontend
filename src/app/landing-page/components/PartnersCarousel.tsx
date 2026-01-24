'use client';

import { useEffect, useState } from 'react';
import AppImage from '@/components/ui/AppImage';

interface Partner {
  id: number;
  name: string;
  logo: string;
  alt: string;
}

const mockPartners: Partner[] = [
{
  id: 1,
  name: "TechCorp India",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_1b96976a9-1766511511256.png",
  alt: "TechCorp India logo with blue and white corporate branding"
},
{
  id: 2,
  name: "StartupHub",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_151c44201-1767113671585.png",
  alt: "StartupHub logo featuring modern geometric design in orange and black"
},
{
  id: 3,
  name: "InnovateLabs",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_1ed241841-1766570157171.png",
  alt: "InnovateLabs logo with minimalist lightbulb icon in green"
},
{
  id: 4,
  name: "Digital Ventures",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_1cc508f55-1766480139199.png",
  alt: "Digital Ventures logo with abstract digital network pattern in purple"
},
{
  id: 5,
  name: "CloudSpace",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_171e398d3-1766808567611.png",
  alt: "CloudSpace logo featuring cloud computing symbol in sky blue"
},
{
  id: 6,
  name: "FutureWork",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_1933e3b26-1766569661431.png",
  alt: "FutureWork logo with forward-facing arrow design in red and gray"
},
{
  id: 7,
  name: "SmartOffice",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_1c1656010-1769192018223.png",
  alt: "SmartOffice logo with modern building silhouette in teal"
},
{
  id: 8,
  name: "WorkHub Pro",
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_11f87e2aa-1769192017271.png",
  alt: "WorkHub Pro logo featuring interconnected nodes in navy blue"
}];


const PartnersCarousel = () => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    return (
      <section className="bg-muted/30 px-4 py-12 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <h2 className="mb-3 font-heading text-2xl font-semibold text-foreground md:text-3xl">
              Trusted by Leading Companies
            </h2>
            <p className="font-body text-muted-foreground">
              Join thousands of businesses that trust ThinkSync for their workspace needs
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-8">
            {mockPartners.map((partner) =>
            <div
              key={partner.id}
              className="flex items-center justify-center rounded-lg bg-card p-4 shadow-warm-sm">

                <div className="h-12 w-full overflow-hidden rounded">
                  <AppImage
                  src={partner.logo}
                  alt={partner.alt}
                  className="h-full w-full object-contain opacity-60 grayscale" />

                </div>
              </div>
            )}
          </div>
        </div>
      </section>);

  }

  return (
    <section className="bg-muted/30 px-4 py-10 sm:py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-6 text-center sm:mb-8">
          <h2 className="mb-2 font-heading text-xl font-semibold text-foreground sm:mb-3 sm:text-2xl md:text-3xl">
            Trusted by Leading Companies
          </h2>
          <p className="font-body text-sm text-muted-foreground sm:text-base">
            Join thousands of businesses that trust ThinkSync for their workspace needs
          </p>
        </div>

        {/* Carousel Container */}
        <div className="relative overflow-hidden">
          <div className="flex animate-scroll space-x-6">
            {/* First Set */}
            {mockPartners.map((partner) =>
            <div
              key={`first-${partner.id}`}
              className="flex-shrink-0 rounded-lg bg-card p-6 shadow-warm-sm transition-smooth hover:shadow-warm-md"
              style={{ width: '160px' }}>

                <div className="h-16 w-full overflow-hidden rounded">
                  <AppImage
                  src={partner.logo}
                  alt={partner.alt}
                  className="h-full w-full object-contain opacity-60 grayscale transition-smooth hover:opacity-100 hover:grayscale-0" />

                </div>
              </div>
            )}
            {/* Duplicate Set for Seamless Loop */}
            {mockPartners.map((partner) =>
            <div
              key={`second-${partner.id}`}
              className="flex-shrink-0 rounded-lg bg-card p-6 shadow-warm-sm transition-smooth hover:shadow-warm-md"
              style={{ width: '160px' }}>

                <div className="h-16 w-full overflow-hidden rounded">
                  <AppImage
                  src={partner.logo}
                  alt={partner.alt}
                  className="h-full w-full object-contain opacity-60 grayscale transition-smooth hover:opacity-100 hover:grayscale-0" />

                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 text-center sm:mt-12 sm:gap-6 sm:grid-cols-3">
          <div>
            <div className="mb-1.5 font-heading text-2xl font-bold text-primary sm:mb-2 sm:text-3xl">200+</div>
            <div className="font-caption text-xs text-muted-foreground sm:text-sm">Partner Companies</div>
          </div>
          <div>
            <div className="mb-1.5 font-heading text-2xl font-bold text-primary sm:mb-2 sm:text-3xl">50K+</div>
            <div className="font-caption text-xs text-muted-foreground sm:text-sm">Active Users</div>
          </div>
          <div>
            <div className="mb-1.5 font-heading text-2xl font-bold text-primary sm:mb-2 sm:text-3xl">98%</div>
            <div className="font-caption text-xs text-muted-foreground sm:text-sm">Satisfaction Rate</div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>);

};

export default PartnersCarousel;