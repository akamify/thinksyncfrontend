import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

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
{
  id: 1,
  slug: 'urban-hub-bangalore',
  name: "Urban Hub Co-working",
  location: "Koramangala, Bangalore",
  city: "Bangalore",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_12d420ba3-1767705004871.png",
  alt: "Modern co-working space with wooden desks, ergonomic chairs, and large windows with natural lighting in Bangalore",
  pricePerHour: 150,
  pricePerDay: 800,
  rating: 4.8,
  reviewCount: 234,
  amenities: ["High-Speed WiFi", "Meeting Rooms", "Cafeteria", "Parking"],
  featured: true
},
{
  id: 2,
  slug: 'creative-space-mumbai',
  name: "Creative Space Mumbai",
  location: "Bandra West, Mumbai",
  city: "Mumbai",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1fc4d0199-1767647317910.png",
  alt: "Bright open-plan office with collaborative workstations, colorful furniture, and creative wall art in Mumbai",
  pricePerHour: 200,
  pricePerDay: 1000,
  rating: 4.9,
  reviewCount: 189,
  amenities: ["24/7 Access", "Printing", "Lounge Area", "Event Space"],
  featured: true
},
{
  id: 3,
  slug: 'tech-valley-hyderabad',
  name: "Tech Valley Workspace",
  location: "HITEC City, Hyderabad",
  city: "Hyderabad",
  image: "https://images.unsplash.com/photo-1624343340647-a5c0ee45e2f9",
  alt: "Professional tech-focused co-working space with standing desks, dual monitors, and modern glass partitions in Hyderabad",
  pricePerHour: 120,
  pricePerDay: 700,
  rating: 4.7,
  reviewCount: 156,
  amenities: ["Conference Rooms", "Phone Booths", "Kitchen", "Lockers"],
  featured: true
},
{
  id: 4,
  slug: 'startup-hub-pune',
  name: "Startup Hub Pune",
  location: "Hinjewadi, Pune",
  city: "Pune",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1884eca51-1764648855319.png",
  alt: "Dynamic startup-friendly workspace with bean bags, whiteboard walls, and collaborative zones in Pune",
  pricePerHour: 100,
  pricePerDay: 600,
  rating: 4.6,
  reviewCount: 142,
  amenities: ["Gaming Zone", "Podcast Studio", "Gym Access", "Bike Parking"],
  featured: true
},
{
  id: 5,
  slug: 'executive-suites-delhi',
  name: "Executive Suites Delhi",
  location: "Connaught Place, Delhi",
  city: "Delhi",
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1dc69087c-1766555488585.png",
  alt: "Luxurious executive office space with leather chairs, mahogany desks, and panoramic city views in Delhi",
  pricePerHour: 250,
  pricePerDay: 1200,
  rating: 4.9,
  reviewCount: 201,
  amenities: ["Concierge", "Private Cabins", "Business Lounge", "Valet Parking"],
  featured: true
},
{
  id: 6,
  slug: 'green-office-chennai',
  name: "Green Office Chennai",
  location: "OMR, Chennai",
  city: "Chennai",
  image: "https://images.unsplash.com/photo-1674268512499-355244d163a5",
  alt: "Eco-friendly co-working space with indoor plants, natural wood furniture, and sustainable design in Chennai",
  pricePerHour: 130,
  pricePerDay: 750,
  rating: 4.8,
  reviewCount: 178,
  amenities: ["Rooftop Garden", "Wellness Room", "Organic Cafe", "EV Charging"],
  featured: true
}];


