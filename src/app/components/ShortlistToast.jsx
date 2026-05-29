"use client";

import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";

export default function ShortlistToast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-28 right-4 z-[140] w-[calc(100vw-2rem)] max-w-md border-l-4 border-emerald-500 bg-white p-4 shadow-2xl ring-1 ring-slate-200 sm:right-8">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-slate-900" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-950">{toast.title}</p>
          {toast.message ? (
            <p className="mt-1 text-sm leading-5 text-slate-600">{toast.message}</p>
          ) : null}
          {toast.href && toast.actionLabel ? (
            <Link
              href={toast.href}
              className="mt-3 inline-flex text-sm font-bold text-[#2F2DBF] hover:text-[#2624a8]"
            >
              {toast.actionLabel}
            </Link>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-8 w-8 shrink-0 place-items-center text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          aria-label="Close notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

