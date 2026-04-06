"use client";

export default function PlatformSponsored({ onGoToBooking }) {
  const sponsors = [
    {
      tag: "TREZIC PRO",
      title: "Upgrade to Premium",
      desc: "Get priority booking and exclusive workspace benefits.",
    },
    {
      tag: "HOST NOW",
      title: "List Your Space",
      desc: "Earn more by hosting your own workspace.",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-100 bg-white p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-purple-500">
          Sponsored
        </p>
        <h3 className="mt-1 text-sm font-semibold text-slate-900">
          Recommended for you
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Helpful upgrades and platform tools.
        </p>
      </div>

      {sponsors.map((item) => (
        <div
          key={item.title}
          className="rounded-2xl border border-slate-100 bg-gradient-to-br from-purple-50 to-indigo-50 p-3"
        >
          <span className="text-[10px] font-bold text-purple-600">
            {item.tag}
          </span>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {item.title}
          </p>
          <p className="text-xs text-slate-600">{item.desc}</p>
        </div>
      ))}

      <button
        onClick={onGoToBooking}
        className="w-full rounded-full bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
      >
        Back to Booking
      </button>
    </div>
  );
}