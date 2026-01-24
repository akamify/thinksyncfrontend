'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface FilterPanelProps {
  onFilterChange: (filters: FilterState) => void;
  resultCount: number;
  isOpen: boolean;
  onClose: () => void;
}

export interface FilterState {
  priceRange: [number, number];
  amenities: string[];
  rating: number;
  spaceType: string[];
  capacity: number;
  wifiSpeed: string;
  parking: boolean;
  meetingRooms: boolean;
}

const FilterPanel = ({ onFilterChange, resultCount, isOpen, onClose }: FilterPanelProps) => {
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 10000],
    amenities: [],
    rating: 0,
    spaceType: [],
    capacity: 1,
    wifiSpeed: 'any',
    parking: false,
    meetingRooms: false,
  });

  const amenitiesList = [
    'High-Speed WiFi',
    'Air Conditioning',
    'Coffee/Tea',
    'Printing',
    'Parking',
    'Meeting Rooms',
    'Phone Booths',
    'Lockers',
    'Kitchen',
    'Reception',
  ];

  const spaceTypes = [
    'Hot Desk',
    'Dedicated Desk',
    'Private Office',
    'Meeting Room',
    'Conference Room',
    'Event Space',
  ];

  const wifiOptions = [
    { value: 'any', label: 'Any Speed' },
    { value: '50mbps', label: '50+ Mbps' },
    { value: '100mbps', label: '100+ Mbps' },
    { value: '200mbps', label: '200+ Mbps' },
  ];

  const handleAmenityToggle = (amenity: string) => {
    const newAmenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    
    const newFilters = { ...filters, amenities: newAmenities };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleSpaceTypeToggle = (type: string) => {
    const newTypes = filters.spaceType.includes(type)
      ? filters.spaceType.filter((t) => t !== type)
      : [...filters.spaceType, type];
    
    const newFilters = { ...filters, spaceType: newTypes };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handlePriceChange = (index: number, value: number) => {
    const newRange: [number, number] = [...filters.priceRange] as [number, number];
    newRange[index] = value;
    const newFilters = { ...filters, priceRange: newRange };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleRatingChange = (rating: number) => {
    const newFilters = { ...filters, rating };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleCapacityChange = (capacity: number) => {
    const newFilters = { ...filters, capacity };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleWifiChange = (speed: string) => {
    const newFilters = { ...filters, wifiSpeed: speed };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleParkingToggle = () => {
    const newFilters = { ...filters, parking: !filters.parking };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleMeetingRoomsToggle = () => {
    const newFilters = { ...filters, meetingRooms: !filters.meetingRooms };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      priceRange: [0, 10000],
      amenities: [],
      rating: 0,
      spaceType: [],
      capacity: 1,
      wifiSpeed: 'any',
      parking: false,
      meetingRooms: false,
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const filterContent = (
    <div className="space-y-6">
      {/* Results Count */}
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg font-semibold text-foreground">Filters</h3>
        <span className="font-caption text-sm text-muted-foreground">
          {resultCount} spaces found
        </span>
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          Price Range (per hour)
        </label>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-data text-sm text-muted-foreground">
              ₹{filters.priceRange[0].toLocaleString('en-IN')}
            </span>
            <span className="font-data text-sm text-muted-foreground">
              ₹{filters.priceRange[1].toLocaleString('en-IN')}
            </span>
          </div>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max="10000"
              step="100"
              value={filters.priceRange[0]}
              onChange={(e) => handlePriceChange(0, parseInt(e.target.value))}
              className="w-full accent-primary"
            />
            <input
              type="range"
              min="0"
              max="10000"
              step="100"
              value={filters.priceRange[1]}
              onChange={(e) => handlePriceChange(1, parseInt(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          Minimum Rating
        </label>
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleRatingChange(star)}
              className="transition-smooth hover:scale-110"
            >
              <Icon
                name="StarIcon"
                size={24}
                variant={star <= filters.rating ? 'solid' : 'outline'}
                className={star <= filters.rating ? 'text-accent' : 'text-muted-foreground'}
              />
            </button>
          ))}
          {filters.rating > 0 && (
            <button
              onClick={() => handleRatingChange(0)}
              className="ml-2 font-caption text-xs text-primary hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Space Type */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          Space Type
        </label>
        <div className="space-y-2">
          {spaceTypes.map((type) => (
            <label
              key={type}
              className="flex cursor-pointer items-center space-x-3 rounded-lg p-2 transition-smooth hover:bg-muted"
            >
              <input
                type="checkbox"
                checked={filters.spaceType.includes(type)}
                onChange={() => handleSpaceTypeToggle(type)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2"
              />
              <span className="font-body text-sm text-foreground">{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          Amenities
        </label>
        <div className="space-y-2">
          {amenitiesList.map((amenity) => (
            <label
              key={amenity}
              className="flex cursor-pointer items-center space-x-3 rounded-lg p-2 transition-smooth hover:bg-muted"
            >
              <input
                type="checkbox"
                checked={filters.amenities.includes(amenity)}
                onChange={() => handleAmenityToggle(amenity)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2"
              />
              <span className="font-body text-sm text-foreground">{amenity}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Capacity */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          Capacity (people)
        </label>
        <input
          type="number"
          min="1"
          max="100"
          value={filters.capacity}
          onChange={(e) => handleCapacityChange(parseInt(e.target.value))}
          className="w-full rounded-lg border border-border bg-input px-4 py-2 font-body text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* WiFi Speed */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          WiFi Speed
        </label>
        <select
          value={filters.wifiSpeed}
          onChange={(e) => handleWifiChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-input px-4 py-2 font-body text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {wifiOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Additional Features */}
      <div className="space-y-3">
        <label className="font-caption text-sm font-medium text-foreground">
          Additional Features
        </label>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center space-x-3 rounded-lg p-2 transition-smooth hover:bg-muted">
            <input
              type="checkbox"
              checked={filters.parking}
              onChange={handleParkingToggle}
              className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2"
            />
            <span className="font-body text-sm text-foreground">Parking Available</span>
          </label>
          <label className="flex cursor-pointer items-center space-x-3 rounded-lg p-2 transition-smooth hover:bg-muted">
            <input
              type="checkbox"
              checked={filters.meetingRooms}
              onChange={handleMeetingRoomsToggle}
              className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2"
            />
            <span className="font-body text-sm text-foreground">Meeting Rooms</span>
          </label>
        </div>
      </div>

      {/* Reset Button */}
      <button
        onClick={handleReset}
        className="w-full rounded-lg border border-border bg-card px-4 py-2 font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted"
      >
        Reset All Filters
      </button>
    </div>
  );

  // Mobile Overlay
  if (isOpen) {
    return (
      <>
        <div
          className="fixed inset-0 z-[1100] bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
        <div className="fixed bottom-0 left-0 right-0 z-[1200] max-h-[90vh] overflow-y-auto rounded-t-2xl bg-card p-4 shadow-warm-2xl sm:p-6 md:hidden">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">Filters</h2>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
            >
              <Icon name="XMarkIcon" size={24} />
            </button>
          </div>
          {filterContent}
        </div>
      </>
    );
  }

  // Desktop Sidebar
  return (
    <div className="hidden rounded-xl bg-card p-6 shadow-warm-md md:block">
      {filterContent}
    </div>
  );
};

export default FilterPanel;