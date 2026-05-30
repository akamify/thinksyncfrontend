import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import OffersBanner from "@/app/components/OffersBanner";
import PartnersCarousel from "@/app/components/PartnersCarousel";
import Testimonials from "@/app/components/Testimonials";
import BlogPreview from "@/app/components/BlogPreview";
import { getMarketplaceContentItem } from "@/lib/marketplaceContent";

async function getPage(slug) {
  try {
    return await getMarketplaceContentItem("pages", slug);
  } catch {
    return null;
  }
}

function GenericSection({ section }) {
  return (
    <section className="bg-white px-4 py-14">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 rounded-[28px] border border-slate-200 bg-slate-50 p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
              {section.sectionType?.replace(/_/g, " ")}
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
              {section.title}
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              {section.content || section.subtitle}
            </p>
            {section.ctaHref ? (
              <Link href={section.ctaHref} className="mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">
                {section.ctaLabel || "Explore"}
              </Link>
            ) : null}
          </div>
          {section.imageUrl ? (
            <div className="overflow-hidden rounded-[24px] bg-slate-200">
              <img src={section.imageUrl} alt={section.title} className="h-full min-h-[260px] w-full object-cover" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function RenderSection({ section }) {
  if (section.sectionType === "offers") return <OffersBanner />;
  if (section.sectionType === "partners") return <PartnersCarousel />;
  if (section.sectionType === "testimonials") return <Testimonials />;
  if (section.sectionType === "blogs") return <BlogPreview />;
  return <GenericSection section={section} />;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getPage(slug);
  return {
    title: page?.seo?.title || page?.title || "ThinkSync Page",
    description:
      page?.seo?.description ||
      page?.excerpt ||
      "ThinkSync coworking marketplace page.",
  };
}

export default async function DynamicCmsPage({ params }) {
  const { slug } = await params;
  const page = await getPage(slug);

  return (
    <div className="min-h-screen bg-white">
      <Header />
      {!page ? (
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-3xl font-black text-slate-950">Page not found</h1>
          <Link href="/" className="mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">
            Go home
          </Link>
        </main>
      ) : (
        <main>
          <section className="bg-slate-950 px-4 py-20 text-white">
            <div className="mx-auto max-w-7xl">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-sky-200">
                ThinkSync
              </p>
              <h1 className="mt-3 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
                {page.title}
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-300">
                {page.excerpt || page.subtitle}
              </p>
            </div>
          </section>
          {(page.sections || []).map((section, index) => (
            <RenderSection key={section._id || index} section={section} />
          ))}
        </main>
      )}
      <Footer />
    </div>
  );
}
