"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  X,
  User,
  Building,
  CreditCard,
  Receipt,
} from "lucide-react";
import { getMyBookings } from "../../../lib/api";

const PAYMENT_TABS = [
  { id: "all", label: "All Payments" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
  { id: "failed", label: "Failed" },
  { id: "refunded", label: "Refunded" },
];
const PAGE_SIZE = 10;

function safeDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateOnly(value) {
  const date = safeDate(value);
  if (!date) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value) {
  const date = safeDate(value);
  if (!date) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatMoney(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return "0";
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(num);
}

function getCityName(city) {
  if (!city) return "";
  if (typeof city === "string") return city;
  if (typeof city === "object") {
    return (
      city?.name ||
      city?.label ||
      city?.slug ||
      city?.cityName ||
      city?.title ||
      String(city)
    );
  }
  return String(city);
}

function getAddressLine(address) {
  if (!address || typeof address !== "object") return "Address unavailable";
  return [
    address?.street,
    getCityName(address?.city),
    address?.state,
    address?.pincode,
  ]
    .filter(Boolean)
    .join(", ") || "Address unavailable";
}

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (["paid", "success", "completed", "captured"].includes(value)) return "paid";
  if (["pending", "pending_hold", "hold", "authorized", "processing"].includes(value)) return "pending";
  if (["failed", "declined", "error", "cancelled", "failed_payment"].includes(value)) return "failed";
  if (["refunded", "refund", "reversed"].includes(value)) return "refunded";
  return "unknown";
}

function statusStyles(status) {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "pending":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "failed":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    case "refunded":
      return "bg-sky-50 text-sky-700 ring-sky-200";
    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

function getStatusLabel(status) {
  if (!status) return "Unknown";
  const normalized = normalizeStatus(status);
  if (normalized === "unknown") return String(status).replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function StatCard({ title, value, label, icon: Icon, colorClass }) {
  return (
    <div className="rounded-[2rem] border border-slate-200/60 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-black text-slate-900">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-3xl ${colorClass} text-white`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {label ? <p className="mt-4 text-sm text-slate-500">{label}</p> : null}
    </div>
  );
}

function PaymentRow({ booking, onView }) {
  const payment = booking?.payment || {};
  const city = getCityName(booking?.space?.address?.city);
  const paidDate = payment?.updatedAt || payment?.createdAt || booking?.updatedAt || booking?.createdAt;
  const amount = booking?.priceBreakdown?.totalAmount ?? payment?.amount ?? 0;
  const status = normalizeStatus(payment?.status || booking?.status);

  return (
    <div className="rounded-[2rem] border border-slate-200/70 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-[1.5fr_1.5fr_1fr_1fr_1fr_auto] sm:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Booking ID</p>
          <p className="mt-1 truncate font-semibold text-slate-900">{booking?._id ? booking._id.slice(0, 12) + "..." : "N/A"}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Space Name</p>
          <p className="mt-1 truncate font-semibold text-slate-900">{booking?.space?.name || "Workspace"}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">City</p>
          <p className="mt-1 truncate font-semibold text-slate-900">{city || "N/A"}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Payment Date</p>
          <p className="mt-1 truncate font-semibold text-slate-900">{formatDateOnly(paidDate)}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Total Paid</p>
          <p className="mt-1 truncate font-semibold text-slate-900">₹{formatMoney(amount)}</p>
        </div>
        <div className="flex items-center justify-end gap-3 sm:justify-center">
          <span className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ring-1 ${statusStyles(status)}`}>
            {getStatusLabel(status)}
          </span>
          <button
            type="button"
            onClick={() => onView(booking)}
            className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}

function PaymentDetailsModal({ booking, onClose }) {
  if (!booking) return null;
  const payment = booking?.payment || {};
  const city = getCityName(booking?.space?.address?.city);
  const address = getAddressLine(booking?.space?.address);
  const amount = booking?.priceBreakdown?.totalAmount ?? payment?.amount ?? 0;
  const status = getStatusLabel(payment?.status || booking?.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Payment Details</p>
            <h2 className="mt-2 text-xl font-black text-slate-900">Booking {booking?._id?.slice(-8) || "N/A"}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto p-6 sm:p-8">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Booking ID</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{booking?._id || "N/A"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Space Name</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{booking?.space?.name || "Workspace"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Full Address</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{address}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">City</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{city || "N/A"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Booking Status</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{booking?.status || "Unknown"}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Payment Status</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{status}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Transaction ID</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{payment?.transactionId || "N/A"}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Payment Method</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{payment?.method || "N/A"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Payment Channel</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{payment?.channel || payment?.provider || "N/A"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Amount Paid</p>
              <p className="mt-2 text-2xl font-black text-slate-900">₹{formatMoney(amount)}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Payment Date & Time</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{formatDateTime(payment?.updatedAt || payment?.createdAt || booking?.updatedAt || booking?.createdAt)}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Booking Window</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{formatDateOnly(booking?.startDateTime)} → {formatDateOnly(booking?.endDateTime)}</p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-slate-500">Customer Information</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Name</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{booking?.user?.name || booking?.user?.userId?.name || booking?.user?.email || "N/A"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Email</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{booking?.user?.email || booking?.user?.userId?.email || "N/A"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Phone</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{booking?.user?.phone || booking?.user?.mobile || booking?.user?.userId?.phoneNumber || "N/A"}</p>
              </div>
            </div>
          </div>

          {payment?.metadata ? (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-slate-500">Payment Metadata</p>
              <pre className="mt-3 max-h-64 overflow-x-auto whitespace-pre-wrap break-words text-xs text-slate-600">{JSON.stringify(payment.metadata, null, 2)}</pre>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await getMyBookings({ page: 1, limit: 200 });
        setBookings(response?.data?.bookings || []);
      } catch (err) {
        console.error("Payments fetch failed:", err);
        setError("Unable to load payment records. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const paymentRecords = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking?.payment ||
          Number(booking?.priceBreakdown?.totalAmount || booking?.priceBreakdown?.basePrice || 0) > 0,
      ),
    [bookings],
  );

  const filteredPayments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return paymentRecords
      .filter((booking) => {
        const status = normalizeStatus(booking?.payment?.status || booking?.status);
        const city = getCityName(booking?.space?.address?.city);

        if (activeTab !== "all" && status !== activeTab) {
          return false;
        }

        if (!normalizedSearch) {
          return true;
        }

        const terms = [
          booking?._id,
          booking?.space?.name,
          city,
          booking?.payment?.transactionId,
          booking?.payment?.method,
          booking?.payment?.provider,
          booking?.status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return terms.includes(normalizedSearch);
      })
      .sort((a, b) => {
        const aDate = safeDate(a?.payment?.updatedAt || a?.payment?.createdAt || a?.updatedAt || a?.createdAt);
        const bDate = safeDate(b?.payment?.updatedAt || b?.payment?.createdAt || b?.updatedAt || b?.createdAt);
        return (bDate?.getTime() || 0) - (aDate?.getTime() || 0);
      });
  }, [activeTab, search, paymentRecords]);

  const pageCount = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));

  useEffect(() => {
    if (currentPage > pageCount) {
      setCurrentPage(pageCount);
    }
  }, [currentPage, pageCount]);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPayments.slice(start, start + PAGE_SIZE);
  }, [currentPage, filteredPayments]);

  const summary = useMemo(() => {
    const totals = {
      total: paymentRecords.length,
      amount: 0,
      paid: 0,
      pending: 0,
      failed: 0,
      refunded: 0,
    };

    paymentRecords.forEach((booking) => {
      const amount = booking?.priceBreakdown?.totalAmount ?? booking?.payment?.amount ?? 0;
      totals.amount += Number(amount) || 0;

      const status = normalizeStatus(booking?.payment?.status || booking?.status);
      totals[status] = (totals[status] || 0) + 1;
    });

    return totals;
  }, [paymentRecords]);

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-slate-400">Payments</p>
            <h1 className="mt-3 text-3xl font-black text-slate-900">Your payment history</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              See every payment you have made, with full transaction and booking details in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Records</p>
              <p className="mt-1 text-xl font-black text-slate-900">{summary.total}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Total paid</p>
              <p className="mt-1 text-xl font-black text-slate-900">₹{formatMoney(summary.amount)}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <StatCard
            title="Paid"
            value={summary.paid}
            label="Successful transactions"
            icon={CheckCircle2}
            colorClass="bg-emerald-600"
          />
          <StatCard
            title="Pending"
            value={summary.pending}
            label="Awaiting confirmation"
            icon={ShieldCheck}
            colorClass="bg-amber-600"
          />
          <StatCard
            title="Failed"
            value={summary.failed}
            label="Payment issues"
            icon={AlertTriangle}
            colorClass="bg-rose-600"
          />
          <StatCard
            title="Refunded"
            value={summary.refunded}
            label="Returned payments"
            icon={ArrowRight}
            colorClass="bg-sky-600"
          />
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200/70 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {PAYMENT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search payment ID, space, city, or method"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-30 rounded-[2rem] bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          <p className="text-lg font-bold text-slate-900">No payment records found.</p>
          <p className="mt-2">Try a different filter or search term to locate your payments.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {pageItems.map((booking) => (
              <PaymentRow key={booking?._id || booking?.payment?.transactionId || Math.random()} booking={booking} onView={setSelectedBooking} />
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-[2rem] border border-slate-200/70 bg-white p-4 text-sm text-slate-600 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {pageItems.length} of {filteredPayments.length} payments
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="min-w-[5rem] text-center text-xs font-semibold text-slate-700">
                Page {currentPage} of {pageCount}
              </span>
              <button
                type="button"
                disabled={currentPage === pageCount}
                onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {selectedBooking ? <PaymentDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} /> : null}
    </div>
  );
}
