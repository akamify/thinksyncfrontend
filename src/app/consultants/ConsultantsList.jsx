import Link from "next/link";

function cityLabel(city = "") {
  if (!city || city === "all") return "All cities";
  return city
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getImage(consultant) {
  return consultant?.profileImageUrl || "/testimonialsImg/image1.png";
}

export default function ConsultantsList({ consultants = [], city = "all" }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {consultants.map((consultant) => (
        <Link
          key={consultant._id || consultant.slug}
          href={`/consultants/${city || "all"}/${consultant.slug || consultant._id}`}
          className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl"
        >
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={getImage(consultant)}
                alt={consultant.name}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-black text-slate-950 group-hover:text-indigo-700">
                {consultant.name}
              </h2>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                {consultant.designation || "Workspace Consultant"}
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">
                {cityLabel(city)}
              </p>
            </div>
          </div>

          <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">
            {consultant.publicProfile?.bio ||
              consultant.supportText ||
              "Tender-led workspace guidance for city-specific listing evaluation and enquiry handling."}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {(consultant.publicProfile?.specializations || consultant.assignedProductTypes || [])
              .slice(0, 3)
              .map((item) => (
                <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {String(item).replace(/_/g, " ")}
                </span>
              ))}
          </div>
        </Link>
      ))}
    </div>
  );
}
