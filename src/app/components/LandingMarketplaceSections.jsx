"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Loader2,
  Smartphone,
  UsersRound,
} from "lucide-react";
import { createEnquiry } from "@/lib/api";

const INITIAL_FORM = {
  name: "",
  phoneNumber: "",
  email: "",
  companyName: "",
  teamSize: "",
  details: "",
};

const BENEFITS = [
  "City-specific shortlists",
  "Verified workspace details",
  "CRM-backed follow-up",
];

function formatCityLabel(value = "") {
  if (!value) return "";

  return String(value)
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

export default function LandingMarketplaceSections({
  city = "",
  cityLabel = "",
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const displayCity = useMemo(() => {
    return (
      cityLabel ||
      formatCityLabel(city) ||
      "your preferred city"
    );
  }, [city, cityLabel]);

  const update = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    if (status) {
      setStatus(null);
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setStatus(null);

    try {
      const teamSize = Number.parseInt(
        form.teamSize,
        10
      );

      const result = await createEnquiry({
        name: form.name.trim(),
        phoneNumber: form.phoneNumber.trim(),
        email: form.email.trim(),
        companyName: form.companyName.trim(),
        city: displayCity,
        teamSize:
          Number.isFinite(teamSize) && teamSize > 0
            ? teamSize
            : null,
        pageType: "request_callback",
        leadSource: "landing_request_callback",
        product: "workspace_consultation",
        productType: "workspace_consultation",
        details:
          form.details.trim() ||
          `Request callback for workspace plans in ${displayCity}`,
      });

      if (result?.success === false) {
        throw new Error(
          result?.message ||
            "Could not submit callback request."
        );
      }

      setForm(INITIAL_FORM);

      setStatus({
        type: "success",
        message: "Callback request submitted successfully.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error?.message ||
          "Could not submit callback request.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = [
    "h-[46px] w-full rounded-2xl",
    "border border-slate-200 bg-white px-4",
    "text-sm font-medium text-slate-900",
    "outline-none transition-all duration-300",
    "placeholder:text-slate-400",
    "hover:border-slate-300",
    "focus:border-indigo-500 focus:ring-4",
    "focus:ring-indigo-100",
  ].join(" ");

  return (
    <>
      {/* ================================================================ */}
      {/* Callback section                                                 */}
      {/* ================================================================ */}

      <section
        id="workspace-consultation"
        className={[
          "relative w-full overflow-hidden",
          "bg-gradient-to-br from-white via-slate-50 to-indigo-50/30",
          "px-4 py-4 sm:px-6 sm:py-5 lg:px-8",
          "lg:h-[calc(100dvh-70px)] lg:min-h-[620px]",
        ].join(" ")}
      >
        <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-indigo-100/60 blur-[120px]" />

        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-sky-100/60 blur-[120px]" />

        <div
          className={[
            "relative mx-auto grid h-full w-full max-w-[95rem]",
            "gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(410px,0.95fr)]",
            "lg:items-stretch",
          ].join(" ")}
        >
          {/* Left content */}
          <div
            className={[
              "flex h-full flex-col rounded-[28px]",
              "border border-slate-200/80 bg-white/75",
              "p-5 shadow-[0_18px_55px_rgba(15,23,42,0.06)]",
              "backdrop-blur-xl sm:p-7 lg:p-8",
            ].join(" ")}
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-700 sm:text-[11px]">
                Custom workspace plans
              </p>

              <h2
                className={[
                  "mt-3 max-w-4xl font-black",
                  "text-3xl leading-[1.12] tracking-[-0.04em]",
                  "text-slate-950",
                  "sm:text-4xl lg:text-[42px]",
                ].join(" ")}
              >
                Compare flexible plans, private offices,
                and managed workspaces in one marketplace.
              </h2>

              <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600 sm:text-[15px] sm:leading-7">
                Tell us your team size, budget, and preferred
                location. Our team will shortlist suitable
                workspace options across{" "}
                <span className="font-bold text-slate-900">
                  {displayCity}
                </span>
                .
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  "Flexible plans",
                  "Verified listings",
                  "Location support",
                ].map((item) => (
                  <span
                    key={item}
                    className={[
                      "inline-flex items-center gap-1.5",
                      "rounded-full border border-slate-200",
                      "bg-white px-3 py-1.5",
                      "text-[11px] font-bold text-slate-600",
                    ].join(" ")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {BENEFITS.map((item) => (
                <div
                  key={item}
                  className={[
                    "rounded-2xl border border-slate-200",
                    "bg-white p-4",
                    "shadow-[0_8px_24px_rgba(15,23,42,0.04)]",
                  ].join(" ")}
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />

                  <p className="mt-3 text-[13px] font-extrabold leading-5 text-slate-800">
                    {item}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-auto flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:flex-wrap">
              <a
                href="#long-term-plans"
                className={[
                  "group inline-flex min-h-[48px] items-center",
                  "justify-center gap-2 rounded-2xl",
                  "bg-slate-950 px-5",
                  "text-sm font-extrabold text-white",
                  "shadow-[0_12px_30px_rgba(15,23,42,0.18)]",
                  "transition-all duration-300",
                  "hover:-translate-y-0.5 hover:bg-indigo-700",
                ].join(" ")}
              >
                Explore long-term plans

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>

              <a
                href="#short-term-plans"
                className={[
                  "group inline-flex min-h-[48px] items-center",
                  "justify-center gap-2 rounded-2xl",
                  "border border-slate-200 bg-white px-5",
                  "text-sm font-extrabold text-slate-700",
                  "transition-all duration-300",
                  "hover:-translate-y-0.5",
                  "hover:border-indigo-200",
                  "hover:bg-indigo-50 hover:text-indigo-700",
                ].join(" ")}
              >
                Explore short-term plans

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Callback form */}
          <form
            onSubmit={submit}
            className={[
              "flex h-full flex-col rounded-[28px]",
              "border border-slate-200/80 bg-white",
              "p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)]",
              "sm:p-6 lg:p-7",
            ].join(" ")}
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-700 sm:text-[11px]">
                Request callback
              </p>

              <h3 className="mt-2 text-2xl font-black tracking-[-0.025em] text-slate-950">
                Get a workspace shortlist
              </h3>

              <p className="mt-1.5 text-xs leading-5 text-slate-500">
                Complete the form and our team will contact
                you with suitable options.
              </p>
            </div>

            <div className="mt-4 grid gap-3">
              <div>
                <label
                  htmlFor="callback-name"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Full name
                  <span className="ml-1 text-rose-500">*</span>
                </label>

                <input
                  id="callback-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(event) =>
                    update("name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="callback-phone"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Phone number
                    <span className="ml-1 text-rose-500">
                      *
                    </span>
                  </label>

                  <input
                    id="callback-phone"
                    name="phoneNumber"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={form.phoneNumber}
                    onChange={(event) =>
                      update(
                        "phoneNumber",
                        event.target.value
                          .replace(/[^\d+\s-]/g, "")
                          .slice(0, 18)
                      )
                    }
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="callback-email"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Email address
                    <span className="ml-1 text-rose-500">
                      *
                    </span>
                  </label>

                  <input
                    id="callback-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(event) =>
                      update("email", event.target.value)
                    }
                    placeholder="you@company.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="callback-company"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Company
                  </label>

                  <input
                    id="callback-company"
                    name="companyName"
                    type="text"
                    autoComplete="organization"
                    value={form.companyName}
                    onChange={(event) =>
                      update(
                        "companyName",
                        event.target.value
                      )
                    }
                    placeholder="Company name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="callback-team-size"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Team size
                  </label>

                  <input
                    id="callback-team-size"
                    name="teamSize"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="100000"
                    value={form.teamSize}
                    onChange={(event) =>
                      update(
                        "teamSize",
                        event.target.value
                      )
                    }
                    placeholder="e.g. 25"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="callback-details"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Workspace requirement
                </label>

                <textarea
                  id="callback-details"
                  name="details"
                  value={form.details}
                  onChange={(event) =>
                    update("details", event.target.value)
                  }
                  maxLength={800}
                  placeholder="Preferred location, workspace type, budget, move-in date..."
                  className={[
                    "min-h-[82px] w-full resize-none",
                    "rounded-2xl border border-slate-200",
                    "bg-white px-4 py-3",
                    "text-sm font-medium text-slate-900",
                    "outline-none transition-all duration-300",
                    "placeholder:text-slate-400",
                    "hover:border-slate-300",
                    "focus:border-indigo-500",
                    "focus:ring-4 focus:ring-indigo-100",
                  ].join(" ")}
                />
              </div>
            </div>

            <div className="mt-auto pt-4">
              <button
                type="submit"
                disabled={loading}
                className={[
                  "group inline-flex min-h-[48px] w-full",
                  "items-center justify-center gap-2",
                  "rounded-2xl bg-indigo-600 px-5",
                  "text-sm font-extrabold text-white",
                  "shadow-[0_12px_28px_rgba(79,70,229,0.24)]",
                  "transition-all duration-300",
                  "hover:-translate-y-0.5 hover:bg-indigo-700",
                  "disabled:cursor-not-allowed",
                  "disabled:opacity-60",
                  "disabled:hover:translate-y-0",
                ].join(" ")}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Request callback

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>

              {status ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={[
                    "mt-3 flex items-start gap-2 rounded-xl",
                    "border px-3 py-2.5 text-xs font-semibold",
                    status.type === "success"
                      ? [
                          "border-emerald-200",
                          "bg-emerald-50",
                          "text-emerald-700",
                        ].join(" ")
                      : [
                          "border-rose-200",
                          "bg-rose-50",
                          "text-rose-700",
                        ].join(" "),
                  ].join(" ")}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  )}

                  <span>{status.message}</span>
                </div>
              ) : null}
            </div>
          </form>
        </div>
      </section>

      {/* ================================================================ */}
      {/* App showcase                                                     */}
      {/* ================================================================ */}

      <section className="relative overflow-hidden bg-slate-950 px-4 py-14 text-white sm:px-6 sm:py-16 lg:px-8">
        <div className="absolute -left-32 top-0 h-80 w-80 rounded-full bg-indigo-500/15 blur-[100px]" />

        <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-sky-400/10 blur-[100px]" />

        <div className="relative mx-auto grid w-full max-w-[95rem] gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-sky-200">
              App showcase
            </p>

            <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-[-0.04em] sm:text-4xl lg:text-5xl">
              Saved spaces, bookings, and workspace access
              in one account.
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Shortlist spaces, track bookings, complete
              KYC and manage workspace access from your
              dashboard.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                ["Saved Spaces", UsersRound],
                ["Booking Dashboard", Smartphone],
              ].map(([label, Icon]) => (
                <div
                  key={label}
                  className={[
                    "rounded-2xl border border-white/10",
                    "bg-white/[0.07] p-4 backdrop-blur-xl",
                  ].join(" ")}
                >
                  <Icon className="h-5 w-5 text-sky-200" />

                  <p className="mt-3 text-sm font-bold">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className={[
              "overflow-hidden rounded-[28px]",
              "border border-white/10 bg-white/[0.07]",
              "p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.35)]",
            ].join(" ")}
          >
            <img
              src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80"
              alt="Workspace dashboard preview"
              loading="lazy"
              className="h-[380px] w-full rounded-[22px] object-cover sm:h-[420px]"
            />
          </div>
        </div>
      </section>
    </>
  );
}