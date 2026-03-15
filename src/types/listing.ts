// src/types/listing.ts
export interface GalleryImage {
  id: number;
  url: string;
  alt: string;
}

export interface SpaceDetails {
  location: string;
  capacity: string;
  operatingHours: string;
  spaceType: string;
  area: string;
}

export interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
}

export interface PricingPlan {
  id: number;
  type: string;
  price: number;
  gst: number;
  total: number;
  features: string[];
  popular?: boolean;
}

export interface Review {
  id: number;
  userName: string;
  userImage: string;
  userImageAlt: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface RatingBreakdown {
  stars: number;
  count: number;
  percentage: number;
}

/* Unit types alias */
export type UnitType =
  | 'DESK'
  | 'PRIVATE_OFFICE'
  | 'CABIN'
  | 'MEETING_ROOM'
  | 'CONFERENCE_ROOM'
  | 'EVENT_SPACE';

export interface IncludedItem {
  workspaceUnitId: string;
  quantity?: number;
  timeLimitHours?: number;
  frequency?: 'PER_BOOKING' | 'PER_MONTH';
}

export interface AddOnItem {
  id: string;
  name: string;
  linkedUnitType?: UnitType;
  pricingModel: 'HOURLY' | 'DAILY' | 'MONTHLY' | 'ONE_TIME';
  price: number;
  maxQuantity?: number;
  description?: string;
  icon?: string;
}

export interface WorkspaceUnit {
  id: string;
  name: string;
  unitType: UnitType;
  capacity: number;
  pricingModel: 'HOURLY' | 'DAILY' | 'MONTHLY';
  basePrice: number;
  includes?: IncludedItem[];
  addOns?: AddOnItem[];
}
