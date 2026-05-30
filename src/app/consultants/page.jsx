import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import { getPublicConsultants } from "@/lib/marketplaceContent";
import ConsultantsList from "./ConsultantsList";

export const metadata = {
  title: "Workspace Consultants | ThinkSync Marketplace",
  description:
    "Browse ThinkSync workspace consultants for tender-led coworking, private office, managed office, and virtual office enquiries.",
};

export default async function ConsultantsPage() {
  let consultants = [];
  try {
    const result = await getPublicConsultants();
    consultants = result.items || [];
  } catch {
    consultants = [];
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10">
        <section className="mb-10 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
            Consultant panel
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            City-wise workspace consultants
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Consultants support tender-based matching, requirements collection, commercial comparison, and enquiry routing for marketplace listings.
          </p>
        </section>
        {consultants.length ? (
          <ConsultantsList consultants={consultants} city="all" />
        ) : (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No public consultants are available yet.
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
