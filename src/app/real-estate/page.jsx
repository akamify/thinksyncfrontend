import {
  ArrowRight,
  BadgeIndianRupee,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileSearch,
  Landmark,
  MapPinned,
  Network,
  ShieldCheck,
} from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import ServiceInquiryForm from "@/app/components/ServiceInquiryForm";

export const metadata = {
  title: "Real Estate Consulting | ThinkSync",
  description:
    "Office leasing, acquisition, expansion consulting, investment advisory, and commercial property research.",
};

const pillars = [
  {
    title: "Commercial Leasing",
    description: "Shortlist flexible offices, commercial buildings, managed offices, and enterprise lease options.",
    icon: Building2,
  },
  {
    title: "Office Acquisition",
    description: "Support for owned office evaluation, location fit, due diligence, and transaction planning.",
    icon: Landmark,
  },
  {
    title: "Expansion Consulting",
    description: "Multi-city planning, team demand mapping, phased rollout strategy, and workspace mix design.",
    icon: Network,
  },
  {
    title: "Investment Advisory",
    description: "Commercial property opportunity scans, rental yield checks, and investment decision support.",
    icon: BadgeIndianRupee,
  },
  {
    title: "Market Research",
    description: "Micromarket comparisons, rental benchmarks, operator scans, and occupancy intelligence.",
    icon: FileSearch,
  },
];

const caseStudies = [
  ["Bangalore Expansion", "Compared managed office, private office, and conventional lease options for a 90-member team."],
  ["Delhi NCR Leasing", "Built a micromarket shortlist with commute analysis, commercial terms, and operator comparison."],
  ["Portfolio Advisory", "Reviewed investment assumptions, tenant demand, and workspace positioning for a commercial asset."],
];

const faqs = [
  ["Can ThinkSync compare coworking and traditional leases?", "Yes. The consulting flow can evaluate managed offices, coworking plans, private offices, virtual offices, and conventional commercial leases."],
  ["Do you support multi-city expansion?", "Yes. Expansion consulting can map cities, timelines, team distribution, and suitable workspace formats."],
  ["Can you help with investment research?", "Yes. The team can support market scans, rental benchmarks, demand signals, and commercial property advisory."],
];

