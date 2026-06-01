"use client";

import { useEffect, useState } from "react";
import { MessageSquareQuote, X } from "lucide-react";

import { getMyPendingReviews } from "@/lib/api";
import WorkspaceReviewForm from "@/components/WorkspaceReviewForm";

const SKIPPED_KEY = "thinksync_skipped_review_prompts";

function getSkippedIds() {
  try {
    return JSON.parse(sessionStorage.getItem(SKIPPED_KEY) || "[]");
  } catch {
    return [];
  }
}

function rememberSkippedId(bookingId) {
  const ids = new Set(getSkippedIds());
  ids.add(String(bookingId));
  sessionStorage.setItem(SKIPPED_KEY, JSON.stringify([...ids]));
}

export default function PendingReviewPrompt() {
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    let active = true;

    getMyPendingReviews()
      .then((result) => {
        if (!active) return;
        const skippedIds = new Set(getSkippedIds().map(String));
        const next = (result?.data || []).find(
          (item) => !skippedIds.has(String(item.bookingId)),
        );
        setPrompt(next || null);
      })
      .catch(() => {
        if (active) setPrompt(null);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!prompt) return null;

  const close = () => {
    rememberSkippedId(prompt.bookingId);
    setPrompt(null);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-lg rounded-t-[2rem] bg-white p-6 shadow-2xl sm:rounded-[2rem]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">
              <MessageSquareQuote className="h-4 w-4" />
              Workspace Review
            </span>
            <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950">
              How was your workspace experience?
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close review prompt"
            className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <WorkspaceReviewForm
            bookingId={prompt.bookingId}
            workspaceName={prompt.workspaceName}
            onSubmitted={() => setPrompt(null)}
            onSkip={close}
          />
        </div>
      </div>
    </div>
  );
}
