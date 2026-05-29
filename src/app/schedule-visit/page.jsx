"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock3, MapPin, Trash2 } from "lucide-react";
import { createVisitRequest, getMySavedSpaces, getUserProfile, removeSavedSpace } from "@/lib/api";
import {
  formatCurrency,
  getComparablePrice,
  getLocationLabel,
  getPrimaryImage,
  isPhysicalVisitEligible,
} from "@/utils/workspaceExperience";

const FALLBACK_IMAGE = "/assets/images/no_image.png";

function todayInputValue() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function ScheduleVisitFallback() {
  return <main className="min-h-screen bg-slate-50 px-4 py-8 lg:px-8" />;
}

function ScheduleVisitPageContent() {
  const searchParams = useSearchParams();
  const requestedSpaceId = searchParams.get("spaceId") || "";

  const [savedSpaces, setSavedSpaces] = useState([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState(requestedSpaceId);
  const [form, setForm] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    preferredDate: todayInputValue(),
    preferredTime: "Morning",
    whatsappUpdates: true,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [savedResponse, user] = await Promise.all([
          getMySavedSpaces(),
          getUserProfile().catch(() => null),
        ]);
        const physical = (savedResponse?.data || []).filter((record) =>
          isPhysicalVisitEligible(record?.listing || record?.category)
        );
        setSavedSpaces(physical);
        const firstId =
          requestedSpaceId ||
          physical[0]?.listing?._id ||
          physical[0]?.listingId ||
          "";
        setSelectedSpaceId(firstId);

        setForm((current) => ({
          ...current,
          name: user?.username || user?.name || current.name,
          phoneNumber: user?.phoneNumber || current.phoneNumber,
          email: user?.email || current.email,
        }));
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || "Failed to load saved spaces.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [requestedSpaceId]);

  const selectedRecord = useMemo(
    () =>
      savedSpaces.find(
        (record) => String(record?.listing?._id || record?.listingId) === String(selectedSpaceId)
      ) || null,
    [savedSpaces, selectedSpaceId]
  );

  const selectedSpace = selectedRecord?.listing || null;

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!selectedSpace) {
      setError("Select a saved physical space to schedule a visit.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await createVisitRequest({
        listingId: selectedSpace._id,
        name: form.name,
        phoneNumber: form.phoneNumber,
        email: form.email,
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
        visitType: "guided_tour",
        whatsappUpdates: form.whatsappUpdates,
      });
      setMessage(response?.message || "Your guided space tour has been scheduled.");
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not schedule visit.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveSaved = async (record) => {
    try {
      await removeSavedSpace(record?._id || record?.listingId);
      setSavedSpaces((current) => {
        const next = current.filter((item) => item?._id !== record?._id);
        if (String(record?.listing?._id || record?.listingId) === String(selectedSpaceId)) {
          setSelectedSpaceId(next[0]?.listing?._id || next[0]?.listingId || "");
        }
        return next;
      });
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Could not remove saved space.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 lg:px-8">
      <div className="mx-auto grid max-w-screen-2xl gap-8 xl:grid-cols-[0.95fr_1fr]">
        <section className="space-y-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#2F2DBF]">
              My Shortlist
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">
              Schedule Visit
            </h1>
          </div>

          {loading ? (
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 text-sm font-semibold text-slate-500">
              Loading shortlisted spaces...
            </div>
          ) : savedSpaces.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center">
              <h2 className="text-2xl font-black text-slate-950">No tour-eligible saved spaces</h2>
              <p className="mt-2 text-sm text-slate-500">
                Save a coworking, private office, managed office, or leasing listing first.
              </p>
              <Link href="/" className="mt-6 inline-flex bg-[#2F2DBF] px-6 py-3 text-sm font-bold text-white">
                Browse Spaces
              </Link>
            </div>
          ) : (
            savedSpaces.map((record) => {
              const space = record?.listing;
              const id = String(space?._id || record?.listingId || "");
              const selected = id === String(selectedSpaceId);

              return (
                <div
                  role="button"
                  tabIndex={0}
                  key={record._id}
                  onClick={() => setSelectedSpaceId(id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") setSelectedSpaceId(id);
                  }}
                  className={`w-full border bg-white p-4 text-left shadow-sm transition ${
                    selected ? "border-[#2F2DBF] ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="relative h-32 w-40 shrink-0 overflow-hidden bg-slate-200">
                      <Image
                        src={getPrimaryImage(space) || FALLBACK_IMAGE}
                        alt={space?.name || "Workspace"}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="line-clamp-2 text-xl font-black text-slate-950">
                          {space?.name || "Workspace"}
                        </h2>
                        {selected ? <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2F2DBF]" /> : null}
                      </div>
                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 shrink-0" />
                        <span className="line-clamp-1">{getLocationLabel(space)}</span>
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                        <Clock3 className="h-4 w-4 shrink-0" />
                        Guided tour with workspace expert
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-lg font-black text-slate-950">
                          {formatCurrency(getComparablePrice(space))}
                        </p>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleRemoveSaved(record);
                          }}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm xl:sticky xl:top-8 xl:self-start">
          <h2 className="text-3xl font-black tracking-tight text-slate-950">
            Book a guided tour with our experts
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            We will confirm the best slot and help you inspect the shortlisted space.
          </p>

          {selectedSpace ? (
            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-950">{selectedSpace.name}</p>
              <p className="mt-1 text-sm text-slate-500">{getLocationLabel(selectedSpace)}</p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              value={form.name}
              onChange={(event) => updateForm("name", event.target.value)}
              placeholder="Name*"
              className="h-14 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#2F2DBF]"
              required
            />
            <input
              value={form.phoneNumber}
              onChange={(event) => updateForm("phoneNumber", event.target.value)}
              placeholder="Mobile number*"
              className="h-14 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#2F2DBF]"
              required
            />
            <input
              value={form.email}
              onChange={(event) => updateForm("email", event.target.value)}
              placeholder="Email*"
              className="h-14 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#2F2DBF]"
              required
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                  <CalendarDays className="h-4 w-4" />
                  Visit date
                </span>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={form.preferredDate}
                  onChange={(event) => updateForm("preferredDate", event.target.value)}
                  className="h-14 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#2F2DBF]"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Clock3 className="h-4 w-4" />
                  Preferred time
                </span>
                <select
                  value={form.preferredTime}
                  onChange={(event) => updateForm("preferredTime", event.target.value)}
                  className="h-14 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#2F2DBF]"
                >
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                </select>
              </label>
            </div>

            <label className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
              Get updates over Whatsapp
              <input
                type="checkbox"
                checked={form.whatsappUpdates}
                onChange={(event) => updateForm("whatsappUpdates", event.target.checked)}
                className="h-5 w-5 accent-[#2F2DBF]"
              />
            </label>

            {message ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                {message}
              </div>
            ) : null}
            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !selectedSpace}
              className="h-14 w-full bg-[#2F2DBF] text-base font-bold text-white transition hover:bg-[#2624a8] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {submitting ? "Scheduling..." : "Schedule Your Guided Space Tour"}
            </button>
          </form>

          <div className="mt-8">
            <h3 className="text-lg font-black text-slate-950">What happens next?</h3>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Our experts will get in touch to confirm your visit.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ScheduleVisitPage() {
  return (
    <Suspense fallback={<ScheduleVisitFallback />}>
      <ScheduleVisitPageContent />
    </Suspense>
  );
}
