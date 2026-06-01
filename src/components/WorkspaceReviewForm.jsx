"use client";

import { useState } from "react";
import { Loader2, Star } from "lucide-react";

import { submitWorkspaceReview } from "@/lib/api";

export default function WorkspaceReviewForm({
  bookingId,
  workspaceName = "your workspace",
  onSubmitted = null,
  onSkip = null,
  showSkip = true,
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!rating || !bookingId) {
      setError("Please select a star rating.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await submitWorkspaceReview({
        bookingId,
        rating,
        comment: comment.trim(),
      });
      onSubmitted?.();
    } catch (submitError) {
      setError(
        submitError?.response?.data?.error ||
          submitError?.response?.data?.errors?.[0]?.msg ||
          submitError?.message ||
          "Could not submit your review.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <p className="text-sm leading-6 text-slate-600">
        Rate your recent visit to <strong className="text-slate-900">{workspaceName}</strong>.
        A written review is optional.
      </p>

      <div className="mt-5 flex gap-2" aria-label="Workspace rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value} star rating`}
            className="rounded-xl p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Star
              className={`h-9 w-9 ${
                value <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              }`}
            />
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={1500}
        rows={4}
        placeholder="Optional: tell us what worked well or what could improve"
        className="mt-5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
      />

      {error ? (
        <p className="mt-3 text-sm font-semibold text-rose-600">{error}</p>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={submit}
          disabled={submitting || !rating}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Submit Review
        </button>
        {showSkip ? (
          <button
            type="button"
            onClick={onSkip}
            disabled={submitting}
            className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Skip
          </button>
        ) : null}
      </div>
    </div>
  );
}
