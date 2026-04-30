import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Breadcrumb from '@/components/common/Breadcrumb';
import ListingDetailsInteractive from './components/ListingDetailsInteractive';

export const metadata: Metadata = {
  title: 'Premium Co-working Space - ThinkSync Marketplace',
  description:
    'Explore detailed information about this premium co-working space including amenities, pricing plans, availability calendar, customer reviews, and location details to make an informed booking decision.',
};

/* ----------------------------- */
/* Types & Interfaces            */
/* ----------------------------- */

interface GalleryImage {
  id: number;
  url: string;
  alt: string;
}

interface SpaceDetails {
  location: string;
  capacity: string;
  operatingHours: string;
  spaceType: string;
  area: string;
}

interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
}

interface PricingPlan {
  id: number;
  type: string;
  price: number;
  gst: number;
  total: number;
  features: string[];
  popular?: boolean;
}

interface Review {
  id: number;
  userName: string;
  userImage: string;
  userImageAlt: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

interface RatingBreakdown {
  stars: number;
  count: number;
  percentage: number;
}

/* Unit types alias so other interfaces can reference it */
type UnitType =
  | 'DESK'
  | 'PRIVATE_OFFICE'
  | 'CABIN'
  | 'MEETING_ROOM'
  | 'CONFERENCE_ROOM'
  | 'EVENT_SPACE';

/* Workspace Unit (main product) */
interface WorkspaceUnit {
  id: string;
  name: string;
  unitType: UnitType;
  capacity: number;
  pricingModel: 'HOURLY' | 'DAILY' | 'MONTHLY';
  basePrice: number;
  includes?: IncludedItem[];
  addOns?: AddOnItem[];
}

/* Included items (free/included allocations) */
interface IncludedItem {
  workspaceUnitId: string; // id of the linked unit e.g., meeting room id
  quantity?: number; // number of desks included
  timeLimitHours?: number; // e.g., 10 hrs per month
  frequency?: 'PER_BOOKING' | 'PER_MONTH';
}

/* Add-ons (paid optional extras) */
interface AddOnItem {
  id: string;
  name: string;
  linkedUnitType?: UnitType;
  pricingModel: 'HOURLY' | 'DAILY' | 'MONTHLY' | 'ONE_TIME';
  price: number;
  maxQuantity?: number;
}

/* ----------------------------- */
/* Component                     */
/* ----------------------------- */

export default function ListingDetailsPage() {
  const spaceName = 'Premium Business Hub - Connaught Place';

  const galleryImages: GalleryImage[] = [
    {
      id: 1,
      url: 'https://img.rocket.new/generatedImages/rocket_gen_img_12d420ba3-1767705004871.png',
      alt: 'Modern open-plan co-working space with wooden desks, ergonomic chairs, and large windows with natural lighting',
    },
    {
      id: 2,
      url: 'https://images.unsplash.com/photo-1686100508940-d6c65b17f6d7',
      alt: 'Contemporary meeting room with glass walls, white conference table, and modern presentation equipment',
    },
    {
      id: 3,
      url: 'https://images.unsplash.com/photo-1608083681905-c76e35b7073b',
      alt: 'Bright workspace area with multiple workstations, plants, and collaborative seating arrangements',
    },
    {
      id: 4,
      url: 'https://images.unsplash.com/photo-1709978164477-6ba18ff284d7',
      alt: 'Private office cabin with executive desk, leather chair, and minimalist decor',
    },
    {
      id: 5,
      url: 'https://images.unsplash.com/photo-1731346701303-6ce8b536bd44',
      alt: 'Casual breakout area with comfortable sofas, coffee tables, and indoor plants',
    },
    {
      id: 6,
      url: 'https://img.rocket.new/generatedImages/rocket_gen_img_14f5195b1-1766775351106.png',
      alt: 'Modern reception area with sleek desk, brand signage, and welcoming ambiance',
    },
    {
      id: 7,
      url: 'https://img.rocket.new/generatedImages/rocket_gen_img_124a68e53-1767931673816.png',
      alt: 'Spacious conference hall with theater-style seating and advanced audio-visual setup',
    },
    {
      id: 8,
      url: 'https://img.rocket.new/generatedImages/rocket_gen_img_14ed4e668-1768415411800.png',
      alt: 'Dedicated phone booth for private calls with soundproof walls and comfortable seating',
    },
  ];

  const spaceDetails: SpaceDetails = {
    location: 'Connaught Place, New Delhi - 110001',
    capacity: '50-100 people',
    operatingHours: '24/7 Access Available',
    spaceType: 'Private Office & Hot Desks',
    area: '5,000 sq ft',
  };

  const description = `Experience premium co-working at its finest in the heart of Delhi's business district. Our state-of-the-art facility offers a perfect blend of modern amenities, flexible workspace solutions, and a vibrant community of professionals. Located in the prestigious Connaught Place area, this space provides excellent connectivity to metro stations, restaurants, and major business hubs. Whether you're a startup, freelancer, or established enterprise, our customizable workspace solutions cater to all your business needs with 24/7 access, high-speed internet, and professional meeting rooms.`;

  const amenities: Amenity[] = [
    { id: 1, name: 'High-Speed WiFi', icon: 'WifiIcon', category: 'Technology' },
    { id: 2, name: 'Meeting Rooms', icon: 'UserGroupIcon', category: 'Workspace Features' },
    { id: 3, name: 'Private Cabins', icon: 'BuildingOfficeIcon', category: 'Workspace Features' },
    { id: 4, name: 'Printing & Scanning', icon: 'PrinterIcon', category: 'Technology' },
    { id: 5, name: 'Coffee & Tea', icon: 'CakeIcon', category: 'Food & Beverage' },
    { id: 6, name: 'Parking Space', icon: 'TruckIcon', category: 'Additional Services' },
    { id: 7, name: 'Air Conditioning', icon: 'CloudIcon', category: 'Workspace Features' },
    { id: 8, name: '24/7 Access', icon: 'ClockIcon', category: 'Additional Services' },
    { id: 9, name: 'Reception Services', icon: 'UserIcon', category: 'Additional Services' },
    { id: 10, name: 'Locker Facilities', icon: 'LockClosedIcon', category: 'Additional Services' },
    { id: 11, name: 'Cafeteria', icon: 'BuildingStorefrontIcon', category: 'Food & Beverage' },
    { id: 12, name: 'Video Conferencing', icon: 'VideoCameraIcon', category: 'Technology' },
  ];

  const pricingPlans: PricingPlan[] = [
    {
      id: 1,
      type: 'Hourly Pass',
      price: 150,
      gst: 27,
      total: 177,
      features: [
        'Access to hot desks',
        'High-speed WiFi',
        'Complimentary beverages',
        'Printing credits (10 pages)',
      ],
    },
    {
      id: 2,
      type: 'Daily Pass',
      price: 800,
      gst: 144,
      total: 944,
      features: [
        'Full day access',
        'Meeting room (1 hour)',
        'Unlimited WiFi',
        'Printing credits (50 pages)',
        'Locker facility',
      ],
      popular: true,
    },
    {
      id: 3,
      type: 'Monthly Plan',
      price: 12000,
      gst: 2160,
      total: 14160,
      features: [
        'Dedicated desk',
        '24/7 access',
        'Meeting room (10 hours)',
        'Unlimited printing',
        'Mail handling',
        'Locker & storage',
      ],
    },
  ];

  /* Add-on items (paid extras) */
  const addOnItems: AddOnItem[] = [
    {
      id: 'CONF_ADDON',
      name: 'Conference Room Access',
      linkedUnitType: 'MEETING_ROOM',
      pricingModel: 'HOURLY',
      price: 1200,
    },
    {
      id: 'PROJECTOR',
      name: 'Projector Rental',
      linkedUnitType: 'MEETING_ROOM',
      pricingModel: 'HOURLY',
      price: 400,
    },
    {
      id: 'EXTRA_DESK_MONTHLY',
      name: 'Extra Dedicated Desk (Monthly)',
      linkedUnitType: 'DESK',
      pricingModel: 'MONTHLY',
      price: 3000,
    },
  ];

  const ratingBreakdown: RatingBreakdown[] = [
    { stars: 5, count: 142, percentage: 71 },
    { stars: 4, count: 38, percentage: 19 },
    { stars: 3, count: 12, percentage: 6 },
    { stars: 2, count: 6, percentage: 3 },
    { stars: 1, count: 2, percentage: 1 },
  ];

  const reviews: Review[] = [
    {
      id: 1,
      userName: 'Priya Sharma',
      userImage:
        'https://img.rocket.new/generatedImages/rocket_gen_img_1238dde92-1763293896347.png',
      userImageAlt:
        'Professional Indian woman with long black hair wearing business attire smiling at camera',
      rating: 5,
      date: '15/01/2026',
      comment:
        'Excellent co-working space with all modern amenities. The location is perfect, right in the heart of CP with easy metro access. The staff is very professional and helpful. Highly recommended for startups and freelancers!',
      verified: true,
    },
    {
      id: 2,
      userName: 'Rahul Verma',
      userImage:
        'https://img.rocket.new/generatedImages/rocket_gen_img_1201c4a0c-1763296015732.png',
      userImageAlt: 'Young Indian businessman in blue shirt with short hair looking confident',
      rating: 5,
      date: '12/01/2026',
      comment:
        'Been using this space for 3 months now. The 24/7 access is a game-changer for my work schedule. Meeting rooms are well-equipped and the internet speed is consistently good. Great value for money!',
      verified: true,
    },
    {
      id: 3,
      userName: 'Anjali Mehta',
      userImage:
        'https://img.rocket.new/generatedImages/rocket_gen_img_1a57c74dc-1763294365205.png',
      userImageAlt: 'Professional woman with glasses and formal blazer in modern office setting',
      rating: 4,
      date: '08/01/2026',
      comment:
        'Very good workspace with excellent facilities. The only minor issue is parking can be challenging during peak hours. Otherwise, everything from WiFi to meeting rooms is top-notch. The community here is also very supportive.',
      verified: true,
    },
  ];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-8xl px-4 md:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/landing-page' },
              { label: 'Browse Spaces', href: '/listings-grid' },
              { label: spaceName, href: '/listing-details' },
            ]}
          />
        </div>

        <div className="border-b border-border bg-card py-6">
          <div className="mx-auto max-w-8xl px-4 md:px-6 lg:px-8">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
              <div>
                <h1 className="mb-2 font-heading text-3xl font-bold text-foreground md:text-4xl">
                  {spaceName}
                </h1>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <svg
                        key={i}
                        className={`h-5 w-5 ${i < 4 ? 'text-accent' : 'text-muted-foreground'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="ml-2 font-body text-sm font-medium text-foreground">
                      4.8 (200 reviews)
                    </span>
                  </div>
                  <span className="font-caption text-sm text-muted-foreground">•</span>
                  <span className="font-body text-sm text-muted-foreground">
                    Connaught Place, New Delhi
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ListingDetailsInteractive
          spaceName={spaceName}
          images={galleryImages}
          details={spaceDetails}
          addOns={addOnItems}
          description={description}
          amenities={amenities}
          pricingPlans={pricingPlans}
          averageRating={4.8}
          totalReviews={200}
          ratingBreakdown={ratingBreakdown}
          reviews={reviews}
          basePrice={150}
          address="Block A, Connaught Place, New Delhi - 110001, India"
          latitude={28.6315}
          longitude={77.2167}
          directions="Located in the heart of Connaught Place, easily accessible via Rajiv Chowk Metro Station (5 minutes walk). Multiple bus routes available. Ample parking space in nearby multi-level parking facilities."
          /* optional: if ListingDetailsInteractive expects addOns or workspaceUnits, pass them:
             addOns={addOnItems}
             workspaceUnits={...}
          */
        />
      </main>
    </>
  );
}
