// components/kyc/PersonalVerification.jsx
"use client";
import { useState, useEffect } from "react";
import {
  verifyPan,
  getPresignUrl,
  uploadToS3,
  saveKycImage,
} from "../../../lib/api";


export default function PersonalVerification({
  config,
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
    setLoading((prev) => ({ ...prev, pan: true }));
    setError((prev) => ({ ...prev, pan: "" }));

    try {
      const res = await verifyPan(pan, panName);

      if (res.verified) {
        onStatusUpdate();
      } else {
        setError((prev) => ({
          ...prev,
          pan: res.message || "Verification failed",
        }));
      }

    } catch (err) {
      // ✅ MAIN FIX
      setError((prev) => ({
        ...prev,
        pan: err?.response?.data?.message || err.message,
      }));
    }

    setLoading((prev) => ({ ...prev, pan: false }));
  };


  const handleUploadAadhaar = async () => {
    setLoading((prev) => ({ ...prev, aadhaar: true }));
    setError((prev) => ({ ...prev, aadhaar: "" }));
    try {
      const { uploadUrl, key } = await getPresignUrl(
        aadhaarFile.name,
        aadhaarFile.type,
        "aadhaar",
      );
      await uploadToS3(uploadUrl, aadhaarFile);
      const { message } = await saveKycImage(key, "aadhaar");
      onStatusUpdate();
    } catch (err) {
      setError((prev) => ({ ...prev, aadhaar: err.message }));
    }
    setLoading((prev) => ({ ...prev, aadhaar: false }));
  };


  const isPanVerified = kycData.pan?.status === "verified";
  console.log("IsPanVerified", isPanVerified);

  const isAadhaarVerified = kycData.aadhaar?.status === "verified";
  console.log("IsAadharVerified", isAadhaarVerified);

  const isComplete = isPanVerified && isAadhaarVerified;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Personal Identity Verification</h2>
      <div>
        <h3>PAN</h3>
        {isPanVerified ? (
          <p className="text-green-500">Already Verified</p>
        ) : (
          <>
            <input
              type="text"
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              placeholder="PAN"
              className="border p-2 w-full"
            />
            <input
              type="text"
              value={panName}
              onChange={(e) => setPanName(e.target.value)}
              placeholder="Name on PAN"
              className="border p-2 w-full mt-2"
            />
            <button
              onClick={handleVerifyPan}
              disabled={loading.pan}
              className="bg-blue-500 text-white p-2 w-full mt-2"
            >
              {loading.pan ? "Verifying..." : "Verify PAN"}
            </button>
            {error.pan && <p className="text-red-500">{error.pan}</p>}
          </>
        )}
      </div>
      <div>
        <h3>Aadhaar</h3>
        {isAadhaarVerified ? (
          <p className="text-green-500">Already Verified</p>
        ) : (
          <>
            <input
              type="file"
              onChange={(e) => setAadhaarFile(e.target.files[0])}
              className="border p-2 w-full"
            />
            <button
              onClick={handleUploadAadhaar}
              disabled={loading.aadhaar || !aadhaarFile}
              className="bg-blue-500 text-white p-2 w-full mt-2"
            >
              {loading.aadhaar ? "Uploading..." : "Upload Aadhaar"}
            </button>
            {error.aadhaar && <p className="text-red-500">{error.aadhaar}</p>}
          </>
        )}
      </div>
      <button
        onClick={onNext}
        disabled={!isComplete}
        className="bg-blue-500 text-white p-2 w-full disabled:opacity-50"
      >
        Continue
      </button>
    </div>
  );
}