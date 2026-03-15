'use client';

import React from 'react';
import Icon from '../../../components/ui/AppIcon';
import { useSpaceStore } from '../../../store/useSpaceStore';


const buildDetailsFromSpace = (space) => {
  if (!space) return null;

  // location: prefer full street, then city,state
  const addr = space.address || {};
  const street = addr.street ? `${addr.street}` : '';
  const cityState = (addr.city || addr.state) ? `${addr.city || ''}${addr.city && addr.state ? ', ' : ''}${addr.state || ''}` : '';
  const location = street ? `${street}${cityState ? ', ' + cityState : ''}` : cityState || '-';

  // capacity: from capacity.min/max or fallback to '-'
  let capacity = '-';
  if (space.capacity && (space.capacity.min || space.capacity.max)) {
    const min = space.capacity.min ?? '-';
    const max = space.capacity.max ?? '-';
    capacity = `${min}${min !== '-' && max !== '-' ? '-' + max : ''} people`;
  } else if (space.listingPrices && space.listingPrices.capacity) {
    capacity = String(space.listingPrices.capacity);
  }

  // operatingHours: build a readable string from operatingHours array
  let operatingHours = '-';
  if (Array.isArray(space.operatingHours) && space.operatingHours.length) {
    // try to detect 24/7
    const allOpen24x7 = space.operatingHours.every((d) => d.isOpen && (d.openTime === '00:00' || d.openTime === '00:00:00') && (d.closeTime === '23:59' || d.closeTime === '24:00' || d.closeTime === '23:59:59'));
    if (allOpen24x7 || space.access24x7) {
      operatingHours = '24/7 Access Available';
    } else {
      // build compact string: "mon-fri 09:00-18:00" where possible, else list first 3 days
      try {
        const openDays = space.operatingHours.filter((d) => d.isOpen);
        if (openDays.length === 7) {
          operatingHours = 'Open daily';
        } else {
          // find common open times
          const groups = {};
          openDays.forEach((d) => {
            const time = `${d.openTime || '09:00'}-${d.closeTime || '18:00'}`;
            groups[time] = groups[time] || [];
            groups[time].push(d.day);
          });
          // build strings from groups (limited to two entries for brevity)
          const parts = Object.keys(groups).slice(0, 2).map((time) => {
            const days = groups[time];
            // show like "mon-wed 09:00-18:00" or "mon,tue 09:00-18:00"
            if (days.length >= 3) {
              return `${days[0]} - ${days[days.length - 1]} ${time}`;
            }
            return `${days.join(', ')} ${time}`;
          });
          operatingHours = parts.join(' • ');
        }
      } catch (e) {
        operatingHours = '-';
      }
    }
  }

  // spaceType & area
  const spaceType = space.spaceType || space.tagline || '-';
  const area = space.totalArea ? `${space.totalArea} sq ft` : (space.area ? `${space.area} sq ft` : '-');

  return {
    location,
    capacity,
    operatingHours,
    spaceType,
    area,
  };
};

const SpaceOverview = ({ details: propDetails, description: propDescription }) => {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  // prefer props; else derive from store selectedSpace
  const derivedDetails = propDetails ?? buildDetailsFromSpace(selectedSpace);
  const derivedDescription = propDescription ?? (selectedSpace?.longDescription || selectedSpace?.shortDescription || '');

  // if neither props nor store give us anything, render nothing (keeps UI consistent)
  if (!derivedDetails) return null;

  const overviewItems = [
    { icon: 'MapPinIcon', label: 'Location', value: derivedDetails.location || '-' },
    { icon: 'UsersIcon', label: 'Capacity', value: derivedDetails.capacity || '-' },
    { icon: 'ClockIcon', label: 'Operating Hours', value: derivedDetails.operatingHours || '-' },
    { icon: 'BuildingOfficeIcon', label: 'Space Type', value: derivedDetails.spaceType || '-' },
    { icon: 'Square3Stack3DIcon', label: 'Area', value: derivedDetails.area || '-' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 font-heading text-2xl font-semibold text-foreground">
          Space Overview
        </h2>
        <p className="font-body text-base leading-relaxed text-muted-foreground">
          {derivedDescription}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {overviewItems.map((item) => (
          <div
            key={item.label}
            className="flex items-start space-x-3 rounded-lg bg-muted/50 p-4"
          >
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Icon name={item.icon} size={20} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-caption text-sm font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 font-body text-base font-medium text-foreground">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpaceOverview;