"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  requestPasswordReset,
  resetPasswordWithToken,
  verifyPasswordResetOtp,
} from "../../lib/api";

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const initialIdentifier = searchParams?.get("identifier") || "";
    if (initialIdentifier) {
      setIdentifier(initialIdentifier);
    }
  }, [searchParams]);

  const requestOtp = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await requestPasswordReset(identifier);
      setNotice(response?.message || "If that account exists, a code has been sent.");
      setStep(2);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError?.message || "Could not send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await verifyPasswordResetOtp(identifier, otp);
      setResetToken(response?.resetToken || "");
      setNotice("OTP verified. Create your new password.");
      setStep(3);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError?.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      await resetPasswordWithToken({
        resetToken,
        newPassword,
        confirmPassword,
      });
      setNotice("Password reset successfully. You can login now.");
      setStep(4);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError?.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-10">
      <div className="grid w-full gap-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl lg:grid-cols-[1.1fr_0.9fr] lg:p-10">
        <div className="rounded-[1.75rem] bg-slate-950 p-8 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-300">
            Account Recovery
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight">
            Reset your password securely.
          </h1>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Use your verified primary or recovery email/phone to receive an OTP, then
            create a new password and return to your workspace account.
          </p>
          <div className="mt-8 space-y-3 text-sm text-slate-300">
            <p>1. Request an OTP</p>
            <p>2. Verify the recovery code</p>
            <p>3. Set a new password</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-600">
              Step {Math.min(step, 3)}
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
              {step === 1
                ? "Find your account"
                : step === 2
                  ? "Verify OTP"
                  : step === 3
                    ? "Create new password"
                    : "Password updated"}
            </h2>
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {error}
            </div>
          ) : null}
          {notice ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
              {notice}
            </div>
          ) : null}

          {step === 1 ? (
            <form onSubmit={requestOtp} className="space-y-4">
              <input
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Email or phone number"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-70"
              >
                {loading ? "Sending..." : "Send recovery OTP"}
              </button>
            </form>
          ) : null}

          {step === 2 ? (
            <form onSubmit={verifyOtp} className="space-y-4">
              <input
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit OTP"
                maxLength={6}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold tracking-[0.22em] text-slate-900 outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-70"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </form>
          ) : null}

          {step === 3 ? (
            <form onSubmit={resetPassword} className="space-y-4">
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="New password"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm new password"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-70"
              >
                {loading ? "Saving..." : "Reset password"}
              </button>
            </form>
          ) : null}

          {step === 4 ? (
            <Link
              href="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Return to login
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ForgotPasswordFallback() {
  return <div className="min-h-screen bg-white" />;
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<ForgotPasswordFallback />}>
      <ForgotPasswordContent />
    </Suspense>
  );
}
