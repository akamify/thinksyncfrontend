"use client";
import React from "react";

export default function AdminPlatformOverview() {
  const features = [
    {
      title: "Space Management",
      desc: "Full control over images, pricing, and real-time availability.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
      color: "from-orange-500 to-red-600",
    },
    {
      title: "Smart Promotions",
      desc: "Boost bookings with seasonal coupons and dynamic pricing.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
        </svg>
      ),
      img: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80",
      color: "from-blue-500 to-indigo-600",
    },
    {
      title: "Flexible Plans",
      desc: "Custom hourly, daily, and monthly subscription logic.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
      img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80",
      color: "from-emerald-500 to-teal-600",
    },
    {
      title: "KYC Verification",
      desc: "Secure document review to maintain premium standards.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      img: "https://images.unsplash.com/photo-1589571894960-20bbe2828d0a?auto=format&fit=crop&w=800&q=80",
      color: "from-purple-500 to-pink-600",
    },
    {
      title: "Affiliate System",
      desc: "Built-in tracking for referrals and commission payouts.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      img: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=800&q=80",
      color: "from-amber-500 to-orange-600",
    },
    {
      title: "Calendar Sync",
      desc: "Real-time Google Calendar integration for hosts.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
      img: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
      color: "from-cyan-500 to-blue-600",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] py-20 lg:py-32">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-orange-100/40 blur-[140px] rounded-full"></div>
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-100/40 blur-[140px] rounded-full"></div>
      </div>

      <div className="max-w-8xl mx-auto px-8">
        {/* Header Section */}
        <div className="max-w-3xl mx-auto text-center mb-20 lg:mb-32">
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-orange-600 mb-6">
            Platform Capabilities
          </h2>
          <h3 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1] mb-8">
            Manage your assets <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
              at lightspeed.
            </span>
          </h3>
          <p className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed">
            A high-performance command center for modern property owners. 
            Automated, secure, and ready to scale.
          </p>
        </div>

        {/* Hero Dashboard Video - MAIN VIDEO ONLY */}
        <div className="relative group mb-32 max-w-6xl mx-auto">
          <div className="absolute -inset-1.5 bg-gradient-to-r from-orange-500 to-blue-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
          <div className="relative bg-white border border-slate-200/60 p-2.5 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
            {/* Browser Control Bar */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 backdrop-blur-md border-b border-slate-100">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                <div className="w-3 h-3 rounded-full bg-slate-300"></div>
              </div>
              <div className="px-4 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-mono text-slate-400">
                app.thinksync.io/analytics
              </div>
              <div className="w-12"></div>
            </div>
            
            <div className="relative aspect-video w-full bg-slate-900">
              <video 
                controls
                autoPlay muted loop playsInline
                poster="https://i.pinimg.com/1200x/9b/dd/26/9bdd2636136575fc661eb7b63e735673.jpg"
                className="w-full h-full object-cover"
              >
                <source src="https://pin.it/7nP0gkVaF" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Bento Grid - USING IMAGES */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              className="group relative bg-white rounded-[2.5rem] p-10 border border-slate-200/60 hover:border-orange-200 transition-all duration-500 shadow-sm hover:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.08)]"
            >
              <div className={`inline-flex p-4 rounded-2xl bg-slate-50 text-slate-700 group-hover:bg-gradient-to-br ${f.color} group-hover:text-white transition-all duration-500 mb-8 shadow-sm group-hover:shadow-lg group-hover:shadow-orange-200`}>
                {f.icon}
              </div>
              <h4 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">{f.title}</h4>
              <p className="text-slate-500 font-medium text-sm leading-relaxed mb-10">
                {f.desc}
              </p>
              
              <div className="relative h-56 rounded-[1.75rem] overflow-hidden bg-slate-100 ring-1 ring-slate-200/50">
                <img
                  src={f.img}
                  alt={f.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 scale-[1.01] group-hover:scale-110 transition duration-1000 ease-in-out"
                />
                <div className="absolute inset-0 bg-slate-900/10 group-hover:opacity-0 transition-opacity duration-700"></div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-32 relative rounded-[3rem] bg-[#0F172A] p-12 lg:p-24 overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-full bg-gradient-to-l from-orange-500/20 via-orange-500/5 to-transparent"></div>
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16">
            <div className="max-w-2xl text-center lg:text-left">
              <h3 className="text-4xl lg:text-6xl font-black text-white leading-[1.15] mb-8 tracking-tight">
                Ready to dominate <br /> 
                <span className="text-orange-500">your market?</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                {['Real-time Analytics', 'Verified KYC', 'Auto-Payouts', '24/7 Priority Support'].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-slate-400 font-medium text-sm sm:text-base">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col gap-4 w-full sm:w-auto">
              <a
                href="/admin-registration"
                className="px-10 py-5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl shadow-2xl shadow-orange-500/20 transition-all hover:-translate-y-1 active:scale-95 text-center"
              >
                Create Admin Account
              </a>
              <button className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl border border-white/10 backdrop-blur-md transition-all">
                Request a Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
