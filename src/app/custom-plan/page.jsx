import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarRange,
  CreditCard,
  DoorOpen,
  FileBarChart,
  Headphones,
  KeyRound,
  MapPinned,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/app/components/Footer";
import ServiceInquiryForm from "@/app/components/ServiceInquiryForm";

export const metadata = {
  title: "Custom Workspace Solutions For Growing Teams | ThinkSync",
  description:
    "Custom workspace plans for startups, enterprises, distributed teams, and large organizations.",
};

const teamSizes = [
  "4-8 Members",
  "10-25 Members",
  "25-50 Members",
  "50-100 Members",
  "100+ Members",
  "Enterprise Teams",
];

const features = [
  ["Dedicated Account Manager", Headphones],
  ["Multi-City Access", MapPinned],
  ["Meeting Room Credits", CalendarRange],
  ["Private Cabins", DoorOpen],
  ["Dedicated Desks", UsersRound],
  ["Custom Billing", CreditCard],
  ["Enterprise Reporting", FileBarChart],
  ["Flexible Contracts", BadgeCheck],
  ["Access Control Integration", KeyRound],
  ["Priority Support", ShieldCheck],
];

const offerings = [
  {
    title: "Short-Term Leasing",
    description: "Flexi desks and on-demand access for distributed teams.",
    href: "/bangalore/flexi/coworking-space-in-bangalore",
  },
  {
    title: "Meeting Rooms",
    description: "Hourly and daily meeting rooms for workshops and reviews.",
    href: "/bangalore/flexi/coworking-space-in-bangalore",
  },
  {
    title: "Event Spaces",
    description: "Professional venues for launches, town halls, and meetups.",
    href: "/bangalore/event-space/event-space-in-bangalore",
  },
  {
    title: "Long-Term Leasing",
    description: "Full-time coworking seats and office memberships.",
    href: "/bangalore/dedicated/coworking-space-in-bangalore",
  },
  {
    title: "Private Offices",
    description: "Secure offices for teams needing privacy and control.",
    href: "/bangalore/office-commercial/private-office-in-bangalore",
  },
  {
    title: "Managed Offices",
    description: "Custom built, operator-managed offices for larger teams.",
    href: "/bangalore/managed-office/managed-office-in-bangalore",
  },
  {
    title: "Virtual Offices",
    description: "Business address, GST support, and remote operations.",
    href: "/bangalore/virtual-office/virtual-office-in-bangalore",
  },
];

export default function CustomPlanPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <section className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-6 lg:px-8 lg:py-24">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1800&q=80"
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-950/75" />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-200">
                Custom Plan
              </p>
              <h1 className="mt-4 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
                Custom Workspace Solutions For Growing Teams
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                Workspace plans tailored for startups, enterprises, distributed
                teams, and large organizations.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#custom-plan-enquiry"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-200"
                >
                  Submit Enquiry
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#alternative-solutions"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black text-white backdrop-blur transition hover:bg-white/15"
                >
                  Explore Alternatives
                </a>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
              <div className="grid gap-3">
                {["Single invoice", "Multi-city workspace", "Team-level usage reports"].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/10 p-4">
                    <BadgeCheck className="h-5 w-5 text-amber-200" />
                    <span className="text-sm font-bold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                Team Size Options
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Plans sized around how your team actually works
              </h2>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamSizes.map((item) => (
                <div key={item} className="rounded-[24px] border border-slate-200 bg-slate-50 p-6">
                  <UsersRound className="h-6 w-6 text-primary" />
                  <h3 className="mt-4 text-xl font-black text-slate-950">{item}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Seat mix, access terms, meeting credits, and billing can be configured for this team size.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                Custom Plan Features
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Enterprise controls without losing marketplace flexibility
              </h2>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {features.map(([label, Icon]) => (
                <div key={label} className="rounded-[22px] border border-slate-200 bg-white p-5">
                  <Icon className="h-6 w-6 text-primary" />
                  <p className="mt-4 text-sm font-black leading-5 text-slate-900">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="alternative-solutions" className="px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-3xl">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                  Short-Term and Long-Term Integration
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                  Compare alternatives before sending an enquiry
                </h2>
              </div>
              <Building2 className="hidden h-10 w-10 text-slate-300 md:block" />
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {offerings.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-[24px] border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-slate-900/10"
                >
                  <h3 className="text-xl font-black text-slate-950 group-hover:text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-black text-primary">
                    Explore solution
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="custom-plan-enquiry" className="bg-slate-950 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="text-white">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-200">
                Enquiry System
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
                Share your team requirement
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
                ThinkSync can help compare locations, inventory types, meeting room usage, contract terms, and multi-city access before you commit.
              </p>
            </div>
            <ServiceInquiryForm
              variant="custom-plan"
              product="custom_workspace_plan"
              leadSource="custom_plan_page"
              title="Custom plan enquiry"
              subtitle="Tell us your company details, team size, preferred cities, workspace type, requirements, and move-in timeline."
              submitLabel="Submit Enquiry"
            />
          </div>
        </section>

        <section className="px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-4xl rounded-[28px] border border-slate-200 bg-slate-50 p-8">
            <h2 className="text-3xl font-black tracking-tight text-slate-950">
              Need help choosing the right solution?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Start with a custom plan enquiry or browse live marketplace options for immediate availability.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="#custom-plan-enquiry" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white">
                Contact Team
              </a>
              <Link href="/spaces" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-800">
                Browse Spaces
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
