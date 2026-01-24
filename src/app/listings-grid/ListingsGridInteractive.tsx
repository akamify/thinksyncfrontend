'use client';

import { useState, useEffect } from 'react';
import FilterPanel, { type FilterState } from './FilterPanel';
import ListingCard, { type Listing } from './ListingCard';
import Icon from '@/components/ui/AppIcon';
import SortControls, { type SortOption } from './SortControls';


const ListingsGridInteractive = () => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentSort, setCurrentSort] = useState<SortOption>('rating');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const mockListings: Listing[] = [
  {
    id: '1',
    name: 'Urban Hub Coworking',
    location: 'Connaught Place, New Delhi',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_12d420ba3-1767705004871.png",
    alt: 'Modern open-plan coworking space with wooden desks, ergonomic chairs, and large windows with natural lighting',
    hourlyPrice: 150,
    dailyPrice: 800,
    monthlyPrice: 12000,
    rating: 4.8,
    reviewCount: 234,
    amenities: ['High-Speed WiFi', 'Air Conditioning', 'Coffee/Tea', 'Printing', 'Meeting Rooms'],
    spaceType: 'Hot Desk',
    capacity: 50,
    availability: 'available'
  },
  {
    id: '2',
    name: 'Tech Valley Workspace',
    location: 'Whitefield, Bangalore',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_123d4f5a5-1765003071043.png",
    alt: 'Contemporary office space with glass partitions, modern furniture, and collaborative work areas with tech professionals',
    hourlyPrice: 200,
    dailyPrice: 1200,
    monthlyPrice: 18000,
    rating: 4.9,
    reviewCount: 456,
    amenities: ['High-Speed WiFi', 'Parking', 'Phone Booths', 'Lockers', 'Kitchen', 'Reception'],
    spaceType: 'Dedicated Desk',
    capacity: 100,
    availability: 'limited'
  },
  {
    id: '3',
    name: 'Creative Studio Space',
    location: 'Bandra West, Mumbai',
    image: "https://images.unsplash.com/photo-1580746988097-aebeea7b2731",
    alt: 'Artistic coworking space with exposed brick walls, colorful furniture, and creative professionals working on laptops',
    hourlyPrice: 180,
    dailyPrice: 1000,
    monthlyPrice: 15000,
    rating: 4.7,
    reviewCount: 189,
    amenities: ['High-Speed WiFi', 'Air Conditioning', 'Coffee/Tea', 'Meeting Rooms', 'Event Space'],
    spaceType: 'Private Office',
    capacity: 20,
    availability: 'available'
  },
  {
    id: '4',
    name: 'Business Center Elite',
    location: 'Cyber City, Gurgaon',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1f8ea05d9-1764882794082.png",
    alt: 'Premium business center with executive desks, leather chairs, and professional meeting rooms with city skyline views',
    hourlyPrice: 250,
    dailyPrice: 1500,
    monthlyPrice: 22000,
    rating: 4.9,
    reviewCount: 567,
    amenities: ['High-Speed WiFi', 'Parking', 'Reception', 'Conference Room', 'Printing', 'Lockers'],
    spaceType: 'Private Office',
    capacity: 30,
    availability: 'available'
  },
  {
    id: '5',
    name: 'Startup Hub Collective',
    location: 'Koramangala, Bangalore',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_171fc5bf2-1767732102092.png",
    alt: 'Vibrant startup workspace with standing desks, bean bags, whiteboard walls, and young entrepreneurs collaborating',
    hourlyPrice: 120,
    dailyPrice: 700,
    monthlyPrice: 10000,
    rating: 4.6,
    reviewCount: 312,
    amenities: ['High-Speed WiFi', 'Coffee/Tea', 'Phone Booths', 'Kitchen', 'Event Space'],
    spaceType: 'Hot Desk',
    capacity: 80,
    availability: 'available'
  },
  {
    id: '6',
    name: 'Executive Suites Premium',
    location: 'Nariman Point, Mumbai',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_19c30f5eb-1764888791599.png",
    alt: 'Luxurious executive office suite with mahogany furniture, panoramic windows, and sophisticated business professionals',
    hourlyPrice: 300,
    dailyPrice: 2000,
    monthlyPrice: 30000,
    rating: 5.0,
    reviewCount: 89,
    amenities: ['High-Speed WiFi', 'Parking', 'Reception', 'Meeting Rooms', 'Conference Room', 'Printing'],
    spaceType: 'Private Office',
    capacity: 15,
    availability: 'limited'
  },
  {
    id: '7',
    name: 'Green Valley Workspace',
    location: 'Indiranagar, Bangalore',
    image: "https://images.unsplash.com/photo-1674268512499-355244d163a5",
    alt: 'Eco-friendly coworking space with indoor plants, natural wood furniture, and sustainable design elements',
    hourlyPrice: 140,
    dailyPrice: 850,
    monthlyPrice: 13000,
    rating: 4.7,
    reviewCount: 278,
    amenities: ['High-Speed WiFi', 'Air Conditioning', 'Coffee/Tea', 'Parking', 'Kitchen'],
    spaceType: 'Dedicated Desk',
    capacity: 60,
    availability: 'available'
  },
  {
    id: '8',
    name: 'Innovation Lab Space',
    location: 'Salt Lake, Kolkata',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1e405cdc7-1766485352320.png",
    alt: 'Modern innovation lab with high-tech equipment, collaborative zones, and tech startups working on projects',
    hourlyPrice: 160,
    dailyPrice: 950,
    monthlyPrice: 14000,
    rating: 4.8,
    reviewCount: 423,
    amenities: ['High-Speed WiFi', 'Meeting Rooms', 'Phone Booths', 'Lockers', 'Reception', 'Event Space'],
    spaceType: 'Hot Desk',
    capacity: 70,
    availability: 'available'
  },
  {
    id: '9',
    name: 'Corporate Hub Center',
    location: 'Banjara Hills, Hyderabad',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1c88d9031-1769192020759.png",
    alt: 'Professional corporate workspace with conference tables, video conferencing facilities, and business executives',
    hourlyPrice: 220,
    dailyPrice: 1300,
    monthlyPrice: 20000,
    rating: 4.9,
    reviewCount: 345,
    amenities: ['High-Speed WiFi', 'Parking', 'Conference Room', 'Printing', 'Reception', 'Kitchen'],
    spaceType: 'Conference Room',
    capacity: 40,
    availability: 'limited'
  },
  {
    id: '10',
    name: 'Freelancer Haven',
    location: 'Sector 62, Noida',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1cf9c918c-1769192021180.png",
    alt: 'Cozy freelancer workspace with comfortable seating, quiet zones, and independent professionals working on laptops',
    hourlyPrice: 100,
    dailyPrice: 600,
    monthlyPrice: 9000,
    rating: 4.5,
    reviewCount: 156,
    amenities: ['High-Speed WiFi', 'Coffee/Tea', 'Phone Booths', 'Lockers', 'Kitchen'],
    spaceType: 'Hot Desk',
    capacity: 40,
    availability: 'available'
  },
  {
    id: '11',
    name: 'Design Studio Collective',
    location: 'Hauz Khas, New Delhi',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_12e1a02d7-1764661943194.png",
    alt: 'Creative design studio with large monitors, drawing tablets, mood boards, and designers collaborating on projects',
    hourlyPrice: 170,
    dailyPrice: 1000,
    monthlyPrice: 15500,
    rating: 4.8,
    reviewCount: 267,
    amenities: ['High-Speed WiFi', 'Air Conditioning', 'Meeting Rooms', 'Printing', 'Event Space'],
    spaceType: 'Dedicated Desk',
    capacity: 35,
    availability: 'available'
  },
  {
    id: '12',
    name: 'Tech Park Workspace',
    location: 'Hinjewadi, Pune',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1491964c2-1768501803762.png",
    alt: 'Technology park coworking space with modern infrastructure, server rooms, and IT professionals at workstations',
    hourlyPrice: 190,
    dailyPrice: 1100,
    monthlyPrice: 16500,
    rating: 4.7,
    reviewCount: 389,
    amenities: ['High-Speed WiFi', 'Parking', 'Reception', 'Conference Room', 'Phone Booths', 'Lockers'],
    spaceType: 'Private Office',
    capacity: 50,
    availability: 'available'
  }];


  useEffect(() => {
    setFilteredListings(mockListings);
  }, []);

  const handleFilterChange = (filters: FilterState) => {
    let filtered = [...mockListings];

    // Price filter
    filtered = filtered.filter(
      (listing) =>
      listing.hourlyPrice >= filters.priceRange[0] &&
      listing.hourlyPrice <= filters.priceRange[1]
    );

    // Rating filter
    if (filters.rating > 0) {
      filtered = filtered.filter((listing) => listing.rating >= filters.rating);
    }

    // Space type filter
    if (filters.spaceType.length > 0) {
      filtered = filtered.filter((listing) => filters.spaceType.includes(listing.spaceType));
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      filtered = filtered.filter((listing) =>
      filters.amenities.every((amenity) => listing.amenities.includes(amenity))
      );
    }

    // Capacity filter
    filtered = filtered.filter((listing) => listing.capacity >= filters.capacity);

    setFilteredListings(filtered);
  };

  const handleSortChange = (sort: SortOption) => {
    setCurrentSort(sort);
    let sorted = [...filteredListings];

    switch (sort) {
      case 'price-low':
        sorted.sort((a, b) => a.hourlyPrice - b.hourlyPrice);
        break;
      case 'price-high':
        sorted.sort((a, b) => b.hourlyPrice - a.hourlyPrice);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'distance':
        // Mock distance sorting - in real app would use geolocation
        sorted.sort(() => Math.random() - 0.5);
        break;
      case 'availability':
        sorted.sort((a, b) => {
          const order = { available: 0, limited: 1, full: 2 };
          return order[a.availability] - order[b.availability];
        });
        break;
    }

    setFilteredListings(sorted);
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-[280px,1fr]">
          <div className="hidden md:block">
            <div className="h-96 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="space-y-6">
            <div className="h-16 animate-pulse rounded-xl bg-muted" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) =>
              <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
              )}
            </div>
          </div>
        </div>
      </div>);

  }

  return (
    <div className="mx-auto max-w-9xl px-4 py-8 md:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-[280px,1fr]">
        {/* Desktop Filter Panel */}
        <FilterPanel
          onFilterChange={handleFilterChange}
          resultCount={filteredListings.length}
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)} />


        {/* Main Content */}
        <div className="space-y-6">
          {/* Sort Controls */}
          <SortControls
            currentSort={currentSort}
            onSortChange={handleSortChange}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onFilterClick={() => setIsFilterOpen(true)} />


          {/* Results Count */}
          <div className="flex items-center justify-between">
            <p className="font-body text-sm text-muted-foreground">
              Showing {filteredListings.length} of {mockListings.length} spaces
            </p>
          </div>

          {/* Listings Grid/List */}
          {filteredListings.length > 0 ?
          <div
            className={
            viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'space-y-6'
            }>

              {filteredListings.map((listing) =>
            <ListingCard key={listing.id} listing={listing} viewMode={viewMode} />
            )}
            </div> :

          <div className="flex flex-col items-center justify-center rounded-xl bg-card p-12 text-center shadow-warm-md">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Icon name="MagnifyingGlassIcon" size={32} className="text-muted-foreground" />
              </div>
              <h3 className="mb-2 font-heading text-xl font-semibold text-foreground">
                No spaces found
              </h3>
              <p className="mb-6 font-body text-sm text-muted-foreground">
                Try adjusting your filters to see more results
              </p>
              <button
              onClick={() => {
                setFilteredListings(mockListings);
              }}
              className="rounded-lg bg-primary px-6 py-2 font-body text-sm font-medium text-primary-foreground shadow-warm-sm transition-smooth hover:scale-[0.97] hover:shadow-warm-md">

                Reset Filters
              </button>
            </div>
          }
        </div>
      </div>
    </div>);

};

export default ListingsGridInteractive;