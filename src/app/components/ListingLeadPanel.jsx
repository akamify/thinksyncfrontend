"use client";

import { ArrowRight, BadgeCheck, PhoneCall, ShieldCheck, Sparkles } from "lucide-react";

import {
  formatCurrency,
  getCheapestSeatingOption,
  getCommercialPrice,
  getDisplaySpaceTypeLabel,
  getLeadCtaLabel,
  getLocationLabel,
  getSpaceVariant,
  getVirtualOfficeStartingPrice,
} from "@/utils/workspaceExperience";

function getStaticPanelCopy() {
  return {
    kicker: "myHQ consultant",
    title: "Upgrade your office with expert support",
    description:
      "Get guidance on location, layout, pricing, and the right workspace setup for your team.",
    bullets: [
      "Guidance on location & setup",
      "Curated workspace tours",
      "Design & layout assistance",
      "End-to-end deal support",
    ],
    price: null,
    ctaLabel: "Connect with us",
  };
}

function getPanelCopy(space, staticMode = false) {
  if (staticMode || !space) {
    return getStaticPanelCopy();
  }

  const variant = getSpaceVariant(space);

  if (variant === "virtual_office") {
    return {
      kicker: "Virtual office expert",
      title: "Need the right registration setup?",
      description:
        "Compare GST registration, company registration, and business address plans with one callback.",
      bullets: ["Plan matching", "Fast quote support", "Compliance-ready inventory"],
      price: {
        amount: getVirtualOfficeStartingPrice(space),
        unit: "/ month",
      },
      ctaLabel: "Get Best Quote",
    };
  }

  if (variant === "coworking_long_term") {
    const seat = getCheapestSeatingOption(space);

    return {
      kicker: "Workspace advisor",
      title: "Get the best monthly seat quote",
      description:
        "We surface the lowest backend seating option first and help you compare the rest before you enquire.",
      bullets: ["Seat mix guidance", "Lease negotiation support", "Site visit coordination"],
      price: {
        amount: Number(seat?.pricing?.amount || 0),
        unit: seat?.pricing?.unit === "per_cabin" ? "/ cabin / month" : "/ desk / month",
      },
      ctaLabel: "Get Best Price",
    };
  }

  const commercialPrice = getCommercialPrice(space);

  return {
    kicker: "Enterprise workspace help",
    title: `Shortlist the right ${getDisplaySpaceTypeLabel(space).toLowerCase()}`,
    description:
      "Talk to a workplace specialist for pricing, fit-out, move-in timelines, and commercial terms.",
    bullets: ["Verified inventory", "Commercial support", "Tour assistance"],
    price: {
      amount: Number(commercialPrice?.amount || 0),
      unit: commercialPrice?.unit || "/ month",
    },
    ctaLabel: getLeadCtaLabel(space || {}),
  };
}

export default function ListingLeadPanel({
  space,
  staticMode = false,
  onPrimaryAction,
  onSecondaryAction,
}) {
  const copy = getPanelCopy(space || null, staticMode);
  const variant = getSpaceVariant(space || {});
  const ctaLabel =
    staticMode || !space
      ? copy.ctaLabel || "Connect with us"
      : variant === "private_office"
        ? "Get Best Price"
        : getLeadCtaLabel(space || {});
  const contactPhone = space?.contact?.managerPhone || space?.contact?.phone || "";

  return (
    <aside className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-700">
        <Sparkles className="h-3.5 w-3.5" />
        {copy.kicker}
      </div>

      <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
        {copy.title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{copy.description}</p>

      {space?.name && !staticMode ? (
        <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">{space.name}</p>
          <p className="mt-1 text-sm text-slate-500">{getLocationLabel(space)}</p>
          {copy.price?.amount > 0 ? (
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {formatCurrency(copy.price.amount)}
              <span className="text-sm font-medium text-slate-500"> {copy.price.unit}</span>
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">Talk to our workspace consultant</p>
          <p className="mt-1 text-sm text-slate-500">
            We will recommend the best office options based on your budget and team size.
          </p>
        </div>
      )}

      <div className="mt-5 space-y-2">
        {copy.bullets.map((item) => (
          <div key={item} className="flex items-center gap-2 text-sm text-slate-600">
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          {ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onSecondaryAction || onPrimaryAction}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <PhoneCall className="h-4 w-4" />
          Talk to an expert
        </button>
      </div>

      <div className="mt-5 rounded-[22px] bg-slate-50 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-slate-700 shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Dedicated workspace support</p>
            <p className="text-xs text-slate-500">
              {contactPhone
                ? `Call available on ${contactPhone}`
                : "Zero-brokerage guidance from shortlist to close"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}