"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Calendar,
  MapPin,
  Clock,
  CreditCard,
  RefreshCcw,
  X,
  Inbox,
  Filter,
  ArrowRight,
  User,
  Building,
  Receipt,
  FileText,
  Package,
  Ticket,
  CircleDashed,
} from "lucide-react";
import { getMyBookings, cancelMyBooking } from "../../../lib/api";

const FILTERS = [
  { key: "all", label: "All Bookings" },
  { key: "upcoming", label: "Upcoming" },
  { key: "current", label: "Active" },
  { key: "past", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

function safeDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDateTime(dateString, timeZone = "Asia/Kolkata") {
  if (!dateString) return "-";
  const date = safeDate(dateString);
  if (!date) return "-";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
}

function formatDateOnly(dateString, timeZone = "Asia/Kolkata") {
  if (!dateString) return "-";
  const date = safeDate(dateString);
  if (!date) return "-";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  }
}

function formatMoney(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(num);
}

function getBookingState(booking) {
  const now = new Date();
  const start = safeDate(booking?.startDateTime || booking?.bookingDuration?.startDate);
  const end = safeDate(booking?.endDateTime || booking?.bookingDuration?.endDate);
  const status = booking?.status?.toLowerCase?.() || "";

  if (status === "cancelled") return "cancelled";
  if (status === "completed") return "past";
  if (start && now < start) return "upcoming";
  if (start && end && now >= start && now < end) return "current";
  if (end && now >= end) return "past";
  return "upcoming";
}

function getStatusStyles(status) {
  const styles = {
    confirmed: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
    pending: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
    completed: "bg-blue-500/10 text-blue-600 ring-blue-500/20",
    cancelled: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
  };
  return (
    styles[status?.toLowerCase?.()] ||
    "bg-slate-500/10 text-slate-600 ring-slate-500/20"
  );
}

function getBookingItems(booking) {
  const resources = Array.isArray(booking?.resources)
    ? booking.resources
    : [];

  const addons = Array.isArray(booking?.addons)
    ? booking.addons
    : [];

  const raw = [
    ...resources,
    ...addons,
  ];

  return raw
    .map((entry) => {
      const resource =
        entry?.resourceId ||
        entry?.addonId ||
        entry?.itemId ||
        entry;


      const name =
        entry?.name ||
        resource?.name ||
        resource?.title ||
        entry?.label ||
        "Item";

      const type =
        entry?.type ||
        resource?.type ||
        entry?.category ||
        booking?.bookingType ||
        "item";

      const unitPrice =
        entry?.unitPrice ??
        resource?.unitPrice ??
        resource?.price ??
        resource?.startingPrice ??
        0;

      const qty = Number(
        entry?.quantity ||
        entry?.qty ||
        1
      );

      const image =
        resource?.images?.[0]?.url ||
        entry?.image ||
        booking?.displayImage ||
        booking?.space?.media?.images?.[0]?.url ||
        null;

      return {
        id:
          resource?._id ||
          entry?._id ||
          `${name}-${type}`,

        name,
        type,
        unitPrice: Number(unitPrice) || 0,
        qty,
        image,
      };
    })
    .filter(Boolean);


}


function getResourceLabel(type) {
  if (!type) return "Item";
  return String(type)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function getDurationHours(booking) {
  const start = safeDate(booking?.startDateTime || booking?.bookingDuration?.startDate);
  const end = safeDate(booking?.endDateTime || booking?.bookingDuration?.endDate);
  if (!start || !end) return 0;
  const diff = end.getTime() - start.getTime();
  return diff > 0 ? diff / (1000 * 60 * 60) : 0;
}

function getImage(booking) {
  return (
    booking?.displayImage ||
    booking?.space?.media?.images?.[0]?.url ||
    "https://placehold.co/900x600/e2e8f0/475569?text=No+Image"
  );
}

function getBookingSummary(booking) {
  const items = getBookingItems(booking);
  if (!items.length) return "Workspace booking";
  return items
    .slice(0, 3)
    .map((item) => item.name)
    .join(" + ");
}

function SectionTitle({ title, action = "View All" }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
      <button className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700">
        {action} <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function ChevronRight(props) {
  return <ArrowRight {...props} />;
}

function StatCard({ item }) {
  const Icon = item.icon;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.iconBg} text-white shadow-lg shadow-slate-200`}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div className="text-right">
          <p className="text-4xl font-extrabold tracking-tight text-slate-900">
            {item.value}
          </p>
        </div>
      </div>
      <div className="mt-5">
        <p className="text-base font-medium text-slate-600">{item.title}</p>
        <p className="mt-1 text-sm text-slate-400">{item.change}</p>
      </div>
    </div>
  );
}

function BookingRow({ item, onCancel, isCancelling, onView }) {
  const state = getBookingState(item);
  const canCancel = state === "upcoming" || state === "current";
  const bookedItems = getBookingItems(item);

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex gap-4">
        <img
          src={getImage(item)}
          alt={item?.space?.name || "Booking"}
          className="h-24 w-24 rounded-2xl object-cover"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="truncate text-lg font-bold text-slate-900">
              {item?.space?.name || "Workspace"}
            </h3>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${state === "cancelled"
                ? "bg-rose-100 text-rose-700"
                : state === "completed"
                  ? "bg-blue-100 text-blue-700"
                  : state === "current"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
            >
              {state}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {item?.space?.address?.city || "Location not set"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatDateOnly(item?.startDateTime, item?.timezone)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {item?.bookingDuration?.startTime || "-"} -{" "}
              {item?.bookingDuration?.endTime || "-"}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {bookedItems.slice(0, 3).map((bi) => (
              <span
                key={`${bi.id}-${index}`}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
              >
                <Package className="h-3.5 w-3.5" />
                {bi.name}
              </span>
            ))}
            {bookedItems.length > 3 && (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                +{bookedItems.length - 3} more
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 sm:items-end">
        <p className="text-2xl font-extrabold tracking-tight text-slate-900">
          ₹{formatMoney(item?.priceBreakdown?.totalAmount ?? 0)}
        </p>

        <div className="flex gap-2">
          <button
            onClick={onView}
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            <FileText className="h-4 w-4" />
            Details
          </button>

          {canCancel && (
            <button
              onClick={() => onCancel(item?._id)}
              disabled={isCancelling}
              className="inline-flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <CircleDashed className="h-4 w-4" />
              {isCancelling ? "Cancelling..." : "Cancel"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SavedCard({ item }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md">
      <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold text-slate-900">{item.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{item.city}</p>
        <div className="mt-1 flex items-center gap-1 text-sm text-amber-500">
          <span>★</span>
          <span className="font-medium text-slate-700">{item.rating}</span>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-slate-900">{item.price}</p>
      </div>
    </div>
  );
}

export default function Booking() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await getMyBookings({ page: 1, limit: 100 });
      setBookings(res?.data?.bookings || []);
    } catch (err) {
      console.error("fetchBookings error:", err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedBooking ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedBooking]);

  const filteredBookings = useMemo(() => {
    let items = [...bookings];

    if (filter !== "all") {
      items = items.filter((booking) => getBookingState(booking) === filter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((booking) => {
        const itemsText = getBookingItems(booking)
          .map((x) => x.name)
          .join(" ")
          .toLowerCase();

        return (
          booking.space?.name?.toLowerCase().includes(q) ||
          booking.space?.address?.city?.toLowerCase().includes(q) ||
          booking.status?.toLowerCase().includes(q) ||
          booking._id?.toLowerCase().includes(q) ||
          itemsText.includes(q)
        );
      });
    }

    return items;
  }, [bookings, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / limit));
  const paginatedBookings = filteredBookings.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const counts = useMemo(() => {
    const result = { all: bookings.length, upcoming: 0, current: 0, past: 0, cancelled: 0 };
    bookings.forEach((b) => {
      const state = getBookingState(b);
      if (result[state] !== undefined) result[state] += 1;
    });
    return result;
  }, [bookings]);

  const handleCancel = async (id) => {
    const isConfirmed = window.confirm(
      "Are you sure you want to cancel this reservation? This action cannot be undone."
    );
    if (!isConfirmed) return;

    try {
      setCancellingId(id);
      await cancelMyBooking(id, "User cancelled");
      await fetchBookings();
      setSelectedBooking(null);
    } catch (err) {
      console.error("cancelMyBooking error:", err);
      alert("Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-6">
      <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Reservations
            </h1>
            <p className="mt-1 text-slate-500">
              Manage your workspaces, booked items, and upcoming schedules.
            </p>
          </div>
          <button
            onClick={fetchBookings}
            disabled={loading}
            className="group flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50"
          >
            <RefreshCcw
              className={`h-4 w-4 transition-transform group-hover:rotate-180 ${loading ? "animate-spin" : ""
                }`}
            />
            Sync Data
          </button>
        </header>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {FILTERS.map((f) => (
            <motion.button
              whileHover={{ y: -2 }}
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`relative overflow-hidden rounded-2xl p-4 text-left transition-all ${filter === f.key
                ? "bg-slate-900 text-white shadow-xl shadow-slate-900/20 ring-1 ring-slate-900"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300 hover:shadow-md"
                }`}
            >
              <p
                className={`text-xs font-bold uppercase tracking-wider ${filter === f.key ? "text-slate-300" : "text-slate-500"
                  }`}
              >
                {f.label}
              </p>
              <p className="mt-1 text-2xl font-black">{counts[f.key] || 0}</p>
              {filter === f.key && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 h-1.5 w-full rounded-t-full bg-blue-500"
                />
              )}
            </motion.button>
          ))}
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by space, item, city, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border-none bg-white py-4 pl-12 pr-4 text-sm font-medium text-slate-900 shadow-sm ring-1 ring-slate-200 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : paginatedBookings.length === 0 ? (
          <EmptyState filterName={FILTERS.find((f) => f.key === filter)?.label} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {paginatedBookings.map((b) => (
                <BookingCard
                  key={b._id}
                  booking={b}
                  onView={() => setSelectedBooking(b)}
                  onCancel={handleCancel}
                  isCancelling={cancellingId === b._id}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && filteredBookings.length > 0 && (
          <div className="mt-10 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-xl px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              Previous
            </button>
            <span className="text-sm font-bold text-slate-900">
              Page {page} <span className="mx-1 text-slate-300">/</span> {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedBooking && (
          <BookingModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onCancel={handleCancel}
            cancellingId={cancellingId}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function BookingCard({ booking, onView, onCancel, isCancelling }) {
  const state = getBookingState(booking);
  const canCancel = state === "upcoming" || state === "current";
  const displayImage = getImage(booking);
  const items = getBookingItems(booking);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative flex flex-col rounded-[2rem] bg-white p-2.5 shadow-sm ring-1 ring-slate-200 transition-all hover:shadow-xl hover:shadow-slate-200/50 hover:ring-slate-300"
    >
      <div className="relative h-52 overflow-hidden rounded-[1.5rem] bg-slate-100">
        <img
          src={displayImage}
          alt={booking.space?.name || "Workspace"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/400x300/e2e8f0/475569?text=No+Image";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

        <div className="absolute left-4 top-4">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest shadow-sm backdrop-blur-md ${getStatusStyles(
              booking.status
            )} bg-white/90`}
          >
            {state === "past" ? "Completed" : booking.status}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="truncate text-lg font-bold leading-tight">
            {booking.space?.name || "Premium Workspace"}
          </h3>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-200">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {booking.space?.address?.city || "Location not set"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 pb-2">
        <div className="mb-4 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Calendar className="h-3 w-3" /> Check-in
            </p>
            <p className="text-sm font-bold text-slate-900">
              {formatDateOnly(booking.startDateTime, booking.timezone)}
            </p>
          </div>
          <div className="space-y-1 text-right">
            <p className="flex items-center justify-end gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <CreditCard className="h-3 w-3" /> Total
            </p>
            <p className="text-sm font-black text-slate-900">
              ₹{formatMoney(booking.priceBreakdown?.totalAmount ?? 0)}
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {items.slice(0, 2).map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                <Ticket className="h-3.5 w-3.5" />
                {item.name}
              </span>
            ))}
            {items.length > 2 && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                +{items.length - 2} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex gap-2">
          <button
            onClick={onView}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 active:scale-95"
          >
            Details
          </button>
          {canCancel && (
            <button
              disabled={isCancelling}
              onClick={() => onCancel(booking._id)}
              className="flex-1 rounded-xl bg-rose-50 py-3 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100 active:scale-95 disabled:opacity-50 disabled:active:scale-100"
            >
              {isCancelling ? "Cancelling..." : "Cancel"}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function BookingModal({ booking, onClose, onCancel, cancellingId }) {
  const [activeTab, setActiveTab] = useState("overview");
  const state = getBookingState(booking);
  const canCancel = state === "upcoming" || state === "current";

  const resource = booking.resources?.[0]?.resourceId;
  const resourceName = resource?.name || "Workspace Unit";
  const resourceType = resource?.type
    ? getResourceLabel(resource.type)
    : getResourceLabel(booking.bookingType);
  const fullAddress = [
    booking?.space?.address?.street,
    booking?.space?.address?.city,
    booking?.space?.address?.state,
    booking?.space?.address?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const bookedItems = getBookingItems(booking);
  const totalUnits = bookedItems.reduce((sum, item) => sum + (item.qty || 1), 0);
  const primaryImage = getImage(booking);

  const tabs = [
    { id: "overview", label: "Overview", icon: <FileText className="h-4 w-4" /> },
    { id: "space", label: "Space & Unit", icon: <Building className="h-4 w-4" /> },
    { id: "items", label: "Booked Items", icon: <Package className="h-4 w-4" /> },
    { id: "payment", label: "Payment", icon: <Receipt className="h-4 w-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-[2.5rem] bg-white shadow-2xl"
        style={{ maxHeight: "90vh" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-8 py-6">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${getStatusStyles(
                booking.status
              )}`}
            >
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">
                Booking Details
              </h2>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-slate-400">
                ID: {booking._id?.slice(-8) || "N/A"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-slate-50 p-2.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-100 px-8 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 whitespace-nowrap py-4 px-4 text-sm font-bold transition-colors ${activeTab === tab.id ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
                }`}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="modalTab"
                  className="absolute bottom-0 left-0 h-0.5 w-full rounded-t-full bg-blue-600"
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <ModalField
                    icon={<Clock />}
                    label="Check-In"
                    value={formatDateTime(booking.startDateTime, booking.timezone)}
                  />
                  <ModalField
                    icon={<ArrowRight className="text-slate-300" />}
                    label="Check-Out"
                    value={formatDateTime(booking.endDateTime, booking.timezone)}
                  />
                  <ModalField icon={<Filter />} label="Unit Name" value={resourceName} />
                  <ModalField
                    icon={<CreditCard />}
                    label="Payment Status"
                    value={booking.payment?.status}
                  />
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-100">
                  <img
                    src={primaryImage}
                    alt={booking.space?.name || "Booking image"}
                    className="h-64 w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/1000x500/e2e8f0/475569?text=No+Image";
                    }}
                  />
                </div>

                {booking.notes && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-amber-600/70">
                      Special Requests
                    </p>
                    <p className="text-sm font-medium text-amber-900">
                      {booking.notes}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "space" && (
              <motion.div
                key="space"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="rounded-3xl border border-slate-100 p-1 overflow-hidden">
                  <div className="rounded-[1.25rem] bg-slate-50 p-5">
                    <h3 className="text-lg font-bold text-slate-900">
                      {booking.space?.name || "Workspace"}
                    </h3>
                    <div className="mt-3 flex items-start gap-2 text-sm font-medium text-slate-500">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <p>{fullAddress || "-"}</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ModalField
                    icon={<Building />}
                    label="Resource Type"
                    value={resourceType}
                  />
                  <ModalField
                    icon={<User />}
                    label="Booked By"
                    value={booking.user?.name}
                    subValue={booking.user?.email}
                  />
                </div>

                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Booking Timeline
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        Start
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatDateTime(booking.startDateTime, booking.timezone)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        End
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatDateTime(booking.endDateTime, booking.timezone)}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "items" && (
              <motion.div
                key="items"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/20">
                  <p className="text-sm font-medium text-slate-400">Booked Items</p>
                  <h3 className="mt-1 text-3xl font-black">{bookedItems.length}</h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Total units: {totalUnits}
                  </p>
                </div>

                {bookedItems.length > 0 ? (
                  <div className="space-y-4">
                    {bookedItems.map((item, index) => (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm"
                      >
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                          <img
                            src={
                              item.image ||
                              "https://placehold.co/200x200/e2e8f0/475569?text=Item"
                            }
                            alt={item.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/200x200/e2e8f0/475569?text=Item";
                            }}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="truncate text-base font-bold text-slate-900">
                              {item.name}
                            </h4>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                              {getResourceLabel(item.type)}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Package className="h-4 w-4" />
                              Qty: {item.qty}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <CreditCard className="h-4 w-4" />
                              Unit: ₹{formatMoney(item.unitPrice)}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                              Total: ₹{formatMoney(item.unitPrice * item.qty)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-slate-50 p-6 text-sm text-slate-500">
                    Is booking me koi extra resource item available nahi hai.
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "payment" && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/20">
                  <p className="text-sm font-medium text-slate-400">Total Amount</p>
                  <h3 className="mt-1 text-4xl font-black">
                    ₹{formatMoney(booking.priceBreakdown?.totalAmount || 0)}
                  </h3>
                  <div className="mt-6 flex flex-col gap-2 border-t border-slate-800 pt-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Base Price</span>
                      <span className="font-bold">
                        ₹{formatMoney(booking.priceBreakdown?.basePrice || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">
                        Taxes (GST {booking.priceBreakdown?.gstPercentage || 0}%)
                      </span>
                      <span className="font-bold">
                        ₹{formatMoney(booking.priceBreakdown?.gstAmount || 0)}
                      </span>
                    </div>
                    {Number(booking.priceBreakdown?.discount || 0) > 0 && (
                      <div className="flex justify-between text-sm text-emerald-400">
                        <span>Discount applied</span>
                        <span className="font-bold">
                          -₹{formatMoney(booking.priceBreakdown?.discount)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ModalField
                    icon={<Receipt />}
                    label="Transaction ID"
                    value={booking.payment?.transactionId || "N/A"}
                  />
                  <ModalField
                    icon={<CreditCard />}
                    label="Payment Method"
                    value={booking.payment?.method || "N/A"}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-3 border-t border-slate-100 bg-slate-50 p-6">
          {canCancel && (
            <button
              onClick={() => onCancel(booking._id)}
              disabled={cancellingId === booking._id}
              className="flex-1 rounded-2xl border border-rose-200 bg-white py-4 text-sm font-bold text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-50 active:scale-95 disabled:opacity-50"
            >
              {cancellingId === booking._id ? "Processing..." : "Cancel Reservation"}
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-transform hover:bg-slate-800 active:scale-95"
          >
            Close Details
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function ModalField({ icon, label, value, subValue }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 transition-colors hover:border-slate-200">
      <div className="shrink-0 rounded-xl bg-slate-50 p-3 text-slate-500 shadow-inner">
        {icon}
      </div>
      <div className="overflow-hidden">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-bold capitalize text-slate-900">
          {value || "N/A"}
        </p>
        {subValue && (
          <p className="mt-0.5 truncate text-xs font-medium lowercase text-slate-500">
            {subValue}
          </p>
        )}
      </div>
    </div>
  );
}

function EmptyState({ filterName = "these" }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center rounded-[3rem] border-2 border-dashed border-slate-200 bg-white py-24 text-center"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-slate-50 text-slate-400 shadow-inner">
        <Inbox className="h-10 w-10" />
      </div>
      <h3 className="mt-6 text-xl font-black text-slate-900">
        No {filterName.toLowerCase()} records found
      </h3>
      <p className="mt-2 max-w-sm text-sm font-medium text-slate-500">
        We couldn't find any bookings matching your criteria. Try adjusting your filters or search term.
      </p>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-[2rem] bg-white p-2.5 shadow-sm ring-1 ring-slate-200">
      <div className="h-52 rounded-[1.5rem] bg-slate-200" />
      <div className="space-y-5 p-4 pb-2">
        <div className="h-6 w-2/3 rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-12 rounded-xl bg-slate-100" />
          <div className="h-12 rounded-xl bg-slate-100" />
        </div>
        <div className="flex gap-2">
          <div className="h-12 flex-1 rounded-xl bg-slate-100" />
          <div className="h-12 flex-1 rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