const FeaturedListings = () => {
  return (
    <section className="bg-background px-4 py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 text-center sm:mb-12">
          <div className="mb-2 inline-flex items-center space-x-2 rounded-full bg-primary/10 px-3 py-1 sm:mb-3 sm:px-4 sm:py-1.5">
            <Icon name="StarIcon" size={14} className="text-primary sm:h-4 sm:w-4" variant="solid" />
            <span className="font-caption text-xs font-medium text-primary sm:text-sm">Featured Spaces</span>
          </div>
          <h2 className="mb-3 text-2xl font-bold text-foreground sm:mb-4 sm:text-3xl md:text-4xl">
            Premium Co-working Spaces
          </h2>
          <p className="mx-auto max-w-2xl px-4 font-body text-base text-muted-foreground sm:text-lg">
            Handpicked workspaces offering the best amenities and locations across India
          </p>
        </div>

        {/* Listings Grid */}
        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mockListings.map((listing) =>
          <Link
            key={listing.id}
            href={`/listing-details?id=${listing.id}`}
            className="group overflow-hidden rounded-xl bg-card shadow-warm-md transition-smooth hover:shadow-warm-xl">

              {/* Image */}
              <div className="relative h-44 overflow-hidden sm:h-48">
                <AppImage
                src={listing.image}
                alt={listing.alt}
                className="h-full w-full object-cover transition-smooth group-hover:scale-105" />

                {listing.featured &&
              <div className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 sm:left-3 sm:top-3 sm:px-3 sm:py-1">
                    <span className="font-caption text-xs font-medium text-accent-foreground">Featured</span>
                  </div>
              }
                <div className="absolute right-2 top-2 flex items-center space-x-1 rounded-full bg-background/90 px-1.5 py-0.5 backdrop-blur-sm sm:right-3 sm:top-3 sm:px-2 sm:py-1">
                  <Icon name="StarIcon" size={12} className="text-accent sm:h-3.5 sm:w-3.5" variant="solid" />
                  <span className="font-caption text-xs font-medium text-foreground">{listing.rating}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 sm:p-5">
                <h3 className="mb-1.5 font-heading text-lg font-semibold text-foreground transition-smooth group-hover:text-primary sm:mb-2 sm:text-xl">
                  {listing.name}
                </h3>
                <div className="mb-2.5 flex items-center space-x-1 text-muted-foreground sm:mb-3">
                  <Icon name="MapPinIcon" size={14} className="sm:h-4 sm:w-4" />
                  <span className="font-caption text-xs sm:text-sm">{listing.location}</span>
                </div>

                {/* Amenities */}
                <div className="mb-3 flex flex-wrap gap-1.5 sm:mb-4 sm:gap-2">
                  {listing.amenities.slice(0, 3).map((amenity, index) =>
                <span
                  key={index}
                  className="rounded-full bg-muted px-2 py-0.5 font-caption text-xs text-muted-foreground sm:px-3 sm:py-1">

                      {amenity}
                    </span>
                )}
                  {listing.amenities.length > 3 &&
                <span className="rounded-full bg-muted px-2 py-0.5 font-caption text-xs text-muted-foreground sm:px-3 sm:py-1">
                      +{listing.amenities.length - 3} more
                    </span>
                }
                </div>

                {/* Pricing & CTA */}
                <div className="flex items-center justify-between border-t border-border pt-3 sm:pt-4">
                  <div>
                    <div className="font-heading text-lg font-semibold text-primary sm:text-xl">
                      ₹{listing.pricePerHour.toLocaleString('en-IN')}/hr
                    </div>
                    <div className="font-caption text-xs text-muted-foreground">
                      ₹{listing.pricePerDay.toLocaleString('en-IN')}/day
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5 font-body text-xs font-medium text-primary transition-smooth group-hover:translate-x-1 sm:space-x-2 sm:text-sm">
                    <span>View Details</span>
                    <Icon name="ArrowRightIcon" size={14} className="sm:h-4 sm:w-4" />
                  </div>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* View All Button */}
        <div className="mt-8 text-center sm:mt-12">
          <Link
            href="/listings-grid"
            className="inline-flex items-center space-x-2 rounded-lg bg-primary px-6 py-2.5 font-body text-sm font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.97] hover:shadow-warm-lg focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 sm:px-8 sm:py-3 sm:text-base">

            <span>Browse All Spaces</span>
            <Icon name="ArrowRightIcon" size={16} className="sm:h-4.5 sm:w-4.5" />
          </Link>
        </div>
      </div>
    </section>);

};

export default FeaturedListings;