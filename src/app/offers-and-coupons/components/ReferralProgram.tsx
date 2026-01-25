'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface ReferralProgramProps {
  referralCode: string;
  earnAmount: string;
  friendEarnAmount: string;
  steps: string[];
}

export default function ReferralProgram({
  referralCode,
  earnAmount,
  friendEarnAmount,
  steps,
}: ReferralProgramProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleCopy = () => {
    if (!isHydrated) return;
    navigator.clipboard.writeText(referralCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Base state for hydration
  if (!isHydrated) return <div className="h-[400px] w-full animate-pulse rounded-[2.5rem] bg-slate-800" />;

  return (
    <div className="group relative isolate overflow-hidden rounded-[2.5rem] bg-slate-950 p-1 shadow-2xl">
      {/* Decorative Background Elements */}
      <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-primary/20 blur-[100px]" />
      <div className="absolute -left-20 -bottom-20 h-96 w-96 rounded-full bg-indigo-600/20 blur-[100px]" />

      <div className="relative grid gap-12 overflow-hidden rounded-[2.4rem] bg-slate-900/50 p-8 backdrop-blur-3xl lg:grid-cols-12 lg:p-16">
        
        {/* Left Column: The Hook & Code (7/12) */}
        <div className="lg:col-span-7">
          <div className="mb-8 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <Icon name="UserGroupIcon" size={32} className="text-primary" variant="solid" />
            </div>
            <div>
              <h2 className="font-heading text-3xl font-black tracking-tight text-white lg:text-5xl">
                Refer & <span className="text-primary">Earn</span>
              </h2>
              <p className="mt-2 text-slate-400 font-medium">Grow the community, reap the rewards.</p>
            </div>
          </div>

          {/* Reward Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-white/5 p-6 backdrop-blur-md transition-transform hover:scale-[1.02]">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">You Get</p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-black text-white">{earnAmount}</span>
                <span className="text-sm font-bold text-primary">Credit</span>
              </div>
              <Icon name="GiftIcon" size={64} className="absolute -right-4 -bottom-4 text-white/5" />
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-white/5 p-6 backdrop-blur-md transition-transform hover:scale-[1.02]">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Friend Gets</p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-black text-white">{friendEarnAmount}</span>
                <span className="text-sm font-bold text-indigo-400">Off</span>
              </div>
              <Icon name="HeartIcon" size={64} className="absolute -right-4 -bottom-4 text-white/5" />
            </div>
          </div>

          {/* Referral Code Box */}
          <div className="mt-10">
            <p className="mb-4 text-sm font-bold text-slate-400">Your Personal Invite Code</p>
            <div className="relative flex items-center gap-2 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/50 p-2 sm:p-3">
              <div className="flex flex-1 items-center gap-3 px-4">
                <Icon name="LinkIcon" size={20} className="text-primary" />
                <span className="font-mono text-xl font-bold tracking-[0.2em] text-white sm:text-2xl">
                  {referralCode}
                </span>
              </div>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-2 rounded-xl px-6 py-3 font-bold transition-all active:scale-95 ${
                  isCopied 
                  ? 'bg-green-500 text-white' 
                  : 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20'
                }`}
              >
                <Icon name={isCopied ? 'CheckIcon' : 'ClipboardDocumentIcon'} size={18} />
                <span className="hidden sm:inline">{isCopied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: How it Works (5/12) */}
        <div className="rounded-[2rem] bg-white/5 p-8 lg:col-span-5 border border-white/5">
          <h3 className="mb-8 text-xl font-bold text-white flex items-center gap-2">
            <Icon name="InformationCircleIcon" size={20} className="text-indigo-400" />
            How It Works
          </h3>
          
          <div className="space-y-8">
            {steps.map((step, index) => (
              <div key={index} className="group flex items-start gap-4">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 border border-white/10 font-mono text-sm font-bold text-white transition-colors group-hover:bg-primary group-hover:border-primary">
                  {index + 1}
                  {index !== steps.length - 1 && (
                    <div className="absolute top-10 h-8 w-px bg-slate-800 group-hover:bg-primary/30" />
                  )}
                </div>
                <p className="pt-2 text-sm leading-relaxed text-slate-400 group-hover:text-slate-200 transition-colors">
                  {step}
                </p>
              </div>
            ))}
          </div>

          <button className="mt-10 w-full rounded-2xl border border-white/10 bg-white/5 py-4 text-sm font-bold text-white transition-colors hover:bg-white/10">
            View Full Terms
          </button>
        </div>
      </div>
    </div>
  );
}