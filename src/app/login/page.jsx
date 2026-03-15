// components/AdminUserLogin.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sendOtp, getAccessToken, getKycConfigAndStatus, getUserProfile } from "../../lib/api"; // adjust path

export default function AdminUserLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // Auto-redirect on mount if token exists and no "intent" query param
  useEffect(() => {
    async function checkAndRedirect() {
      try {
        const intent = searchParams?.get?.("intent");
        if (intent) return; // allow verify/OTP flows when intent is present

        const token = getAccessToken();
        if (!token) return;

        // try call to get role info; prefer kyc/status endpoint if available
        let info = null;
        try {
          info = await getKycConfigAndStatus();
        } catch (e) {
          // fallback to user profile if kyc/status not available
          try {
            info = await getUserProfile();
          } catch (e2) {
            // can't determine role -> don't redirect
            return;
          }
        }

        const role = (info && (info.role || info.data?.role)) ? String(info.role || info.data?.role).toLowerCase() : null;
        const customRoles = info?.customRoles || info?.data?.customRoles || [];

        const hasCustomRoles = Array.isArray(customRoles) && customRoles.length > 0;

        if (role === "pending_admin") {
          router.replace("/kyc");
          return;
        }
        if (role === "admin" || role === "super_admin" || hasCustomRoles) {
          router.replace("/admin");
          return;
        }

        // default non-admin user -> external landing page
        // use full-location replace for external origin
        window.location.replace("http://localhost:4028/landing-page");
      } catch (err) {
        // silent fail — don't block page on errors
        // console.warn("auto-redirect check failed:", err);
      }
    }

    checkAndRedirect();
    // re-run when query string changes
  }, [searchParams?.toString?.(), router]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      setError("Please enter an email address or phone number.");
      return;
    }

    setLoading(true);
    try {
      // sendOtp should return an object with `role` (backend must provide)
      // Accept both shapes: axios-like { data: {...} } or direct data
      const res = await sendOtp({ identifier: trimmed });
      const data = res?.data ? res.data : res;
      const role = data?.role ? String(data.role).toLowerCase() : null;

      setMessage("OTP has been sent. Please check your email or SMS.");

      if (role === "pending_admin" || role === "admin" || role === "super_admin") {
        if (role === "pending_admin") {
          setMessage("OTP sent. Your admin access is pending — after verification you may be redirected to complete KYC.");
        }
        router.push(`/verify?identifier=${encodeURIComponent(trimmed)}&intent=login`);
        return;
      }

      // treat everything else as normal user
      router.push(`/user-verification?identifier=${encodeURIComponent(trimmed)}`);
    } catch (err) {
      const serverMessage = err?.response?.data?.message || err?.message;
      setError(serverMessage || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6">
        <div className="border rounded-b-lg p-6 bg-white">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">Login</h1>

          <form onSubmit={onSubmit}>
            <div className="mb-4">
              <label htmlFor="identifier" className="block text-gray-700 font-medium mb-2">
                Email or Phone Number
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="example@email.com or +911234567890"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Email or phone number"
                required
              />
            </div>

            {error && <p className="text-red-600 text-center mb-4">{error}</p>}
            {message && <p className="text-green-600 text-center mb-4">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
              aria-busy={loading}
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-600">
            We'll send you an OTP to login or register.
          </p>
        </div>
      </div>
    </div>
  );
}