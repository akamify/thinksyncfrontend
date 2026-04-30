// src/components/FeaturedListings.jsx
"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Icon from "@/components/ui/AppIcon";
import SpaceCard from "../../../app/landing-page/components/SpaceCard";
import { fetchSpaces } from "../../../api/spaceApi";

export default function FeaturedListings() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["spaces-featured"],
    queryFn: fetchSpaces,
  });

  if (isLoading) {
    return (
      <section className="relative overflow-hidden bg-background px-4 py-20 lg:py-28">
        <div className="mx-auto max-w-8xl">
          <p>Loading...</p>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="relative overflow-hidden bg-background px-4 py-20 lg:py-28">
        <div className="mx-auto max-w-8xl">
          <p>Failed to load listings</p>
        </div>
      </section>
    );
  }

  const spaces = data || [];

  return (
    <section className="relative overflow-hidden bg-background px-4 py-20 lg:py-28">
      <div className="absolute top-0 left-1/2 -z-10 h-64 w-full -translate-x-1/2 bg-gradient-to-b from-primary/5 to-transparent opacity-50" />

      <div className="mx-auto max-w-8xl">
        {/* Header */}
        <div className="mb-12 text-center md:mb-16">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 backdrop-blur-sm">
            <Icon name="StarIcon" size={14} className="animate-pulse text-primary" variant="solid" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Handpicked Spaces</span>
          </div>
          <h2 className="mb-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Premium <span className="text-primary">Co-working</span> Hubs
          </h2>
          <p className="mx-auto max-w-2xl text-base text-muted-foreground md:text-lg">
            Discover workspaces that blend comfort, community, and productivity in India's top business districts.
          </p>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((s) => (
            <SpaceCard
              key={s._id}
              listing={{
                ...s,
                listingPrices: s.listingPrices || {},
                startingPrice: s.startingPrice,
              }}
            />
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-16 flex justify-center md:mt-24">
          <Link
            href="/listings-grid"
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-primary px-10 py-4 text-sm font-bold text-primary-foreground transition-all hover:pr-14 hover:shadow-2xl active:scale-95"
          >
            <span className="relative z-10">Browse All Spaces</span>
            <Icon
              name="ArrowRightIcon"
              size={18}
              className="absolute right-4 translate-x-4 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}