"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Clock, RefreshCcw, X } from "lucide-react";
import { createPlanReservation, getMyPlans, getSpaceBookings } from "../../../lib/api";

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function titleCase(value) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function combineDateTime(date, time) {
  if (!date || !time) return null;
  const value = new Date(`${date}T${time}:00`);
  return Number.isNaN(value.getTime()) ? null : value;
}

function overlaps(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

function resourceIdFromCredit(credit) {
  return (
    credit?.resource?._id ||
    credit?.resource?.id ||
    credit?.resource ||
    credit?.resourceId?._id ||
    credit?.resourceId?.id ||
    credit?.resourceId ||
    null
  );
}

function isConflict(bookings, resourceId, start, end) {
  if (!resourceId || !start || !end) return false;
  const id = String(resourceId);
  return bookings.some((booking) => {
    const status = String(booking?.status || "confirmed").toLowerCase();
    if (!["draft", "pending_payment", "payment_processing", "pending_hold", "confirmed"].includes(status)) {
      return false;
    }
    const bookingStart = new Date(booking.startDateTime);
    const bookingEnd = new Date(booking.endDateTime);
    if (Number.isNaN(bookingStart.getTime()) || Number.isNaN(bookingEnd.getTime())) return false;
    const matches = (booking.resources || []).some((item) => {
      const candidate = item?.resourceId?._id || item?.resourceId || item?._id || item?.id;
      return String(candidate || "") === id;
    });
    return matches && overlaps(start, end, bookingStart, bookingEnd);
  });
}

function ResourcePill({ credit, onReserve }) {
  const remaining = Math.max(0, Number(credit.remaining || 0));
  const resourceId = resourceIdFromCredit(credit);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-slate-950">
            {credit.resource?.name || credit.resourceName || "Resource"}
          </p>
          <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">
            {titleCase(credit.resource?.type || credit.resourceType)}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {remaining} of {Number(credit.total || 0)} credits remaining
          </p>
        </div>
        <button
          type="button"
          disabled={remaining <= 0 || !resourceId}
          onClick={() => onReserve(credit)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {resourceId ? "Reserve Now" : "Unavailable"}
        </button>
      </div>
    </div>
  );
}

function ReservationModal({ plan, credit, onClose, onReserved }) {
  const [date, setDate] = useState(toDateInput(plan.validity?.startDate));
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const resourceId = resourceIdFromCredit(credit);
  const start = useMemo(() => combineDateTime(date, startTime), [date, startTime]);
  const end = useMemo(() => combineDateTime(date, endTime), [date, endTime]);
  const conflicts = useMemo(() => isConflict(bookings, resourceId, start, end), [bookings, end, resourceId, start]);

  const minDate = toDateInput(plan.validity?.startDate);
  const maxDate = toDateInput(plan.validity?.endDate);

  const loadBookings = useCallback(async () => {
    if (!plan.space?._id && !plan.space) return;
    try {
      setLoading(true);
      const spaceId = plan.space?._id || plan.space;
      const response = await getSpaceBookings(spaceId);
      setBookings(response?.data?.bookings || response?.bookings || []);
    } catch (err) {
      setError(err?.message || "Failed to load availability");
    } finally {
      setLoading(false);
    }
  }, [plan.space]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleReserve = async () => {
    setError("");
    if (!start || !end || end <= start) {
      setError("Choose a valid start and end time.");
      return;
    }
    if (conflicts) {
      setError("This resource is unavailable for the selected window.");
      return;
    }

    try {
      setSaving(true);
      const response = await createPlanReservation({
        planPurchaseId: plan._id,
        resourceId,
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        bookingType: "daily",
      });
      if (response?.success === false) throw new Error(response.error || "Reservation failed");
      onReserved?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Reservation failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/50" onClick={onClose} />
      <section className="relative z-10 w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-indigo-600">Plan reservation</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">
              {credit.resource?.name || credit.resourceName || "Resource"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Allowed window: {formatDate(plan.validity?.startDate)} to {formatDate(plan.validity?.endDate)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Date</label>
              <input
                type="date"
                min={minDate}
                max={maxDate}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Start</label>
              <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500">End</label>
              <input
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4">
            {loading ? (
              <p className="text-sm text-slate-500">Checking shared inventory...</p>
            ) : conflicts ? (
              <p className="text-sm font-bold text-rose-600">Unavailable. Choose another time inside your plan window.</p>
            ) : (
              <p className="text-sm font-bold text-emerald-700">Available. This will reserve the resource for Rs. 0 through your plan.</p>
            )}
          </div>
        </div>

        {error ? <div className="mt-4 rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</div> : null}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            disabled={saving || loading || conflicts}
            onClick={handleReserve}
            className="flex-1 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {saving ? "Reserving..." : "Reserve"}
          </button>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-700">
            Cancel
          </button>
        </div>
      </section>
    </div>
  );
}

export default function PlanReservationsPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalState, setModalState] = useState(null);

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getMyPlans();
      if (response?.success === false) throw new Error(response.error || "Failed to load plans");
      setPlans(Array.isArray(response?.data?.plans) ? response.data.plans : []);
    } catch (err) {
      setError(err?.message || "Failed to load plans");
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const reservablePlans = useMemo(
    () => plans.filter((plan) => ["active", "upcoming"].includes(plan.status)),
    [plans],
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950">Plan Reservation Center</h1>
            <p className="mt-1 text-sm text-slate-500">
              Reserve included resources inside your plan validity. Availability is shared with direct bookings.
            </p>
          </div>
          <button onClick={loadPlans} disabled={loading} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">
            <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Sync
          </button>
        </header>

        {error ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</div> : null}

        {loading ? (
          <div className="rounded-3xl bg-white p-8 text-sm text-slate-500 shadow-sm">Loading active plans...</div>
        ) : reservablePlans.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center">
            <Clock className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-xl font-black text-slate-950">No reservable plan available</h2>
            <p className="mt-2 text-sm text-slate-500">Active and upcoming plans can reserve resources inside their validity window.</p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {reservablePlans.map((plan) => (
              <section key={plan._id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-widest text-emerald-700">
                      {plan.status}
                    </span>
                    <h2 className="mt-3 text-xl font-black text-slate-950">{plan.plan?.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Valid: {formatDate(plan.validity?.startDate)} to {formatDate(plan.validity?.endDate)}
                    </p>
                  </div>
                  <CalendarDays className="h-6 w-6 text-indigo-600" />
                </div>

                <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Usage Summary
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Included</p>
                      <p className="mt-1 text-xl font-black">{(plan.credits || []).length}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Used</p>
                      <p className="mt-1 text-xl font-black">
                        {(plan.credits || []).reduce((sum, credit) => sum + Number(credit.used || 0), 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Remaining</p>
                      <p className="mt-1 text-xl font-black">
                        {(plan.credits || []).reduce((sum, credit) => sum + Number(credit.remaining || 0), 0)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {(plan.credits || []).map((credit) => (
                    <ResourcePill
                      key={resourceIdFromCredit(credit)}
                      credit={credit}
                      onReserve={(selectedCredit) => setModalState({ plan, credit: selectedCredit })}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {modalState ? (
        <ReservationModal
          plan={modalState.plan}
          credit={modalState.credit}
          onClose={() => setModalState(null)}
          onReserved={loadPlans}
        />
      ) : null}
    </div>
  );
}
