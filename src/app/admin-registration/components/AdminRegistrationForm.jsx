"use client";

import Image from "next/image";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { registerAdminOtp } from "../../../lib/api";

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
      router.push(`/verify?identifier=${encodeURIComponent(id)}&intent=admin`);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Signup failed. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center lg:p-2">
      <div className="w-full max-w-md relative z-10">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 lg:p-10 transition-all">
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
            <div className="group space-y-2">
              <label htmlFor="username" className="block text-sm font-bold text-slate-700 ml-1">
                Full Name or Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="John Doe"
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 focus:bg-white focus:border-orange-500 transition-all outline-none"
              />
            </div>

            <div className="group space-y-2">
              <label htmlFor="contact" className="block text-sm font-bold text-slate-700 ml-1">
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
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 focus:bg-white focus:border-orange-500 transition-all outline-none"
              />
            </div>

            <div className="flex items-center gap-3 py-1">
              <input
                id="terms"
                type="checkbox"
                checked={termsChecked}
                onChange={(e) => setTermsChecked(e.target.checked)}
              />
              <label htmlFor="terms" className="text-sm text-slate-500">
                I agree to the Terms and Privacy Policy.
              </label>
            </div>

            {error && <p className="text-red-600 text-center mb-0">{error}</p>}
            {message && <p className="text-green-600 text-center mb-0">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}