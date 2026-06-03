"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock, History, RefreshCcw } from "lucide-react";
import { getMyPlans } from "../../../lib/api";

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

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function PlanBucket({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function CreditRow({ credit }) {
  const used = Number(credit.used || 0);
  const total = Number(credit.total || 0);
  const remaining = Math.max(0, Number(credit.remaining ?? total - used));
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">
            {credit.resource?.name || credit.resourceName || "Resource"}
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {titleCase(credit.resource?.type || credit.resourceType)}
          </p>
        </div>
        <div className="text-right text-sm font-bold text-slate-900">
          {remaining} left
          <p className="text-xs font-medium text-slate-500">{used}/{total} used</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function DashboardPlansPage() {
  const [plans, setPlans] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getMyPlans();
      if (response?.success === false) throw new Error(response.error || "Failed to load plans");
      setPlans(Array.isArray(response?.data?.plans) ? response.data.plans : []);
      setReservations(Array.isArray(response?.data?.reservations) ? response.data.reservations : []);
    } catch (err) {
      setError(err?.message || "Failed to load plans");
      setPlans([]);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const counts = useMemo(() => {
    return plans.reduce(
      (acc, plan) => {
        const status = plan.status || "expired";
        if (acc[status] !== undefined) acc[status] += 1;
        return acc;
      },
      { active: 0, upcoming: 0, expired: 0 },
    );
  }, [plans]);

  const totalRemaining = useMemo(
    () =>
      plans.reduce(
        (sum, plan) =>
          sum + (plan.credits || []).reduce((inner, credit) => inner + Number(credit.remaining || 0), 0),
        0,
      ),
    [plans],
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950">Membership Plans</h1>
            <p className="mt-1 text-sm text-slate-500">
              Track plan validity, included resources, remaining credits, and reservations.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/plan-reservations" className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white">
              Reserve Resources
            </Link>
            <button onClick={loadPlans} disabled={loading} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700">
              <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Sync
            </button>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-4">
          <PlanBucket label="Active Plans" value={counts.active} />
          <PlanBucket label="Upcoming Plans" value={counts.upcoming} />
          <PlanBucket label="Expired Plans" value={counts.expired} />
          <PlanBucket label="Remaining Credits" value={totalRemaining} />
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-3xl bg-white p-8 text-sm text-slate-500 shadow-sm">Loading plans...</div>
        ) : plans.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center">
            <Clock className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-xl font-black text-slate-950">No purchased plans yet</h2>
            <p className="mt-2 text-sm text-slate-500">Purchased memberships will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {plans.map((plan) => (
              <section key={plan._id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-widest text-indigo-700">
                      {plan.status}
                    </span>
                    <h2 className="mt-3 text-xl font-black text-slate-950">{plan.plan?.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {titleCase(plan.plan?.type)} - {formatMoney(plan.priceBreakdown?.totalAmount)}
                    </p>
                  </div>
                  <CalendarDays className="h-6 w-6 text-indigo-600" />
                </div>

                <div className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Start</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(plan.validity?.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">End</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(plan.validity?.endDate)}</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Included Resources
                  </div>
                  {(plan.credits || []).map((credit) => (
                    <CreditRow key={credit.resource?._id || credit.resource} credit={credit} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-black text-slate-950">Reservation History</h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs font-bold uppercase tracking-widest text-slate-500">
                <tr>
                  <th className="py-3">Date</th>
                  <th className="py-3">Resource</th>
                  <th className="py-3">Type</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reservations.length ? reservations.map((booking) => (
                  <tr key={booking._id}>
                    <td className="py-3">{formatDate(booking.startDateTime)}</td>
                    <td className="py-3">{booking.resources?.[0]?.name || booking.resources?.[0]?.resourceId?.name || "Resource"}</td>
                    <td className="py-3">{booking.reservationType || "PLAN_RESERVATION"}</td>
                    <td className="py-3 capitalize">{booking.status}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">No plan reservations yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
