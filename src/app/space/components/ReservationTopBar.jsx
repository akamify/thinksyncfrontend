"use client";

export default function ReservationTopBar({
  price,
  onReserve,
  visible = false,
}) {
  if (!visible) return null;

  return (
    <div className="fixed left-0 top-0 z-50 hidden w-full border-b border-slate-200 bg-white/95 backdrop-blur md:hidden lg:block">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 md:px-6 lg:px-8">
        <div>
          <p className="text-sm text-slate-500">Price</p>
          <p className="text-lg font-semibold text-slate-900">₹{price}</p>
        </div>

        <button
          onClick={onReserve}
          className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Reserve
        </button>
      </div>
    </div>
  );
}