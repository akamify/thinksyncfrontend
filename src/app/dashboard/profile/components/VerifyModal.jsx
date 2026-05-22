// components/profile/VerifyModal.jsx
"use client";

import { useEffect, useState, useRef } from "react";
import { sendProfileOtp, confirmProfileOtp } from "../../../../lib/api"; // adjust path

export default function VerifyModal({
  open,
  onClose,
  type = null, // optional: "email" | "phone" ; if null we auto-detect
  initialIdentifier = "",
  username = "", // existing username passed from profile page
  onSuccess = () => {},
}) {
  const [identifier, setIdentifier] = useState(initialIdentifier || "");
  const [step, setStep] = useState(0); // 0 = enter identifier/send, 1 = enter otp
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [sentTo, setSentTo] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);
  const timerRef = useRef(null);

  // utilities
  const isEmail = (val) => {
    if (!val) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val).trim());
  };
  const isPhone = (val) => {
    if (!val) return false;
    // basic international-ish phone validator (digits, +, spaces, hyphens, parentheses)
    return /^[\d+\-\s()]{7,20}$/.test(String(val).trim());
  };

  useEffect(() => {
    if (open) {
      setIdentifier(initialIdentifier || "");
      setStep(0);
      setOtp("");
      setError(null);
      setMessage(null);
      setSentTo(null);
      setResendTimer(0);
      clearInterval(timerRef.current);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [open, initialIdentifier]);

  if (!open) return null;

  // determine display type
  const resolvedType = type
    ? type
    : isEmail(identifier)
    ? "email"
    : isPhone(identifier)
    ? "phone"
    : null;

  const displayLabel = resolvedType === "phone" ? "Phone number" : "Email";

  const startResendCountdown = (seconds = 30) => {
    setResendTimer(seconds);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setResendTimer((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const onSendOtp = async () => {
    setError(null);
    setMessage(null);

    const trimmed = (identifier || "").trim();
    if (!trimmed) {
      setError(`Please enter ${displayLabel || "a valid email or phone number"}.`);
      return;
    }

    // basic validation
    if (!isEmail(trimmed) && !isPhone(trimmed)) {
      setError("Please enter a valid email or phone number.");
      return;
    }

    setLoading(true);
    try {
      // Pass username so backend can validate when required
      await sendProfileOtp(trimmed, username || undefined);

      setMessage("OTP sent. Check your inbox / SMS.");
      setSentTo(trimmed);
      setStep(1);
      startResendCountdown(30);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const onVerify = async () => {
    setError(null);
    setMessage(null);

    const trimmedOtp = (otp || "").trim();
    if (!trimmedOtp) {
      setError("Please enter the OTP.");
      return;
    }

    setLoading(true);
    try {
      // include username when confirming (backend may expect)
      await confirmProfileOtp((identifier || sentTo || "").trim(), trimmedOtp, username || undefined);
      setMessage("Verified successfully.");
      setTimeout(() => {
        onSuccess();
      }, 500);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "OTP invalid or expired");
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (resendTimer > 0) return;
    setError(null);
    setMessage(null);
    try {
      await sendProfileOtp((identifier || sentTo || "").trim(), username || undefined);
      setMessage("OTP resent.");
      startResendCountdown(30);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to resend OTP");
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative max-w-md w-full bg-white rounded-lg shadow-lg p-6 z-10">
        <h3 className="text-lg font-semibold mb-3">
          {step === 0 ? `Verify ${displayLabel || "contact"}` : "Enter OTP"}
        </h3>

        {step === 0 && (
          <>
            <label className="block text-sm text-slate-600 mb-2">{displayLabel || "Email or Phone"}</label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={displayLabel === "Phone number" ? "+911234567890" : "you@example.com"}
              className="w-full px-4 py-2 border rounded mb-3"
              autoFocus
            />

            {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
            {message && <div className="text-sm text-green-600 mb-2">{message}</div>}

            <div className="flex gap-2 justify-end">
              <button onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
              <button
                onClick={onSendOtp}
                disabled={loading}
                className="px-4 py-2 bg-primary text-white rounded disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="text-sm text-slate-600 mb-3">
              OTP sent to <strong>{sentTo}</strong>
            </div>

            <label className="block text-sm text-slate-600 mb-2">6-digit OTP</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              maxLength={6}
              placeholder="123456"
              className="w-full px-4 py-2 border rounded mb-3"
              autoFocus
            />

            {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
            {message && <div className="text-sm text-green-600 mb-2">{message}</div>}

            <div className="flex items-center justify-between gap-2">
              <div className="text-sm text-slate-500">
                <button
                  onClick={onResend}
                  disabled={resendTimer > 0}
                  className="underline text-sm disabled:opacity-60"
                >
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setStep(0);
                    setOtp("");
                    setError(null);
                    setMessage(null);
                    clearInterval(timerRef.current);
                    setResendTimer(0);
                  }}
                  className="px-4 py-2 border rounded"
                >
                  Back
                </button>

                <button
                  onClick={onVerify}
                  disabled={loading}
                  className="px-4 py-2 bg-primary text-white rounded disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Verify"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}