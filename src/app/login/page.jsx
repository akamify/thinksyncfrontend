"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getAccessToken,
  getKycConfigAndStatus,
  passwordLogin,
  sendOtp,
  setAccessToken,
  verifyTwoFactorLogin,
} from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import {
  getAuthIntentDestination,
  getPostLoginDestination,
  getResolvedAuthData,
  isSafeRelativePath,
  isValidIdentifier,
  normalizeIdentifier,
  peekAuthIntentDestination,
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

function LoginFallback() {
  return <div className="min-h-screen bg-[#F8FAFC]" />;
}

function UserLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();
  const { setAuthData } = auth;
  const manualRedirectRef = useRef(false);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("password");
  const [loading, setLoading] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [twoFactorChallenge, setTwoFactorChallenge] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [otpRetryAfter, setOtpRetryAfter] = useState(0);

  useEffect(() => {
    if (auth?.loading) return;
    if (manualRedirectRef.current) return;

    const token = getAccessToken();
    if (!token || !auth?.role) return;

    const nextParam = searchParams?.get("next");
    const fallbackDestination = isSafeRelativePath(nextParam)
      ? nextParam
      : getPostLoginDestination({
          role: auth.role,
          status: auth.status,
          customRoles: auth.customRoles,
        });

    redirectTo(
      peekAuthIntentDestination(searchParams?.get("intent"), fallbackDestination),
      router,
    );
  }, [auth?.customRoles, auth?.loading, auth?.role, auth?.status, router, searchParams]);

  const resolveAuthData = async (response) => {
    try {
      const kycStatus = await getKycConfigAndStatus();
      return getResolvedAuthData(response, kycStatus);
    } catch (err) {
      if (![401, 403].includes(Number(err?.response?.status))) {
        console.error("Could not hydrate login auth state:", err);
      }
      return getResolvedAuthData(response);
    }
  };

  const finishLogin = async (response) => {
    const accessToken = response?.accessToken ?? response?.token;

    if (!accessToken) {
      throw new Error("No access token received.");
    }

    setAccessToken(accessToken);
    const authData = await resolveAuthData(response?.user ?? response);
    setAuthData(authData);

    const nextParam = searchParams?.get("next");
    const fallbackDestination = isSafeRelativePath(nextParam)
      ? nextParam
      : getPostLoginDestination({
          role: authData.role,
          status: authData.status || "verified",
          customRoles: authData.customRoles,
        });

    manualRedirectRef.current = true;
    redirectTo(
      getAuthIntentDestination(
        searchParams?.get("intent"),
        fallbackDestination,
      ),
      router,
    );
  };

  const getRetryAfterSeconds = (err) => {
    const bodySeconds = Number(err?.response?.data?.retryAfterSeconds || 0);
    const headerSeconds = Number(err?.response?.headers?.["retry-after"] || 0);
    return Math.max(bodySeconds, headerSeconds, 0);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setOtpRetryAfter(0);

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
      if (mode === "otp") {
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
        const nextParam = searchParams?.get("next");
        if (nextParam && isSafeRelativePath(nextParam)) {
          nextQuery.set("next", nextParam);
        }
        router.push(`/user-verification?${nextQuery.toString()}`);
      } else {
        const response = await passwordLogin({
          identifier: normalized,
          password,
        });
        if (response?.requiresTwoFactor) {
          setTwoFactorChallenge(response.challengeToken || "");
          setMessage("Enter your authenticator code to finish login.");
        } else {
          await finishLogin(response);
        }
      }
    } catch (err) {
      const serverMessage = err?.response?.data?.message || err?.message;
      const retryAfter = getRetryAfterSeconds(err);
      setOtpRetryAfter(retryAfter);
      setError(
        retryAfter > 0
          ? `${serverMessage || "Too many OTP requests, please try again later."} Try again in ${retryAfter}s.`
          : serverMessage || "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTwoFactorVerify = async (event) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!twoFactorChallenge) {
      setError("Two-factor challenge is missing. Please login again.");
      return;
    }

    if (!twoFactorCode && !backupCode) {
      setError("Enter an authenticator code or backup code.");
      return;
    }

    setLoading(true);
    try {
      const response = await verifyTwoFactorLogin({
        challengeToken: twoFactorChallenge,
        code: twoFactorCode || undefined,
        backupCode: backupCode || undefined,
        rememberDevice,
      });
      await finishLogin(response);
    } catch (err) {
      const serverMessage = err?.response?.data?.message || err?.message;
      setError(serverMessage || "Two-factor verification failed.");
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
              <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1">
                {[
                  ["password", "Password"],
                  ["otp", "OTP"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setMode(value);
                      setError(null);
                      setMessage(null);
                    }}
                    className={`rounded-[1rem] px-4 py-2 text-sm font-bold transition ${
                      mode === value
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {twoFactorChallenge ? (
                <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-5">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 ml-1">
                      Authenticator code
                    </label>
                    <input
                      type="text"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      maxLength={6}
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-900 transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 ml-1">
                      Backup code
                    </label>
                    <input
                      type="text"
                      value={backupCode}
                      onChange={(e) => setBackupCode(e.target.value.toUpperCase())}
                      placeholder="Use backup code if needed"
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-900 transition-all focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 placeholder:text-slate-400"
                    />
                  </div>
                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                    />
                    Remember this device for 30 days
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTwoFactorChallenge("");
                        setTwoFactorCode("");
                        setBackupCode("");
                      }}
                      className="inline-flex h-12 items-center justify-center rounded-2xl border border-slate-200 px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleTwoFactorVerify}
                      disabled={loading}
                      className="inline-flex h-12 flex-1 items-center justify-center rounded-2xl bg-[#0B1B3D] px-5 text-sm font-bold text-white transition hover:bg-[#152952] disabled:opacity-70"
                    >
                      {loading ? "Verifying..." : "Verify & Login"}
                    </button>
                  </div>
                </div>
              ) : (
                <>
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

              {mode === "password" ? (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-slate-900 transition-all focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5 placeholder:text-slate-400"
                  />
                </div>
              ) : null}
                </>
              )}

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
                      {mode === "otp" && otpRetryAfter > 0 ? (
                        <p className="text-xs font-semibold text-red-600/90">
                          OTP resend is temporarily paused. Please wait for the cooldown to finish.
                        </p>
                      ) : null}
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
                disabled={loading || Boolean(twoFactorChallenge)}
                className="group relative w-full overflow-hidden rounded-2xl bg-[#0B1B3D] px-8 py-4 font-bold text-white transition-all hover:bg-[#152952] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-blue-900/10"
              >
                <div className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <>
                      <span>{mode === "otp" ? "Continue to Verification" : "Login with Password"}</span>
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
                <Link
                  href="/forgot-password"
                  className="font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                >
                  Forgot password?
                </Link>
              </p>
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
