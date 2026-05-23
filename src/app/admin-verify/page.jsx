"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sendAdminOtp, setAccessToken, verifyAdminOtp } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import {
  getAuthUserFromResponse,
  getPostLoginDestination,
  isValidOtp,
  normalizeIdentifier,
  normalizeOtp,
  redirectTo,
} from "../../lib/auth";

const FeatureTag = ({ text }) => (
  <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-white/90 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:border-sky-400/30 hover:shadow-[0_0_15px_rgba(56,189,248,0.15)] cursor-default">
    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 text-sky-400 shadow-inner">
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

function getIdentifierMeta(identifier) {
  const normalized = normalizeIdentifier(identifier);
  const isEmail = normalized.includes("@");

  return {
    label: isEmail ? "Admin Email Address" : "Admin Phone Number",
    changeLabel: isEmail ? "Change email" : "Change phone number",
    deliveryLabel: isEmail ? "admin email address" : "admin phone number",
    helperText: isEmail
      ? "Enter the 6-digit code sent to your admin email."
      : "Enter the 6-digit code sent to your admin phone.",
  };
}

export default function AdminVerifyOtp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuthData } = useAuth();
  const timerRef = useRef(null);

  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    const rawIdentifier = searchParams?.get("identifier") || "";
    const intent = searchParams?.get("intent") || "admin";
    const normalized = normalizeIdentifier(rawIdentifier);

    if (!normalized || intent !== "admin") {
      router.replace("/admin-login");
      return;
    }

    setIdentifier(normalized);
    setReady(true);
  }, [router, searchParams]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;

    timerRef.current = setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [resendCooldown]);

  const identifierMeta = useMemo(() => getIdentifierMeta(identifier), [identifier]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanedOtp = normalizeOtp(otp);
    if (!identifier || !isValidOtp(cleanedOtp)) {
      setError(`Enter the 6-digit OTP sent to your ${identifierMeta.deliveryLabel}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await verifyAdminOtp(identifier, cleanedOtp, "admin");
      const accessToken = res?.accessToken ?? res?.token;

      if (!accessToken) {
        throw new Error("No access token received.");
      }

      const authUser = getAuthUserFromResponse(res);

      setAccessToken(accessToken);
      setAuthData({
        role: authUser.role,
        status: authUser.status,
        customRoles: authUser.customRoles,
        user: authUser.user,
      });

      redirectTo(
        getPostLoginDestination({
          role: authUser.role,
          status: authUser.status,
          customRoles: authUser.customRoles,
        }),
        router,
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "OTP is invalid or expired. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!identifier || resendCooldown > 0) return;

    setError("");
    setMessage("");
    setResendLoading(true);

    try {
      await sendAdminOtp(identifier, "admin");
      setOtp("");
      setMessage(`A fresh OTP has been sent to your ${identifierMeta.deliveryLabel}.`);
      setResendCooldown(30);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Could not resend OTP. Please try again.",
      );
    } finally {
      setResendLoading(false);
    }
  };

  if (!ready) return null;

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] font-sans antialiased selection:bg-sky-200 selection:text-sky-900 lg:h-screen lg:flex-row lg:overflow-hidden">
      <div className="relative hidden w-full flex-col justify-between overflow-hidden p-8 lg:flex lg:w-[55%] xl:w-[60%] xl:p-12">
        <div
          className="absolute inset-0 bg-cover bg-center scale-110 transition-transform duration-[40s] ease-linear motion-safe:animate-[pulse_15s_infinite]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-[#07111F]/95 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#020617] via-[#07111F]/80 to-sky-600/20" />

        <div className="relative z-20 flex items-center gap-3">
          <img src="/favicon.png" alt="Logo" className="h-9 w-9 object-contain drop-shadow-lg" />
          <span className="text-xl font-bold tracking-tight text-white drop-shadow-sm">
            Admin<span className="text-sky-400">Panel</span>
          </span>
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-center max-w-2xl py-8">
          <div className="mb-6 inline-flex w-max items-center gap-2.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-sky-300 backdrop-blur-md shadow-[0_0_20px_rgba(14,165,233,0.15)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-500" />
            </span>
            Secure Verification
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.15] text-white lg:text-5xl xl:text-6xl drop-shadow-md">
            Verify your access
            <br />
            <span className="inline-block bg-gradient-to-r from-sky-300 via-cyan-200 to-sky-400 bg-clip-text pb-1.5 text-transparent">
              and enter the admin panel.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-base font-medium leading-relaxed text-slate-300/90 lg:text-lg">
            Confirm your admin identity with a one-time password before accessing
            platform controls, business data, and secure operations.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <FeatureTag text="OTP Protected" />
            <FeatureTag text="Secure Session" />
            <FeatureTag text="Role Verified" />
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-sm font-medium text-slate-400">
          <span>Copyright {new Date().getFullYear()} Think Sync Space</span>
          <div className="h-1 w-1 rounded-full bg-slate-600" />
          <span>Admin Verification Gateway</span>
        </div>
      </div>

      <div className="relative z-20 flex w-full flex-1 flex-col items-center justify-center bg-white px-6 py-8 shadow-[-20px_0_40px_-10px_rgba(0,0,0,0.05)] sm:px-10 lg:w-[40%] lg:px-12">
        <div className="flex w-full max-w-[400px] flex-col justify-center">
          <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-2.5 shadow-sm lg:hidden">
              <img src="/favicon.png" alt="Logo" className="h-full w-full object-contain" />
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 lg:text-4xl">
              Verify OTP
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-500 lg:text-base">
              {identifierMeta.helperText}
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="identifier" className="ml-1 text-sm font-bold text-slate-700">
                {identifierMeta.label}
              </label>
              <input
                id="identifier"
                type="text"
                value={identifier}
                disabled
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-base text-slate-900 shadow-sm transition-all duration-200 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="otp" className="ml-1 text-sm font-bold text-slate-700">
                6-digit OTP
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(normalizeOtp(e.target.value))}
                placeholder="123456"
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-base text-slate-900 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                required
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendLoading || resendCooldown > 0}
                className="text-sm font-semibold text-sky-600 hover:text-sky-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {resendLoading
                  ? "Resending..."
                  : resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : "Resend OTP"}
              </button>

              <button
                type="button"
                onClick={() => router.replace("/admin-login")}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                {identifierMeta.changeLabel}
              </button>
            </div>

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
                    <span className="text-[15px] tracking-wide">Verify & Continue</span>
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

          <p className="mt-8 text-center text-sm text-slate-500 font-medium">
            Didn&apos;t receive the OTP? You can request another code from here.
          </p>
        </div>
      </div>
    </div>
  );
}
