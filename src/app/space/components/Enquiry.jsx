"use client";

import { useEffect, useState } from "react";
import { CheckCircle, ShieldCheck, Sparkles, X } from "lucide-react";

import { createEnquiry } from "../../../lib/api";
import { getSpaceVariant } from "../../../utils/workspaceExperience";

const INITIAL_FORM = {
  name: "",
  email: "",
  phoneNumber: "",
  companyName: "",
  budget: "",
  details: "",
};

function getCityFromSpace(space) {
  return (
    space?.location?.cityName ||
    space?.location?.citySlug ||
    space?.address?.city?.name ||
    space?.address?.city?.slug ||
    space?.city ||
    ""
  );
}

function getUtmFromLocation() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get("utm_source") || "",
    medium: params.get("utm_medium") || "",
    campaign: params.get("utm_campaign") || "",
    term: params.get("utm_term") || "",
    content: params.get("utm_content") || "",
  };
}

function getListingMode(space, variant) {
  if (variant === "coworking_short_term") return "short_term";
  if (
    ["coworking_long_term", "private_office", "managed_office"].includes(variant)
  ) {
    return "long_term";
  }
  if (space?.listingModes?.longTerm && !space?.listingModes?.shortTerm) {
    return "long_term";
  }
  if (space?.listingModes?.shortTerm && !space?.listingModes?.longTerm) {
    return "short_term";
  }
  return "";
}

function buildLeadContext({
  space,
  spaceId,
  consultant,
  addon,
  pageType,
  context,
}) {
  const sourceUrl =
    typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "";
  const variant = getSpaceVariant(space || {});

  return {
    consultantId: consultant?._id || null,
    listingId: space?._id || space?.id || spaceId || null,
    listingName: space?.name || context?.listingName || "",
    listingSlug: space?.slug || context?.listingSlug || "",
    listingMode: context?.listingMode || getListingMode(space, variant),
    addonId: addon?._id || addon?.id || null,
    city: getCityFromSpace(space) || context?.city || "",
    product: context?.product || variant || space?.normalizedSpaceType || space?.spaceType || "",
    productType: context?.productType || variant || space?.normalizedSpaceType || space?.spaceType || "",
    spaceType: context?.spaceType || space?.normalizedSpaceType || space?.spaceType || variant || "",
    pageType:
      pageType ||
      context?.pageType ||
      (addon ? "addon_service" : space?._id ? "listing_details" : "listing"),
    leadSource: addon ? "addon_service" : context?.leadSource || "website",
    sourceUrl,
    utm: getUtmFromLocation(),
    device:
      typeof navigator !== "undefined"
        ? {
            userAgent: navigator.userAgent,
          }
        : {},
  };
}

export default function Enquiry({
  open,
  onClose,
  spaceId,
  space = null,
  consultant = null,
  addon = null,
  context = null,
  pageType = "",
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setForm(INITIAL_FORM);
      setLoading(false);
      setSuccess(false);
    }
  }, [open]);

  if (!open) return null;

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.phoneNumber) {
      alert("Please fill the required details.");
      return;
    }

    setLoading(true);

    const response = await createEnquiry({
      ...form,
      spaceId,
      ...buildLeadContext({
        space,
        spaceId,
        consultant,
        addon,
        pageType,
        context,
      }),
    });

    setLoading(false);

    if (response.success) {
      setSuccess(true);
    } else {
      alert(response.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close enquiry modal"
        onClick={onClose}
        className="absolute inset-0"
      />

      <div className="relative z-[10000] flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-h-[88dvh] sm:rounded-[32px] lg:flex-row">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="hidden w-full bg-[radial-gradient(circle_at_top_left,#fff7ed,transparent_35%),linear-gradient(160deg,#111827,#1f2937)] p-8 text-white lg:block lg:w-[42%]">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-200">
            <Sparkles className="h-3.5 w-3.5" />
            Workspace support
          </div>

          <h3 className="mt-5 text-3xl font-semibold tracking-tight">
            Tell us what you need
          </h3>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            Our team will help you compare pricing, shortlist the right layout, and line up the next steps quickly.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Zero brokerage guidance",
              "Verified listings and plans",
              "Fast response from our team",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-100">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 lg:p-8">
          {!success ? (
            <>
              <div className="lg:hidden">
                <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-700">
                  Quick enquiry
                </p>
              </div>

              <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Get workspace assistance
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Share the basics and we will get back with relevant pricing, availability, and recommendations.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <input
                  name="name"
                  placeholder="Your name *"
                  value={form.name}
                  onChange={handleChange}
                  className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                />

                <input
                  name="phoneNumber"
                  placeholder="Phone number *"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                />

                <input
                  name="email"
                  placeholder="Work email *"
                  value={form.email}
                  onChange={handleChange}
                  className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100 sm:col-span-2"
                />

                <input
                  name="companyName"
                  placeholder="Company name"
                  value={form.companyName}
                  onChange={handleChange}
                  className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                />

                <select
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  className="h-12 rounded-2xl border border-slate-200 px-4 text-sm outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                >
                  <option value="">Select budget</option>
                  <option value="0-2500">0 - 2,500</option>
                  <option value="2500-5000">2,500 - 5,000</option>
                  <option value="5000-10000">5,000 - 10,000</option>
                  <option value="10000+">10,000+</option>
                </select>

                <textarea
                  name="details"
                  placeholder="Tell us your requirement"
                  value={form.details}
                  onChange={handleChange}
                  rows={5}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100 sm:col-span-2"
                />
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-2xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Submitting..." : "Submit enquiry"}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-12 items-center justify-center rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
              <CheckCircle className="h-14 w-14 text-emerald-600" />
              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900">
                Thank you
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Your enquiry is in. Our team will get in touch with relevant options shortly.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-orange-600"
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
