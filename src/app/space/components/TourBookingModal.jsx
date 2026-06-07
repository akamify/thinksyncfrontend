"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";

import { createVisitRequest } from "@/lib/api";
import { getLocationLabel } from "@/utils/workspaceExperience";

const TIME_SLOTS = [
  { value: "Morning (10 AM - 1 PM)", label: "Morning", time: "10 AM - 1 PM" },
  { value: "Afternoon (1 PM - 4 PM)", label: "Afternoon", time: "1 PM - 4 PM" },
  { value: "Evening (4 PM - 7 PM)", label: "Evening", time: "4 PM - 7 PM" },
];

function toLocalDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildDateOptions() {
  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + index);

    return {
      value: toLocalDateValue(date),
      shortLabel:
        index === 0
          ? "Today"
          : index === 1
            ? "Tomorrow"
            : new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date),
      dateLabel: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
      }).format(date),
    };
  });
}

const EMPTY_FORM = {
  name: "",
  phoneNumber: "",
  email: "",
  preferredDate: "",
  preferredTime: TIME_SLOTS[0].value,
};

export default function TourBookingModal({ open, onClose, space }) {
  const dateOptions = useMemo(buildDateOptions, []);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    preferredDate: dateOptions[0]?.value || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";
    setSuccess(false);
    setError("");
    setShowDatePicker(false);

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const selectedDate =
    dateOptions.find((option) => option.value === form.preferredDate) || null;
  const selectedTime =
    TIME_SLOTS.find((slot) => slot.value === form.preferredTime) || TIME_SLOTS[0];

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!space?._id) {
      setError("This workspace is not available for tour booking.");
      return;
    }

    try {
      setSubmitting(true);
      await createVisitRequest({
        listingId: space._id,
        name: form.name.trim(),
        phoneNumber: form.phoneNumber.trim(),
        email: form.email.trim(),
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
        visitType: "guided_tour",
        whatsappUpdates: true,
      });
      setSuccess(true);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Could not schedule this tour. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[12000] flex items-end justify-center p-0 sm:items-center sm:p-5">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close tour booking"
      />

      <section className="relative z-[12001] max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">
              Guided workspace tour
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
              Book your visit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-5 text-2xl font-black text-slate-950">Tour request received</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Our workspace consultant will confirm your selected visit slot shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 h-12 rounded-xl bg-slate-950 px-8 text-sm font-bold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-bold text-slate-950">{space?.name || "Selected workspace"}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="line-clamp-1">{getLocationLabel(space) || "Location shared on confirmation"}</span>
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">Name</span>
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                  placeholder="Your name"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-700">Mobile number</span>
                <input
                  value={form.phoneNumber}
                  onChange={(event) => updateField("phoneNumber", event.target.value)}
                  required
                  inputMode="tel"
                  className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                  placeholder="+91"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-700">Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                  placeholder="you@company.com"
                />
              </label>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-black text-slate-950">Choose visit date</p>
                  <p className="mt-0.5 text-xs text-slate-500">Select a convenient day for your tour.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDatePicker((current) => !current)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                >
                  Change
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {dateOptions.map((option) => (
                  <button
                    type="button"
                    key={option.value}
                    onClick={() => updateField("preferredDate", option.value)}
                    className={`rounded-xl border px-2 py-3 text-center transition ${
                      form.preferredDate === option.value
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-[11px] font-bold">{option.shortLabel}</span>
                    <span className="mt-1 block text-xs">{option.dateLabel}</span>
                  </button>
                ))}
              </div>

              {showDatePicker ? (
                <input
                  type="date"
                  min={dateOptions[0]?.value}
                  value={form.preferredDate}
                  onChange={(event) => updateField("preferredDate", event.target.value)}
                  className="mt-3 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500"
                />
              ) : null}
            </div>

            <div className="mt-6">
              <p className="text-sm font-black text-slate-950">Choose preferred time</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {TIME_SLOTS.map((slot) => (
                  <button
                    type="button"
                    key={slot.value}
                    onClick={() => updateField("preferredTime", slot.value)}
                    className={`rounded-xl border px-3 py-3 text-left transition ${
                      form.preferredTime === slot.value
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-xs font-black">{slot.label}</span>
                    <span className="mt-1 block text-[11px]">{slot.time}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
              <div className="min-w-0">
                <p className="text-xs font-black text-emerald-900">Selected visit</p>
                <p className="mt-0.5 truncate text-xs text-emerald-700">
                  {selectedDate?.shortLabel || form.preferredDate} - {selectedTime.label}, {selectedTime.time}
                </p>
              </div>
              <Clock3 className="ml-auto h-4 w-4 shrink-0 text-emerald-600" />
            </div>

            {error ? (
              <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
            >
              <CalendarDays className="h-4 w-4" />
              {submitting ? "Scheduling tour..." : "Confirm workspace tour"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
