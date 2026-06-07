"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  HandCoins,
  Headphones,
  KeyRound,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { fetchAssignedConsultant } from "@/lib/api";
import {
  formatCurrency,
  getCheapestSeatingOption,
  getCommercialPrice,
  getSpaceVariant,
  getVirtualOfficeStartingPrice,
} from "@/utils/workspaceExperience";

const BENEFITS = [
  { icon: Headphones, label: "Personalized recommendations" },
  { icon: CalendarDays, label: "Dedicated consultation" },
  { icon: HandCoins, label: "Lease negotiation support" },
  { icon: KeyRound, label: "Move-in coordination" },
];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] || "T"}${parts[1]?.[0] || "S"}`.toUpperCase();
}

function getFirstName(name = "") {
  const value = String(name || "").trim().split(/\s+/)[0] || "";
  return value ? `${value[0].toUpperCase()}${value.slice(1)}` : "";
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

function maskPhone(value = "") {
  const clean = String(value || "").replace(/[^\d+]/g, "");
  if (!clean) return "";
  const suffix = clean.replace(/\D/g, "").slice(-4);
  return suffix ? `+91 XXXXX X${suffix}` : "";
}

function getPrice(space) {
  if (!space) return null;
  const variant = getSpaceVariant(space);

  if (variant === "virtual_office") {
    return { amount: getVirtualOfficeStartingPrice(space), unit: "/ month" };
  }

  if (variant === "coworking_long_term") {
    const seat = getCheapestSeatingOption(space);
    return {
      amount: Number(seat?.pricing?.amount || 0),
      unit: seat?.pricing?.unit === "per_cabin" ? "/ cabin / month" : "/ desk / month",
    };
  }

  const commercialPrice = getCommercialPrice(space);
  return {
    amount: Number(commercialPrice?.amount || 0),
    unit: commercialPrice?.unit || "/ month",
  };
}

function getListingMode(space, variant) {
  if (variant === "coworking_short_term") return "short_term";
  if (["coworking_long_term", "private_office", "managed_office"].includes(variant)) {
    return "long_term";
  }
  if (space?.listingModes?.longTerm && !space?.listingModes?.shortTerm) {
    return "long_term";
  }
  if (space?.listingModes?.shortTerm && !space?.listingModes?.longTerm) {
    return "short_term";
  }
  return "";
}

function buildRoutingParams({
  space,
  city,
  product,
  spaceType,
  listingMode,
  pageType,
}) {
  const variant = getSpaceVariant(space || {});
  const currentPath =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : "";

  return {
    listingId: space?._id || space?.id || undefined,
    listingSlug: space?.slug || undefined,
    city: getCityFromSpace(space) || city || undefined,
    product: product || variant || space?.normalizedSpaceType || space?.spaceType || undefined,
    spaceType:
      spaceType || space?.normalizedSpaceType || space?.spaceType || variant || undefined,
    listingMode: listingMode || getListingMode(space, variant) || undefined,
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
  listingMode = "",
  pageType = "",
  showTourAction = false,
  onPrimaryAction,
  onSecondaryAction,
  onConsultantResolved,
}) {
  const [consultant, setConsultant] = useState(null);
  const [loadingConsultant, setLoadingConsultant] = useState(false);

  const routingParams = useMemo(
    () =>
      buildRoutingParams({
        space,
        city,
        product,
        spaceType,
        listingMode,
        pageType,
      }),
    [city, listingMode, pageType, product, space, spaceType],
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
      } catch {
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

  const price = staticMode ? null : getPrice(space);
  const phone =
    consultant?.phoneMasked ||
    maskPhone(consultant?.phoneNumber || consultant?.phone || consultant?.mobile);
  const consultantFirstName = getFirstName(consultant?.name);

  const contactLabel = consultantFirstName
    ? `Contact ${consultantFirstName}`
    : "Contact us";

  const primaryButtonLabel = "Connect with us";

  return (
    <aside className="overflow-hidden rounded-[4px] border border-slate-200/80 bg-white">
      <div className="relative p-5">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-indigo-50/70 to-transparent" />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-orange-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              ThinkSync Consultant
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 shadow-sm">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          </div>

          <div className="mt-4">
            <h3 className="text-[20px] font-bold leading-tight tracking-tight text-slate-950">
              Find the right workspace, faster
            </h3>
            <p className="mt-1.5 text-[13px] leading-5 text-slate-500">
              Expert support for pricing, visits, negotiation, and move-in.
            </p>
          </div>

          <div className="mt-5 rounded-[7px] border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 px-4 py-4 ">
            <div className="flex items-start gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-slate-100 ring-4 ring-white">
                {consultant?.profileImageUrl ? (
                  <img
                    src={consultant.profileImageUrl}
                    alt={consultant.name || "ThinkSync consultant"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-slate-900 text-sm font-black text-white">
                    {getInitials(consultant?.name)}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold text-slate-950">
                      {consultant?.name ||
                        (loadingConsultant ? "Assigning consultant..." : "ThinkSync Team")}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                      {consultant?.designation || "Workspace Consultant"}
                    </p>

                    {phone ? (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <PhoneCall className="h-3.5 w-3.5 text-slate-400" />
                        {phone}
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={onPrimaryAction}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-sm border border-indigo-200 bg-white px-3.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800"
                  >
                    {contactLabel}
                  </button>
                </div>

               
              </div>
              
            </div>
             <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Trusted support
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Visit assistance
                  </span>
                </div>
          </div>

          {price?.amount > 0 ? (
            <div className="mt-4 flex items-end justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Indicative price
                </p>
                <p className="mt-1 text-lg font-black tracking-tight text-slate-950">
                  {formatCurrency(price.amount)}
                  <span className="text-xs font-semibold text-slate-500"> {price.unit}</span>
                </p>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-sm ring-1 ring-slate-100">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          ) : null}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Included support
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {BENEFITS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-start gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2 text-[10px] font-semibold leading-4 text-slate-600 "
                >
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onPrimaryAction}
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-slate-950 px-4 text-sm font-bold text-white shadow-[0_10px_25px_rgba(30,41,59,0.18)] transition hover:from-indigo-800 hover:to-slate-900"
          >
            {primaryButtonLabel}
            <ArrowRight className="h-4 w-4" />
          </button>

          {showTourAction ? (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <CalendarDays className="h-4 w-4" />
              Book a workspace tour
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-indigo-100 bg-indigo-50/80 px-5 py-3.5">
        <div>
          <p className="text-xs font-black text-indigo-950">The ThinkSync Advantage</p>
          <p className="mt-0.5 text-[11px] font-medium text-indigo-700">
            No brokerage. Exclusive workspace pricing.
          </p>
        </div>

        <Link
          href="/#why-thinksync"
          className="shrink-0 text-xs font-bold text-indigo-700 underline-offset-4 hover:underline"
        >
          Learn more
        </Link>
      </div>
    </aside>
  );
}