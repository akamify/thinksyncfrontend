"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Search,
  Calendar,
  MapPin,
  Clock,
  CreditCard,
  RefreshCcw,
  X,
  Inbox,
  ArrowRight,
  User,
  Building,
  Receipt,
  FileText,
  Package,
  Ticket,
  Filter,
  DoorOpen,
  Fingerprint,
  History,
  QrCode,
  ShieldCheck,
} from "lucide-react";

import {
  cancelMyBooking,
  getMyBookingAccess,
  getMyBookings,
  regenerateMyBookingAccess,
} from "../../../lib/api";

const FILTERS = [
  { key: "all", label: "All Bookings" },
  { key: "upcoming", label: "Upcoming" },
  { key: "current", label: "Active" },
  { key: "past", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const FALLBACK_IMAGE =
  "https://placehold.co/900x600/e2e8f0/475569?text=No+Image";

function safeDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDateTime(dateString, timeZone = "Asia/Kolkata") {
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

function formatTimeOnly(dateString, timeZone = "Asia/Kolkata") {
  const date = safeDate(dateString);
  if (!date) return "-";

  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
}

function formatMoney(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(num) ? num : 0);
}

function getCityName(city) {
  if (!city) return "";
  if (typeof city === "string") return city;
  if (typeof city === "object") {
    return (
      city.name ||
      city.label ||
      city.slug ||
      city.cityName ||
      city.title ||
      String(city)
    );
  }
  return String(city);
}

function getBookingState(booking) {
  const now = new Date();
  const status = String(booking?.status || "").toLowerCase();

  const start = safeDate(
    booking?.startDateTime || booking?.bookingDuration?.startDate
  );
  const end = safeDate(booking?.endDateTime || booking?.bookingDuration?.endDate);

  if (status === "cancelled") return "cancelled";
  if (status === "completed" || status === "expired") return "past";

  if (start && now < start) return "upcoming";
  if (start && end && now >= start && now < end) return "current";
  if (end && now >= end) return "past";

  return "upcoming";
}

function getStatusStyles(status) {
  const styles = {
    confirmed: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
    pending: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
    pending_hold: "bg-orange-500/10 text-orange-600 ring-orange-500/20",
    completed: "bg-blue-500/10 text-blue-600 ring-blue-500/20",
    expired: "bg-slate-500/10 text-slate-600 ring-slate-500/20",
    cancelled: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
  };

  return (
    styles[String(status || "").toLowerCase()] ||
    "bg-slate-500/10 text-slate-600 ring-slate-500/20"
  );
}

function canResumePayment(booking) {
  const status = String(booking?.status || "").toLowerCase();
  return (
    booking?.payment?.status !== "paid" &&
    ["draft", "pending_payment", "payment_processing"].includes(status)
  );
}

function getResourceLabel(type) {
  if (!type) return "Item";
  return String(type)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function getBookingItems(booking) {
  const resources = Array.isArray(booking?.resources) ? booking.resources : [];
  const addons = Array.isArray(booking?.addons) ? booking.addons : [];

  const raw = [...resources, ...addons];

  return raw
    .map((entry) => {
      const resource = entry?.resourceId || entry?.addonId || entry?.itemId || entry;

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

      const qty = Number(entry?.quantity || entry?.qty || 1) || 1;

      const image =
        resource?.images?.[0]?.url ||
        entry?.image ||
        booking?.displayImage ||
        booking?.space?.media?.images?.[0]?.url ||
        null;

      return {
        id: resource?._id || entry?._id || `${name}-${type}`,
        name,
        type,
        unitPrice: Number(unitPrice) || 0,
        qty,
        image,
      };
    })
    .filter(Boolean);
}

function getImage(booking) {
  const resourceWithImage = Array.isArray(booking?.resources)
    ? booking.resources.find(
      (r) =>
        r?.resourceId &&
        Array.isArray(r.resourceId.images) &&
        r.resourceId.images.length > 0
    )
    : null;

  const addonWithImage = Array.isArray(booking?.addons)
    ? booking.addons.find((addon) => {
        const addonSource = addon?.addonId || addon?.itemId || addon;
        return Boolean(addonSource?.images?.[0]?.url || addon?.image);
      })
    : null;

  const resourceImage = resourceWithImage?.resourceId?.images?.[0]?.url || null;
  const addonImage =
    addonWithImage?.addonId?.images?.[0]?.url ||
    addonWithImage?.itemId?.images?.[0]?.url ||
    addonWithImage?.images?.[0]?.url ||
    addonWithImage?.image ||
    null;
  const hasBookedResource = Array.isArray(booking?.resources) && booking.resources.length > 0;
  const spaceImage = booking?.space?.media?.images?.[0]?.url || null;

  if (!hasBookedResource && addonImage) {
    return addonImage;
  }

  return booking?.displayImage || resourceImage || addonImage || spaceImage || FALLBACK_IMAGE;
}

function getPrimaryBookingLabel(booking) {
  const items = getBookingItems(booking);
  if (!items.length) return booking?.space?.name || "Workspace Booking";
  return items.slice(0, 3).map((item) => item.name).join(" + ");
}

function getAccessStateLabel(access) {
  const status = String(access?.status || "").toLowerCase();
  if (status === "active") return "Active";
  if (status === "cancelled") return "Cancelled";
  if (status === "expired") return "Expired";
  return "Unavailable";
}

function getAccessStateStyles(access) {
  const status = String(access?.status || "").toLowerCase();
  if (status === "active") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
  if (status === "cancelled") {
    return "bg-rose-50 text-rose-700 ring-rose-200";
  }
  if (status === "expired") {
    return "bg-slate-100 text-slate-600 ring-slate-200";
  }
  return "bg-sky-50 text-sky-700 ring-sky-200";
}

function formatAccessLocation(location = {}) {
  return (
    [
      location.entryGate,
      location.floorLabel,
      location.workspaceLabel,
      location.meetingRoomLabel,
    ]
      .filter(Boolean)
      .join(" / ") || "Space-linked entry"
  );
}

function AccessSpacePanel({
  access,
  compact = false,
  onRegenerate = null,
  regenerating = false,
}) {
  if (!access) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
        No security-access credential is assigned to this booked resource.
      </div>
    );
  }

  const locations = Array.isArray(access?.locations)
    ? access.locations.map((location) => ({
      ...location,
      entryGate: formatAccessLocation(location),
      floorLabel: "",
      workspaceLabel: "",
      meetingRoomLabel: "",
    }))
    : [];
  const entryPermissions = Array.isArray(access?.entryPermissions)
    ? access.entryPermissions
    : [];
  const logs = Array.isArray(access?.logs) ? access.logs : [];

  return (
    <div
      className={`rounded-3xl border border-sky-100 bg-[linear-gradient(135deg,rgba(224,242,254,0.9)_0%,rgba(255,255,255,0.98)_48%,rgba(240,253,250,0.9)_100%)] ${compact ? "p-4" : "p-5"
        }`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              Access Space
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] ring-1 ${getAccessStateStyles(
                access,
              )}`}
            >
              {getAccessStateLabel(access)}
            </span>
          </div>

          {access?.accessCode ? (
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Access code: {access.accessCode}
            </p>
          ) : null}
          <p className="mt-1 text-sm text-slate-600">
            Validity: {access?.validity?.label || "Access timing unavailable"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Enabled methods: {(access?.accessMethods || []).join(", ") || "None"}
          </p>
          {!compact && entryPermissions.length > 0 ? (
            <p className="mt-1 text-sm text-slate-600">
              Entry permissions: {entryPermissions.join(", ")}
            </p>
          ) : null}
        </div>

        {access?.qrImage ? (
          <div className="overflow-hidden rounded-[1.5rem] border border-white/90 bg-white p-3 shadow-sm">
            <img
              src={access.qrImage}
              alt="Booking access QR"
              className={`${compact ? "h-24 w-24" : "h-40 w-40"} object-contain`}
            />
          </div>
        ) : null}
      </div>

      {!compact && locations.length > 0 ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {locations.map((location, index) => (
            <div
              key={`${location.deviceId || location.deviceName || "location"}-${index}`}
              className="rounded-2xl border border-white/90 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <DoorOpen className="h-4 w-4 text-sky-600" />
                {location.deviceName || "Entry device"}
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {[location.entryGate, location.floorLabel, location.workspaceLabel, location.meetingRoomLabel]
                  .filter(Boolean)
                  .join(" • ") || "Space-linked entry"}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                {(location.accessMethods || []).join(", ")}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {!compact && logs.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <History className="h-4 w-4 text-sky-600" />
            Access Activity
          </div>
          <div className="mt-3 space-y-3">
            {logs.slice(0, 4).map((log) => (
              <div
                key={log._id}
                className="flex flex-col gap-1 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-600">
                    {log.eventType}
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${log.result === "granted"
                        ? "bg-emerald-50 text-emerald-700"
                        : log.result === "denied"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-sky-50 text-sky-700"
                      }`}
                  >
                    {log.result}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{log.message || "Access event recorded."}</p>
                <p className="text-xs text-slate-500">
                  {log.createdAt ? new Date(log.createdAt).toLocaleString("en-IN") : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {onRegenerate && access?.canRegenerate ? (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {regenerating ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
            {regenerating ? "Regenerating" : "Regenerate QR"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function BookingCard({ booking, onView, onCancel, onResumePayment, isCancelling }) {
  const state = getBookingState(booking);
  const canCancel = state === "upcoming" || state === "current";
  const displayImage = getImage(booking);
  const items = getBookingItems(booking);
  const canResume = canResumePayment(booking);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="group relative flex flex-col rounded-[2rem] bg-white p-2.5 shadow-sm ring-1 ring-slate-200 transition-all hover:shadow-xl hover:shadow-slate-200/50 hover:ring-slate-300"
    >
      <div className="relative h-52 overflow-hidden rounded-[1.5rem] bg-slate-100">
        <img
          src={displayImage}
          alt={booking?.space?.name || "Workspace"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

        <div className="absolute left-4 top-4">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest shadow-sm backdrop-blur-md ${getStatusStyles(
              booking?.status
            )} bg-white/90`}
          >
            {state === "past" ? "Completed" : booking?.status || "unknown"}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="truncate text-lg font-bold leading-tight">
            {booking?.space?.name || "Premium Workspace"}
          </h3>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-200">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {getCityName(booking?.space?.address?.city) || "Location not set"}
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
              {formatDateOnly(booking?.startDateTime, booking?.timezone)}
            </p>
          </div>
          <div className="space-y-1 text-right">
            <p className="flex items-center justify-end gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <CreditCard className="h-3 w-3" /> Total
            </p>
            <p className="text-sm font-black text-slate-900">
              ₹{formatMoney(booking?.priceBreakdown?.totalAmount ?? 0)}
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

        {/* {booking?.access ? (
          <div className="mb-4">
            <AccessSpacePanel access={booking.access} compact />
          </div>
        ) : null} */}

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
              onClick={() => onCancel(booking?._id)}
              className="flex-1 rounded-xl bg-rose-50 py-3 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100 active:scale-95 disabled:opacity-50 disabled:active:scale-100"
            >
              {isCancelling ? "Cancelling..." : "Cancel"}
            </button>
          )}
          {canResume && (
            <button
              onClick={() => onResumePayment(booking)}
              className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 active:scale-95"
            >
              Resume payment
            </button>
          )}
        </div>
      </div>
    </motion.div>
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

function BookingModal({
  booking,
  onClose,
  onCancel,
  cancellingId,
  onRegenerateAccess,
  regeneratingAccessId,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const state = getBookingState(booking);
  const canCancel = state === "upcoming" || state === "current";

  const bookedItems = getBookingItems(booking);
  const totalUnits = bookedItems.reduce((sum, item) => sum + (item.qty || 1), 0);
  const primaryImage = getImage(booking);

  const resource = booking?.resources?.[0]?.resourceId;
  const resourceName = resource?.name || "Workspace Unit";
  const resourceType = resource?.type
    ? getResourceLabel(resource.type)
    : getResourceLabel(booking?.bookingType);

  const fullAddress = [
    booking?.space?.address?.street,
    getCityName(booking?.space?.address?.city),
    booking?.space?.address?.state,
    booking?.space?.address?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const tabs = [
    { id: "overview", label: "Overview", icon: <FileText className="h-4 w-4" /> },
    { id: "access", label: "Access Space", icon: <ShieldCheck className="h-4 w-4" /> },
    { id: "space", label: "Space & Unit", icon: <Building className="h-4 w-4" /> },
    { id: "items", label: "Booked Items", icon: <Package className="h-4 w-4" /> },
    { id: "payment", label: "Payment", icon: <Receipt className="h-4 w-4" /> },
  ];

  const displayName =
    booking?.user?.name ||
    booking?.user?.userId?.username ||
    booking?.user?.userId?.name ||
    "-";

  const displayEmail =
    booking?.user?.email ||
    booking?.user?.userId?.email ||
    booking?.user?.userId?.phoneNumber ||
    "-";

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
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-[2.5rem] bg-white shadow-2xl"
        style={{ maxHeight: "90vh" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${getStatusStyles(
                booking?.status
              )}`}
            >
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Booking Details</h2>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-widest text-slate-400">
                ID: {booking?._id?.slice(-8) || "N/A"}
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

        <div className="flex overflow-x-auto border-b border-slate-100 px-4 sm:px-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-4 text-sm font-bold transition-colors ${activeTab === tab.id
                  ? "text-blue-600"
                  : "text-slate-400 hover:text-slate-600"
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

        <div className="custom-scrollbar flex-1 overflow-y-auto p-6 sm:p-8">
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
                    value={formatDateTime(booking?.startDateTime, booking?.timezone)}
                  />
                  <ModalField
                    icon={<ArrowRight className="text-slate-300" />}
                    label="Check-Out"
                    value={formatDateTime(booking?.endDateTime, booking?.timezone)}
                  />
                  <ModalField icon={<Filter />} label="Unit Name" value={resourceName} />
                  <ModalField
                    icon={<CreditCard />}
                    label="Payment Status"
                    value={booking?.payment?.status}
                  />
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-100">
                  <img
                    src={primaryImage}
                    alt={booking?.space?.name || "Booking image"}
                    className="h-64 w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </div>

                {booking?.notes && (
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

            {activeTab === "access" && (
              <motion.div
                key="access"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <AccessSpacePanel
                  access={booking?.access}
                  onRegenerate={() => onRegenerateAccess?.(booking?._id)}
                  regenerating={regeneratingAccessId === booking?._id}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <ModalField
                    icon={<QrCode />}
                    label="Primary Method"
                    value={booking?.access?.primaryMethod || "Not assigned"}
                  />
                  <ModalField
                    icon={<Fingerprint />}
                    label="Enabled Methods"
                    value={(booking?.access?.accessMethods || []).join(", ") || "Not assigned"}
                  />
                </div>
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
                <div className="overflow-hidden rounded-3xl border border-slate-100 p-1">
                  <div className="rounded-[1.25rem] bg-slate-50 p-5">
                    <h3 className="text-lg font-bold text-slate-900">
                      {booking?.space?.name || "Workspace"}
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
                    value={displayName}
                    subValue={displayEmail}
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
                        {formatDateTime(booking?.startDateTime, booking?.timezone)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        End
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatDateTime(booking?.endDateTime, booking?.timezone)}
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
                            src={item.image || FALLBACK_IMAGE}
                            alt={item.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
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
                    ₹{formatMoney(booking?.priceBreakdown?.totalAmount || 0)}
                  </h3>

                  <div className="mt-6 flex flex-col gap-2 border-t border-slate-800 pt-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Base Price</span>
                      <span className="font-bold">
                        ₹{formatMoney(booking?.priceBreakdown?.basePrice || 0)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">
                        Taxes (GST {booking?.priceBreakdown?.gstPercentage || 0}%)
                      </span>
                      <span className="font-bold">
                        ₹{formatMoney(booking?.priceBreakdown?.gstAmount || 0)}
                      </span>
                    </div>

                    {Number(booking?.priceBreakdown?.discount || 0) > 0 && (
                      <div className="flex justify-between text-sm text-emerald-400">
                        <span>Discount applied</span>
                        <span className="font-bold">
                          -₹{formatMoney(booking?.priceBreakdown?.discount)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ModalField
                    icon={<Receipt />}
                    label="Transaction ID"
                    value={booking?.payment?.transactionId || "N/A"}
                  />
                  <ModalField
                    icon={<CreditCard />}
                    label="Payment Method"
                    value={booking?.payment?.method || "N/A"}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:p-6">
          {canCancel && (
            <button
              onClick={() => onCancel(booking?._id)}
              disabled={cancellingId === booking?._id}
              className="flex-1 rounded-2xl border border-rose-200 bg-white py-4 text-sm font-bold text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-50 active:scale-95 disabled:opacity-50"
            >
              {cancellingId === booking?._id ? "Processing..." : "Cancel Reservation"}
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

function EmptyState({ filterName = "these" }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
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
        We couldn't find any bookings matching your criteria. Try adjusting your
        filters or search term.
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

export default function Booking() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [regeneratingAccessId, setRegeneratingAccessId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await getMyBookings({ page: 1, limit: 100 });

      if (res?.success === false) {
        throw new Error(res?.error || "Failed to load bookings");
      }

      setBookings(Array.isArray(res?.data?.bookings) ? res.data.bookings : []);
    } catch (err) {
      console.error("fetchBookings error:", err);
      setBookings([]);
      setError(err?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    document.body.style.overflow = selectedBooking ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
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

        const spaceName = String(booking?.space?.name || "").toLowerCase();
        const city = getCityName(booking?.space?.address?.city).toLowerCase();
        const status = String(booking?.status || "").toLowerCase();
        const id = String(booking?._id || "").toLowerCase();
        const email = String(booking?.user?.email || booking?.user?.userId?.email || "").toLowerCase();

        return (
          spaceName.includes(q) ||
          city.includes(q) ||
          status.includes(q) ||
          id.includes(q) ||
          email.includes(q) ||
          itemsText.includes(q)
        );
      });
    }

    return items;
  }, [bookings, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / limit));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const paginatedBookings = useMemo(() => {
    const start = (page - 1) * limit;
    return filteredBookings.slice(start, start + limit);
  }, [filteredBookings, page, limit]);

  const counts = useMemo(() => {
    const result = {
      all: bookings.length,
      upcoming: 0,
      current: 0,
      past: 0,
      cancelled: 0,
    };

    bookings.forEach((booking) => {
      const state = getBookingState(booking);
      if (result[state] !== undefined) result[state] += 1;
    });

    return result;
  }, [bookings]);

  const handleCancel = async (id) => {
    if (!id) return;

    const isConfirmed = window.confirm(
      "Are you sure you want to cancel this reservation? This action cannot be undone."
    );

    if (!isConfirmed) return;

    try {
      setCancellingId(id);
      const res = await cancelMyBooking(id, "User cancelled");

      if (res?.success === false) {
        throw new Error(res?.error || "Failed to cancel booking");
      }

      await fetchBookings();
      setSelectedBooking(null);
    } catch (err) {
      console.error("cancelMyBooking error:", err);
      alert(err?.message || "Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  const handleResumePayment = useCallback(
    (bookingOrId) => {
      const bookingId =
        typeof bookingOrId === "object" ? bookingOrId?._id : bookingOrId;
      const draftId =
        typeof bookingOrId === "object" ? bookingOrId?.sourceDraftId : "";

      if (draftId) {
        router.push(`/checkout/${draftId}`);
        return;
      }

      if (!bookingId) return;
      router.push(`/checkout?bookingId=${bookingId}`);
    },
    [router],
  );

  const updateBookingAccessInState = useCallback((bookingId, access) => {
    setBookings((current) =>
      current.map((booking) =>
        booking._id === bookingId
          ? {
            ...booking,
            access,
          }
          : booking,
      ),
    );

    setSelectedBooking((current) =>
      current && current._id === bookingId
        ? {
          ...current,
          access,
        }
        : current,
    );
  }, []);

  const refreshBookingAccess = useCallback(
    async (bookingId) => {
      if (!bookingId) return;
      try {
        const response = await getMyBookingAccess(bookingId);
        const access = response?.data?.access || null;
        updateBookingAccessInState(bookingId, access);
      } catch (err) {
        console.error("refreshBookingAccess error:", err);
      }
    },
    [updateBookingAccessInState],
  );

  const handleRegenerateAccess = useCallback(
    async (bookingId) => {
      if (!bookingId) return;
      try {
        setRegeneratingAccessId(bookingId);
        const response = await regenerateMyBookingAccess(bookingId);
        const access = response?.data?.access || null;
        updateBookingAccessInState(bookingId, access);
      } catch (err) {
        console.error("handleRegenerateAccess error:", err);
        alert(err?.response?.data?.message || err?.message || "Failed to regenerate access QR.");
      } finally {
        setRegeneratingAccessId(null);
      }
    },
    [updateBookingAccessInState],
  );

  const filterLabel =
    FILTERS.find((f) => f.key === filter)?.label || "Bookings";

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
              placeholder="Search by space, item, city, email, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border-none bg-white py-4 pl-12 pr-4 text-sm font-medium text-slate-900 shadow-sm ring-1 ring-slate-200 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {error && !loading && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : paginatedBookings.length === 0 ? (
          <EmptyState filterName={filterLabel} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {paginatedBookings.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  onView={() => {
                    setSelectedBooking(booking);
                    refreshBookingAccess(booking._id);
                  }}
                  onCancel={handleCancel}
                  onResumePayment={handleResumePayment}
                  isCancelling={cancellingId === booking._id}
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
            onRegenerateAccess={handleRegenerateAccess}
            regeneratingAccessId={regeneratingAccessId}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
