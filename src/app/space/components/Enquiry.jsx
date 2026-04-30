"use client";

import { useState } from "react";
import { X, CheckCircle } from "lucide-react";
import { createEnquiry } from "../../../lib/api"; // adjust path

export default function Enquiry({ open, onClose, spaceId }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    companyName: "",
    budget: "",
    details: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.phoneNumber) {
      alert("Please fill required fields");
      return;
    }

    setLoading(true);

    const res = await createEnquiry({
      ...form,
      spaceId,
    });

    setLoading(false);

    if (res.success) {
      setSuccess(true);
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60">
      <div className="w-full max-w-5xl bg-white rounded-2xl overflow-hidden flex shadow-2xl relative">
        
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/70 text-white rounded-full p-2"
        >
          <X size={18} />
        </button>

        {/* LEFT PANEL */}
        <div className="w-1/2 bg-[#f5f7ff] p-8 hidden md:flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-6">
              Trusted by 5,000+ clients
            </h3>

            <ul className="space-y-2 text-sm text-gray-700">
              <li>✔ Zero brokerage</li>
              <li>✔ Dedicated workspace experts</li>
              <li>✔ Verified listings</li>
              <li>✔ Fast onboarding</li>
            </ul>
          </div>

          <div className="text-sm text-gray-500">
            © Your Platform
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-full md:w-1/2 p-8">
          {!success ? (
            <>
              <h2 className="text-2xl font-bold mb-4">
                Get Office Space
              </h2>

              {/* INPUTS */}
              <div className="space-y-4">
                <input
                  name="name"
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                />

                <input
                  name="email"
                  placeholder="Work Email *"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                />

                <input
                  name="phoneNumber"
                  placeholder="Phone Number *"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                />

                <input
                  name="companyName"
                  placeholder="Company Name"
                  value={form.companyName}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                />

                <select
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select Budget</option>
                  <option value="0-2500">0 - 2,500</option>
                  <option value="2500-5000">2,500 - 5,000</option>
                  <option value="5000-10000">5,000 - 10,000</option>
                  <option value="10000+">10,000+</option>
                </select>

                <textarea
                  name="details"
                  placeholder="Additional requirements"
                  value={form.details}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              {/* BUTTON */}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                {loading ? "Submitting..." : "Submit Enquiry"}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <CheckCircle className="text-blue-600 mb-4" size={50} />
              <h2 className="text-2xl font-bold mb-2">
                Thank You!
              </h2>
              <p className="text-gray-600">
                Our team will contact you within 24 hours.
              </p>

              <button
                onClick={onClose}
                className="mt-6 bg-black text-white px-6 py-2 rounded-lg"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}