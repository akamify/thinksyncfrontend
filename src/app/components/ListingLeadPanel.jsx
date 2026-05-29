"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Mail,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { fetchAssignedConsultant } from "@/lib/api";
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

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] || "T"}${parts[1]?.[0] || "S"}`.toUpperCase();
}

function firstName(name = "") {
  return String(name || "our consultant").trim().split(/\s+/)[0] || "our consultant";
}

function getCityFromSpace(space) {
  return (
    space?.location?.citySlug ||
    space?.location?.cityName ||
    space?.address?.city?.slug ||
    space?.address?.city?.name ||
    space?.city ||
    ""
  );
}

function getStaticPanelCopy(consultant) {
  const name = consultant?.name ? `${firstName(consultant.name)} & team` : "expert support";

  return {
    kicker: "ThinkSync consultant",
    title: `Upgrade your office with ${name}`,
    description:
      consultant?.supportText ||
      "Get guidance on location, layout, pricing, and the right workspace setup for your team.",
    bullets: [
      "Guidance on location & setup",
      "Curated workspace tours",
      "Design & layout assistance",
      "End-to-end deal support",
    ],
    price: null,
    ctaLabel: consultant?.name ? `Contact ${firstName(consultant.name)}` : "Connect with us",
  };
}

function getPanelCopy(space, consultant, staticMode = false) {
  if (staticMode || !space) {
    return getStaticPanelCopy(consultant);
  }

  const variant = getSpaceVariant(space);
  const consultantName = consultant?.name ? firstName(consultant.name) : "a ThinkSync expert";

  if (variant === "virtual_office") {
    return {
      kicker: "Virtual office expert",
      title: `Get your virtual office with ${consultantName}`,
      description:
        consultant?.supportText ||
        "Compare GST registration, company registration, and business address plans with one callback.",
      bullets: ["Plan matching", "Fast quote support", "Compliance-ready inventory"],
      price: {
        amount: getVirtualOfficeStartingPrice(space),
        unit: "/ month",
      },
      ctaLabel: consultant?.name ? `Contact ${firstName(consultant.name)}` : "Get Best Quote",
    };
  }

  if (variant === "coworking_long_term") {
    const seat = getCheapestSeatingOption(space);

    return {
      kicker: "Workspace advisor",
      title: `Interested in ${space.name || "this workspace"}?`,
      description:
        consultant?.supportText ||
        "Compare monthly seats, cabins, tours, and pricing with the consultant assigned to this city.",
      bullets: ["Seat mix guidance", "Lease negotiation support", "Site visit coordination"],
      price: {
        amount: Number(seat?.pricing?.amount || 0),
        unit: seat?.pricing?.unit === "per_cabin" ? "/ cabin / month" : "/ desk / month",
      },
      ctaLabel: consultant?.name ? `Contact ${firstName(consultant.name)}` : "Get Best Price",
    };
  }

  const commercialPrice = getCommercialPrice(space);

  return {
    kicker: "Enterprise workspace help",
    title: `Interested in ${space.name || getDisplaySpaceTypeLabel(space)}?`,
    description:
      consultant?.supportText ||
      "Talk to a workplace specialist for pricing, fit-out, move-in timelines, and commercial terms.",
    bullets: ["Verified inventory", "Commercial support", "Tour assistance"],
    price: {
      amount: Number(commercialPrice?.amount || 0),
      unit: commercialPrice?.unit || "/ month",
    },
    ctaLabel: consultant?.name
      ? `Contact ${firstName(consultant.name)}`
      : getLeadCtaLabel(space || {}),
  };
}

function buildRoutingParams({ space, city, product, spaceType, pageType }) {
  const variant = getSpaceVariant(space || {});
  const currentPath =
    typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "";

  return {
    listingId: space?._id || space?.id || undefined,
    listingSlug: space?.slug || undefined,
    city: getCityFromSpace(space) || city || undefined,
    product: product || variant || space?.normalizedSpaceType || space?.spaceType || undefined,
    spaceType: spaceType || space?.normalizedSpaceType || space?.spaceType || variant || undefined,
    pageType: pageType || (space?._id ? "listing_details" : "listing"),
    sourceUrl: currentPath,
  };
}

export default function ListingLeadPanel({
  space,
  staticMode = false,
  city = "",
  product = "",
  spaceType = "",
  pageType = "",
  onPrimaryAction,
  onSecondaryAction,
  onConsultantResolved,
}) {
  const [consultant, setConsultant] = useState(null);
  const [loadingConsultant, setLoadingConsultant] = useState(false);

  const routingParams = useMemo(
    () => buildRoutingParams({ space, city, product, spaceType, pageType }),
    [city, pageType, product, space, spaceType],
  );

  useEffect(() => {
    let mounted = true;

    async function loadConsultant() {
      setLoadingConsultant(true);
      try {
        const payload = await fetchAssignedConsultant(routingParams);
        const nextConsultant = payload?.consultant || null;
        if (!mounted) return;
        setConsultant(nextConsultant);
        onConsultantResolved?.(nextConsultant, payload?.context || null);
      } catch (error) {
        if (mounted) {
          setConsultant(null);
          onConsultantResolved?.(null, null);
        }
      } finally {
        if (mounted) setLoadingConsultant(false);
      }
    }

    loadConsultant();

    return () => {
      mounted = false;
    };
  }, [onConsultantResolved, routingParams]);

  const copy = getPanelCopy(space || null, consultant, staticMode);
  const variant = getSpaceVariant(space || {});
  const ctaLabel =
    copy.ctaLabel ||
    (staticMode || !space
      ? "Connect with us"
      : variant === "private_office"
        ? "Get Best Price"
        : getLeadCtaLabel(space || {}));

  return (
    <aside className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-700">
        <Sparkles className="h-3.5 w-3.5" />
        {copy.kicker}
      </div>

      <h3 className="mt-4 text-[24px] font-semibold leading-tight tracking-tight text-slate-950">
        {copy.title}
      </h3>

      <div className="mt-5 flex items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-100 text-base font-bold text-slate-700">
          {consultant?.profileImageUrl ? (
            <img
              src={consultant.profileImageUrl}
              alt={consultant.name}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(consultant?.name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-slate-950">
            {consultant?.name || (loadingConsultant ? "Finding consultant..." : "ThinkSync Team")}
          </p>
          <p className="mt-0.5 truncate text-sm text-slate-500">
            {consultant?.designation || "Workspace Consultant"}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            ThinkSync Consultant
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3">
        <p className="text-sm leading-6 text-slate-700">{copy.description}</p>
        {consultant?.phoneMasked || consultant?.emailMasked ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-500">
            {consultant?.phoneMasked ? <span>{consultant.phoneMasked}</span> : null}
            {consultant?.emailMasked ? <span>{consultant.emailMasked}</span> : null}
          </div>
        ) : null}
      </div>

      {space?.name && !staticMode ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-900">{space.name}</p>
          <p className="mt-1 text-sm text-slate-500">{getLocationLabel(space)}</p>
          {copy.price?.amount > 0 ? (
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {formatCurrency(copy.price.amount)}
              <span className="text-sm font-medium text-slate-500"> {copy.price.unit}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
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
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          {ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onSecondaryAction || onPrimaryAction}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            title="Request a call"
          >
            <PhoneCall className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSecondaryAction || onPrimaryAction}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            title="Request WhatsApp assistance"
          >
            <MessageCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSecondaryAction || onPrimaryAction}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
            title="Request email assistance"
          >
            <Mail className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
