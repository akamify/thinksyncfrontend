// src/components/listing/AmenitiesSection.jsx
"use client";

import React, { useMemo } from "react";
import Icon from "../../../components/ui/AppIcon";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useSpaceStore } from "../../../store/useSpaceStore";
import { useSearchParams } from "next/navigation";

/**
 * AmenitiesSection
 * - props.amenities (optional) — if present, use it (keeps compatibility)
 * - otherwise use selectedSpace from store
 * - if store has no selectedSpace, try to fetch using slug from URL and populate store
 *
 * UI / classes preserved exactly as provided.
 */

export default function AmenitiesSection({ amenities: incomingAmenities }) {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const searchParams = useSearchParams();

  // helper: extract slug from query param ?slug= or ?id= or fallback to last path segment
  const getSlugFromUrl = () => {
    try {
      const qSlug = searchParams?.get("slug") || searchParams?.get("id");
      if (qSlug) return qSlug;
      if (typeof window !== "undefined") {
        const path = window.location.pathname || "";
        const parts = path.split("/").filter(Boolean);
        // common routes: /space/:slug or /listing/:slug or /listing-details/:slug
        return parts.length ? parts[parts.length - 1] : null;
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  // fetcher that requests full space details by slug
  const fetchSpaceBySlug = async (slug) => {
    if (!slug) return null;
    const res = await axios.get(`/api/space/${slug}`);
    return res.data && res.data.data ? res.data.data : null;
  };

  const slug = getSlugFromUrl();

  // If there's no selectedSpace, try to fetch and populate store.
  const { data: fetchedSpace, isFetching } = useQuery({
    queryKey: ["space", slug],
    queryFn: () => fetchSpaceBySlug(slug),

    enabled: !selectedSpace && Boolean(slug),

    onSuccess: (space) => {
      if (space && typeof setSelectedSpace === "function") {
        setSelectedSpace(space);
      }
    },

    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });

  // final amenities array priority:
  // 1) incomingAmenities prop
  // 2) selectedSpace.amenities
  // 3) fetchedSpace.amenities
  const amenities = useMemo(() => {
    if (Array.isArray(incomingAmenities) && incomingAmenities.length) return incomingAmenities;
    if (selectedSpace && Array.isArray(selectedSpace.amenities) && selectedSpace.amenities.length)
      return selectedSpace.amenities;
    if (fetchedSpace && Array.isArray(fetchedSpace.amenities) && fetchedSpace.amenities.length)
      return fetchedSpace.amenities;
    return [];
  }, [incomingAmenities, selectedSpace, fetchedSpace]);

  if (!amenities || amenities.length === 0) {
    // keep markup simple and return null if nothing; you can replace with a skeleton if you want
    return null;
  }

  // map raw API amenity types/keys to UI category labels and icon names used in your theme
  const typeToCategoryLabel = {
    workspace: "Workspace Features",
    technology: "Technology",
    food: "Food & Beverage",
    service: "Additional Services",
    other: "Additional Services",
  };

  const keyToIconMap = {
    "meeting_rooms": "UserGroupIcon",
    "private_cabins": "BuildingOfficeIcon",
    "air_conditioning": "CloudIcon",
    "high-speed_wifi": "WifiIcon",
    "printing__scanning": "PrinterIcon",
    "video_conferencing": "VideoCameraIcon",
    "coffee__tea": "CakeIcon",
    "cafeteria": "BuildingStorefrontIcon",
    "parking_space": "TruckIcon",
    "reception_services": "UserIcon",
    // add more mappings as needed
  };

  // normalize amenities into objects like { id, name, icon, category }
  const normalized = amenities
    .map((a, idx) => {
      // API may have { key, label, type, available, description }
      const key = a.key || a.id || `amen-${idx}`;
      const name = a.label || a.name || a.title || key;
      const rawType = (a.type || "").toString().toLowerCase();
      const category = typeToCategoryLabel[rawType] || (a.category || "Other");
      const icon = keyToIconMap[key] || (a.icon ? a.icon : "CheckCircleIcon");
      return {
        id: key,
        name,
        icon,
        category,
        raw: a,
      };
    })
    // optionally filter out unavailable items
    .filter((x) => x && x.name);

  // group categories preserving your previous ordering (by category label)
  const categories = Array.from(new Set(normalized.map((a) => a.category)));

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Amenities & Features [Include]
      </h2>

      <div className="space-y-6">
        {categories.map((category) => (
          <div key={category}>
            <h3 className="mb-4 font-body text-lg font-medium text-foreground">{category}</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {normalized
                .filter((amenity) => amenity.category === category)
                .map((amenity) => (
                  <div
                    key={amenity.id}
                    className="flex items-center space-x-3 rounded-lg border border-border bg-card p-3 transition-smooth hover:border-primary/30 hover:bg-primary/5"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon name={amenity.icon} size={18} className="text-primary" />
                    </div>
                    <span className="font-body text-sm font-medium text-foreground">
                      {amenity.name}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}