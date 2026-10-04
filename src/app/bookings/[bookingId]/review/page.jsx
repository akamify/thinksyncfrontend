"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, MessageSquareQuote } from "lucide-react";

import WorkspaceReviewForm from "@/components/WorkspaceReviewForm";
import { useAuth } from "@/context/AuthContext";
import { redirectToLoginWithIntent } from "@/lib/auth";

export default function BookingReviewPage({ params }) {
  const { bookingId } = use(params);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      redirectToLoginWithIntent(router, `/bookings/${bookingId}/review`);
    }
  }, [authLoading, bookingId, router, user?._id]);

  if (authLoading || !user?._id) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-40 rounded-full bg-slate-200" />
            <div className="h-10 w-72 rounded-2xl bg-slate-200" />
            <div className="h-24 rounded-3xl bg-slate-100" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {submitted ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950">
              Thank you for your review
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your feedback has been recorded successfully.
            </p>
            <Link
              href="/dashboard/bookings"
              className="mt-6 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Back to bookings
            </Link>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">
              <MessageSquareQuote className="h-4 w-4" />
              Workspace Review
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950">
              How was your workspace experience?
            </h1>
            <div className="mt-6">
              <WorkspaceReviewForm
                bookingId={bookingId}
                workspaceName="your workspace"
                showSkip={false}
                onSubmitted={() => setSubmitted(true)}
              />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
