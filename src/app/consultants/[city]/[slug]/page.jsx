import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import { getPublicConsultant } from "@/lib/marketplaceContent";

function formatCity(city = "") {
  if (!city || city === "all") return "All cities";
  return city
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function getConsultant(slug) {
  try {
    return await getPublicConsultant(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const consultant = await getConsultant(slug);
  return {
    title: consultant?.name ? `${consultant.name} | ThinkSync Consultant` : "ThinkSync Consultant",
    description:
      consultant?.publicProfile?.bio ||
      "Tender-led workspace consultant profile for coworking and office marketplace enquiries.",
  };
}

export default async function ConsultantDetailsPage({ params }) {
  const { city, slug } = await params;
  const consultant = await getConsultant(slug);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10">
        {!consultant ? (
          <section className="rounded-[28px] border border-slate-200 bg-white p-10 text-center">
            <h1 className="text-3xl font-black text-slate-950">Consultant not found</h1>
            <Link href="/consultants" className="mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">
              Back to consultants
            </Link>
          </section>
        ) : (
          <>
            <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[280px_1fr]">
                <div className="overflow-hidden rounded-[24px] bg-slate-100">
                  <img
                    src={consultant.profileImageUrl || "/testimonialsImg/image1.png"}
                    alt={consultant.name}
                    className="h-full min-h-[280px] w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
                    {formatCity(city)} consultant
                  </p>
                  <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                    {consultant.name}
                  </h1>
                  <p className="mt-2 text-lg font-semibold text-slate-600">
                    {consultant.designation || "Workspace Consultant"}
                  </p>
                  <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                    {consultant.publicProfile?.bio || consultant.supportText}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {(consultant.publicProfile?.specializations || consultant.assignedProductTypes || [])
                      .slice(0, 6)
                      .map((item) => (
                        <span key={item} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                          {String(item).replace(/_/g, " ")}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              {[
                {
                  title: "Tender process",
                  items: [
                    "User submits workspace requirement with city, product, team size, and move-in window.",
                    "Platform or consultant collects comparable bids from eligible spaces.",
                    "Shortlisted options are shared with commercial terms and visit schedule.",
                    "Final negotiation and closure are tracked against the enquiry.",
                  ],
                },
                {
                  title: "Requirements",
                  items: [
                    "City and micro-market preference.",
                    "Workspace type, seat count, budget, and duration.",
                    "Branding, fit-out, access, documents, and compliance needs.",
                    "Decision maker and preferred follow-up channel.",
                  ],
                },
                {
                  title: "Profit and commission model",
                  items: [
                    "Commission should be configured per city, product, and listing agreement.",
                    "Converted enquiry is linked to consultant, source listing, and platform owner.",
                    "Payout should happen only after verified booking or signed lease milestone.",
                  ],
                },
                {
                  title: "Enquiry handling",
                  items: [
                    "Platform-led: ThinkSync owns lead filtering, assignment, reminders, and CRM status.",
                    "Consultant-led: assigned consultant follows up inside the consultant panel.",
                    "User-direct: user can call or email when a listing owner allows direct follow-up.",
                  ],
                },
              ].map((section) => (
                <div key={section.title} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-black text-slate-950">{section.title}</h2>
                  <ul className="mt-4 space-y-3">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
