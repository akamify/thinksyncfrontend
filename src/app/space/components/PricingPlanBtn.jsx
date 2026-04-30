import { Sparkles, Ticket } from 'lucide-react';
import React from 'react'

const PricingPlanBtn = ({ openPlansModal }) => {
  return (
    <div className="rounded-[28px] border border-orange-100 bg-gradient-to-r from-white via-orange-50 to-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-[11px] font-semibold text-orange-700">
            <Sparkles className="h-3.5 w-3.5" />
            Quick action
          </div>

          <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            Explore bookable plans first
          </h3>

          <p className="mt-1 text-sm text-slate-600">
            Choose a pricing plan or select a resource before continuing to booking.
          </p>
        </div>

        <button
          type="button"
          onClick={openPlansModal}
          className="inline-flex items-center justify-center gap-2 self-start rounded-2xl border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-orange-50"
        >
          <Ticket className="h-4 w-4" />
          View Plans
        </button>
      </div>
    </div>
  );
};

export default PricingPlanBtn;