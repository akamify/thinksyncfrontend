"use client";

import { BadgeCheck, BriefcaseBusiness, CalendarRange, Sofa, Users } from "lucide-react";

import {
  formatCurrency,
  formatMonths,
  getSeatingOptions,
  humanizeLabel,
} from "@/utils/workspaceExperience";

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value || "-"}</p>
    </div>
  );
}

export default function SeatingOptionsSection({
  space,
  onEnquire,
  actionLabel = "Get Best Price",
}) {
  const seatingOptions = getSeatingOptions(space);

  if (!seatingOptions.length) return null;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-700">
            Seating Options
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            Explore live seat inventory
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            These cards are rendered directly from the backend `seatingOptions` array so public users can compare active desks, cabins, and long-term plans on the space details page.
          </p>
        </div>

        <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
          {seatingOptions.length} active option{seatingOptions.length === 1 ? "" : "s"}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-1">
        {seatingOptions.map((option) => (
          <article
            key={option._id || option.slug || option.title}
            className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm"
          >
            <div className="grid gap-0 md:grid-cols-[220px_minmax(0,1fr)]">
              <div className="relative min-h-[220px] overflow-hidden bg-slate-100">
                <img
                  src={option?.images?.[0]?.url || space?.media?.images?.[0]?.url || space?.thumbnail || "/assets/images/no_image.png"}
                  alt={option?.title || "Seating option"}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {option?.availability?.status || "available"}
                </div>
              </div>

              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                    {option?.title || humanizeLabel(option?.type)}
                  </span>
                  {option?.pricing?.isNegotiable ? (
                    <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
                      Negotiable
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                  {formatCurrency(option?.pricing?.amount || 0, option?.pricing?.currency || "INR")}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  / {option?.pricing?.unit === "per_cabin" ? "cabin" : "desk"} / {option?.pricing?.billingCycle || "month"}
                </p>

                {option?.shortDescription ? (
                  <p className="mt-4 text-sm leading-6 text-slate-600">{option.shortDescription}</p>
                ) : null}

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Metric icon={BriefcaseBusiness} label="Seat type" value={humanizeLabel(option?.type)} />
                  <Metric icon={Sofa} label="Furnishing" value={option?.furnishing || "Managed fit-out"} />
                  <Metric
                    icon={CalendarRange}
                    label="Lock-in"
                    value={formatMonths(option?.leaseTerms?.lockInMonths || option?.leaseTerms?.minMonths)}
                  />
                  <Metric
                    icon={Users}
                    label="Deposit"
                    value={formatMonths(option?.leaseTerms?.securityDepositMonths)}
                  />
                </div>

                {!!option?.amenities?.length && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {option.amenities.slice(0, 4).map((amenity) => (
                      <span
                        key={`${option._id}-${amenity.key || amenity.label}`}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
                      >
                        {amenity.label || humanizeLabel(amenity.key)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onEnquire?.(option)}
                    className="inline-flex h-12 items-center justify-center rounded-2xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    {actionLabel}
                  </button>
                  <span className="inline-flex h-12 items-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600">
                    Lease-led public flow
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
