"use client";
import React, { useState } from 'react';
import AdminRegistrationForm from './AdminRegistrationForm';
import Differentiators from './Differentiators'
import AdminPlatformOverview from './AdminPlatformOverview'

export default function AdminRegistrationDetails() {
  const [openIndex, setOpenIndex] = useState(null);

  const features = [
    {
      title: 'Curated Onboarding',
      desc: 'We help refine your listing, write descriptions, and publish high-converting photos.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
    },
    {
      title: 'Owner Dashboard',
      desc: 'Bookings, availability, earnings and payouts — simple controls that save time.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      title: 'Dedicated Support',
      desc: 'Phone and chat support during onboarding and anytime you need help.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
  ];

  const faqs = [
    { q: 'How do you verify my space?', a: 'We verify owner contact, review photos and listing details, and perform a quality check before publishing to ensure high standards for guests.' },
    { q: 'Are there any onboarding fees?', a: 'No platform onboarding fees — we keep pricing transparent. Transaction or service fees are shown clearly during onboarding.' },
    { q: 'How are payouts scheduled?', a: 'Payout timing depends on your chosen payout method; your dashboard will display upcoming payouts and history.' },
  ];

  return (
    <div className="font-sans text-slate-900">
      {/* Decorative background blur */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[40%] bg-orange-100/40 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-blue-50/50 blur-[120px] rounded-full"></div>
      </div>

      {/* Hero Section with Integrated Form */}
      <section className="max-w-7xl mx-auto px-6 pt-4 lg:pt-10">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          
          {/* Left: Text Content */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-bold tracking-widest text-orange-600 uppercase bg-orange-50 border border-orange-100 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              Now Accepting New Partners
            </div>
            <h1 className="text-5xl lg:text-7xl font-black tracking-tight text-slate-900 leading-[1.05]">
              Turn your space into <br />
              <span className="bg-gradient-to-r from-orange-500 to-orange-400 bg-clip-text text-transparent">Steady Revenue.</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-xl leading-relaxed font-medium">
              Join the community of elite workspace providers. We handle the visibility, so you can focus on the hospitality.
            </p>

            <div className="flex items-center gap-10 pt-4">
              <div>
                <p className="text-3xl font-black text-slate-900">48h</p>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Avg. First Booking</p>
              </div>
              <div className="w-px h-12 bg-slate-200"></div>
              <div>
                <p className="text-3xl font-black text-slate-900">0%</p>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Listing Fees</p>
              </div>
            </div>

            {/* Sub-Gallery for visual interest */}
            <div className="hidden lg:grid grid-cols-3 gap-4 pt-8">
                <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400" className="rounded-2xl h-32 w-full object-cover shadow-sm" alt="Office" />
                <img src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=400" className="rounded-2xl h-32 w-full object-cover shadow-sm" alt="Meeting" />
                <div className="bg-orange-500 rounded-2xl h-32 flex items-center justify-center text-white p-4 text-center">
                    <p className="font-bold text-sm">Your space could be here</p>
                </div>
            </div>
          </div>

          {/* Right: The Form Component */}
          <div className="lg:col-span-5 sticky top-8 rounded-md">
            <div className="relative rounded-md">
                <div className="absolute -inset-1 bg-gray-50 rounded-[2.5rem] blur opacity-20"></div>
                <AdminRegistrationForm />
            </div>
          </div>

        </div>
      </section>

        <section>
            <AdminPlatformOverview />
        </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 mt-32">
        <h2 className="text-3xl font-black mb-12 text-center">Why partner with Think Sync?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-orange-500 group-hover:text-white transition-all duration-500">
                {f.icon}
              </div>
              <h3 className="text-2xl font-bold mb-4 text-slate-800">{f.title}</h3>
              <p className="text-slate-500 leading-relaxed font-medium">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

        <section className='mt-32'>
            <Differentiators />
        </section>

      {/* FAQ Section */}
      <section className="max-w-3xl mx-auto px-6 mt-32">
        <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">FAQ</h2>
            <p className="text-slate-500 font-medium">Quick answers to common questions</p>
        </div>
        <div className="space-y-4">
          {faqs.map((f, idx) => (
            <div key={idx} className={`rounded-3xl transition-all duration-300 ${openIndex === idx ? 'bg-white shadow-lg border-transparent' : 'bg-slate-50 border border-transparent'}`}>
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full p-6 text-left flex justify-between items-center"
              >
                <span className={`text-lg font-bold ${openIndex === idx ? 'text-orange-500' : 'text-slate-800'}`}>{f.q}</span>
                <span className={`flex items-center justify-center w-8 h-8 rounded-full transition-all ${openIndex === idx ? 'bg-orange-500 text-white rotate-180' : 'bg-slate-200 text-slate-500'}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
                </span>
              </button>
              {openIndex === idx && (
                <div className="px-6 pb-6 text-slate-600 leading-relaxed font-medium">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}