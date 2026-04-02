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
  Check,
} from "lucide-react";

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc]">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">
          Initializing Secure Session...
        </p>
      </div>
    );
  }

  const currentStep = steps.find((s) => s.id === step);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-start p-4 sm:p-8">
      <div className="w-full max-w-xl flex justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <span className="font-bold text-slate-800 tracking-tight">
            KYC Portal
          </span>
        </div>
        <div className="px-3 py-1 bg-green-100 rounded-full flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-green-700 uppercase">
            Live Encrypted
          </span>
        </div>
      </div>

      <div className="w-full max-w-xl">
        {status !== "approved" && step <= steps.length && (
          <div className="mb-10 relative">
            <div className="flex justify-between items-center relative z-10">
              {steps.map((s) => {
                const isCompleted = step > s.id;
                const isActive = step === s.id;

                return (
                  <div key={s.id} className="flex flex-col items-center gap-2 group">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${isCompleted
                        ? "bg-green-500 text-white"
                        : isActive
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110"
                          : "bg-white text-slate-400 border border-slate-200"
                        }`}
                    >
                      {isCompleted ? <Check size={22} /> : s.icon}
                    </div>
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${isActive ? "text-blue-600" : "text-slate-400"
                        }`}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {steps.length > 1 && (
              <div className="absolute top-6 left-0 w-full h-[2px] bg-slate-200 -z-0">
                <div
                  className="h-full bg-blue-600 transition-all duration-500"
                  style={{
                    width: `${((step - 1) / (steps.length - 1)) * 100}%`,
                  }}
                />
              </div>
            )}
          </div>
        )}

        <main>
          {status === "approved" ? (
            <div className="bg-white rounded-[2rem] p-10 shadow-xl shadow-slate-200/50 border border-white text-center space-y-4 animate-in zoom-in-95 duration-500">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 text-green-600 rounded-3xl mb-2">
                <CheckCircle size={40} />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Account Verified
              </h1>
              <p className="text-slate-500 leading-relaxed">
                Identity confirmed. You're all set to explore the platform.
              </p>
            </div>
          ) : step > steps.length ? (
            <div className="bg-white rounded-[2rem] p-10 shadow-xl shadow-slate-200/50 border border-white text-center space-y-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl mb-2">
                <Hourglass size={40} className="animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Application Received
                </h1>
                <p className="text-slate-500 mt-2">
                  We are reviewing your documents. You will receive an update
                  shortly.
                </p>
              </div>
              <button
                onClick={() => router.push("/listings-grid")}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-200"
              >
                Continue to Listings
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] p-2 shadow-2xl shadow-slate-200/60 overflow-hidden">
              <div className="p-6">
                {currentStep?.component}
              </div>
            </div>
          )}
        </main>

        <p className="mt-12 text-center text-[11px] text-slate-400 font-medium uppercase tracking-[0.2em]">
          Powered by SecureID Verification Engine
        </p>
      </div>
    </div>
  );
}