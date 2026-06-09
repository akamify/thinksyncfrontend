"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sendOtp } from "../../lib/api";
import useUserRedirectIfLoggedIn from "../../hooks/useAdminRedirect";
import { isValidIdentifier, normalizeIdentifier } from "../../lib/auth";

const FeatureTag = ({ text }) => (
  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 backdrop-blur-xl transition-all hover:bg-white/10 hover:border-orange-500/30">
    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </div>
    {text}
  </div>
);

function LoginFallback() {
  return <div className="min-h-screen bg-[#F8FAFC]" />;
}

function UserLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  useUserRedirectIfLoggedIn();

  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const normalized = normalizeIdentifier(identifier);
    if (!normalized) {
      setError("Please enter your email address or phone number.");
      return;
    }

    if (!isValidIdentifier(normalized)) {
      setError("Enter a valid email address or phone number.");
      return;
    }

    setLoading(true);
    try {
      await sendOtp({ identifier: normalized });
      setMessage("OTP has been sent. Please check your email or SMS.");
      const intent = searchParams?.get("intent");
      const nextQuery = new URLSearchParams({
        identifier: normalized,
        source: "login",
      });
      if (intent) {
        nextQuery.set("intent", intent);
      }
      router.push(
        `/user-verification?${nextQuery.toString()}`,
      );
    } catch (err) {
      const serverMessage = err?.response?.data?.message || err?.message;
      setError(serverMessage || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans antialiased selection:bg-orange-100 selection:text-orange-900">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <div className="relative hidden w-full lg:flex lg:w-1/2 xl:w-[60%] flex-col justify-between overflow-hidden p-10">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[30s] ease-linear scale-110 motion-safe:animate-[pulse_10s_infinite]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-[#0B1B3D]/90 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0B1B3D] via-transparent to-orange-500/20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white p-2 shadow-lg">
                <img src="/favicon.png" alt="Logo" className="h-full w-full object-contain" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">ThinkSync</span>
            </div>

            <div className="mt-12 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-400 backdrop-blur-md mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" />
                </span>
                Enterprise Grade
              </div>

              <h1 className="text-5xl font-extrabold leading-[1.1] text-white xl:text-7xl">
                The future of <br />
                <span className="bg-gradient-to-r from-orange-400 via-orange-300 to-orange-500 bg-clip-text text-transparent">
                  workspace management.
                </span>
              </h1>

              <p className="mt-8 text-lg leading-relaxed text-slate-300/90 max-w-lg">
                Automate bookings, manage community growth, and scale your flexible workspace
                with our all-in-one white-label solution.
              </p>

              <div className="mt-12 flex flex-wrap gap-4">
                <FeatureTag text="Real-time Analytics" />
                <FeatureTag text="Global Scale" />
                <FeatureTag text="Smart Automation" />
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-6 text-sm font-medium text-slate-400">
            <span>Copyright 2026 ThinkSyncSpace</span>
            <div className="h-1 w-1 rounded-full bg-slate-600" />
            <span>v2.4.0</span>
          </div>
        </div>

        <div className="flex w-full flex-1 flex-col items-center justify-center bg-white px-6 py-12 lg:px-20 xl:w-[40%]">
          <div className="w-full max-w-md space-y-10">
            <div className="text-center lg:text-left">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 mb-6 lg:hidden">
                <img src="/favicon.png" alt="Logo" className="h-8 w-8" />
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-slate-900">
                Welcome back
              </h2>
              <p className="mt-3 text-slate-500">Log in to continue.</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  Email or Phone Number
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. alex@workspace.com or +911234567890"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5 placeholder:text-slate-400"
                />
              </div>

              {error ? (
                <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <div className="flex items-start gap-3">
                    <svg className="mt-0.5 h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="space-y-2">
                      <p>{error}</p>
                      <p className="text-xs text-red-600/90">
                        If you are a new user, create a personal account. If you are onboarding a
                        workspace, use admin registration.
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {message ? (
                <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-100">
                  <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {message}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="group relative w-full overflow-hidden rounded-2xl bg-[#0B1B3D] px-8 py-4 font-bold text-white transition-all hover:bg-[#152952] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-blue-900/10"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <>
                      <span>Continue to Verification</span>
                      <svg
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </>
                  )}
                </div>
              </button>
            </form>

            <div className="space-y-4 border-t border-slate-100 pt-6 text-center">
              <p className="text-sm text-slate-500">
                New user?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                >
                  Create your account
                </Link>
              </p>
              <p className="text-sm text-slate-500">
                Protected by Enterprise Shield.{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                >
                  Terms
                </Link>{" "}
                &{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                >
                  Privacy
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserLogin() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <UserLoginContent />
    </Suspense>
  );
}
