"use client";

import React, { useMemo } from "react";
import {
  Building2,
  MapPin,
  TrainFront,
  BusFront,
  Navigation2,
  Users,
  Clock3,
  Sparkles,
  BadgeInfo,
  Layers3,
  ShieldCheck,
} from "lucide-react";

function splitParagraphs(text) {
  if (!text) return [];
  return String(text)
    .split(/\n\s*\n/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function formatLabel(value) {
  if (!value) return null;
  return String(value)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatOperatingHours(space) {
  const hours = Array.isArray(space?.operatingHours) ? space.operatingHours : [];
  const openDays = hours.filter((day) => day?.isOpen);

  if (!hours.length) return null;

  const weekday = openDays.find((d) => d.day === "monday");
  const saturday = hours.find((d) => d.day === "saturday");
  const sunday = hours.find((d) => d.day === "sunday");

  const weekdayText = weekday
    ? `${weekday.openTime || "09:00"} - ${weekday.closeTime || "18:00"}`
    : "09:00 - 18:00";

  const weekendText =
    saturday && sunday
      ? `${saturday.isOpen ? `${saturday.openTime || "09:00"} - ${saturday.closeTime || "18:00"}` : "Closed"} / ${
          sunday.isOpen ? `${sunday.openTime || "09:00"} - ${sunday.closeTime || "18:00"}` : "Closed"
        }`
      : null;

  return {
    weekdayText,
    weekendText,
  };
}

function InfoCard({ icon: Icon, label, value }) {
  if (!value) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            {label}
          </p>
          <p className="mt-1 text-sm font-semibold leading-6 text-slate-900">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
      {children}
    </span>
  );
}

export default function AboutSection({ space }) {
  if (!space) return null;

  const paragraphs = useMemo(() => splitParagraphs(space?.longDescription), [space?.longDescription]);

  const city = space?.address?.city?.name || null;
  const state = space?.address?.state || null;
  const country = space?.address?.country || null;

  const locationText = [space?.address?.street, city, state, country]
    .filter(Boolean)
    .join(", ");

  const transport = space?.transport || {};
  const operating = formatOperatingHours(space);

  const centerDetails = space?.centerDetails || {};
  const totalSeats = centerDetails?.totalSeats || null;
  const totalFloors = centerDetails?.totalBuildingFloors || null;
  const totalArea = centerDetails?.totalCenterArea || null;

  const highlights = [
    space?.tagline,
    space?.spaceType ? formatLabel(space.spaceType) : null,
    space?.bookingRules?.supportsHourly ? "Hourly booking supported" : null,
    space?.bookingRules?.supportsDaily ? "Daily booking supported" : null,
    space?.bookingRules?.supportsWeekly ? "Weekly booking supported" : null,
    space?.bookingRules?.supportsMonthly ? "Monthly booking supported" : null,
    space?.access24x7 ? "24x7 access" : null,
  ].filter(Boolean);

  const featuredAmenities = (Array.isArray(space?.amenities) ? space.amenities : [])
    .filter((item) => item?.available)
    .slice(0, 6);

  const nearbyPlaces = [
    transport?.nearestMetro ? `Metro: ${transport.nearestMetro}` : null,
    transport?.nearestBusStop ? `Bus: ${transport.nearestBusStop}` : null,
    transport?.nearestRailway ? `Railway: ${transport.nearestRailway}` : null,
  ].filter(Boolean);

  const summaryText =
    paragraphs[0] ||
    `Explore ${space?.name || "this space"} with flexible workspace options, modern amenities, and convenient access to nearby business hubs.`;

  return (
    <section id="about" className="scroll-mt-24 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-600">
            About
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            About {space?.name || "this space"}
          </h2>
        </div>

        <div className="hidden rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 sm:inline-flex">
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          Workspace overview
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="min-w-0">
          <p className="text-sm leading-7 text-slate-700 sm:text-[15px]">
            {summaryText}
          </p>

          {paragraphs.length > 1 ? (
            <div className="mt-5 space-y-4">
              {paragraphs.slice(1).map((paragraph, index) => (
                <p
                  key={`about-paragraph-${index}`}
                  className="text-sm leading-7 text-slate-700 sm:text-[15px]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}

          {highlights.length > 0 ? (
            <div className="mt-6">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Highlights
              </p>
              <div className="flex flex-wrap gap-2">
                {highlights.map((item) => (
                  <Pill key={item}>
                    <BadgeInfo className="mr-1.5 h-3.5 w-3.5 text-slate-500" />
                    {item}
                  </Pill>
                ))}
              </div>
            </div>
          ) : null}

          {featuredAmenities.length > 0 ? (
            <div className="mt-6">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Amenities mentioned
              </p>
              <div className="flex flex-wrap gap-2">
                {featuredAmenities.map((amenity) => (
                  <Pill key={amenity.key || amenity.label}>
                    <ShieldCheck className="mr-1.5 h-3.5 w-3.5 text-slate-500" />
                    {amenity.label}
                  </Pill>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid gap-3">
          <InfoCard icon={MapPin} label="Location" value={locationText} />
          <InfoCard
            icon={Users}
            label="Capacity"
            value={
              totalSeats
                ? `${totalSeats} seats${totalFloors ? ` • ${totalFloors} floors` : ""}`
                : totalFloors
                  ? `${totalFloors} floors`
                  : null
            }
          />
          <InfoCard
            icon={Building2}
            label="Total area"
            value={totalArea ? `${Number(totalArea).toLocaleString("en-IN")} sq ft` : null}
          />
          <InfoCard
            icon={Navigation2}
            label="Transport"
            value={nearbyPlaces.length ? nearbyPlaces.join(" • ") : null}
          />
          <InfoCard
            icon={Clock3}
            label="Operating hours"
            value={
              operating
                ? operating.weekdayText + (operating.weekendText ? ` • Weekend: ${operating.weekendText}` : "")
                : null
            }
          />
          <InfoCard
            icon={TrainFront}
            label="Access"
            value={space?.access24x7 ? "24x7 enabled" : "Restricted access"}
          />
        </div>
      </div>
    </section>
  );
}   