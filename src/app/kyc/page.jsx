"use client";
import { useState, useEffect } from "react";
import PersonalVerification from "./components/PersonalVerification";
import BusinessVerification from "./components/BusinessVerification";
import SelfieVerification from "./components/SelfieVerification";
import { getKycConfigAndStatus } from "../../lib/api";
import { useRouter } from "next/navigation";

export default function KycPage() {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({});

  const router = useRouter();

  const [status, setStatus] = useState("pending");
  const [kycData, setKycData] = useState({});

  // ✅ single clean fetch function
  async function fetchData() {
    try {
      const adminStatus = await getKycConfigAndStatus();
      console.log("ADMIN STATUS", adminStatus);
      
      const kycConfig = adminStatus.config || {};

      setConfig(kycConfig);
      setStatus(adminStatus.status);
      setKycData(adminStatus.details || {});

    } catch (err) {
      console.log("KYC fetch failed", err);
    }
  }
  console.log(kycData);

  useEffect(() => {
    fetchData();
  }, []);

  const nextStep = () => setStep((s) => s + 1);



  const steps = [
    {
      id: 1,
      name: "Personal Identity",
      component: (
        <PersonalVerification
          config={config}
          kycData={kycData}
          onNext={nextStep}
          onStatusUpdate={fetchData}
        />
      ),
    },
    {
      id: 2,
      name: "Business & Bank",
      component: (
        <BusinessVerification
          config={config}
          kycData={kycData}
          onNext={nextStep}
          onStatusUpdate={fetchData}
        />
      ),
    },
  ];


  if (config?.requireFaceMatch) {
    steps.push({
      id: 3,
      name: "Selfie",
      component: (
        <SelfieVerification
          config={config}
          kycData={kycData}
          onNext={nextStep}
          onStatusUpdate={fetchData}
        />
      ),
    });
  }

  const currentProgress = (step / steps.length) * 100;

  useEffect(() => {
    if (status === "approved") {
      router.replace("http://localhost:3000/admin");
    }
  }, [status, router]);

  return (
    <div className="p-4 max-w-md mx-auto">
      <div className="mb-6">
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-blue-600 h-2.5 rounded-full"
            style={{ width: `${currentProgress}%` }}
          />
        </div>
        <p className="text-center mt-2">
          Step {step} of {steps.length}
        </p>
      </div>

      {steps.find((s) => s.id === step)?.component}

      {step > steps.length && (
        <div>KYC Complete. Awaiting Approval.</div>
      )}
    </div>
  );
}