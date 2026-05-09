"use client";

import { Clock3, MapPinned, ShieldCheck, Sparkles, Tag, Users } from "lucide-react";

import { getSpaceVariant } from "@/utils/workspaceExperience";

function OfferPill({ icon: Icon, title, subtitle }) {
  return (
    <div className="min-w-[220px] rounded-[22px] border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-orange-50 text-orange-700">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{title}</p>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export default function ListingOffersStrip({ spaces = [], shortTerm = false }) {
  const featuredCount = spaces.filter((space) => space?.isFeatured).length;
  const longTermCount = spaces.filter(
    (space) => getSpaceVariant(space) !== "coworking_short_term",
  ).length;
  const instantCount = spaces.filter(
    (space) => getSpaceVariant(space) === "coworking_short_term",
  ).length;

  const pills = shortTerm
    ? [
        {
          icon: MapPinned,
          title: "Map-first discovery",
          subtitle: "Hover cards to sync markers on the live panel",
        },
        {
          icon: Clock3,
          title: `${instantCount || spaces.length} flexi options`,
          subtitle: "Short-term inventory surfaced from bookable resources",
        },
        {
          icon: ShieldCheck,
          title: "Verified booking flow",
          subtitle: "Resource-first cards with mode-based pricing",
        },
      ]
    : [
        {
          icon: Sparkles,
          title: "Workspace advisory included",
          subtitle: "Shortlist, pricing guidance, and tours in one place",
        },
        {
          icon: Users,
          title: `${longTermCount || spaces.length} long-term options`,
          subtitle: "Private offices, managed spaces, and coworking inventory",
        },
        {
          icon: Tag,
          title: `${featuredCount} featured spaces`,
          subtitle: "Promoted inventory highlighted for faster discovery",
        },
      ];

  return (
    <div className="overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex gap-3">
        {pills.map((pill) => (
          <OfferPill key={pill.title} icon={pill.icon} title={pill.title} subtitle={pill.subtitle} />
        ))}
      </div>
    </div>
  );
}
