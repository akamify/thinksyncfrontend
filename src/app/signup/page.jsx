"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { passwordSignup } from "../../lib/api";
import useUserRedirectIfLoggedIn from "../../hooks/useAdminRedirect";
import {
  getUsernameError,
  isValidIdentifier,
  normalizeIdentifier,
  normalizeUsername,
} from "../../lib/auth";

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

function UserRegistrationFallback() {
  return <div className="min-h-screen bg-[#F8FAFC]" />;
}

function UserRegistrationFormContent() {
  const router = useRouter();
  useUserRedirectIfLoggedIn();

  const [username, setUsername] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsChecked, setTermsChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const name = normalizeUsername(username);
    const id = normalizeIdentifier(contact);

    if (!name || !id) {
      setError("Username and email or phone number are required.");
      return;
    }

    const usernameError = getUsernameError(name);
    if (usernameError) {
      setError(usernameError);
      return;
    }

    if (!isValidIdentifier(id)) {
      setError("Enter a valid email address or phone number.");
      return;
    }

    if (!termsChecked) {
      setError("Please agree to the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      await passwordSignup({
        username: name,
        identifier: id,
        password,
        confirmPassword,
      });
      setMessage("Verification code sent successfully.");
      const nextQuery = new URLSearchParams({
        identifier: id,
        source: "signup",
        username: name,
      });
      router.push(`/user-verification?${nextQuery.toString()}`);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Signup failed. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans antialiased selection:bg-orange-100 selection:text-orange-900">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <div className="relative hidden w-full flex-col justify-between overflow-hidden p-10 lg:flex lg:w-1/2 xl:w-[60%]">
          <div
            className="absolute inset-0 scale-110 bg-cover bg-center transition-transform duration-[30s] ease-linear motion-safe:animate-[pulse_10s_infinite]"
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
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-400 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
                </span>
                Join ThinkSync
              </div>

              <h1 className="text-5xl font-extrabold leading-[1.1] text-white xl:text-7xl">
                Create your
                <br />
                <span className="bg-gradient-to-r from-orange-400 via-orange-300 to-orange-500 bg-clip-text text-transparent">
                  workspace account.
                </span>
              </h1>

              <p className="mt-8 max-w-lg text-lg leading-relaxed text-slate-300/90">
                Sign up in minutes, verify your contact details, and start exploring flexible
                workspaces, bookings, and member features in one place.
              </p>

              <div className="mt-12 flex flex-wrap gap-4">
                <FeatureTag text="OTP Verification" />
                <FeatureTag text="Fast Onboarding" />
                <FeatureTag text="Secure Access" />
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-6 text-sm font-medium text-slate-400">
            <span>Copyright 2026 ThinkSyncSpace</span>
            <div className="h-1 w-1 rounded-full bg-slate-600" />
            <span>Account Creation Flow</span>
          </div>
        </div>

        <div className="flex w-full flex-1 flex-col items-center justify-center bg-white px-6 py-12 lg:px-20 xl:w-[40%]">
          <div className="w-full max-w-md space-y-10">
            <div className="text-center lg:text-left">
              <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 lg:hidden">
                <img src="/favicon.png" alt="Logo" className="h-8 w-8" />
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-slate-900">
                Create account
              </h2>
              <p className="mt-3 text-slate-500">
                Sign up to continue with OTP verification.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="username" className="ml-1 text-sm font-semibold text-slate-700">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                  placeholder="e.g. alex.johnson"
                  minLength={3}
                  maxLength={20}
                  autoComplete="username"
                  spellCheck="false"
                  autoCapitalize="none"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5"
                />
                <p className="ml-1 text-xs leading-relaxed text-slate-500">
                  3-20 lowercase letters, numbers, periods, or underscores. No spaces.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact" className="ml-1 text-sm font-semibold text-slate-700">
                  Email or Phone Number
                </label>
                <input
                  id="contact"
                  name="contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. alex@workspace.com or +911234567890"
                  autoComplete="username"
                  spellCheck="false"
                  autoCapitalize="none"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="ml-1 text-sm font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5"
                />
                <p className="ml-1 text-xs leading-relaxed text-slate-500">
                  Use at least 8 characters with a mix of uppercase, lowercase, number, or symbol.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="ml-1 text-sm font-semibold text-slate-700">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5"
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
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <span className="text-sm text-slate-600">
                  I agree to the{" "}
                  <Link href="/terms" className="font-semibold text-orange-600 hover:text-orange-700">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-semibold text-orange-600 hover:text-orange-700">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {error ? (
                <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <svg className="mt-0.5 h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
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
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <svg className="mt-0.5 h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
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
                className="group relative w-full overflow-hidden rounded-2xl bg-[#0B1B3D] px-8 py-4 font-bold text-white shadow-xl shadow-blue-900/10 transition-all hover:bg-[#152952] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <>
                      <span>Create Account</span>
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
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-orange-600 hover:text-orange-700">
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserRegistrationForm() {
  return (
    <Suspense fallback={<UserRegistrationFallback />}>
      <UserRegistrationFormContent />
    </Suspense>
  );
}
