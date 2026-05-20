"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyUserOtp, setAccessToken, sendOtp } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";

export default function UserVerifyOtp() {
  const router = useRouter();
  const [identifierFromUrl, setIdentifierFromUrl] = useState("");

  const [identifier, setIdentifier] = useState(identifierFromUrl || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const { setAuthData } = useAuth();
  const timerRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const identifier = params.get("identifier");

    if (!identifier) {
      router.replace("/login");
      return;
    }

    setIdentifierFromUrl(identifier);
    setIdentifier(identifier);
  }, [router]);


  useEffect(() => {
    if (resendCooldown <= 0) return;

    timerRef.current = setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [resendCooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const cleanedIdentifier = identifier.trim();
    const cleanedOtp = otp.trim();

    if (!cleanedIdentifier || !cleanedOtp) {
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyUserOtp(cleanedIdentifier, cleanedOtp);

      const accessToken = res?.accessToken ?? res?.token;
      const user = res?.user ?? res;

      if (!accessToken) {
        throw new Error("No access token received.");
      }

      setAccessToken(accessToken);

      const role = String(user?.role || "user").toLowerCase();
      const customRoles = user?.customRoles || [];
      const hasCustomRoles = customRoles.length > 0;

      // Check if this is an admin account
      const isAdminUser = role === "admin" || role === "super_admin" || hasCustomRoles;
      
      if (isAdminUser) {
        // Admin should use /admin-verify flow, not user flow
        // Redirect to admin dashboard
        window.location.href = "http://localhost:3000/admin";
        return;
      }

      // Set auth data for regular user or pending_admin
      setAuthData({
        role,
        status: user?.status || "verified",
        customRoles,
        user: {
          _id: user?._id,
          username: user?.username,
          email: user?.email,
          phoneNumber: user?.phoneNumber,
        },
      });

      // Route based on user type
      if (role === "pending_admin") {
        // Pending admin needs KYC verification
        router.replace("/kyc");
      } else {
        // Regular user - go to home
        router.replace("/");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "OTP is invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setMessage(null);

    const cleanedIdentifier = identifier.trim();
    if (!cleanedIdentifier) {
      setError("Identifier is missing.");
      return;
    }

    if (resendCooldown > 0) return;

    setResendLoading(true);
    try {
      await sendOtp({ identifier: cleanedIdentifier });

      setOtp("");
      setMessage("OTP has been resent successfully.");
      setResendCooldown(30);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Could not resend OTP. Please try again."
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Verify OTP
        </h1>

        <form onSubmit={handleVerify}>
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Identifier
            </label>
            <input
              type="text"
              value={identifier}
              disabled={!!identifierFromUrl}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100"
              aria-label="Identifier"
            />
          </div>

          <div className="mb-3">
            <label className="block text-gray-700 font-medium mb-2">
              6-digit OTP
            </label>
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

          <div className="mb-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendLoading || resendCooldown > 0}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {resendLoading
                ? "Resending..."
                : resendCooldown > 0
                  ? `Resend OTP in ${resendCooldown}s`
                  : "Resend OTP"}
            </button>

            <button
              type="button"
              onClick={() => router.replace("/login")}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Change number
            </button>
          </div>

          {error && <p className="text-red-600 text-center mb-4">{error}</p>}
          {message && <p className="text-green-600 text-center mb-4">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify & Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Didn't receive the OTP? You can resend it from here.
        </p>
      </div>
    </div>
  );
}
