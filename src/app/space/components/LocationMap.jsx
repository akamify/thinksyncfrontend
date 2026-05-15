'use client';

import React, { useMemo, useState } from 'react';
import Icon from '../../../components/ui/AppIcon';
import { useSpaceStore } from '../../../store/useSpaceStore';

const safeJoinAddress = (addr) => {
  if (!addr) return '';

  const city = typeof addr.city === 'object' ? addr.city?.name : addr.city;

  const parts = [addr.street, city, addr.state, addr.pincode, addr.country];

  return parts.filter(Boolean).join(', ');
};

const LocationMap = ({
  address: propAddress,
  latitude: propLatitude,
  longitude: propLongitude,
  directions: propDirections,
}) => {
  const [copied, setCopied] = useState(false);
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  // Derive Data
  const addressFromStore = selectedSpace?.address ? safeJoinAddress(selectedSpace.address) : '';
  const address = propAddress || addressFromStore || '';

  const coords = selectedSpace?.address?.location?.coordinates;
  const storeLat = Array.isArray(coords) && coords.length >= 2 ? Number(coords[1]) : null;
  const storeLng = Array.isArray(coords) && coords.length >= 2 ? Number(coords[0]) : null;

  const lat = typeof propLatitude === 'number' ? propLatitude : storeLat;
  const lng = typeof propLongitude === 'number' ? propLongitude : storeLng;
  const directions = propDirections || selectedSpace?.transport?.nearestMetro || '';

  // Map URL Logic
  const mapQuery = useMemo(() => {
    if (lat != null && lng != null) return `${lat},${lng}`;
    return address ? encodeURIComponent(address) : null;
  }, [lat, lng, address]);

  const iframeSrc = mapQuery
    ? `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`
    : null;

  const directionsHref = mapQuery
    ? `https://maps.google.com/maps?q=${mapQuery}`
    : 'https://maps.google.com/';

  const handleCopy = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full overflow-x-hidden space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Location
        </h2>
        <p className="text-base text-muted-foreground">Find us in the heart of the city.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] xl:gap-8">
        {/* Left Column: Interactive Map */}
        <div className="group relative min-w-0 overflow-hidden rounded-[2rem] border border-border shadow-sm min-h-[350px] sm:min-h-[450px] lg:h-full">
          {iframeSrc ? (
            <iframe
              width="100%"
              height="100%"
              loading="lazy"
              title="Location Map"
              src={iframeSrc}
              className="absolute inset-0 border-0 transition-opacity duration-300"
            />
          ) : (
            <div className="flex h-full min-h-[400px] flex-col items-center justify-center bg-muted/30 p-8 text-center">
              <Icon name="MapIcon" size={48} className="mb-4 text-muted-foreground/30" />
              <p className="font-medium text-muted-foreground">Map view unavailable</p>
            </div>
          )}

          {/* Floating Action: Copy Address */}
          <button
            onClick={handleCopy}
            className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-center gap-2 rounded-full border border-border bg-background/95 px-4 py-2.5 text-sm font-semibold text-foreground shadow-lg backdrop-blur-md transition-all hover:bg-background active:scale-95 sm:bottom-5 sm:left-auto sm:right-5 sm:w-auto sm:px-5"
          >
            <Icon
              name={copied ? 'CheckIcon' : 'CopyIcon'}
              size={16}
              className={copied ? 'text-green-500' : 'text-muted-foreground'}
            />
            {copied ? 'Copied!' : 'Copy Address'}
          </button>
        </div>

        {/* Right Column: Details & Landmarks */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* Main Info Card */}
          <div className="flex flex-col rounded-[2rem] border border-border/50 bg-secondary/30 p-5 shadow-sm sm:p-6">
            <div className="space-y-6 flex-1">
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="mt-1 flex text-primary">
                  <Icon name="MapPinIcon" size={22} className="stroke-[1.5]" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">Address</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {address || 'Address not provided.'}
                  </p>
                </div>
              </div>

              {/* Getting Here */}
              <div className="flex items-start gap-4">
                <div className="mt-1 flex text-muted-foreground">
                  <Icon name="HelpCircleIcon" size={22} className="stroke-[1.5]" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">Getting Here</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {directions || 'Nearest transit info not available.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Open in Map Button */}
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25 active:translate-y-0"
            >
              <span>Open in Google Maps</span>
              <Icon name="ExternalLinkIcon" size={16} className="opacity-80" />
            </a>
          </div>

          {/* Landmarks Outline Card */}
          <div className="rounded-[2rem] border border-border/60 bg-transparent p-5 sm:p-6">
            <h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
              Nearby Landmarks
            </h3>

            <div className="flex flex-col gap-4">
              {[
                { label: 'Metro Station', dist: '500m', icon: 'TrainIcon' },
                { label: 'Bus Stop', dist: '200m', icon: 'BusIcon' },
                { label: 'Shopping Mall', dist: '1.2km', icon: 'ShoppingBagIcon' },
              ].map((item, i) => (
                <div key={i} className="group flex items-center justify-between transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="text-muted-foreground/60 transition-colors group-hover:text-primary">
                      <Icon name="CheckCircleIcon" size={16} className="stroke-[1.5]" />
                    </div>
                    <span className="text-sm font-medium text-foreground/80">{item.label}</span>
                  </div>
                  <span className="text-xs font-bold text-foreground">{item.dist}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationMap;
