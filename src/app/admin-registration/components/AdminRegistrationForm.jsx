"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { registerAdminOtp } from "../../../lib/api";
import { useRedirectIfLoggedIn } from "../../../hooks/useAdminRedirect";
import { isValidIdentifier, normalizeIdentifier } from "../../../lib/auth";

export default function AdminRegistrationForm() {
  const router = useRouter();
  useRedirectIfLoggedIn();

  const [username, setUsername] = useState("");
  const [contact, setContact] = useState("");
  const [termsChecked, setTermsChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const name = username.trim();
    const id = normalizeIdentifier(contact);

    if (!name || !id) {
      setError("Name and admin email or phone number are required.");
      return;
    }

    if (!isValidIdentifier(id)) {
      setError("Enter a valid admin email address or phone number.");
      return;
    }

    if (!termsChecked) {
      setError("Please agree to the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      await registerAdminOtp(name, id);
      setMessage("Verification code sent successfully.");
      router.push(`/admin-verify?identifier=${encodeURIComponent(id)}&intent=admin`);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Admin registration failed. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md relative z-10">
      <div className="rounded-[2.25rem] border border-slate-200/70 bg-white p-8 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.18)] backdrop-blur-xl lg:p-10">
        <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-2.5 shadow-sm">
            <Image
              src="/thinkSyncLogo.png"
              alt="Logo"
              width={120}
              height={40}
              className="h-full w-full object-contain"
            />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 lg:text-4xl">
            Create admin account
          </h2>
          <p className="mt-2 text-sm font-medium text-slate-500 lg:text-base">
            Register your workspace and continue to secure verification.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="username" className="ml-1 block text-sm font-bold text-slate-700">
              Full Name or Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="John Doe"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-base text-slate-900 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="contact" className="ml-1 block text-sm font-bold text-slate-700">
              Admin Email or Phone Number
            </label>
            <input
              id="contact"
              name="contact"
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. admin@company.com or +911234567890"
              autoComplete="username"
              spellCheck="false"
              autoCapitalize="none"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-base text-slate-900 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
            />
          </div>

          <label
            htmlFor="terms"
            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <input
              id="terms"
              type="checkbox"
              checked={termsChecked}
              onChange={(e) => setTermsChecked(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="text-sm text-slate-600">
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-sky-600 hover:text-sky-700">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-semibold text-sky-600 hover:text-sky-700">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {error ? (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700 shadow-sm">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <p>{error}</p>
            </div>
          ) : null}

          {message ? (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700 shadow-sm">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <p>{message}</p>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="group relative mt-2 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-8 py-3.5 font-bold text-white transition-all duration-300 hover:from-sky-600 hover:to-cyan-600 hover:shadow-[0_10px_30px_-10px_rgba(6,182,212,0.6)] active:scale-[0.98] disabled:opacity-70"
          >
            <div className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  <span className="text-[15px] tracking-wide">Continue to Verification</span>
                  <svg
                    className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </>
              )}
            </div>
          </button>
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <p className="text-sm text-slate-500 font-medium">
            Already registered as admin?
          </p>
          <Link
            href="/admin-login"
            className="mt-3 inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-3 font-semibold text-sky-700 transition-all duration-300 hover:bg-sky-100 hover:border-sky-300 hover:shadow-md hover:-translate-y-0.5"
          >
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
}
