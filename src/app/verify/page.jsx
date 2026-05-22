"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyAdminOtp, setAccessToken } from "../../lib/api";

export default function AdminVerifyOtp() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
 
    const params = new URLSearchParams(window.location.search);
    const id = params.get("identifier")?.trim() || "";
    const intent = params.get("intent") || "admin";

    if (!id) {
      router.replace("/admin-login");
      return;
    }

    if (intent !== "admin") {
      router.replace("/admin-login");
      return;
    }

    setIdentifier(id);
    setReady(true);
  }, [router]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");

    if (!identifier || !otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyAdminOtp(identifier, otp.trim(), "admin");
      const accessToken = res?.accessToken ?? res?.token;

      if (!accessToken) {
        throw new Error("No access token received.");
      }

      setAccessToken(accessToken);

      // Keep verify page simple: verify only, then go to admin.
      // KYC / role routing should happen in admin guard/layout.
      router.replace("/admin");
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "OTP is invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  if (!ready) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">Verify OTP</h1>

        <form onSubmit={handleVerify}>
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">Identifier</label>
            <input
              type="text"
              value={identifier}
              disabled
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">6-digit OTP</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              maxLength={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          {error && <p className="text-red-600 text-center mb-4">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify & Login"}
          </button>
        </form>
      </div>
    </div>
  );
}