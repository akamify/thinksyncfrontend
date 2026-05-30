import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";

export const metadata = {
  title: "Platform Docs | ThinkSync Marketplace",
  description:
    "ThinkSync marketplace documentation for users, company admins, consultants, tenders, and super admins.",
};

const sections = [
  {
    title: "Users",
    items: [
      "Select a city, compare coworking spaces, private offices, managed offices, short-term workspaces, and virtual offices.",
      "Save spaces to My Shortlist, compare same-category listings, request quotes, schedule visits, and complete KYC when required.",
      "Bookings appear in the user dashboard with payment, cancellation, access, and feedback status.",
    ],
  },
  {
    title: "Company admins",
    items: [
      "Manage assigned spaces, employees, bookings, addons, reports, reviews, and white-label workspace access.",
      "The built-in CRM shows leads, booking activity, employee usage, and saved operational context.",
      "Lead filtering should segment city, product type, budget, team size, status, consultant, source URL, and follow-up date.",
    ],
  },
  {
    title: "Consultants and tenders",
    items: [
      "Consultants are assigned city-wise, product-wise, listing-wise, or through fallback routing.",
      "Tender flow starts from a user requirement, moves to bid collection, shortlist comparison, visit or document review, negotiation, and closure.",
      "Commission should be linked to verified booking or lease milestone, not only enquiry creation.",
    ],
  },
  {
    title: "Super admins",
    items: [
      "Super Admin manages cities, master spaces, master bookings, global offers, consultants, leads, platform settings, page content, blogs, testimonials, and partners.",
      "Global offers are platform-wide master offers and should apply across all spaces unless a backend rule explicitly excludes an inventory type.",
      "Page Builder content is section based, so landing pages can be updated by editing one section at a time.",
    ],
  },
  {
    title: "Security and access control",
    items: [
      "Role-based access separates users, company admins, consultants, admins, and super admins.",
      "Admin APIs require authenticated tokens, and Super Admin APIs require super_admin role checks.",
      "KYC, payment, booking access, saved spaces, company resources, and consultant leads should always be scoped to the logged-in account.",
    ],
  },
  {
    title: "Payments",
    items: [
      "Custom payment gateway settings are resolved from platform or white-label configuration before checkout.",
      "Direct payment should happen inside the gateway flow; the platform should verify callbacks or webhooks before confirming booking.",
      "Offer redemption should be recorded after successful payment verification to prevent duplicate usage.",
    ],
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10">
        <section className="mb-8 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
            Documentation
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            ThinkSync marketplace operating guide
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            A role-based guide for bookings, CRM, tenders, payments, access control, marketplace management, and Super Admin operations.
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-black text-slate-950">{section.title}</h2>
              <ul className="mt-5 space-y-3">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6 text-slate-600">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
