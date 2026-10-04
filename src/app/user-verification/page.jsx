"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getKycConfigAndStatus,
  sendOtp,
  setAccessToken,
  verifyUserOtp,
} from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import {
  getAuthIntentDestination,
  getPostLoginDestination,
  getResolvedAuthData,
  isSafeRelativePath,
  isValidOtp,
  normalizeIdentifier,
  normalizeOtp,
  redirectTo,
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

function getIdentifierMeta(identifier) {
  const normalized = normalizeIdentifier(identifier);
  const isEmail = normalized.includes("@");

  return {
    value: normalized,
    label: isEmail ? "Email Address" : "Phone Number",
    changeLabel: isEmail ? "Change email" : "Change phone number",
    deliveryLabel: isEmail ? "email address" : "phone number",
    helperText: isEmail
      ? "Enter the 6-digit code sent to your email."
      : "Enter the 6-digit code sent to your phone.",
  };
}

function UserVerifyOtpFallback() {
  return <div className="min-h-screen bg-[#F8FAFC]" />;
}

function UserVerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const timerRef = useRef(null);
  const { setAuthData } = useAuth();

  const [identifierFromUrl, setIdentifierFromUrl] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [username, setUsername] = useState("");
  const [source, setSource] = useState("login");
  const [intentId, setIntentId] = useState("");
  const [nextPath, setNextPath] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    const nextIdentifier = normalizeIdentifier(searchParams?.get("identifier"));
    const nextSource = searchParams?.get("source") || "login";
    const nextIntentId = searchParams?.get("intent") || "";
    const nextPathValue = searchParams?.get("next") || "";
    const nextUsername = searchParams?.get("username") || "";

    if (!nextIdentifier) {
      router.replace(nextSource === "signup" ? "/signup" : "/login");
      return;
    }

    setIdentifierFromUrl(nextIdentifier);
    setIdentifier(nextIdentifier);
    setUsername(nextUsername);
    setSource(nextSource);
    setIntentId(nextIntentId);
    setNextPath(isSafeRelativePath(nextPathValue) ? nextPathValue : "");
  }, [router, searchParams]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;

    timerRef.current = setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [resendCooldown]);

  const identifierMeta = useMemo(
    () => getIdentifierMeta(identifierFromUrl || identifier),
    [identifier, identifierFromUrl],
  );

  const resolveAuthData = async (response) => {
    try {
      const kycStatus = await getKycConfigAndStatus();
      return getResolvedAuthData(response, kycStatus);
    } catch (err) {
      if (![401, 403].includes(Number(err?.response?.status))) {
        console.error("Could not hydrate verification auth state:", err);
      }
      return getResolvedAuthData(response);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const cleanedIdentifier = normalizeIdentifier(identifier);
    const cleanedOtp = normalizeOtp(otp);

    if (!cleanedIdentifier || !isValidOtp(cleanedOtp)) {
      setError(`Enter the 6-digit OTP sent to your ${identifierMeta.deliveryLabel}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await verifyUserOtp(cleanedIdentifier, cleanedOtp);
      const accessToken = res?.accessToken ?? res?.token;
      const user = res?.user ?? res;

      if (!accessToken) {
        throw new Error("No access token received.");
      }

      setAccessToken(accessToken);
      const authData = await resolveAuthData(user);
      setAuthData(authData);

      const fallbackDestination = nextPath
        ? nextPath
        : getPostLoginDestination({
            role: authData.role,
            status: authData.status || "verified",
            customRoles: authData.customRoles,
          });

      redirectTo(
        getAuthIntentDestination(
          intentId,
          fallbackDestination,
        ),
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
    setError(null);
    setMessage(null);

    const cleanedIdentifier = normalizeIdentifier(identifier);
    if (!cleanedIdentifier) {
      setError("Identifier is missing.");
      return;
    }

    if (resendCooldown > 0) return;

    setResendLoading(true);
    try {
      const otpPayload =
        source === "signup"
          ? {
              identifier: cleanedIdentifier,
              username: username || undefined,
              intent: "signup",
            }
          : {
              identifier: cleanedIdentifier,
              intent: "login",
            };
      await sendOtp(otpPayload);
      setOtp("");
      setMessage(`A new OTP has been sent to your ${identifierMeta.deliveryLabel}.`);
      setResendCooldown(30);
    } catch (err) {
      const bodySeconds = Number(err?.response?.data?.retryAfterSeconds || 0);
      const headerSeconds = Number(err?.response?.headers?.["retry-after"] || 0);
      const retryAfter = Math.max(bodySeconds, headerSeconds, 0);
      if (retryAfter > 0) {
        setResendCooldown(retryAfter);
      }
      setError(
        retryAfter > 0
          ? `${err?.response?.data?.message || err?.message || "Could not resend OTP."} Try again in ${retryAfter}s.`
          : err?.response?.data?.message ||
              err?.message ||
              "Could not resend OTP. Please try again.",
      );
    } finally {
      setResendLoading(false);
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
                Secure Verification
              </div>

              <h1 className="text-5xl font-extrabold leading-[1.1] text-white xl:text-7xl">
                One last step
                <br />
                <span className="bg-gradient-to-r from-orange-400 via-orange-300 to-orange-500 bg-clip-text text-transparent">
                  to access your workspace.
                </span>
              </h1>

              <p className="mt-8 max-w-lg text-lg leading-relaxed text-slate-300/90">
                Verify your {identifierMeta.deliveryLabel} with a one-time password and continue
                securely into your ThinkSync account.
              </p>

              <div className="mt-12 flex flex-wrap gap-4">
                <FeatureTag text="OTP Protected" />
                <FeatureTag text="Fast Access" />
                <FeatureTag text="Secure Session" />
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-6 text-sm font-medium text-slate-400">
            <span>Copyright 2026 ThinkSyncSpace</span>
            <div className="h-1 w-1 rounded-full bg-slate-600" />
            <span>Verification Gateway</span>
          </div>
        </div>

        <div className="flex w-full flex-1 flex-col items-center justify-center bg-white px-6 py-12 lg:px-20 xl:w-[40%]">
          <div className="w-full max-w-md space-y-10">
            <div className="text-center lg:text-left">
              <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 lg:hidden">
                <img src="/favicon.png" alt="Logo" className="h-8 w-8" />
              </div>
              <h2 className="text-4xl font-bold tracking-tight text-slate-900">Verify OTP</h2>
              <p className="mt-3 text-slate-500">{identifierMeta.helperText}</p>
            </div>

            <form onSubmit={handleVerify} className="space-y-6">
              <div className="space-y-2">
                <label className="ml-1 text-sm font-semibold text-slate-700">
                  {identifierMeta.label}
                </label>
                <input
                  type="text"
                  value={identifier}
                  disabled={Boolean(identifierFromUrl)}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5"
                  aria-label={identifierMeta.label}
                />
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-semibold text-slate-700">6-digit OTP</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(normalizeOtp(e.target.value))}
                  placeholder="123456"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5"
                  required
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendLoading || resendCooldown > 0}
                  className="text-sm font-semibold text-orange-600 transition-colors hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resendLoading
                    ? "Resending..."
                    : resendCooldown > 0
                      ? `Resend OTP in ${resendCooldown}s`
                      : "Resend OTP"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    router.replace(source === "signup" ? "/signup" : "/login")
                  }
                  className="text-sm text-slate-500 transition-colors hover:text-slate-700"
                >
                  {identifierMeta.changeLabel}
                </button>
              </div>

              {error ? (
                <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {error}
                </div>
              ) : null}

              {message ? (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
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
                className="group relative w-full overflow-hidden rounded-2xl bg-[#0B1B3D] px-8 py-4 font-bold text-white shadow-xl shadow-blue-900/10 transition-all hover:bg-[#152952] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <>
                      <span>Verify & Login</span>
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

            <p className="pt-4 text-center text-sm text-slate-500">
              Didn&apos;t receive the OTP? You can request a new code from here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserVerifyOtp() {
  return (
    <Suspense fallback={<UserVerifyOtpFallback />}>
      <UserVerifyOtpContent />
    </Suspense>
  );
}
