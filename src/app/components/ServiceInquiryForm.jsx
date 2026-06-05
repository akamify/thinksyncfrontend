"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { createEnquiry } from "@/lib/api";

const inputClass =
  "h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";
const textareaClass =
  "min-h-28 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10";

const initialForm = {
  companyName: "",
  name: "",
  email: "",
  phoneNumber: "",
  teamSize: "",
  preferredCities: "",
  workspaceType: "",
  requirements: "",
  moveInTimeline: "",
  message: "",
  budget: "",
};

export default function ServiceInquiryForm({
  variant = "service",
  title = "Submit an enquiry",
  subtitle = "Share your requirement and our team will get back to you.",
  product = "service",
  leadSource = "service_page",
  submitLabel = "Submit Enquiry",
}) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    setForm(initialForm);
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus("");

    const details = [
      form.requirements ? `Requirements: ${form.requirements}` : "",
      form.preferredCities ? `Preferred cities: ${form.preferredCities}` : "",
      form.workspaceType ? `Workspace type: ${form.workspaceType}` : "",
      form.moveInTimeline ? `Timeline: ${form.moveInTimeline}` : "",
      form.message ? `Message: ${form.message}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = await createEnquiry({
        name: form.name,
        email: form.email,
        phoneNumber: form.phoneNumber,
        companyName: form.companyName,
        budget: form.budget,
        details,
        city: form.preferredCities,
        product,
        productType: product,
        spaceType: form.workspaceType,
        pageType: variant,
        leadSource,
        teamSize: Number(form.teamSize || 0) || null,
        moveInDate: form.moveInTimeline || null,
        sourceUrl: typeof window !== "undefined" ? window.location.href : "",
      });

      if (result?.success === false) throw new Error(result.message);
      setStatus("Enquiry submitted. Our team will contact you shortly.");
      reset();
    } catch (error) {
      setStatus(error?.message || "Could not submit enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const customPlan = variant === "custom-plan";

  return (
    <form onSubmit={submit} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-7">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-primary">
        Enquiry
      </p>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>

      <div className="mt-6 grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={form.companyName}
            onChange={(event) => update("companyName", event.target.value)}
            required={customPlan}
            placeholder="Company Name"
            className={inputClass}
          />
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
            placeholder="Contact Person"
            className={inputClass}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
            type="email"
            placeholder="Email"
            className={inputClass}
          />
          <input
            value={form.phoneNumber}
            onChange={(event) => update("phoneNumber", event.target.value)}
            required
            placeholder="Phone"
            className={inputClass}
          />
        </div>

        {customPlan ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={form.teamSize}
                onChange={(event) => update("teamSize", event.target.value)}
                required
                className={inputClass}
              >
                <option value="">Team Size</option>
                <option value="8">4-8 Members</option>
                <option value="25">10-25 Members</option>
                <option value="50">25-50 Members</option>
                <option value="100">50-100 Members</option>
                <option value="150">100+ Members</option>
                <option value="500">Enterprise Teams</option>
              </select>
              <input
                value={form.preferredCities}
                onChange={(event) => update("preferredCities", event.target.value)}
                required
                placeholder="Preferred Cities"
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={form.workspaceType}
                onChange={(event) => update("workspaceType", event.target.value)}
                required
                className={inputClass}
              >
                <option value="">Workspace Type</option>
                <option value="coworking_space">Coworking Space</option>
                <option value="private_office">Private Office</option>
                <option value="managed_office">Managed Office</option>
                <option value="virtual_office">Virtual Office</option>
                <option value="hybrid_plan">Hybrid Plan</option>
              </select>
              <input
                value={form.moveInTimeline}
                onChange={(event) => update("moveInTimeline", event.target.value)}
                required
                placeholder="Move-In Timeline"
                className={inputClass}
              />
            </div>

            <textarea
              value={form.requirements}
              onChange={(event) => update("requirements", event.target.value)}
              required
              placeholder="Requirements"
              className={textareaClass}
            />
          </>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={form.preferredCities}
              onChange={(event) => update("preferredCities", event.target.value)}
              placeholder="City / Location"
              className={inputClass}
            />
            <input
              value={form.budget}
              onChange={(event) => update("budget", event.target.value)}
              placeholder="Budget / Scope"
              className={inputClass}
            />
          </div>
        )}

        <textarea
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          required={!customPlan}
          placeholder="Message"
          className={textareaClass}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-primary disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {submitLabel}
      </button>
      {status ? <p className="mt-3 text-sm font-semibold text-slate-600">{status}</p> : null}
    </form>
  );
}
