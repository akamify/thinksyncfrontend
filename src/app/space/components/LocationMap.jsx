// src/components/listing/LocationMap.jsx
"use client";

import React, { useMemo } from "react";
import Icon from "../../../components/ui/AppIcon";
import { useSpaceStore } from "../../../store/useSpaceStore";

const safeJoinAddress = (addr) => {
  if (!addr) return "";
  const parts = [];
  if (addr.street) parts.push(addr.street);
  if (addr.city) parts.push(addr.city);
  if (addr.state) parts.push(addr.state);
  if (addr.pincode) parts.push(addr.pincode);
  if (addr.country) parts.push(addr.country);
  return parts.filter(Boolean).join(", ");
};

const LocationMap = ({ address: propAddress, latitude: propLatitude, longitude: propLongitude, directions: propDirections }) => {
  // fall back to store selectedSpace if props not passed
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);

  // derive address string if not provided via props
  const addressFromStore = selectedSpace?.address ? safeJoinAddress(selectedSpace.address) : "";
  const address = propAddress || addressFromStore || "";

  // coords in API response are usually [lon, lat]
  const coords = selectedSpace?.address?.location?.coordinates;
  const storeLatitude = Array.isArray(coords) && coords.length >= 2 ? Number(coords[1]) : null;
  const storeLongitude = Array.isArray(coords) && coords.length >= 2 ? Number(coords[0]) : null;

  const latitude = typeof propLatitude === "number" && !Number.isNaN(propLatitude) ? propLatitude : (typeof storeLatitude === "number" ? storeLatitude : null);
  const longitude = typeof propLongitude === "number" && !Number.isNaN(propLongitude) ? propLongitude : (typeof storeLongitude === "number" ? storeLongitude : null);

  const directions = propDirections || selectedSpace?.transport?.nearestMetro || "";

  // build google maps query: prefer coords, otherwise use address string
  const mapQuery = useMemo(() => {
    if (latitude != null && longitude != null) {
      // coordinates available -> use lat,lng
      return `${latitude},${longitude}`;
    }
    if (address) {
      // fallback to address text search
      return encodeURIComponent(address);
    }
    return null;
  }, [latitude, longitude, address]);

  const iframeSrc = mapQuery ? `https://www.google.com/maps?q=${mapQuery}&z=15&output=embed` : null;
  const directionsHref = mapQuery ? `https://www.google.com/maps?q=${mapQuery}&z=15` : "https://www.google.com/maps";

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Location & Directions
      </h2>

      <div className="grid gap-6 lg:grid-cols-[1fr,400px]">
        {/* Map */}
        <div className="overflow-hidden rounded-xl border border-border shadow-warm-md">
          <div className="aspect-[16/10] w-full">
            {iframeSrc ? (
              <iframe
                width="100%"
                height="100%"
                loading="lazy"
                title={address || "Location map"}
                referrerPolicy="no-referrer-when-downgrade"
                src={iframeSrc}
                className="border-0"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted p-6 text-center">
                <div>
                  <p className="mb-2 text-sm font-medium text-foreground">Location not available</p>
                  <p className="text-xs text-muted-foreground">No coordinates or address found for this listing.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Location Details */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6 shadow-warm-sm">
            <div className="mb-4 flex items-start space-x-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon name="MapPinIcon" size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="mb-2 font-body text-base font-medium text-foreground">
                  Address
                </h3>
                <p className="font-body text-sm leading-relaxed text-muted-foreground">
                  {address || "Address not provided."}
                </p>
              </div>
            </div>

            <div className="mb-4 flex items-start space-x-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon name="MapIcon" size={20} className="text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="mb-2 font-body text-base font-medium text-foreground">
                  How to Reach
                </h3>
                <p className="font-body text-sm leading-relaxed text-muted-foreground">
                  {directions || "Directions not available."}
                </p>
              </div>
            </div>

            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center space-x-2 rounded-lg bg-primary px-6 py-3 font-body text-base font-medium text-primary-foreground shadow-warm-md transition-smooth hover:scale-[0.98] hover:shadow-warm-lg focus:outline-none focus:ring-3 focus:ring-ring focus:ring-offset-2 active:scale-95"
            >
              <Icon name="MapIcon" size={20} />
              <span>Get Directions</span>
            </a>
          </div>

          {/* Nearby Landmarks */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-warm-sm">
            <h3 className="mb-4 font-body text-base font-medium text-foreground">
              Nearby Landmarks
            </h3>
            <ul className="space-y-3">
              {[
                'Metro Station - 500m',
                'Bus Stop - 200m',
                'Shopping Mall - 1.2km',
                'Restaurant Area - 300m',
              ].map((landmark, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <Icon
                    name="MapPinIcon"
                    size={16}
                    className="flex-shrink-0 text-primary"
                  />
                  <span className="font-body text-sm text-muted-foreground">
                    {landmark}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationMap;