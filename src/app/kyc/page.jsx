"use client";
import { useState, useEffect } from "react";
import { CheckCircle2, ChevronRight, ShieldCheck } from "lucide-react";
import PersonalVerification from "./components/PersonalVerification";
import BusinessVerification from "./components/BusinessVerification";
import SelfieVerification from "./components/SelfieVerification";
import { getKycConfigAndStatus } from "../../lib/api";
import { useRouter } from "next/navigation";
import { useProtectPendingAdminRoute } from "../../hooks/useAdminProtection";
import { getAdminDestination, redirectTo } from "../../lib/auth";

export default function AdminKycPage() {
  useProtectPendingAdminRoute();

  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({});
  const [status, setStatus] = useState("pending");
  const [kycData, setKycData] = useState({});
  const router = useRouter();

  async function fetchData() {
    try {
      const adminStatus = await getKycConfigAndStatus();
      setConfig(adminStatus.config || {});
      setStatus(adminStatus.status);
      setKycData(adminStatus.details || {});
    } catch (err) {
      console.error("KYC fetch failed", err);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (status === "approved") {
      redirectTo(getAdminDestination(), router);
    }
  }, [status, router]);

  const steps = [
    { id: 1, name: "Identity", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 2, name: "Business", icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  if (config?.requireFaceMatch) {
    steps.push({ id: 3, name: "Selfie", icon: <ShieldCheck className="w-4 h-4" /> });
  }

  const currentProgress = (step / steps.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Complete your Profile
          </h1>
          <p className="text-slate-500 mt-2">Verify your identity to unlock all features.</p>
        </div>

        {/* Stepper Progress */}
        <div className="mb-8 px-4">
          <div className="flex justify-between mb-4">
            {steps.map((s) => (
              <div key={s.id} className="flex flex-col items-center space-y-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                  step >= s.id ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "bg-white text-slate-400 border border-slate-200"
                }`}>
                  {step > s.id ? <CheckCircle2 className="w-6 h-6" /> : <span>{s.id}</span>}
                </div>
                <span className={`text-xs font-medium ${step >= s.id ? "text-indigo-600" : "text-slate-400"}`}>
                  {s.name}
                </span>
              </div>
            ))}
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-600 h-full transition-all duration-500 ease-out"
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        </div>

        {/* Main Card Content */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 p-6 md:p-8 border border-slate-100">
          {step === 1 && (
            <PersonalVerification 
              config={config} 
              kycData={kycData} 
              onNext={() => setStep(2)} 
              onStatusUpdate={fetchData} 
            />
          )}
          {step === 2 && (
            <BusinessVerification 
              config={config} 
              kycData={kycData} 
              onNext={() => config?.requireFaceMatch ? setStep(3) : setStep(4)} 
              onStatusUpdate={fetchData} 
            />
          )}
          {step === 3 && config?.requireFaceMatch && (
            <SelfieVerification 
              config={config} 
              kycData={kycData} 
              onNext={() => setStep(4)} 
              onStatusUpdate={fetchData} 
            />
          )}

          {step > steps.length && (
            <div className="text-center py-10">
              <div className="bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Verification Submitted</h2>
              <p className="text-slate-500 mt-2">We are reviewing your documents. You'll be notified shortly.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
