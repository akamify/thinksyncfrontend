'use client';

import { Loader2 } from 'lucide-react';
import AvailabilityCalendar from '../../space/components/AvailabilityCalender';

export default function CartAvailabilityPanel({
  availabilitySelection,
  bookingTarget,
  errorMessage = '',
  getOperatingHoursForDate,
  isDayClosed,
  loading = false,
  onClose,
  onReserve,
  onSelectionChange,
  reserving = false,
  space = null,
  spaceError = null,
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-600">
            Availability
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">Choose date and time</h3>
        </div>

        {loading ? (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading availability
          </span>
        ) : null}
      </div>

      {spaceError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {spaceError?.response?.data?.error ||
            spaceError?.message ||
            'Availability could not be loaded for this bundle.'}
        </div>
      ) : null}

      {space && bookingTarget ? (
        <AvailabilityCalendar
          className="border-slate-200 shadow-none"
          spaceId={space._id}
          bookingTarget={bookingTarget}
          initialSelection={null}
          getOperatingHoursForDate={getOperatingHoursForDate}
          isDayClosed={isDayClosed}
          onSelectionChange={onSelectionChange}
        />
      ) : null}

      {errorMessage ? (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Close
        </button>
        <button
          type="button"
          onClick={onReserve}
          disabled={reserving || loading || !availabilitySelection?.canBook}
          className="inline-flex h-11 items-center justify-center rounded-full bg-orange-500 px-5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {reserving ? 'Preparing checkout...' : 'Reserve Now'}
        </button>
      </div>
    </div>
  );
}
