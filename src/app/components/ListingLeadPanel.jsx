"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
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
    price: {
      amount: Number(commercialPrice?.amount || 0),
      unit: commercialPrice?.unit || "/ month",
    },
    ctaLabel: consultant?.name
      ? `Contact ${firstName(consultant.name)}`
      : getLeadCtaLabel(space || {}),
  };
}

function getTrustStatement(space) {
  const variant = getSpaceVariant(space || {});

  if (variant === "virtual_office") {
    return "Verified plan guidance for business address and registration needs.";
  }

  if (variant === "coworking_short_term") {
    return "Quick help with availability, bookings, and workspace access.";
  }

  return "Free assistance with pricing, workspace tours, and lease discussions.";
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
    <aside className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-700">
        <Sparkles className="h-3.5 w-3.5" />
        {copy.kicker}
      </div>

      <h3 className="mt-3 text-[18px] font-semibold leading-snug tracking-tight text-slate-950">
        {copy.title}
      </h3>

      <div className="mt-4 flex items-center gap-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-100 text-sm font-bold text-slate-700">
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
          <p className="truncate text-[15px] font-semibold text-slate-950">
            {consultant?.name || (loadingConsultant ? "Finding consultant..." : "ThinkSync Team")}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {consultant?.designation || "Workspace Consultant"}
          </p>
          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Consultant
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5">
        <p className="text-[13px] leading-5 text-slate-600">{getTrustStatement(space)}</p>
      </div>

      {(copy.price?.amount > 0 || consultant?.phoneMasked || consultant?.emailMasked) ? (
        <div className="mt-3 flex flex-wrap items-end justify-between gap-2 border-t border-slate-100 pt-3">
          {copy.price?.amount > 0 ? (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Starting from
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                {formatCurrency(copy.price.amount)}
                <span className="text-xs font-medium text-slate-500"> {copy.price.unit}</span>
              </p>
            </div>
          ) : null}
          {consultant?.phoneMasked || consultant?.emailMasked ? (
            <p className="max-w-full truncate text-xs font-medium text-slate-500">
              {consultant?.phoneMasked || consultant?.emailMasked}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          {ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onSecondaryAction || onPrimaryAction}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <PhoneCall className="h-4 w-4" />
          Book a workspace tour
        </button>
      </div>
    </aside>
  );
}
