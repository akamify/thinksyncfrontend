"use client";
import { useState } from "react";
import { CheckCircle2, ShieldCheck, Upload, AlertCircle, Loader2, CreditCard, Fingerprint } from "lucide-react";
import {
  verifyPan,
  getPresignUrl,
  uploadToS3,
  saveKycImage,
} from "../../../lib/api";

const AADHAAR_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const MAX_AADHAAR_FILE_SIZE = 10 * 1024 * 1024;

export default function PersonalVerification({
  kycData,
  onNext,
  onStatusUpdate,
}) {
  const [pan, setPan] = useState("");
  const [panName, setPanName] = useState("");
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [loading, setLoading] = useState({ pan: false, aadhaar: false });
  const [error, setError] = useState({ pan: "", aadhaar: "" });

  const handleVerifyPan = async () => {
    if (!pan || !panName) return setError(prev => ({ ...prev, pan: "Please fill all fields" }));
    setLoading((prev) => ({ ...prev, pan: true }));
    setError((prev) => ({ ...prev, pan: "" }));
    try {
      const { verified, message } = await verifyPan(pan, panName);
      if (verified) onStatusUpdate();
      else setError((prev) => ({ ...prev, pan: message || "Verification failed" }));
    } catch (err) {
      setError((prev) => ({ ...prev, pan: err.message }));
    }
    setLoading((prev) => ({ ...prev, pan: false }));
  };

  const handleUploadAadhaar = async () => {
    if (!aadhaarFile) return;
    setLoading((prev) => ({ ...prev, aadhaar: true }));
    setError((prev) => ({ ...prev, aadhaar: "" }));
    try {
      const { uploadUrl, key } = await getPresignUrl(
        aadhaarFile.name,
        aadhaarFile.type,
        "aadhaar"
      );
      await uploadToS3(uploadUrl, aadhaarFile);
      await saveKycImage(key, "aadhaar");
      await onStatusUpdate?.();
    } catch (err) {
      setError((prev) => ({
        ...prev,
        aadhaar: err?.response?.data?.message || err.message,
      }));
    }
    setLoading((prev) => ({ ...prev, aadhaar: false }));
  };

  const handleAadhaarFile = (file) => {
    if (!file) {
      setAadhaarFile(null);
      return;
    }
    if (!AADHAAR_FILE_TYPES.includes(file.type)) {
      setAadhaarFile(null);
      setError((prev) => ({
        ...prev,
        aadhaar: "Upload a JPG, JPEG, PNG, WEBP, or PDF file",
      }));
      return;
    }
    if (file.size > MAX_AADHAAR_FILE_SIZE) {
      setAadhaarFile(null);
      setError((prev) => ({
        ...prev,
        aadhaar: "Aadhaar document must be 10 MB or smaller",
      }));
      return;
    }
    setError((prev) => ({ ...prev, aadhaar: "" }));
    setAadhaarFile(file);
  };

  const isPanVerified = kycData?.pan?.status === "verified";
  const isAadhaarVerified =
    kycData?.aadhaar?.ocr?.verified === true ||
    kycData?.aadhaar?.status === "verified"; const isComplete = isPanVerified && isAadhaarVerified;

  return (
    <div className="max-w-2xl mx-auto space-y-8 p-4">
      {/* Header Section */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Verify Your Identity
        </h2>
        <p className="text-gray-500">
          Secure your account by completing the personal verification process.
        </p>
      </div>

      <div className="grid gap-6">
        {/* PAN Section */}
        <section className={`relative overflow-hidden bg-white border rounded-2xl p-6 transition-all ${isPanVerified ? 'border-green-200 bg-green-50/30' : 'border-gray-200 shadow-sm'}`}>
          <div className="flex items-center gap-4 mb-6">
            <div className={`p-3 rounded-xl ${isPanVerified ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
              <CreditCard size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">PAN Verification</h3>
              <p className="text-sm text-gray-500">Enter your Permanent Account Number</p>
            </div>
            {isPanVerified && <CheckCircle2 className="ml-auto text-green-500" size={28} />}
          </div>

          {!isPanVerified ? (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase ml-1">PAN Number</label>
                  <input
                    type="text"
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase ml-1">Name on PAN</label>
                  <input
                    type="text"
                    value={panName}
                    onChange={(e) => setPanName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>

              <button
                onClick={handleVerifyPan}
                disabled={loading.pan}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {loading.pan ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                {loading.pan ? "Verifying..." : "Verify PAN"}
              </button>
              {error.pan && <div className="flex items-center gap-2 text-red-500 text-sm mt-2 bg-red-50 p-2 rounded-lg border border-red-100"><AlertCircle size={16} />{error.pan}</div>}
            </div>
          ) : (
            <div className="bg-white/60 p-4 rounded-xl border border-green-100">
              <span className="text-green-700 font-medium flex items-center gap-2">
                <CheckCircle2 size={16} /> Identity details confirmed
              </span>
            </div>
          )}
        </section>

        {/* Aadhaar Section */}
        <section className={`bg-white border rounded-2xl p-6 transition-all ${isAadhaarVerified ? 'border-green-200 bg-green-50/30' : 'border-gray-200 shadow-sm'}`}>
          <div className="flex items-center gap-4 mb-6">
            <div className={`p-3 rounded-xl ${isAadhaarVerified ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
              <Fingerprint size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Aadhaar Verification</h3>
              <p className="text-sm text-gray-500">Upload a clear copy of your Aadhaar card</p>
            </div>
            {isAadhaarVerified && <CheckCircle2 className="ml-auto text-green-500" size={28} />}
          </div>

          {!isAadhaarVerified ? (
            <div className="space-y-4">
              <label className="group relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className={`mb-2 text-gray-400 group-hover:text-purple-500 transition-colors ${loading.aadhaar ? 'animate-bounce' : ''}`} />
                  <p className="text-sm text-gray-500 group-hover:text-purple-600">
                    {aadhaarFile ? <span className="font-semibold text-purple-600">{aadhaarFile.name}</span> : "Click to upload front side"}
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => handleAadhaarFile(e.target.files?.[0])}
                  accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                />
              </label>

              <button
                onClick={handleUploadAadhaar}
                disabled={loading.aadhaar || !aadhaarFile}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {loading.aadhaar ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                {loading.aadhaar ? "Uploading..." : "Upload Document"}
              </button>
              {error.aadhaar && <div className="flex items-center gap-2 text-red-500 text-sm mt-2 bg-red-50 p-2 rounded-lg"><AlertCircle size={16} />{error.aadhaar}</div>}
            </div>
          ) : (
            <div className="bg-white/60 p-4 rounded-xl border border-green-100">
              <span className="text-green-700 font-medium flex items-center gap-2">
                <CheckCircle2 size={16} /> Document uploaded successfully
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Footer Action */}
      <button
        onClick={onNext}
        disabled={!isComplete}
        className="w-full bg-gray-900 hover:bg-black disabled:bg-gray-200 text-white font-bold py-4 rounded-2xl shadow-lg transition-all transform active:scale-[0.98] disabled:transform-none mt-4"
      >
        {isComplete ? "Continue to Next Step" : "Complete Verification to Proceed"}
      </button>
    </div>
  );
}
