"use client";

import { BadgeCheck, ArrowRight } from "lucide-react";
import Image from "next/image";

import {
  formatCurrency,
  getSeatingOptions,
  humanizeLabel,
} from "@/utils/workspaceExperience";

function SectionTitle() {
  return (
    <div className="mb-5">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-slate-900 sm:text-[14px]">
        Seating Options
      </h2>
      <div className="mt-2 h-1 w-10 rounded-full bg-indigo-700" />
    </div>
  );
}

function Pill({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 ${className}`}
    >
      {children}
    </span>
  );
}

function getOptionTitle(option) {
  return option?.title || humanizeLabel(option?.type) || "Seating Option";
}

function getOptionImage(option, space) {
  return (
    option?.images?.[0]?.url ||
    space?.media?.images?.[0]?.url ||
    space?.thumbnail ||
    "/assets/images/no_image.png"
  );
}

function getOptionDescription(option) {
  return (
    option?.shortDescription ||
    option?.description ||
    "A flexible seating option designed for modern workspaces."
  );
}

function getQuotedPrice(option) {
  const amount = option?.pricing?.amount || 0;
  const currency = option?.pricing?.currency || "INR";
  return amount > 0 ? formatCurrency(amount, currency) : "Price on request";
}

function getPriceUnit(option) {
  const unit = option?.pricing?.unit === "per_cabin" ? "cabin" : "desk";
  const cycle = option?.pricing?.billingCycle || "month";
  return `/ ${unit} / ${cycle}`;
}

function OptionImage({ src, alt }) {
  return (
    <div className="relative h-[180px] w-full overflow-hidden bg-slate-100 sm:h-[150px] sm:w-[190px] sm:shrink-0">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 100vw, 190px"
        className="object-cover object-center rounded-sm sm:object-cover"
        priority={false}
      />
    </div>
  );
}

export default function SeatingOptionsSection({
  space,
  onEnquire,
  actionLabel = "Get best price",
}) {
  const seatingOptions = getSeatingOptions(space);

  if (!seatingOptions?.length) return null;

  return (
    <section className="w-full">
      <SectionTitle />

      <div className="space-y-4">
        {seatingOptions.map((option) => {
          const title = getOptionTitle(option);
          const description = getOptionDescription(option);
          const image = getOptionImage(option, space);
          const price = getQuotedPrice(option);

          const features = [
            option?.availability?.status ? option.availability.status : null,
            option?.type ? humanizeLabel(option.type) : null,
            option?.furnishing ? option.furnishing : null,
          ].filter(Boolean);

          return (
            <article
              key={option?._id || option?.slug || title}
              className="overflow-hidden rounded-none border-y border-slate-200 bg-white shadow-sm transition sm:rounded-2xl sm:border"
            >
              <div className="flex flex-col gap-4 p-0 sm:flex-row sm:items-start sm:gap-5 sm:p-4">
                <div className="w-full sm:w-auto">

                  <div className="overflow-hidden bg-slate-100 sm:rounded-xl">
                    <OptionImage src={image} alt={title} />
                  </div>
                </div>

                <div className="min-w-0 flex-1 px-3 pb-3 sm:px-0 sm:pb-0">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
                    <div className="min-w-0">
                      <h3 className="text-[20px] font-semibold leading-tight text-slate-900 sm:text-[22px]">
                        {title}
                      </h3>

                      <p className="mt-1 max-w-3xl text-[13px] leading-5 text-slate-600 sm:text-[14px]">
                        {description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEnquire?.(option)}
                      className="inline-flex shrink-0 items-center gap-2 self-start rounded-full px-0 py-1 text-[13px] font-semibold text-indigo-700 transition hover:text-indigo-800"
                    >
                      {actionLabel}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {features.map((feature, idx) => (
                      <Pill key={`${title}-${feature}-${idx}`}>
                        <BadgeCheck className="mr-1 h-3.5 w-3.5 text-slate-600" />
                        {feature}
                      </Pill>
                    ))}
                  </div>

                  <div className="mt-3">
                    <p className="text-[11px] font-medium text-slate-500">
                      Quoted price (negotiable)
                    </p>

                    <div className="mt-0.5 flex flex-wrap items-end gap-2">
                      <p className="text-[18px] font-semibold text-slate-900">
                        {price}
                      </p>
                      <p className="pb-[2px] text-[12px] text-slate-600">
                        {getPriceUnit(option)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
