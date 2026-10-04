"use client";

import { useEffect, useState } from "react";
import { MessageSquareQuote, X } from "lucide-react";

import { dismissPendingReviewPrompt, getMyPendingReviews } from "@/lib/api";
import WorkspaceReviewForm from "@/components/WorkspaceReviewForm";

const SKIPPED_KEY = "thinksync_skipped_review_prompts";
const SESSION_SHOWN_KEY = "thinksync_review_prompt_session_shown";
const LOCAL_SNOOZE_DAYS = 7;

function getSkippedIds() {
  try {
    const stored = JSON.parse(localStorage.getItem(SKIPPED_KEY) || "{}");
    const now = Date.now();
    return Object.entries(stored)
      .filter(([, expiresAt]) => Number(expiresAt || 0) > now)
      .map(([bookingId]) => bookingId);
  } catch {
    return [];
  }
}

function wasPromptShownThisSession() {
  try {
    return sessionStorage.getItem(SESSION_SHOWN_KEY) === "1";
  } catch {
    return false;
  }
}

function markPromptShownThisSession() {
  try {
    sessionStorage.setItem(SESSION_SHOWN_KEY, "1");
  } catch {
    // Session storage is only used to avoid repeated modal interruptions in one browsing session.
  }
}

function rememberSkippedId(bookingId) {
  try {
    const stored = JSON.parse(localStorage.getItem(SKIPPED_KEY) || "{}");
    stored[String(bookingId)] = Date.now() + LOCAL_SNOOZE_DAYS * 24 * 60 * 60 * 1000;
    localStorage.setItem(SKIPPED_KEY, JSON.stringify(stored));
  } catch {
    // Local storage is only a fallback; the server-side snooze is the source of truth.
  }
}

export default function PendingReviewPrompt({ enabled = true }) {
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    if (!enabled || wasPromptShownThisSession()) {
      setPrompt(null);
      return undefined;
    }

    let active = true;

    getMyPendingReviews()
      .then((result) => {
        if (!active) return;
        const skippedIds = new Set(getSkippedIds().map(String));
        const next = (result?.data || []).find(
          (item) => !skippedIds.has(String(item.bookingId)),
        );
        if (next) {
          markPromptShownThisSession();
        }
        setPrompt(next || null);
      })
      .catch(() => {
        if (active) setPrompt(null);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  if (!prompt) return null;

  const close = async () => {
    const bookingId = prompt.bookingId;
    rememberSkippedId(prompt.bookingId);
    setPrompt(null);
    try {
      await dismissPendingReviewPrompt(bookingId, { snoozeDays: LOCAL_SNOOZE_DAYS });
    } catch {
      // Keep the local snooze so the prompt does not reopen immediately on transient failures.
    }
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
            onSubmitted={() => {
              rememberSkippedId(prompt.bookingId);
              setPrompt(null);
            }}
            onSkip={close}
          />
        </div>
      </div>
    </div>
  );
}
