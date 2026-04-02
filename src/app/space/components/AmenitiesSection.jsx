"use client";

import React, { useMemo, useCallback } from "react";
import Icon from "../../../components/ui/AppIcon";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useSpaceStore } from "../../../store/useSpaceStore";
import { useSearchParams } from "next/navigation";

const RESOURCE_FOCUS_EVENT = "space:focus-resource";

/**
 * AmenitiesSection
 * - props.amenities (optional) — if present, use it (keeps compatibility)
 * - otherwise use selectedSpace from store
 * - if store has no selectedSpace, try to fetch using slug from URL and populate store
 *
 * UI / classes preserved as much as possible.
 */

export default function AmenitiesSection({ amenities: incomingAmenities }) {
  const selectedSpace = useSpaceStore((s) => s.selectedSpace);
  const setSelectedSpace = useSpaceStore((s) => s.setSelectedSpace);
  const searchParams = useSearchParams();

  const getSlugFromUrl = () => {
    try {
      const qSlug = searchParams?.get("slug") || searchParams?.get("id");
      if (qSlug) return qSlug;
      if (typeof window !== "undefined") {
        const path = window.location.pathname || "";
        const parts = path.split("/").filter(Boolean);
        return parts.length ? parts[parts.length - 1] : null;
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  const fetchSpaceBySlug = async (slug) => {
    if (!slug) return null;
    const res = await axios.get(`/api/space/${slug}`);
    return res.data && res.data.data ? res.data.data : null;
  };

  const slug = getSlugFromUrl();

  const { data: fetchedSpace } = useQuery({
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

  const amenities = useMemo(() => {
    if (Array.isArray(incomingAmenities) && incomingAmenities.length) return incomingAmenities;
    if (selectedSpace && Array.isArray(selectedSpace.amenities) && selectedSpace.amenities.length)
      return selectedSpace.amenities;
    if (fetchedSpace && Array.isArray(fetchedSpace.amenities) && fetchedSpace.amenities.length)
      return fetchedSpace.amenities;
    return [];
  }, [incomingAmenities, selectedSpace, fetchedSpace]);

  if (!amenities || amenities.length === 0) {
    return null;
  }

  const typeToCategoryLabel = {
    workspace: "Workspace Features",
    technology: "Technology",
    food: "Food & Beverage",
    service: "Additional Services",
    other: "Additional Services",
  };

  const keyToIconMap = {
    meeting_rooms: "UserGroupIcon",
    private_cabins: "BuildingOfficeIcon",
    air_conditioning: "CloudIcon",
    "high-speed_wifi": "WifiIcon",
    printing__scanning: "PrinterIcon",
    video_conferencing: "VideoCameraIcon",
    "coffee__tea": "CakeIcon",
    cafeteria: "BuildingStorefrontIcon",
    parking_space: "TruckIcon",
    reception_services: "UserIcon",
  };

  const normalizeCategory = (a) => {
    const rawType = (a?.type || "").toString().toLowerCase().trim();
    const rawCategory = (a?.category || "").toString().toLowerCase().trim();

    if (rawType in typeToCategoryLabel) return typeToCategoryLabel[rawType];

    if (rawCategory.includes("workspace")) return "Workspace Features";
    if (rawCategory.includes("technology")) return "Technology";
    if (rawCategory.includes("food")) return "Food & Beverage";
    if (rawCategory.includes("service")) return "Additional Services";
    if (rawCategory) return a.category;

    return "Other";
  };

  const getResourceFocusQuery = useCallback((amenity) => {
    const key = (amenity?.id || amenity?.raw?.key || "").toString().toLowerCase().trim();
    const label = (amenity?.name || "").toString().toLowerCase().trim();

    const map = {
      meeting_rooms: "meeting room",
      private_cabins: "private cabin",
      conference_area: "conference room",
      open_desk: "open desk",
    };

    if (map[key]) return map[key];
    if (map[label]) return map[label];

    if (label.includes("meeting")) return "meeting room";
    if (label.includes("private cabin")) return "private cabin";
    if (label.includes("conference")) return "conference room";
    if (label.includes("open desk")) return "open desk";

    return "";
  }, []);

  const handleAmenityClick = useCallback(
    (amenity) => {
      const query = getResourceFocusQuery(amenity);
      if (!query || typeof window === "undefined") return;

      window.dispatchEvent(
        new CustomEvent(RESOURCE_FOCUS_EVENT, {
          detail: {
            query,
            amenityKey: amenity?.id || amenity?.raw?.key || "",
            amenityName: amenity?.name || "",
          },
        })
      );
    },
    [getResourceFocusQuery]
  );

  const normalized = amenities
    .map((a, idx) => {
      const key = a.key || a.id || `amen-${idx}`;
      const name = a.label || a.name || a.title || key;
      const category = normalizeCategory(a);
      const icon = keyToIconMap[key] || (a.icon ? a.icon : "CheckCircleIcon");

      return {
        id: key,
        name,
        icon,
        category,
        raw: a,
      };
    })
    .filter((x) => x && x.name);

  const categoryOrder = [
    "Workspace Features",
    "Technology",
    "Food & Beverage",
    "Additional Services",
    "Other",
  ];

  const categories = Array.from(new Set(normalized.map((a) => a.category))).sort((a, b) => {
    const aIndex = categoryOrder.indexOf(a);
    const bIndex = categoryOrder.indexOf(b);

    const safeA = aIndex === -1 ? categoryOrder.length : aIndex;
    const safeB = bIndex === -1 ? categoryOrder.length : bIndex;

    if (safeA !== safeB) return safeA - safeB;
    return a.localeCompare(b);
  });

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
                .map((amenity) => {
                  const canFocusResource = Boolean(getResourceFocusQuery(amenity));

                  return (
                    <button
                      key={amenity.id}
                      type="button"
                      onClick={() => handleAmenityClick(amenity)}
                      disabled={!canFocusResource}
                      title={
                        canFocusResource
                          ? "Click to focus matching resource"
                          : "No matching resource to focus"
                      }
                      className={`flex items-center space-x-3 rounded-lg border border-border bg-card p-3 text-left transition-smooth hover:border-primary/30 hover:bg-primary/5 ${
                        canFocusResource ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <Icon name={amenity.icon} size={18} className="text-primary" />
                      </div>
                      <span className="font-body text-sm font-medium text-foreground">
                        {amenity.name}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}