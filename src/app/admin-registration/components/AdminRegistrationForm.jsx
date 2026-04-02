"use client";

import Image from "next/image";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { registerAdminOtp } from "../../../lib/api"; // adjust path if needed

export default function AdminRegistrationForm() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [contact, setContact] = useState("");
  const [termsChecked, setTermsChecked] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const name = username.trim();
    const id = contact.trim();

    if (!name || !id) {
      setError("Name and email/phone are required");
      return;
    }

    if (!termsChecked) {
      setError("Please agree to the Terms and Privacy Policy");
      return;
    }

    setLoading(true);
    try {
      await registerAdminOtp(name, id);

      setMessage("Signup OTP sent successfully");
      // redirect to verify page with intent=signup
      router.push(`/verify?identifier=${encodeURIComponent(id)}&intent=signup`);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Signup failed. Try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    // Outer container ensures the form is centered and responsive
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center lg:p-2">
      <div className="w-full max-w-md relative z-10">
        {/* Main Card */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 lg:p-10 transition-all">
          
          {/* Header Section */}
          <div className="flex flex-col items-center text-center mb-10">
            <div className="bg-orange-50 p-3 rounded-2xl mb-6 shadow-sm">
              <Image
                src="/thinkSyncLogo.png"
                alt="Logo"
                width={120}
                height={40}
                className="h-10 w-auto object-contain"
              />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Create Admin
            </h2>
            <p className="text-slate-500 mt-2 font-medium">Join our community in a few clicks</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Input Group 1 */}
            <div className="group space-y-2">
              <label
                htmlFor="username"
                className="block text-sm font-bold text-slate-700 ml-1 transition-colors group-focus-within:text-orange-600"
              >
                Full Name or Username
              </label>
              <div className="relative">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 focus:bg-white focus:border-orange-500 transition-all outline-none text-slate-900 font-medium placeholder:text-slate-400 ring-offset-2 focus:ring-2 ring-orange-100"
                />
              </div>
            </div>

            {/* Input Group 2 */}
            <div className="group space-y-2">
              <label
                htmlFor="contact"
                className="block text-sm font-bold text-slate-700 ml-1 transition-colors group-focus-within:text-orange-600"
              >
                Email or Phone Number
              </label>
              <input
                id="contact"
                name="contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="hello@company.com or +91XXXXXXXXXX"
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 focus:bg-white focus:border-orange-500 transition-all outline-none text-slate-900 font-medium placeholder:text-slate-400 ring-offset-2 focus:ring-2 ring-orange-100"
              />
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-center gap-3 py-1 group cursor-pointer">
              <div className="relative flex items-center">
                <input
                  id="terms"
                  type="checkbox"
                  checked={termsChecked}
                  onChange={(e) => setTermsChecked(e.target.checked)}
                  className="peer h-5 w-5 border-2 border-slate-300 rounded-md checked:bg-orange-500 checked:border-orange-500 transition-all cursor-pointer appearance-none"
                />
                {/* Custom Checkmark Icon */}
                <svg
                  className="absolute w-3 h-3 text-white pointer-events-none hidden peer-checked:block left-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <label htmlFor="terms" className="text-sm text-slate-500 leading-tight cursor-pointer select-none">
                I agree to the{" "}
                <a className="text-orange-600 font-bold hover:underline underline-offset-2" href="#">
                  Terms
                </a>{" "}
                and{" "}
                <a className="text-orange-600 font-bold hover:underline underline-offset-2" href="#">
                  Privacy Policy
                </a>
                .
              </label>
            </div>

            {/* Error / Success messages */}
            {error && <p className="text-red-600 text-center mb-0">{error}</p>}
            {message && <p className="text-green-600 text-center mb-0">{message}</p>}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all active:scale-[0.97] flex items-center justify-center gap-3 group disabled:opacity-60"
            >
              <span className="text-lg">{loading ? "Sending OTP..." : "Create Account"}</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            {/* Footer Link */}
            <p className="text-center text-sm font-semibold text-slate-400 mt-4">
              Already have an account?{" "}
              <a
                href="/admin-login"
                className="text-slate-900 hover:text-orange-600 font-bold underline underline-offset-4 decoration-slate-300 hover:decoration-orange-600 transition-all"
              >
                Sign in
              </a>
            </p>
          </form>

          {/* Security Badge */}
          <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 opacity-50">
            <svg className="w-4 h-4 text-slate-900" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            <span className="text-[10px] uppercase tracking-[0.15em] font-black text-slate-900">
              Secure AES-256 Encryption
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}