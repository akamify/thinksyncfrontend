import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  DraftingCompass,
  Layers3,
  Paintbrush,
  Ruler,
  Sparkles,
} from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import ServiceInquiryForm from "@/app/components/ServiceInquiryForm";

export const metadata = {
  title: "Interior Design Services | ThinkSync",
  description:
    "Workspace planning, office interiors, fit-outs, branding, and turnkey execution for modern teams.",
};

const whyChoose = [
  "Workspace-first design strategy",
  "Fit-out and execution coordination",
  "Brand-led office interiors",
  "Vendor and BOQ support",
];

const process = [
  ["Discover", "Understand team size, workflows, culture, budget, and expansion plans."],
  ["Plan", "Create layouts, zoning, material direction, and execution milestones."],
  ["Design", "Develop concepts, finishes, lighting, furniture, and brand moments."],
  ["Deliver", "Coordinate fit-out, quality checks, and handover readiness."],
];

const packages = [
  {
    title: "Concept Design",
    description: "Space planning, mood boards, layout options, and budget direction.",
  },
  {
    title: "Design and Build",
    description: "Design development, vendor coordination, fit-out planning, and execution support.",
  },
  {
    title: "Turnkey Workspace",
    description: "End-to-end interiors, branding, furniture, services, and handover.",
  },
];

const gallery = [
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=900&q=80",
];

const projects = [
  ["Startup HQ", "42-seat hybrid office with collaboration zones and focus rooms."],
  ["Sales Hub", "Regional office designed for client meetings and fast onboarding."],
  ["Managed Office", "Custom brand-led workspace delivered for a 120-member team."],
];

const industries = [
  "Technology",
  "Finance",
  "Consulting",
  "Healthcare",
  "Education",
  "Retail",
];

const faqs = [
  ["Can you design an office inside an existing coworking space?", "Yes. We can help teams customize cabins, branded zones, meeting rooms, and dedicated floors."],
  ["Do you handle execution?", "ThinkSync can coordinate design, vendor planning, fit-out support, and turnkey execution through the project scope."],
  ["Can you work with our brand guidelines?", "Yes. Brand colors, signage, tone, acoustic needs, and employee workflows can all be incorporated."],
];

export default function InteriorDesignPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <section className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=1800&q=80"
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-950/30" />
          </div>

          <div className="relative mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-200">
                Interior Design
              </p>
              <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-6xl">
                Workspace interiors planned for productivity, brand, and scale
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                Workspace planning, office interiors, fit-outs, branding, and turnkey execution for modern commercial teams.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#interior-inquiry" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950">
                  Explore Service
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#gallery" className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black text-white backdrop-blur">
                  View Gallery
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Why Choose Us" title="Design thinking connected to workspace marketplace intelligence" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {whyChoose.map((item) => (
                <div key={item} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
                  <BadgeCheck className="h-6 w-6 text-primary" />
                  <p className="mt-4 text-base font-black text-slate-950">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Workspace Design Process" title="A clear path from workplace brief to finished office" />
            <div className="mt-8 grid gap-4 lg:grid-cols-4">
              {process.map(([title, description], index) => (
                <div key={title} className="rounded-[24px] border border-slate-200 bg-white p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-sm font-black text-primary">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-xl font-black text-slate-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Design Packages" title="Choose the depth of design and execution support you need" />
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {packages.map((item) => (
                <div key={item.title} className="rounded-[24px] border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl">
                  <Paintbrush className="h-7 w-7 text-primary" />
                  <h3 className="mt-5 text-2xl font-black text-slate-950">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="gallery" className="bg-slate-950 px-4 py-14 text-white sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Gallery" title="Workspaces with structure, warmth, and commercial clarity" inverted />
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {gallery.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt={`Workspace interior ${index + 1}`}
                  className="h-72 w-full rounded-[24px] object-cover"
                  loading="lazy"
                />
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Recent Projects" title="Designed for different business motions" />
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {projects.map(([title, description]) => (
                <div key={title} className="rounded-[24px] border border-slate-200 bg-slate-50 p-6">
                  <Building2 className="h-6 w-6 text-primary" />
                  <h3 className="mt-5 text-xl font-black text-slate-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <SectionTitle eyebrow="Industries Served" title="Commercial interiors for teams that need reliable delivery" />
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {industries.map((item) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-white p-4 text-center text-sm font-black text-slate-800">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
            <Testimonial quote="ThinkSync helped us translate our hiring plan into a practical office layout with the right meeting room ratio." name="Operations Head, SaaS Company" />
            <Testimonial quote="The design process was structured, commercial, and easy for leadership to approve." name="Founder, Consulting Firm" />
          </div>
        </section>

        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-5xl">
            <SectionTitle eyebrow="FAQ" title="Interior design questions teams usually ask" />
            <div className="mt-8 grid gap-4">
              {faqs.map(([question, answer]) => (
                <div key={question} className="rounded-[24px] border border-slate-200 bg-white p-6">
                  <h3 className="text-lg font-black text-slate-950">{question}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="interior-inquiry" className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                Inquiry Form
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Plan your office interior with ThinkSync
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-600">
                Share your location, team size, budget range, and workspace goals. The team can help shape the scope before design begins.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[DraftingCompass, Ruler, Layers3].map((Icon, index) => (
                  <div key={index} className="rounded-2xl bg-slate-50 p-4">
                    <Icon className="h-5 w-5 text-primary" />
                    <CheckCircle2 className="mt-4 h-4 w-4 text-emerald-600" />
                  </div>
                ))}
              </div>
            </div>
            <ServiceInquiryForm
              variant="interior-design"
              product="interior_design"
              leadSource="interior_design_page"
              title="Interior design enquiry"
              subtitle="Share your office location, design scope, budget, and timeline."
              submitLabel="Explore Service"
            />
          </div>
        </section>

        <section className="bg-slate-950 px-4 py-14 text-white sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <Sparkles className="h-8 w-8 text-amber-200" />
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
                Ready to shape your next workplace?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Start with an interior design enquiry and align scope, space, budget, and rollout.
              </p>
            </div>
            <a href="#interior-inquiry" className="inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950">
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

function Testimonial({ quote, name }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-lg font-semibold leading-8 text-slate-800">"{quote}"</p>
      <p className="mt-5 text-sm font-black text-primary">{name}</p>
    </div>
  );
}
