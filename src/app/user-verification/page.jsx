// app/(or components)/UserVerifyOtp.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyUserOtp, setAccessToken, getUserProfile, clearAccessToken } from "../../lib/api";

export default function UserVerifyOtp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const identifierFromUrl = searchParams?.get("identifier");

  const [identifier, setIdentifier] = useState(identifierFromUrl || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Clear any old token so fresh login flow works
  useEffect(() => {
    clearAccessToken();
  }, []);

  // Ensure identifier is present — otherwise send back to login.
  useEffect(() => {
    if (!identifierFromUrl) {
      // user login route (adjust if you want a different route)
      router.replace("/login");
    } else {
      setIdentifier(identifierFromUrl);
    }
  }, [identifierFromUrl, router]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);

    if (!identifier || !otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      // verifyUserOtp expects only { identifier, otp }
      const res = await verifyUserOtp(identifier, otp.trim());
      const accessToken = res?.accessToken ?? res?.token;
      const user = res?.user ?? res;

      if (!accessToken) throw new Error("No access token received.");

      // save token (localStorage) so subsequent requests work
      setAccessToken(accessToken);

      // optionally fetch profile (no admin checks here)
      try {
        await getUserProfile();
      } catch (profileErr) {
        // ignore profile fetch errors for redirect flow
        // console.warn("profile fetch failed:", profileErr);
      }

      // final success — redirect user to listing-grid
      router.push("/listings-grid");
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "OTP is invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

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
              disabled={!!identifierFromUrl}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100"
              aria-label="Identifier"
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

        <p className="mt-6 text-center text-sm text-gray-500">Didn't receive the OTP? Go back to the login page and request again.</p>
      </div>
    </div>
  );
}