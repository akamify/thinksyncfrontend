// components/coupons/CouponCard.tsx
'use client';

import React, { useCallback, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CouponCardProps {
  id?: string;
  code: string;
  title: string;
  description: string;
  discount: string;
  validUntil: string; // ISO date string recommended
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

  const formattedDate = (() => {
    try {
      // Use user's locale — adjust if needed
      const d = new Date(validUntil);
      if (Number.isNaN(d.getTime())) return validUntil;
      return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return validUntil;
    }
  })();

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      // optionally show user-facing toast/error here
      console.error('Copy failed', err);
    }
  }, [code]);

  return (
    <article className="group relative isolate flex flex-col overflow-hidden rounded-3xl bg-white p-6 shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-white/5 transition-all duration-500 hover:shadow-sm hover:-translate-y-1">
      {/* Decorative notches */}
      <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 hidden md:block" aria-hidden />
      <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 hidden md:block" aria-hidden />

      {/* Header */}
      <header className="mb-4 flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-primary">
            <Icon name="TagIcon" size={14} variant="solid" />
            <span className="text-[10px] font-black uppercase tracking-widest">{discount}</span>
          </div>
          <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white leading-tight">{title}</h3>
        </div>
      </header>

      <p className="mb-6 font-body text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>

      {/* Code area */}
      <div className="relative mb-6 flex items-center justify-between overflow-hidden rounded-2xl bg-slate-50 p-2 dark:bg-white/5">
        <div className="flex items-center gap-3 pl-3">
          <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-white shadow-sm dark:bg-white/10">
            <Icon name="TicketIcon" size={18} className="text-primary" />
          </div>
          <span className="font-mono text-sm font-bold tracking-widest text-slate-900 dark:text-white uppercase">{code}</span>
        </div>

        <button
          onClick={handleCopy}
          aria-label={isCopied ? 'Code copied' : `Copy coupon code ${code}`}
          className={`relative z-10 flex h-10 items-center gap-2 rounded-xl px-5 transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            isCopied ? 'bg-green-500 text-white' : 'bg-slate-900 text-white dark:bg-primary'
          }`}
        >
          <Icon name={isCopied ? 'CheckIcon' : 'ClipboardDocumentIcon'} size={16} />
          <span className="text-xs font-bold">{isCopied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Footer */}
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
            <span className="text-[10px] font-bold uppercase">Expires {formattedDate}</span>
          </div>

          <button
            onClick={() => setShowTerms((s) => !s)}
            aria-expanded={showTerms}
            aria-controls={`terms-${code}`}
            className="text-[10px] font-bold uppercase tracking-wider text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {showTerms ? 'Hide Terms' : 'View Terms'}
          </button>
        </div>

        {showTerms && (
          <div
            id={`terms-${code}`}
            className="animate-in fade-in slide-in-from-top-2 rounded-xl bg-slate-50 p-4 dark:bg-white/5"
          >
            <ul className="space-y-2">
              {terms.map((term, i) => (
                <li key={i} className="flex items-start gap-2 text-[11px] text-slate-500">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}