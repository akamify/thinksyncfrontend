"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Smartphone, UsersRound } from "lucide-react";
import { createEnquiry } from "@/lib/api";

export default function LandingMarketplaceSections({ city = "", cityLabel = "" }) {
  const [form, setForm] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    companyName: "",
    teamSize: "",
    details: "",
  });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus("");

    try {
      const result = await createEnquiry({
        ...form,
        city: cityLabel || city,
        teamSize: Number(form.teamSize || 0) || null,
        pageType: "request_callback",
        leadSource: "landing_request_callback",
        product: "workspace_consultation",
        details:
          form.details ||
          `Request callback for workspace plans in ${cityLabel || city}`,
      });

      if (result?.success === false) throw new Error(result.message);
      setStatus("Callback request submitted.");
      setForm({
        name: "",
        phoneNumber: "",
        email: "",
        companyName: "",
        teamSize: "",
        details: "",
      });
    } catch (error) {
      setStatus(error?.message || "Could not submit callback request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="bg-white px-4 py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_440px]">
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
              Custom workspace plans
            </p>
            <h2 className="mt-3 max-w-3xl text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Compare flexible plans, private offices, and managed workspaces in one marketplace.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
              Tell us your team size, budget, and preferred location. The ThinkSync platform team will review your request and coordinate the next steps.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                "City-specific shortlists",
                "Verified workspace details",
                "CRM-backed follow-up",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <p className="mt-3 text-sm font-bold text-slate-800">{item}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#long-term-plans" className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white">
                Long-term plans
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#short-term-plans" className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">
                Short-term plans
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <form onSubmit={submit} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-700">
              Request callback
            </p>
            <h3 className="mt-3 text-2xl font-black text-slate-950">
              Get a workspace shortlist
            </h3>

            <div className="mt-5 grid gap-3">
              <input value={form.name} onChange={(event) => update("name", event.target.value)} required placeholder="Name" className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400" />
              <input value={form.phoneNumber} onChange={(event) => update("phoneNumber", event.target.value)} required placeholder="Phone number" className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400" />
              <input value={form.email} onChange={(event) => update("email", event.target.value)} required type="email" placeholder="Email" className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={form.companyName} onChange={(event) => update("companyName", event.target.value)} placeholder="Company" className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400" />
                <input value={form.teamSize} onChange={(event) => update("teamSize", event.target.value)} type="number" min="1" placeholder="Team size" className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400" />
              </div>
              <textarea value={form.details} onChange={(event) => update("details", event.target.value)} placeholder="Workspace requirement" className="min-h-24 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" />
            </div>

            <button type="submit" disabled={loading} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-800 disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Request callback
            </button>
            {status ? <p className="mt-3 text-sm font-semibold text-slate-600">{status}</p> : null}
          </form>
        </div>
      </section>

      <section className="bg-slate-950 px-4 py-14 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-sky-200">
              App showcase
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
              Saved spaces, bookings, and workspace access in one account.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
              Users can shortlist spaces, track bookings, complete KYC, manage visit requests, and access booking credentials from the dashboard.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                ["Saved Spaces", UsersRound],
                ["Booking Dashboard", Smartphone],
              ].map(([label, Icon]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <Icon className="h-5 w-5 text-sky-200" />
                  <p className="mt-3 text-sm font-bold">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/10 p-3">
            <img
              src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80"
              alt="Workspace dashboard preview"
              className="h-[420px] w-full rounded-[22px] object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}
