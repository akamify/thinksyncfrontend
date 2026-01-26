'use client';

import React from 'react';
import Icon from '@/components/ui/AppIcon';

const ContactHero = () => {
  return (
    <section className="relative overflow-hidden py-4">
      {/* --- Pure Glassy Textures (No Blue) --- */}
      <div className="absolute inset-0 -z-10">
  
        {/* Abstract "Glass Shards" - subtle rotated white divs with borders */}
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 -rotate-12 rounded-[3rem] border border-slate-100 bg-white/20 backdrop-blur-3xl" />
      </div>    

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="relative mx-auto max-w-3xl text-center">
          
          {/* --- Floating Badge --- */}
          <div className="mb-2 mt-4 flex justify-center">
            <div className="relative flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-5 py-2 text-[10px] font-black uppercase tracking-[0.25em] text-indigo-600 shadow-xl shadow-slate-200/50 backdrop-blur-xl">
              <span className="flex h-2 w-2 items-center justify-center">
                <span className="absolute h-2 w-2 animate-ping rounded-full bg-indigo-400 opacity-40"></span>
                <span className="relative h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
              </span>
              Contact Center
            </div>
          </div>

          {/* --- Glassy Heading --- */}
          <h1 className="text-6xl font-[1000] tracking-tight text-slate-900 sm:text-8xl lg:leading-[1.05]">
            We're Here to <br />
            <span className="relative inline-block mt-2">
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Help You Sync.
              </span>
              {/* Ultra-subtle glass underline */}
              <div className="absolute -bottom-2 left-0 h-1 w-full rounded-full bg-slate-100/50 backdrop-blur-sm" />
            </span>
          </h1>

          <p className="mx-auto mt-0 max-w-xl text-lg font-medium leading-relaxed text-slate-500 sm:text-xl">
            Reach out to our global support team. We're bridging the gap between <span className="text-slate-900 font-bold">vision</span> and <span className="text-indigo-600 font-bold">workspace</span>.
          </p>

      

        </div>
      </div>

      {/* Subtle Bottom Fade */}
      <div className="absolute bottom-0 h-24 w-full bg-gradient-to-t from-white to-transparent" />
    </section>
  );
};

export default ContactHero;