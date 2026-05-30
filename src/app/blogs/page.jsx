import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import BlogsClient from "./BlogsClient";

export const metadata = {
  title: "Coworking Blog | ThinkSync Marketplace",
  description:
    "Read coworking, private office, short-term workspace, virtual office, and marketplace guides from ThinkSync.",
};

export default function BlogsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10">
        <section className="mb-10 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
            ThinkSync journal
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Coworking and office marketplace guides
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Practical articles for comparing spaces, understanding pricing, shortlisting locations, and planning workspace moves.
          </p>
        </section>
        <BlogsClient />
      </main>
      <Footer />
    </div>
  );
}
