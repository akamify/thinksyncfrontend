'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CouponCardProps {
  code: string;
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  terms: string[];
  applicableTo: string[];
}

export default function CouponCard({
  code,
  title,
  description,
  discount,
  validUntil,
  terms,
  applicableTo,
}: CouponCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="group w-auto relative isolate flex flex-col overflow-hidden rounded-3xl bg-white p-6 shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-white/5 transition-all duration-500 hover:shadow-sm hover:-translate-y-1">
      
      {/* Visual Ticket Notches (Decorative) */}
      <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 hidden md:block" />
      <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 hidden md:block" />

      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-primary">
            <Icon name="TagIcon" size={14} variant="solid" />
            <span className="text-[10px] font-black uppercase tracking-widest">{discount}</span>
          </div>
          <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white leading-tight">
            {title}
          </h3>
        </div>
      </div>

      <p className="mb-6 font-body text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>

      {/* Code Display Area */}
      <div className="relative mb-6 flex items-center justify-between overflow-hidden rounded-2xl bg-slate-50 p-2 dark:bg-white/5">
        <div className="flex items-center gap-3 pl-3">
          <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-white shadow-sm dark:bg-white/10">
            <Icon name="TicketIcon" size={18} className="text-primary" />
          </div>
          <span className="font-mono text-sm font-bold tracking-widest text-slate-900 dark:text-white uppercase">
            {code}
          </span>
        </div>
        
        <button
          onClick={handleCopy}
          className={`relative z-10 flex h-10 items-center gap-2 rounded-xl px-5 transition-all active:scale-95 ${
            isCopied 
            ? 'bg-green-500 text-white' 
            : 'bg-slate-900 text-white dark:bg-primary'
          }`}
        >
          <Icon name={isCopied ? "CheckIcon" : "ClipboardDocumentIcon"} size={16} />
          <span className="text-xs font-bold">{isCopied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Footer Info */}
      <div className="mt-auto space-y-4">
        <div className="flex flex-wrap gap-2">
          {applicableTo.map((item, idx) => (
            <span key={idx} className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
              {item}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/5">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Icon name="ClockIcon" size={14} />
            <span className="text-[10px] font-bold uppercase">Expires {validUntil}</span>
          </div>
          
          <button
            onClick={() => setShowTerms(!showTerms)}
            className="text-[10px] font-bold uppercase tracking-wider text-primary hover:underline"
          >
            {showTerms ? 'Hide Terms' : 'View Terms'}
          </button>
        </div>

        {/* Animated Terms section */}
        {showTerms && (
          <div className="animate-in fade-in slide-in-from-top-2 rounded-xl bg-slate-50 p-4 dark:bg-white/5">
            <ul className="space-y-2">
              {terms.map((term, i) => (
                <li key={i} className="flex items-start gap-2 text-[11px] text-slate-500">
                  <div className="mt-1 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  {term}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}