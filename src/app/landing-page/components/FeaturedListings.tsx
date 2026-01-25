'use client';

import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

// Interface and Mock Data (Kept as provided for functionality)
interface Listing {
  id: number;
  slug: string;
  name: string;
  location: string;
  city: string;
  image: string;
  alt: string;
  pricePerHour: number;
  pricePerDay: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  featured: boolean;
}

const mockListings: Listing[] = [
  { id: 1, slug: 'urban-hub-bangalore', name: "Urban Hub Co-working", location: "Koramangala, Bangalore", city: "Bangalore", image: "/OfficesListingImg/image1.png", alt: "Modern co-working space", pricePerHour: 150, pricePerDay: 800, rating: 4.8, reviewCount: 234, amenities: ["High-Speed WiFi", "Meeting Rooms", "Cafeteria"], featured: true },
  { id: 2, slug: 'creative-space-mumbai', name: "Creative Space Mumbai", location: "Bandra West, Mumbai", city: "Mumbai", image: "/OfficesListingImg/image2.png", alt: "Bright open-plan office", pricePerHour: 200, pricePerDay: 1000, rating: 4.9, reviewCount: 189, amenities: ["24/7 Access", "Printing", "Lounge Area"], featured: true },
  { id: 3, slug: 'tech-valley-hyderabad', name: "Tech Valley Workspace", location: "HITEC City, Hyderabad", city: "Hyderabad", image: "/OfficesListingImg/image3.png", alt: "Professional tech workspace", pricePerHour: 120, pricePerDay: 700, rating: 4.7, reviewCount: 156, amenities: ["Conference Rooms", "Phone Booths", "Kitchen"], featured: true },
  { id: 4, slug: 'startup-hub-pune', name: "Startup Hub Pune", location: "Hinjewadi, Pune", city: "Pune", image: "/OfficesListingImg/image4.png", alt: "Dynamic startup-friendly workspace", pricePerHour: 100, pricePerDay: 600, rating: 4.6, reviewCount: 142, amenities: ["Gaming Zone", "Podcast Studio", "Gym Access"], featured: true },
  { id: 5, slug: 'executive-suites-delhi', name: "Executive Suites Delhi", location: "Connaught Place, Delhi", city: "Delhi", image: "/OfficesListingImg/image5.png", alt: "Luxurious executive office", pricePerHour: 250, pricePerDay: 1200, rating: 4.9, reviewCount: 201, amenities: ["Concierge", "Private Cabins", "Business Lounge"], featured: true },
  { id: 6, slug: 'green-office-chennai', name: "Green Office Chennai", location: "OMR, Chennai", city: "Chennai", image: "/OfficesListingImg/image6.png", alt: "Eco-friendly co-working space", pricePerHour: 130, pricePerDay: 750, rating: 4.8, reviewCount: 178, amenities: ["Rooftop Garden", "Wellness Room", "Organic Cafe"], featured: true }
];

const FeaturedListings = () => {
  return (
    <section className="relative overflow-hidden bg-background px-4 py-20 lg:py-28">
      {/* Decorative background element */}
      <div className="absolute top-0 left-1/2 -z-10 h-64 w-full -translate-x-1/2 bg-gradient-to-b from-primary/5 to-transparent opacity-50" />

      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-12 text-center md:mb-16">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 backdrop-blur-sm">
            <Icon name="StarIcon" size={14} className="animate-pulse text-primary" variant="solid" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Handpicked Spaces</span>
          </div>
          <h2 className="mb-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Premium <span className="text-primary">Co-working</span> Hubs
          </h2>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground md:text-lg">
            Discover workspaces that blend comfort, community, and productivity in India's top business districts.
          </p>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockListings.map((listing) => (
            <Link
              key={listing.id}
              href={`/listing-details?id=${listing.id}`}
              className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-border/50 bg-card transition-all duration-500 hover:border-primary/30 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)]"
            >
              {/* Image Section */}
              <div className="relative aspect-[16/11] w-full overflow-hidden">
                <AppImage
                  src={listing.image}
                  alt={listing.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                
                {/* Floating Badges */}
                <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                  {listing.featured && (
                    <div className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-lg">
                      Featured
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 rounded-full bg-background/60 px-2.5 py-1 backdrop-blur-md border border-white/20">
                    <Icon name="StarIcon" size={12} className="text-yellow-500" variant="solid" />
                    <span className="text-xs font-bold text-foreground">{listing.rating}</span>
                  </div>
                </div>
              </div>

              {/* Content Section */}
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-4">
                  <h3 className="mb-2 text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {listing.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Icon name="MapPinIcon" size={14} className="text-primary/70" />
                    <span className="text-sm font-medium">{listing.location}</span>
                  </div>
                </div>

                {/* Amenities Pills */}
                <div className="mb-6 flex flex-wrap gap-2">
                  {listing.amenities.map((amenity, index) => (
                    <span
                      key={index}
                      className="rounded-lg bg-muted/50 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground border border-border/50 transition-colors group-hover:bg-primary/5 group-hover:text-primary/80"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>

                {/* Footer: Price & CTA */}
                <div className="mt-auto flex items-center justify-between border-t border-border/40 pt-5">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-tighter text-muted-foreground/60">Starting from</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-foreground">₹{listing.pricePerHour}</span>
                      <span className="text-xs font-medium text-muted-foreground">/hr</span>
                    </div>
                  </div>
                  
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/30">
                    <Icon name="ArrowRightIcon" size={20} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-16 flex justify-center md:mt-24">
          <Link
            href="/listings-grid"
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-primary px-10 py-4 text-sm font-bold text-primary-foreground transition-all hover:pr-14 hover:shadow-2xl active:scale-95"
          >
            <span className="relative z-10">Browse All Spaces</span>
            <Icon 
              name="ArrowRightIcon" 
              size={18} 
              className="absolute right-4 translate-x-4 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" 
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedListings;