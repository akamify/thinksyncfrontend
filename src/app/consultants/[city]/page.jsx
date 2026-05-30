import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import { getPublicConsultants } from "@/lib/marketplaceContent";
import ConsultantsList from "../ConsultantsList";

function formatCity(city = "") {
  return String(city || "")
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }) {
  const { city } = await params;
  const label = formatCity(city);
  return {
    title: `${label} Workspace Consultants | ThinkSync`,
    description: `Browse tender-based coworking and office consultants for ${label}.`,
  };
}

export default async function CityConsultantsPage({ params }) {
  const { city } = await params;
  const cityName = formatCity(city);
  let consultants = [];

  try {
    const result = await getPublicConsultants({ city });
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
            {cityName}
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Workspace consultants in {cityName}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Tender-led consultant support for requirements, commercial comparisons, city-specific listing handling, and lead follow-up.
          </p>
        </section>
        {consultants.length ? (
          <ConsultantsList consultants={consultants} city={city} />
        ) : (
          <div className="rounded-[24px] border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No public consultants are available for this city yet.
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
