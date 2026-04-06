"use client";

export default function OffersDropdown() {
  const offers = [
    {
      title: "Flat 20% Off",
      desc: "On meeting rooms",
      tone: "bg-orange-50 border-orange-100",
    },
    {
      title: "Free Coffee",
      desc: "With hourly booking",
      tone: "bg-sky-50 border-sky-100",
    },
    {
      title: "Weekend Deal",
      desc: "Save extra on long slots",
      tone: "bg-emerald-50 border-emerald-100",
    },
  ];

  return (
    <div className="space-y-3 px-2">
      <div className="rounded-2xl border border-slate-100 bg-white p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-orange-500">
          Special Offers
        </p>
        <h3 className="mt-1 text-sm font-semibold text-slate-900">
          Book now and save more
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Select a booking slot to unlock the best available discount.
        </p>
      </div>

      <div className="space-y-2">
        {offers.map((item) => (
          <div
            key={item.title}
            className={`rounded-2xl border p-3 ${item.tone}`}
          >
            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
            <p className="text-xs text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <button className="w-full rounded-full bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600">
        View All Offers
      </button>
    </div>
  );
}