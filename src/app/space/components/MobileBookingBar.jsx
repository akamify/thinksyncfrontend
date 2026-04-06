"use client";

export default function MobileBookingBar({
  price,
  onBookNow,
  visible = false,
}) {
  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Starting from</p>
          <p className="text-lg font-semibold text-slate-900">₹{price}</p>
        </div>

        <button
          onClick={onBookNow}
          className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}