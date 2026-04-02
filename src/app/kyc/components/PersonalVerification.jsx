"use client";
import { useState } from "react";
import { CheckCircle2, UploadCloud, Loader2, AlertCircle, FileText, ChevronRight } from "lucide-react";
import { verifyPan, getPresignUrl, uploadToS3, saveKycImage } from "../../../lib/api";

export default function PersonalVerification({ config, kycData, onNext, onStatusUpdate }) {
  const [pan, setPan] = useState("");
  const [panName, setPanName] = useState("");
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [loading, setLoading] = useState({ pan: false, aadhaar: false });
  const [error, setError] = useState({ pan: "", aadhaar: "" });

  const isPanVerified = kycData.pan?.status === "verified";
  
  const isAadhaarVerified =
    kycData?.aadhaar?.status === "verified" ||
    kycData?.aadhaar?.ocr?.verified === true;

  const isComplete = isPanVerified && isAadhaarVerified;

  const handleVerifyPan = async () => {
    setLoading((prev) => ({ ...prev, pan: true }));
    setError((prev) => ({ ...prev, pan: "" }));
    try {
      const res = await verifyPan(pan, panName);
      if (res.verified) onStatusUpdate();
      else setError((prev) => ({ ...prev, pan: res.message || "Verification failed" }));
    } catch (err) {
      setError((prev) => ({ ...prev, pan: err?.response?.data?.message || err.message }));
    } finally {
      setLoading((prev) => ({ ...prev, pan: false }));
    }
  };

  const handleUploadAadhaar = async () => {
    setLoading((prev) => ({ ...prev, aadhaar: true }));
    setError((prev) => ({ ...prev, aadhaar: "" }));
    try {
      const { uploadUrl, key } = await getPresignUrl(aadhaarFile.name, aadhaarFile.type, "aadhaar");
      await uploadToS3(uploadUrl, aadhaarFile);
      await saveKycImage(key, "aadhaar");
      onStatusUpdate();
    } catch (err) {
      setError((prev) => ({ ...prev, aadhaar: err.message }));
    } finally {
      setLoading((prev) => ({ ...prev, aadhaar: false }));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Identity Details</h2>
        <p className="text-sm text-slate-500">Provide your official identification documents.</p>
      </div>

      {/* PAN Section */}
      <div className={`p-5 rounded-2xl border transition-all ${isPanVerified ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <FileText className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-800">Permanent Account Number (PAN)</h3>
          </div>
          {isPanVerified && <span className="flex items-center text-emerald-600 text-sm font-bold"><CheckCircle2 className="w-4 h-4 mr-1" /> Verified</span>}
        </div>

        {!isPanVerified && (
          <div className="space-y-3">
            <input
              type="text"
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              placeholder="Enter 10-digit PAN"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
            <input
              type="text"
              value={panName}
              onChange={(e) => setPanName(e.target.value)}
              placeholder="Name as per PAN card"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
            <button
              onClick={handleVerifyPan}
              disabled={loading.pan || !pan || !panName}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {loading.pan ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify PAN"}
            </button>
            {error.pan && <div className="flex items-center text-red-500 text-sm mt-1"><AlertCircle className="w-4 h-4 mr-1" /> {error.pan}</div>}
          </div>
        )}
      </div>

      {/* Aadhaar Section */}
      <div className={`p-5 rounded-2xl border transition-all ${isAadhaarVerified ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>

        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <UploadCloud className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-slate-800">Aadhaar Card Front</h3>
          </div>
          {isAadhaarVerified && (<span className="flex items-center text-emerald-600 text-sm font-bold"><CheckCircle2 className="w-4 h-4 mr-1" /> Uploaded</span>)}
        </div>

        {!isAadhaarVerified && (
          <div className="space-y-4">
            <div className="relative group">
              <input
                type="file"
                onChange={(e) => setAadhaarFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="border-2 border-dashed border-slate-300 group-hover:border-indigo-400 rounded-xl p-6 text-center transition-all bg-white">
                <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-600">
                  {aadhaarFile ? <span className="text-indigo-600 font-medium">{aadhaarFile.name}</span> : "Click to upload or drag and drop"}
                </p>
                <p className="text-xs text-slate-400 mt-1">PDF, PNG, or JPG (max 5MB)</p>
              </div>
            </div>
            <button
              onClick={handleUploadAadhaar}
              disabled={loading.aadhaar || !aadhaarFile}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {loading.aadhaar ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upload Aadhaar"}
            </button>
            {error.aadhaar && <div className="flex items-center text-red-500 text-sm mt-1"><AlertCircle className="w-4 h-4 mr-1" /> {error.aadhaar}</div>}
          </div>
        )}
      </div>

      {/* Navigation */}
      <button
        onClick={onNext}
        disabled={!isComplete}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center group"
      >
        Continue to next step
        <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}