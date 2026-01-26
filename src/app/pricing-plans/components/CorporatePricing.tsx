'use client';

import Icon from '@/components/ui/AppIcon';

interface CorporateBenefit {
  icon: string;
  title: string;
  description: string;
}

interface CorporatePricingProps {
  benefits: CorporateBenefit[];
}

const CorporatePricing = ({ benefits }: CorporatePricingProps) => {
  return (
    <section className="relative isolate overflow-hidden bg-slate-50 py-24 sm:py-32 rounded-[3rem]">
      {/* Background Ambience */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.indigo.100),white)] opacity-20" />
      <div className="absolute inset-y-0 right-1/2 -z-10 mr-16 w-[200%] origin-bottom-left skew-x-[-30deg] bg-white shadow-xl shadow-indigo-600/10 ring-1 ring-indigo-50 sm:mr-28 lg:mr-0 xl:mr-16 xl:origin-center" />

      <div className="mx-auto max-w-7xl">
        
        {/* --- Header Section --- */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-1.5 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-widest text-indigo-600">
              Enterprise Grade
            </span>
          </div>
          
          <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            Built for <span className="text-indigo-600">Scale</span>
          </h2>
          
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Empower your organization with a workspace ecosystem that adapts to your growth. 
            From startups to Fortune 500s, we handle the logistics so you can handle the business.
          </p>
        </div>

        {/* --- Benefits Grid --- */}
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3 lg:gap-y-16">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="group relative flex flex-col items-start rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1  hover:ring-indigo-100"
              >
                {/* Active Icon State */}
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-colors duration-300 group-hover:bg-indigo-600 group-hover:text-white">
                  <Icon name={benefit.icon as any} size={28} strokeWidth={2} />
                </div>
                
                <dt className="text-lg font-black leading-7 text-slate-900">
                  {benefit.title}
                </dt>
                
                <dd className="mt-2 flex flex-auto flex-col text-base leading-7 text-slate-500">
                  <p className="flex-auto">{benefit.description}</p>
                </dd>

                {/* Subtle visual anchor */}
                <div className="mt-6 h-1 w-12 rounded-full bg-slate-100 group-hover:bg-indigo-200 transition-colors" />
              </div>
            ))}
          </dl>
        </div>

        {/* --- Premium CTA Section (The "Black Card" Look) --- */}
        <div className="mt-20 rounded-[2.5rem] bg-slate-900 px-6 py-16 shadow-2xl sm:px-16 md:pt-20 lg:flex lg:gap-x-20 lg:px-24 lg:pt-0">
            
            {/* Visual Decor */}
            <svg viewBox="0 0 1024 1024" className="absolute left-1/2 top-1/2 -z-10 h-[64rem] w-[64rem] -translate-y-1/2 [mask-image:radial-gradient(closest-side,white,transparent)] sm:left-full sm:-ml-80 lg:left-1/2 lg:ml-0 lg:-translate-x-1/2 lg:translate-y-0" aria-hidden="true">
              <circle cx="512" cy="512" r="512" fill="url(#gradient)" fillOpacity="0.7" />
              <defs>
                <radialGradient id="gradient">
                  <stop stopColor="#6366f1" />
                  <stop offset="1" stopColor="#4f46e5" />
                </radialGradient>
              </defs>
            </svg>

            <div className="mx-auto max-w-md text-center lg:mx-0 lg:flex-auto lg:py-24 lg:text-left">
              <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                Ready to upgrade?
                <br />
                <span className="text-indigo-400">Let's build your custom plan.</span>
              </h2>
              <p className="mt-6 text-lg leading-8 text-slate-300">
                Unlock volume discounts, dedicated account management, and custom interior branding.
              </p>
              
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
                <button className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-indigo-50 transition-colors">
                    <Icon name="PhoneIcon" size={18} />
                    Book a Consultation
                </button>
                <button className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white/10 px-8 py-3.5 text-sm font-bold text-white shadow-sm ring-1 ring-inset ring-white/20 hover:bg-white/20 transition-colors backdrop-blur-sm">
                    View Enterprise PDF <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* Optional: Right side graphic or just spacing on desktop */}
            <div className="hidden lg:flex items-center justify-center w-full max-w-sm relative">
                {/* Abstract shape representing connection/scale */}
                <div className="absolute grid grid-cols-2 gap-4 opacity-30">
                     <div className="h-20 w-20 rounded-2xl bg-indigo-500/50 backdrop-blur-xl animate-pulse" style={{animationDuration: '3s'}}/>
                     <div className="h-20 w-20 rounded-2xl bg-indigo-400/50 backdrop-blur-xl translate-y-8" />
                     <div className="h-20 w-20 rounded-2xl bg-indigo-300/50 backdrop-blur-xl -translate-y-4" />
                     <div className="h-20 w-20 rounded-2xl bg-indigo-200/50 backdrop-blur-xl" />
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default CorporatePricing;