export default function RealEstatePage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <section className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=80"
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/35" />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-200">
                Real Estate Consulting
              </p>
              <h1 className="mt-4 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
                Commercial workspace advisory for leasing, expansion, and investment
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                Office leasing, investment advisory, expansion planning, and commercial property consulting connected to the ThinkSync marketplace.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#real-estate-lead" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950">
                  Talk to an Advisor
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#case-studies" className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black text-white backdrop-blur">
                  View Case Studies
                </a>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
              <div className="grid gap-3">
                {["Lease comparison", "Market benchmarking", "Transaction guidance"].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/10 p-4">
                    <ShieldCheck className="h-5 w-5 text-amber-200" />
                    <span className="text-sm font-bold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Services" title="One advisory layer for every commercial workspace decision" />
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
                    <Icon className="h-7 w-7 text-primary" />
                    <h2 className="mt-5 text-xl font-black text-slate-950">{item.title}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Commercial Leasing" title="Find, compare, and negotiate the right office path" />
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {["Operator and building shortlist", "Commercial term comparison", "Visit, negotiation, and closure support"].map((item) => (
                <Feature key={item} label={item} />
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2 lg:items-center">
            <img
              src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80"
              alt="Commercial office building"
              className="h-[420px] w-full rounded-[28px] object-cover"
              loading="lazy"
            />
            <div>
              <SectionTitle eyebrow="Office Acquisition" title="Evaluate owned office opportunities with commercial discipline" />
              <p className="mt-5 text-base leading-7 text-slate-600">
                ThinkSync can support site evaluation, location suitability, ownership scenarios, due diligence inputs, and purchase versus lease comparisons.
              </p>
              <div className="mt-6 grid gap-3">
                {["Asset evaluation", "Location feasibility", "Transaction readiness"].map((item) => (
                  <Feature key={item} label={item} compact />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-slate-950 px-4 py-14 text-white sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Expansion Consulting" title="Plan growth across teams, cities, and workspace models" inverted />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {["City rollout sequencing", "Team demand forecasting", "Hybrid workplace mix"].map((item) => (
                <div key={item} className="rounded-[24px] border border-white/10 bg-white/10 p-6">
                  <MapPinned className="h-6 w-6 text-amber-200" />
                  <p className="mt-4 text-lg font-black">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
            <AdvisoryBlock
              eyebrow="Investment Advisory"
              title="Commercial property inputs for clearer investment decisions"
              icon={BarChart3}
              items={["Rental yield checks", "Demand and tenant-fit review", "Micromarket opportunity scan"]}
            />
            <AdvisoryBlock
              eyebrow="Market Research"
              title="Benchmark locations before committing capital or leases"
              icon={ClipboardList}
              items={["Rent and availability comparison", "Operator and amenity analysis", "Occupier movement signals"]}
            />
          </div>
        </section>

        <section id="case-studies" className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Case Studies" title="Advisory examples across leasing, expansion, and investment" />
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {caseStudies.map(([title, description]) => (
                <div key={title} className="rounded-[24px] border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-black text-slate-950">{title}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
            <Testimonial quote="The shortlist compared conventional lease, managed office, and coworking options in one view." name="People Ops Lead, Product Company" />
            <Testimonial quote="The market research helped us avoid a location mismatch before signing a long-term lease." name="Director, Growth Stage Enterprise" />
          </div>
        </section>

        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-5xl">
            <SectionTitle eyebrow="FAQ" title="Commercial real estate consulting questions" />
            <div className="mt-8 grid gap-4">
              {faqs.map(([question, answer]) => (
                <div key={question} className="rounded-[24px] border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-black text-slate-950">{question}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="real-estate-lead" className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                Lead Form
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Start with your commercial requirement
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-600">
                Share your preferred city, team size, lease or acquisition goal, and timeline. ThinkSync will route the enquiry to the right advisory workflow.
              </p>
            </div>
            <ServiceInquiryForm
              variant="real-estate"
              product="real_estate_consulting"
              leadSource="real_estate_page"
              title="Real estate consulting lead"
              subtitle="Share your leasing, acquisition, expansion, investment, or market research requirement."
              submitLabel="Submit Lead"
            />
          </div>
        </section>

        <section className="bg-slate-950 px-4 py-14 text-white sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
                Need commercial clarity before signing?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Compare options, understand market signals, and move with a more confident office strategy.
              </p>
            </div>
            <a href="#real-estate-lead" className="inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950">
              Contact Team
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function SectionTitle({ eyebrow, title, inverted = false }) {
  return (
    <div className="max-w-3xl">
      <p className={`text-xs font-black uppercase tracking-[0.2em] ${inverted ? "text-amber-200" : "text-primary"}`}>
        {eyebrow}
      </p>
      <h2 className={`mt-3 text-3xl font-black tracking-tight sm:text-5xl ${inverted ? "text-white" : "text-slate-950"}`}>
        {title}
      </h2>
    </div>
  );
}

function Feature({ label, compact = false }) {
  return (
    <div className={`flex items-center gap-3 rounded-[22px] border border-slate-200 bg-white ${compact ? "p-4" : "p-6"}`}>
      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
      <p className="text-sm font-black text-slate-800">{label}</p>
    </div>
  );
}

function AdvisoryBlock({ eyebrow, title, icon: Icon, items }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <Icon className="h-8 w-8 text-primary" />
      <p className="mt-5 text-xs font-black uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">{title}</h2>
      <div className="mt-6 grid gap-3">
        {items.map((item) => (
          <Feature key={item} label={item} compact />
        ))}
      </div>
    </div>
  );
}

function Testimonial({ quote, name }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-lg font-semibold leading-8 text-slate-800">"{quote}"</p>
      <p className="mt-5 text-sm font-black text-primary">{name}</p>
    </div>
  );
}
