"use client";

import { Building2, Clock3, Landmark, Layers3, Sofa, WalletCards } from "lucide-react";

import {
  formatCurrency,
  formatMonths,
  formatNumber,
  getCommercialPrice,
  getDisplaySpaceTypeLabel,
} from "@/utils/workspaceExperience";

function TermCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <p className="mt-3 text-xl font-semibold tracking-tight text-slate-900">{value || "-"}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export default function CommercialTermsSection({ space }) {
  const price = getCommercialPrice(space);
  const officeDetails = space?.privateOfficeDetails || {};
  const centerDetails = space?.centerDetails || {};

  const cards = [
    {
      icon: WalletCards,
      label: price.label || "Starting from",
      value:
        Number(price?.amount || 0) > 0
          ? `${formatCurrency(price.amount, price.currency)} ${price.unit || ""}`.trim()
          : "-",
      hint: "Mapped from pricingSummary and priceBreakup",
    },
    {
      icon: Landmark,
      label: "Rent / maintenance",
      value:
        Number(space?.priceBreakup?.rentPerSqFt || 0) > 0 ||
        Number(space?.priceBreakup?.maintenancePerSqFt || 0) > 0
          ? `${formatCurrency(space?.priceBreakup?.rentPerSqFt || 0)} rent + ${formatCurrency(space?.priceBreakup?.maintenancePerSqFt || 0)} maintenance`
          : "Available on request",
      hint: "Monthly commercial split",
    },
    {
      icon: Building2,
      label: "Floor size",
      value:
        officeDetails?.floorSize || centerDetails?.totalCenterArea
          ? `${formatNumber(officeDetails?.floorSize || centerDetails?.totalCenterArea)} sq.ft.`
          : "-",
      hint: "Per active space configuration",
    },
    {
      icon: Layers3,
      label: "Seats / floorplate",
      value:
        centerDetails?.totalSeats
          ? `${formatNumber(centerDetails.totalSeats)} seats`
          : officeDetails?.floorConfiguration || centerDetails?.typicalFloorplateArea
            ? `${formatNumber(centerDetails.typicalFloorplateArea)} sq.ft. plate`
            : "-",
      hint: getDisplaySpaceTypeLabel(space),
    },
    {
      icon: Clock3,
      label: "Lock-in / notice",
      value:
        officeDetails?.lockInPeriodMonths || officeDetails?.noticePeriodMonths
          ? `${formatMonths(officeDetails?.lockInPeriodMonths)} lock-in, ${formatMonths(officeDetails?.noticePeriodMonths)} notice`
          : "Flexible discussion",
      hint: "Long-term leasing terms",
    },
    {
      icon: Sofa,
      label: "Furnishing / deposit",
      value:
        officeDetails?.furnishing || officeDetails?.securityDepositMonths
          ? `${officeDetails?.furnishing || "Managed fit-out"}${officeDetails?.securityDepositMonths ? `, ${formatMonths(officeDetails.securityDepositMonths)} deposit` : ""}`
          : "Fit-out information on request",
      hint: "Workspace readiness",
    },
  ];

  return (
    <section className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Pricing & Terms
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Commercial details for long-term planning
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          This section keeps long-term coworking, managed office, and private office details focused on lease-friendly data instead of short-term meeting-room style booking blocks.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <TermCard
            key={card.label}
            icon={card.icon}
            label={card.label}
            value={card.value}
            hint={card.hint}
          />
        ))}
      </div>
    </section>
  );
}
