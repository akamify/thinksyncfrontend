'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

export interface Listing {
  id: string;
  name: string;
  location: string;
  image: string;
  alt: string;
  hourlyPrice: number;
  dailyPrice: number;
  monthlyPrice: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  spaceType: string;
  capacity: number;
  availability: 'available' | 'limited' | 'full';
}

interface ListingCardProps {
  listing: Listing;
  viewMode: 'grid' | 'list';
}

const ListingCard = ({ listing, viewMode }: ListingCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  // Status Badge Logic
  const getStatusBadge = (availability: string) => {
    const config = {
      available: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300', text: 'Available Now' },
      limited: { color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300', text: 'Selling Fast' },
      full: { color: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300', text: 'Fully Booked' },
    };
    // @ts-ignore
    const status = config[availability] || config.available;
    
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${status.color}`}>
        {status.text}
      </span>
    );
  };

  if (viewMode === 'list') {
    return (
      <motion.div 
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 md:flex-row"
      >
        {/* Image Section */}
        <div className="relative h-48 w-full shrink-0 overflow-hidden md:h-auto md:w-72 lg:w-80">
          <img
            src={listing.image}
            alt={listing.alt}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <button
            onClick={(e) => { e.preventDefault(); setIsFavorite(!isFavorite); }}
            className="absolute left-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-400 backdrop-blur-sm transition-transform hover:scale-110 active:scale-95 dark:bg-slate-950/80"
          >
            <Icon 
              name="HeartIcon" 
              size={16} 
              variant={isFavorite ? 'solid' : 'outline'} 
              className={isFavorite ? 'text-rose-500' : 'text-slate-500'} 
            />
          </button>
        </div>

        {/* Content Section */}
        <div className="flex flex-1 flex-col p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              {getStatusBadge(listing.availability)}
              <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                <Link href={`/listing/${listing.id}`} className="transition-colors hover:text-primary">
                  {listing.name}
                </Link>
              </h3>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                <Icon name="MapPinIcon" size={14} className="text-slate-400" />
                {listing.location}
              </div>
            </div>
            
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1">
                <Icon name="StarIcon" size={14} variant="solid" className="text-amber-400" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">{listing.rating}</span>
                <span className="text-xs text-slate-400">({listing.reviewCount})</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {listing.amenities.slice(0, 4).map((amenity) => (
              <span key={amenity} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {amenity}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Starting from</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-primary">₹{listing.hourlyPrice}</span>
                <span className="text-sm font-medium text-slate-500">/ hour</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Link href={`/listing/${listing.id}`} className="hidden rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:block">
                Details
              </Link>
              <button className="rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-transform hover:translate-y-[-2px] hover:shadow-xl active:translate-y-[1px]">
                Book Now
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Grid View
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative flex flex-col overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-slate-200 transition-all hover:shadow-2xl hover:ring-slate-300 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-slate-700"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={listing.image}
          alt={listing.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-60" />

        <div className="absolute left-4 top-4 flex gap-2">
          {getStatusBadge(listing.availability)}
        </div>

        <button
          onClick={(e) => { e.preventDefault(); setIsFavorite(!isFavorite); }}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-400 backdrop-blur-md transition-all hover:scale-110 active:scale-95 hover:bg-white dark:bg-slate-900/80"
        >
          <Icon 
            name="HeartIcon" 
            size={16} 
            variant={isFavorite ? 'solid' : 'outline'} 
            className={`transition-colors ${isFavorite ? 'text-rose-500' : 'text-slate-600 dark:text-slate-300'}`} 
          />
        </button>

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <div className="flex items-center gap-1.5 text-xs font-medium text-white/90">
            <Icon name="MapPinIcon" size={12} />
            <span className="truncate">{listing.location}</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between">
          <Link href={`/listing/${listing.id}`}>
            <h3 className="line-clamp-2 text-lg font-bold text-slate-900 transition-colors group-hover:text-primary dark:text-white">
              {listing.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            <Icon name="StarIcon" size={10} variant="solid" />
            {listing.rating}
          </div>
        </div>

        {/* Amenities Icons Row */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {listing.amenities.slice(0, 3).map((amenity) => (
            <span key={amenity} className="whitespace-nowrap rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 ring-1 ring-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700">
              {amenity}
            </span>
          ))}
          {listing.amenities.length > 3 && (
            <span className="flex items-center justify-center rounded-lg bg-slate-50 px-2 text-[10px] font-bold text-slate-400 ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
              +{listing.amenities.length - 3}
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase text-slate-400">Start from</span>
            <div className="flex items-baseline gap-0.5">
              <span className="text-xl font-black text-slate-900 dark:text-white">₹{listing.hourlyPrice}</span>
              <span className="text-xs font-medium text-slate-400">/hr</span>
            </div>
          </div>
          
          <button className="group/btn flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-primary active:scale-95 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
            Book
            <Icon name="ArrowRightIcon" size={12} className="transition-transform group-hover/btn:translate-x-1" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ListingCard;