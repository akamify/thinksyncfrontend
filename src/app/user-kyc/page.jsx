"use client";

import { useEffect, useMemo, useState } from "react";
import PersonalUserVerification from "./components/PersonalVerification";
import SelfieUserVerification from "./components/SelfieVerification";
import { getUserKycStatus } from "../../lib/api";
import { useRouter } from "next/navigation";
import {
  Loader2,
  ShieldCheck,
  Hourglass,
  CheckCircle,
  User,
  Camera,
  Sparkles,
  BadgeCheck, 
  ArrowRight,
  Lock,
  Zap,
} from "lucide-react";



function CompactStat({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-md">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-200 ring-1 ring-sky-400/20">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="mt-1.5 text-sm leading-6 text-slate-300">{text}</p>
    </div>
  );
}

function CompactBanner({ icon: Icon, title, text }) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-white/6 p-5 shadow-[0_16px_50px_-30px_rgba(0,0,0,0.6)] backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="mt-1 text-sm leading-6 text-slate-300">{text}</p>
        </div>
      </div>
    </div>
  );
}

export default function UserKycPage() {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState("pending");
  const [kycData, setKycData] = useState({});
  const router = useRouter();

  async function fetchData() {
    try {
      const userStatus = await getUserKycStatus();
      setConfig(userStatus?.config || {});
      setStatus(userStatus?.status || "pending");
      setKycData(userStatus?.details || {});
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (["approved", "verified"].includes(status)) {
      const timer = setTimeout(() => router.replace("/listings-grid"), 1500);
      return () => clearTimeout(timer);
    }
  }, [status, router]);

  const nextStep = () => setStep((s) => s + 1);

  const steps = useMemo(() => {
    const baseSteps = [
      {
        id: 1,
        label: "Identity",
        icon: <User size={18} />,
        component: (
          <PersonalUserVerification
            kycData={kycData}
            onNext={nextStep}
            onStatusUpdate={fetchData}
          />
        ),
      },
    ];

    if (config?.requireFaceMatch) {
      baseSteps.push({
        id: 2,
        label: "Selfie",
        icon: <Camera size={18} />,
        component: (
          <SelfieUserVerification
            kycData={kycData}
            onNext={nextStep}
            onStatusUpdate={fetchData}
          />
        ),
      });
    }

    return baseSteps;
  }, [config?.requireFaceMatch, kycData]);

  const currentStep = steps.find((s) => s.id === step);
  const progress =
    steps.length > 1
      ? Math.max(0, Math.min(100, ((step - 1) / (steps.length - 1)) * 100))
      : 100;

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-slate-950 flex flex-col items-center justify-center px-5 text-white">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur">
          <Loader2 className="h-8 w-8 animate-spin text-sky-300" />
        </div>
        <p className="text-sm font-medium tracking-wide text-slate-300">
          Initializing secure KYC session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh overflow-hidden bg-slate-950 text-slate-900">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[1.06fr_0.94fr]">

        <aside className="relative hidden h-dvh overflow-hidden lg:sticky lg:top-0 lg:flex lg:flex-col bg-slate-950 text-white">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-950/95 to-sky-950/75" />
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative z-10 flex h-full flex-col px-10 py-10 xl:px-12">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-slate-100 shadow-lg shadow-black/20 backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              Secure KYC Verification
            </div>

            <div className="mt-8 max-w-xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-200">
                <Sparkles className="h-3.5 w-3.5" />
                Fast. Safe. Verified.
              </div>

              <h1 className="text-5xl font-black leading-[1.02] tracking-tight text-white xl:text-6xl">
                Verify your identity
                <br />
                and unlock access.
              </h1>

              <p className="max-w-lg text-[15px] leading-7 text-slate-300 xl:text-base">
                Complete your KYC once for secure access. The flow is compact,
                protected, and built for a smooth onboarding experience.
              </p>
            </div>

            <div className="mt-8 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <CompactStat
                  icon={User}
                  title="Identity check"
                  text="Quick PAN and profile verification."
                />
                <CompactStat
                  icon={Camera}
                  title="Face match"
                  text="Shown only if your account needs selfie verification."
                />
              </div>
            </div>

            <div className="mt-6">
              <CompactBanner
                icon={BadgeCheck}
                title="Why complete KYC?"
                text="Faster booking, safer access, and a smoother account experience."
              />
            </div>

            <div className="mt-auto grid gap-3 pt-6">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 ring-1 ring-white/10">
                  <Lock className="h-4 w-4 text-sky-300" />
                </div>
                Your details stay secure and encrypted
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 ring-1 ring-white/10">
                  <Zap className="h-4 w-4 text-sky-300" />
                </div>
                Status updates happen in real time
              </div>
            </div>
          </div>
        </aside>

        <main className="flex min-h-dvh flex-col bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_30%),linear-gradient(to_bottom,_#f8fafc,_#eef6ff_55%,_#ffffff)] px-4 py-4 sm:px-6 lg:h-dvh lg:overflow-y-auto lg:px-8 lg:py-8 xl:px-10">
          <div className="mx-auto w-full max-w-lg">
           

            <div className="mt-5">
              {status === "approved" || status === "verified" ? (
                <div className="overflow-hidden rounded-[2rem] border border-emerald-200 bg-white p-8 text-center shadow-[0_18px_60px_-35px_rgba(16,185,129,0.35)]">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
                    <CheckCircle size={34} />
                  </div>
                  <h1 className="text-3xl font-black tracking-tight text-slate-900">
                    KYC Complete
                  </h1>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Your identity is verified. You will be redirected
                    automatically.
                  </p>

                  <button
                    onClick={() => router.push("/listings-grid")}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 active:translate-y-0"
                  >
                    Continue to Listings
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : step > steps.length ? (
                <div className="overflow-hidden rounded-[2rem] border border-sky-200 bg-white p-8 text-center shadow-[0_18px_60px_-35px_rgba(14,165,233,0.35)]">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-sky-600 ring-8 ring-sky-50">
                    <Hourglass size={34} className="animate-pulse" />
                  </div>
                  <h1 className="text-3xl font-black tracking-tight text-slate-900">
                    Application Received
                  </h1>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    We are reviewing your documents. You will receive an update
                    shortly.
                  </p>

                  <button
                    onClick={() => router.push("/listings-grid")}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 active:translate-y-0"
                  >
                    Continue to Listings
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_18px_60px_-35px_rgba(15,23,42,0.18)] sm:p-6">
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-700 ring-1 ring-sky-100">
                        Step {currentStep?.id}
                      </div>
                      <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-900">
                        {currentStep?.label}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Complete this step to move forward with your KYC.
                      </p>
                    </div>

                    <div className="hidden rounded-2xl bg-slate-50 px-4 py-3 text-right ring-1 ring-slate-200 sm:block">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        Verification
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {status === "pending" ? "In progress" : "Begin"}
                      </p>
                    </div>
                  </div>

                  {steps.length > 1 && (
                    <div className="mb-5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                  <div className="rounded-[1.5rem] bg-slate-50 p-4 ring-1 ring-slate-200/80 sm:p-5">
                    {currentStep?.component}
                  </div>
                </section>
              )}
            </div>

            <p className="py-4 text-center text-[11px] font-medium uppercase tracking-[0.28em] text-slate-400">
              Powered by secure identity services
            </p>
          </div>
        </main>
        
      </div>
    </div>
  );
}