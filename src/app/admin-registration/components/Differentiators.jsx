"use client";
import React from "react";

export default function Differentiators() {
  const comparisonData = [
    { 
      capability: "Onboarding", 
      sync: "1:1 human assistance + manual QA", 
      others: "Self-serve only, no review",
      highlight: true 
    },
    { 
      capability: "Fees & Clarity", 
      sync: "Transparent breakdown pre-publish", 
      others: "Hidden or surfaced late",
      highlight: false 
    },
    { 
      capability: "Owner Support", 
      sync: "Phone + Chat + Dedicated Manager", 
      others: "Email tickets only",
      highlight: false 
    },
    { 
      capability: "Payouts", 
      sync: "Fast, predictable dash tracking", 
      others: "Delayed or opaque timing",
      highlight: false 
    },
  ];

  return (
    <section className="relative overflow-hidden bg-white py-20 lg:py-32">
      {/* Background Accents */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-orange-50 blur-[120px] rounded-full pointer-events-none opacity-60"></div>

      <div className="max-w-8xl mx-auto px-6">
        {/* Header Section */}
        <div className="max-w-3xl mb-16">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">
            How Think Sync <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-400">
              Redefines Partnership.
            </span>
          </h2>
          <p className="mt-6 text-xl text-slate-500 font-medium leading-relaxed">
            Most platforms focus on the guest. We focus on the <span className="text-slate-900 font-bold">Owner.</span> 
            Better tools mean better hospitality, which leads to higher revenue.
          </p>
        </div>

        {/* Pillar Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <div className="group p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Human-Led</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              We guide you through copy, photos, and pricing. Our manual QA ensures your listing is high-converting from day one.
            </p>
          </div>

          <div className="group p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Transparent</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              No "onboarding fees" or mystery cuts. See exactly what you'll earn with our fee breakdown before you go live.
            </p>
          </div>

          <div className="group p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">Owner-First</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              Real people on the phone. Whether you have one desk or ten buildings, you get dedicated support.
            </p>
          </div>
        </div>

        {/* Modern Comparison Table */}
        <div className="bg-white border border-slate-100 rounded-[3rem] shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="px-8 py-6 text-left font-black tracking-widest uppercase text-xs">Platform Capability</th>
                  <th className="px-8 py-6 text-left font-black tracking-widest uppercase text-xs bg-orange-500">Think Sync Space</th>
                  <th className="px-8 py-6 text-left font-black tracking-widest uppercase text-xs opacity-60">Typical Marketplaces</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparisonData.map((row, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 text-slate-900 font-bold">{row.capability}</td>
                    <td className="px-8 py-6 bg-orange-50/30">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <span className="text-slate-700 font-semibold">{row.sync}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-start gap-3 opacity-60 group-hover:opacity-100 transition-opacity">
                        <div className="mt-1 w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                          <svg className="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M6 18L18 6M6 6l12 12" /></svg>
                        </div>
                        <span className="text-slate-500 font-medium">{row.others}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Floating CTA */}
        <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-8 p-10 bg-gradient-to-br from-slate-900 to-slate-800 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-3xl rounded-full"></div>
          <div className="relative z-10">
            <h4 className="text-3xl font-black mb-2">Ready to list your space?</h4>
            <p className="text-slate-400 font-medium">Create your admin account and get verified in under 24 hours.</p>
          </div>
          <div className="flex items-center gap-6 shrink-0 relative z-10">
            <a
              href="/admin-registration"
              className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl shadow-lg shadow-orange-500/20 transition-all active:scale-95"
            >
              Get Started Now
            </a>
            <a href="mailto:support@thinksyncspace.com" className="text-slate-300 hover:text-white font-bold underline underline-offset-8 transition-colors">
              Talk to Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
