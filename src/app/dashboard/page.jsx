"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  Bookmark,
  MapPin,
  ChevronRight,
  RefreshCcw,
  Search,
  AlertCircle,
  Ban,
  CircleCheckBig,
  Inbox,
  ArrowRight,
  Mail,
  Phone,
  BadgeCheck,
  User,
  Package,
  DoorOpen,
  QrCode,
  ShieldCheck,
  Unplug,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getMyBookings,
  cancelMyBooking,
  getUserProfile,
  getGoogleAuthUrl,
  getGoogleConnectionStatus,
  disconnectGoogleCalendar,
  getOutlookAuthUrl,
  getOutlookConnectionStatus,
  disconnectOutlookCalendar,
  syncOutlookCalendar,
} from "../../lib/api";
import { useAuth } from "../../context/AuthContext";

const savedSpaces = [
  {
    name: "Awfis BKC",
    city: "Mumbai",
    rating: "4.7",
    price: "₹799/day",
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Innov8 CP",
    city: "New Delhi",
    rating: "4.9",
    price: "₹649/day",
    image:
      "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=900&q=80",
  },
];

function safeTrim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function getDisplayName(profile, fallback = "User") {
  if (!profile || typeof profile !== "object") return fallback;

  const username = safeTrim(profile.username);
  const name = safeTrim(profile.name);
  const email = safeTrim(profile.email);
  const phone = safeTrim(
    profile.phone || profile.mobile || profile.phoneNumber || profile.mobileNumber
  );

  if (username) return username;
  if (name) return name;
  if (email) return email.split("@")[0];
  if (phone) return phone;
  return fallback;
}

function getContactLabel(profile) {
  if (!profile || typeof profile !== "object") return "No contact linked";

  const email = safeTrim(profile.email);
  const phone = safeTrim(
    profile.phone || profile.mobile || profile.phoneNumber || profile.mobileNumber
  );

  if (email) return email;
  if (phone) return phone;
  return "No contact linked";
}

function getInitials(profile) {
  const base = getDisplayName(profile, "U");
  const parts = base
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const phone = safeTrim(
    profile?.phone || profile?.mobile || profile?.phoneNumber || profile?.mobileNumber
  );
  return phone ? phone.slice(-2).padStart(2, "0") : "U";
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function formatDateTime(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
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
  const start = new Date(
    booking?.startDateTime || booking?.bookingDuration?.startDate
  );
  const end = new Date(booking?.endDateTime || booking?.bookingDuration?.endDate);
  const status = (booking?.status || "").toLowerCase();

  if (status === "cancelled") return "cancelled";
  if (status === "completed") return "completed";
  if (!Number.isNaN(start.getTime()) && now < start) return "upcoming";
  if (!Number.isNaN(end.getTime()) && now >= end) return "completed";
  if (
    !Number.isNaN(start.getTime()) &&
    !Number.isNaN(end.getTime()) &&
    now >= start &&
    now < end
  ) {
    return "current";
  }
  return "upcoming";
}

function getDurationHours(booking) {
  const start = new Date(
    booking?.startDateTime || booking?.bookingDuration?.startDate
  );
  const end = new Date(booking?.endDateTime || booking?.bookingDuration?.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = end.getTime() - start.getTime();
  return diff > 0 ? diff / (1000 * 60 * 60) : 0;
}

function getImage(booking) {
  return (
    booking?.displayImage ||
    booking?.space?.media?.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"
  );
}

function getBookingItems(booking) {
  const raw = booking?.resources || booking?.items || booking?.addons || [];
  if (!Array.isArray(raw)) return [];

  return raw
    .map((entry) => {
      const resource = entry?.resourceId || entry?.itemId || entry;
      return {
        id:
          resource?._id ||
          entry?._id ||
          `${resource?.name || "item"}-${resource?.type || "type"}`,
        name: resource?.name || entry?.name || entry?.label || "Item",
        type: resource?.type || entry?.type || booking?.bookingType || "item",
        unitPrice: Number(
          entry?.unitPrice ?? resource?.price ?? resource?.unitPrice ?? 0
        ),
        qty: Number(entry?.quantity || entry?.qty || 1),
        image:
          resource?.images?.[0]?.url ||
          entry?.image ||
          booking?.displayImage ||
          booking?.space?.media?.images?.[0]?.url ||
          null,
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

const Skeleton = ({ className }) => (
  <div className={`animate-pulse rounded-2xl bg-slate-200/80 ${className}`} />
);

function SectionTitle({ title, action = "View All", onAction }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>
      <button
        onClick={onAction}
        className="group flex items-center gap-1.5 text-sm font-bold text-indigo-600 transition-colors hover:text-indigo-700"
      >
        {action}{" "}
        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}

function StatCard({ item, index }) {
  const Icon = item.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm transition-all hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
    >
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.iconBg} text-white shadow-inner`}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div className="text-right">
          <p className="text-4xl font-black tracking-tighter text-slate-900">
            {item.value}
          </p>
        </div>
      </div>
      <div className="relative z-10 mt-5">
        <p className="text-sm font-bold text-slate-800">{item.title}</p>
        <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-400">
          {item.change}
        </p>
      </div>
      <div className="absolute -bottom-6 -right-6 h-32 w-32 opacity-[0.02] transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12">
        <Icon className="h-full w-full" />
      </div>
    </motion.div>
  );
}

function ProfileSummaryCard({
  profile,
  googleConnected = false,
  googleDisconnecting = false,
  outlookConnected = false,
  outlookDisconnecting = false,
  outlookSyncing = false,
  onDisconnectGoogle,
  onConnectOutlook,
  onDisconnectOutlook,
  onSyncOutlook,
}) {
  const name = getDisplayName(profile);
  const contact = getContactLabel(profile);
  const initials = getInitials(profile);
  const avatarUrl = profile?.profileImage?.url || "";
  const isEmailVerified = Boolean(profile?.emailVerified);
  const isPhoneVerified = Boolean(profile?.phoneVerified);
  const kycStatus = profile?.kyc?.status || "not_submitted";

  return (
    <div className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-slate-900 text-xl font-black text-white">
          {avatarUrl ? (
            <img src={avatarUrl} alt={`${name} profile`} className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl font-bold text-slate-900">{name}</h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <Mail className="h-4 w-4" />
            <span className="truncate">{contact}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Role
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {profile?.role || "user"}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            KYC
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{kycStatus}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${isEmailVerified
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-slate-50 text-slate-600 ring-slate-200"
            }`}
        >
          <BadgeCheck className="h-3.5 w-3.5" />
          {isEmailVerified ? "Email verified" : "Email not verified"}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${isPhoneVerified
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : "bg-slate-50 text-slate-600 ring-slate-200"
            }`}
        >
          <Phone className="h-3.5 w-3.5" />
          {isPhoneVerified ? "Phone verified" : "Phone not verified"}
        </span>
      </div>

      {/* Google Calendar Connection Status */}
      <div className="mt-4">
        {googleConnected ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">
              <CircleCheckBig className="h-4 w-4" />
              Google Calendar Connected
            </div>
            <button
              type="button"
              onClick={onDisconnectGoogle}
              disabled={googleDisconnecting}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {googleDisconnecting ? (
                <RefreshCcw className="h-4 w-4 animate-spin" />
              ) : (
                <Unplug className="h-4 w-4" />
              )}
              {googleDisconnecting ? "Disconnecting..." : "Disconnect Calendar"}
            </button>
          </div>
        ) : (
          <button
            onClick={async () => {
              try {
                const resp = await getGoogleAuthUrl();
                if (resp && resp.url) {
                  window.location.href = resp.url;
                } else {
                  alert('Failed to get Google auth url');
                }
              } catch (err) {
                console.error('Google connect failed', err);
                alert('Failed to start Google connect');
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <CalendarDays className="h-4 w-4" />
            Connect Google Calendar
          </button>
        )}
      </div>

      <div className="mt-3">
        {outlookConnected ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm font-bold text-sky-700 ring-1 ring-sky-200">
              <CircleCheckBig className="h-4 w-4" />
              Outlook Calendar Connected
            </div>
            <button
              type="button"
              onClick={onSyncOutlook}
              disabled={outlookSyncing || outlookDisconnecting}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCcw className={`h-4 w-4 ${outlookSyncing ? "animate-spin" : ""}`} />
              {outlookSyncing ? "Syncing..." : "Sync"}
            </button>
            <button
              type="button"
              onClick={onDisconnectOutlook}
              disabled={outlookDisconnecting}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {outlookDisconnecting ? (
                <RefreshCcw className="h-4 w-4 animate-spin" />
              ) : (
                <Unplug className="h-4 w-4" />
              )}
              {outlookDisconnecting ? "Disconnecting..." : "Disconnect Calendar"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConnectOutlook}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-sky-700"
          >
            <CalendarDays className="h-4 w-4" />
            Connect Outlook Calendar
          </button>
        )}
      </div>
    </div>
  );
}

function BookingRow({ item, onCancel, isCancelling }) {
  const state = getBookingState(item);
  const canCancel = state === "upcoming" || state === "current";
  const bookedItems = getBookingItems(item);

  const statusStyles = {
    cancelled: "bg-rose-50 text-rose-700 ring-rose-200/50",
    completed: "bg-blue-50 text-blue-700 ring-blue-200/50",
    current: "bg-emerald-50 text-emerald-700 ring-emerald-200/50",
    upcoming: "bg-amber-50 text-amber-700 ring-amber-200/50",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group flex flex-col gap-5 rounded-3xl border border-slate-200/60 bg-white p-4 shadow-sm transition-all hover:border-indigo-200 hover:shadow-lg sm:flex-row sm:items-center sm:p-5"
    >
      <div className="flex min-w-0 flex-1 gap-4 sm:gap-5">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl shadow-sm sm:h-24 sm:w-24">
          <img
            src={getImage(item)}
            alt={item?.space?.name || "Workspace"}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="truncate text-base font-bold text-slate-900 sm:text-lg">
              {item?.space?.name || "Workspace"}
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset ${statusStyles[state]}`}
            >
              {state}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              <span className="truncate">
                {getCityName(item?.space?.address?.city) || "Location not set"}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              {formatDate(item?.startDateTime)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
              {item?.bookingDuration?.startTime || "-"} -{" "}
              {item?.bookingDuration?.endTime || "-"}
            </span>
          </div>

          {bookedItems.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {bookedItems.slice(0, 3).map((bi, index) => (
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
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
        <p className="text-xl font-black text-slate-900 sm:text-2xl">
          ₹{item?.priceBreakdown?.totalAmount ?? 0}
        </p>

        {canCancel && (
          <button
            onClick={() => onCancel(item?._id)}
            disabled={isCancelling}
            className="mt-0 flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-50 sm:mt-2 sm:py-1.5"
          >
            {isCancelling ? (
              <RefreshCcw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Ban className="h-3.5 w-3.5" />
            )}
            {isCancelling ? "Processing" : "Cancel"}
          </button>
        )}
      </div>
    </motion.div>
  );
}

function AccessSpaceCard({ booking }) {
  const access = booking?.access || null;

  if (!access) {
    return (
      <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
        No active booking-linked access pass is available right now.
      </div>
    );
  }

  const locations = Array.isArray(access?.entryPermissions)
    ? access.entryPermissions
    : [];
  const deviceLocations = Array.isArray(access?.locations)
    ? access.locations.map((location) => ({
        ...location,
        entryGate: formatAccessLocation(location),
        floorLabel: "",
        workspaceLabel: "",
        meetingRoomLabel: "",
      }))
    : [];

  return (
    <div className="rounded-[2rem] border border-sky-100 bg-[linear-gradient(135deg,rgba(224,242,254,0.98)_0%,rgba(255,255,255,0.96)_45%,rgba(240,253,250,0.96)_100%)] p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-white">
            <ShieldCheck className="h-3.5 w-3.5" />
            Access Space
          </span>
          <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-950">
            {booking?.space?.name || "Workspace"}
          </h3>
          {access?.accessCode ? (
            <p className="mt-2 text-sm text-slate-600">
              Access code: <span className="font-bold text-slate-900">{access.accessCode}</span>
            </p>
          ) : null}
          <p className="mt-1 text-sm text-slate-600">
            Validity: {access?.validity?.label || "Booking access timing unavailable"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Entry details: {locations.join(", ") || "Assigned access-enabled space"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(access?.accessMethods || []).map((method) => (
              <span
                key={method}
                className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-700 ring-1 ring-slate-200"
              >
                {method}
              </span>
            ))}
          </div>
        </div>

        {access?.qrImage ? (
          <div className="overflow-hidden rounded-[1.5rem] border border-white/90 bg-white p-3 shadow-sm">
            <img
              src={access.qrImage}
              alt="Access QR"
              className="h-40 w-40 object-contain"
            />
          </div>
        ) : (
          <div className="flex h-40 w-40 flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-slate-200 bg-white px-4 text-center text-slate-400">
            <ShieldCheck className="h-8 w-8" />
            <p className="mt-2 text-xs font-semibold">Use your enabled entry credential</p>
          </div>
        )}
      </div>

      {deviceLocations.length > 0 ? (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {deviceLocations.slice(0, 2).map((location, index) => (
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
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SavedCard({ item }) {
  return (
    <div className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-slate-200/50 bg-slate-50/50 p-3 transition-all hover:border-indigo-100 hover:bg-white hover:shadow-md sm:p-4">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl sm:h-16 sm:w-16">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
          {item.name}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-slate-500">{item.city}</p>
        <div className="mt-1 flex items-center gap-1 text-xs font-bold text-amber-500">
          <span>★</span>
          <span className="text-slate-700">{item.rating}</span>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-black text-slate-900">{item.price}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { isEmployee, company, workspaceHome } = useAuth() || {};
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [search, setSearch] = useState("");
  const [googleConnected, setGoogleConnected] = useState(false);
  const [googleDisconnecting, setGoogleDisconnecting] = useState(false);
  const [outlookConnected, setOutlookConnected] = useState(false);
  const [outlookDisconnecting, setOutlookDisconnecting] = useState(false);
  const [outlookSyncing, setOutlookSyncing] = useState(false);

  const fetchGoogleStatus = async () => {
    try {
      const res = await getGoogleConnectionStatus();
      setGoogleConnected(res?.connected || false);
    } catch (error) {
      console.error("Fetch Google status failed:", error);
      setGoogleConnected(false);
    }
  };

  const fetchOutlookStatus = async () => {
    try {
      const res = await getOutlookConnectionStatus();
      setOutlookConnected(res?.connected || false);
    } catch (error) {
      console.error("Fetch Outlook status failed:", error);
      setOutlookConnected(false);
    }
  };

  const handleConnectOutlook = async () => {
    try {
      const resp = await getOutlookAuthUrl();
      if (resp?.url) {
        window.location.href = resp.url;
      } else {
        alert("Failed to get Outlook auth url");
      }
    } catch (err) {
      console.error("Outlook connect failed", err);
      alert("Failed to start Outlook connect");
    }
  };

  const handleDisconnectGoogle = async () => {
    if (!window.confirm("Disconnect Google Calendar? Future booking updates will stop syncing.")) {
      return;
    }

    try {
      setGoogleDisconnecting(true);
      await disconnectGoogleCalendar();
      setGoogleConnected(false);
    } catch (error) {
      console.error("Google Calendar unlink failed:", error);
      alert(error?.response?.data?.error || error?.message || "Failed to unlink Google Calendar");
    } finally {
      setGoogleDisconnecting(false);
    }
  };

  const handleDisconnectOutlook = async () => {
    if (!window.confirm("Disconnect Outlook Calendar? Future booking updates will stop syncing.")) {
      return;
    }

    try {
      setOutlookDisconnecting(true);
      await disconnectOutlookCalendar();
      setOutlookConnected(false);
    } catch (error) {
      console.error("Outlook Calendar disconnect failed:", error);
      alert(error?.response?.data?.error || error?.message || "Failed to disconnect Outlook Calendar");
    } finally {
      setOutlookDisconnecting(false);
    }
  };

  const handleSyncOutlook = async () => {
    try {
      setOutlookSyncing(true);
      await syncOutlookCalendar();
      await fetchOutlookStatus();
    } catch (error) {
      console.error("Outlook Calendar sync failed:", error);
      alert(error?.response?.data?.error || error?.message || "Failed to sync Outlook Calendar");
    } finally {
      setOutlookSyncing(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await getMyBookings({ page: 1, limit: 200 });
      setBookings(res?.data?.bookings || []);
    } catch (error) {
      console.error("Dashboard bookings fetch failed:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      setProfileLoading(true);
      const user = await getUserProfile();
      setProfile(user || null);
    } catch (error) {
      console.error("getUserProfile failed:", error);
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const fetchAll = async () => {
    await Promise.all([
      fetchBookings(),
      fetchProfile(),
      fetchGoogleStatus(),
      fetchOutlookStatus(),
    ]);
  };

  useEffect(() => {
    fetchAll();

    // Handle OAuth callbacks and refresh connection status.
    const url = new URL(window.location);
    if (
      url.searchParams.get("google_connected") === "1" ||
      url.searchParams.get("outlook_connected") === "1"
    ) {
      url.searchParams.delete("google_connected");
      url.searchParams.delete("outlook_connected");
      window.history.replaceState({}, "", url.toString());
      setTimeout(() => {
        fetchGoogleStatus();
        fetchOutlookStatus();
      }, 500);
    }
  }, []);

  const normalizedBookings = useMemo(() => {
    let items = [...bookings];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((b) => {
        const itemNames = getBookingItems(b)
          .map((x) => x.name)
          .join(" ")
          .toLowerCase();

        return (
          b?._id?.toLowerCase().includes(q) ||
          b?.space?.name?.toLowerCase().includes(q) ||
          getCityName(b?.space?.address?.city).toLowerCase().includes(q) ||
          b?.status?.toLowerCase().includes(q) ||
          itemNames.includes(q)
        );
      });
    }

    return items;
  }, [bookings, search]);

  const stats = useMemo(() => {
    const total = normalizedBookings.length;
    const upcoming = normalizedBookings.filter((b) => getBookingState(b) === "upcoming");
    const completed = normalizedBookings.filter((b) => getBookingState(b) === "completed");
    const cancelled = normalizedBookings.filter((b) => getBookingState(b) === "cancelled");
    const hoursWorked = completed.reduce((sum, b) => sum + getDurationHours(b), 0);

    return { total, upcoming, completed, cancelled, hoursWorked };
  }, [normalizedBookings]);

  const statCards = [
    {
      title: "Total Bookings",
      value: stats.total,
      iconBg: "bg-indigo-600",
      icon: CalendarDays,
      change: `${stats.completed.length} completed bookings`,
    },
    {
      title: "Hours Worked",
      value: stats.hoursWorked.toFixed(1),
      iconBg: "bg-blue-500",
      icon: Clock3,
      change: "From completed bookings",
    },
    {
      title: "Upcoming Bookings",
      value: stats.upcoming.length,
      iconBg: "bg-emerald-500",
      icon: CircleCheckBig,
      change: "Ready for check-in",
    },
    {
      title: "Cancelled",
      value: stats.cancelled.length,
      iconBg: "bg-rose-500",
      icon: AlertCircle,
      change: "Revoked reservations",
    },
    {
      title: isEmployee ? "Workspace Usage" : "Saved Spaces",
      value: isEmployee ? stats.upcoming.length + stats.completed.length : savedSpaces.length,
      iconBg: "bg-violet-500",
      icon: isEmployee ? Package : Bookmark,
      change: isEmployee
        ? `${company?.displayName || company?.legalName || "Company"} access active`
        : "Your favorite picks",
    },
  ];

  const upcomingBookings = useMemo(() => {
    return [...normalizedBookings]
      .filter((b) => getBookingState(b) === "upcoming")
      .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime))
      .slice(0, 5);
  }, [normalizedBookings]);

  const nextAccessBooking = useMemo(() => {
    return (
      [...normalizedBookings]
        .filter((booking) => booking?.access?.status === "active")
        .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime))[0] ||
      null
    );
  }, [normalizedBookings]);

  const completedBookings = useMemo(() => {
    return [...normalizedBookings]
      .filter((b) => getBookingState(b) === "completed")
      .sort(
        (a, b) =>
          new Date(b.endDateTime || b.updatedAt) - new Date(a.endDateTime || a.updatedAt)
      )
      .slice(0, 4);
  }, [normalizedBookings]);

  const cancelledBookings = useMemo(() => {
    return [...normalizedBookings]
      .filter((b) => getBookingState(b) === "cancelled")
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
      )
      .slice(0, 3);
  }, [normalizedBookings]);

  const handleCancel = async (bookingId) => {
    const ok = window.confirm("Are you sure you want to cancel this booking?");
    if (!ok) return;

    try {
      setCancellingId(bookingId);
      await cancelMyBooking(bookingId, "User cancelled from dashboard");
      await fetchBookings();
    } catch (error) {
      console.error("Cancel booking failed:", error);
      alert("Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  const displayName = getDisplayName(profile);
  const initials = getInitials(profile);
  const avatarUrl = profile?.profileImage?.url || "";
  const contactLabel = getContactLabel(profile);

  return (
    <div className="mx-auto max-w-8xl space-y-8 pb-10 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 px-6 py-10 sm:px-12 sm:py-8"
      >
        <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
              Workspace Overview
            </span>
            <h2 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
                {profileLoading ? "..." : displayName}
              </span>{" "}
              👋
            </h2>
            <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-slate-400 sm:text-base">
              Here is your real-time booking data. Track your active hours, manage upcoming check-ins, and review your workspace history.
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-center">
            <div className="relative h-28 w-28 rounded-full border-[6px] border-slate-800 bg-slate-700 p-1 shadow-2xl">
              <div className="absolute inset-0 rounded-full border border-slate-600/50" />
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 text-3xl font-black text-white shadow-inner">
                {profileLoading ? (
                  <RefreshCcw className="h-6 w-6 animate-spin" />
                ) : avatarUrl ? (
                  <img src={avatarUrl} alt={`${displayName} profile`} className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute right-0 top-0 h-full w-full overflow-hidden">
          <div className="absolute -right-24 -top-48 h-[500px] w-[500px] rounded-full bg-indigo-600/30 blur-[100px]" />
          <div className="absolute -bottom-48 right-1/4 h-[400px] w-[400px] rounded-full bg-cyan-500/20 blur-[80px]" />
        </div>
      </motion.div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <ProfileSummaryCard
          profile={profile}
          googleConnected={googleConnected}
          googleDisconnecting={googleDisconnecting}
          outlookConnected={outlookConnected}
          outlookDisconnecting={outlookDisconnecting}
          outlookSyncing={outlookSyncing}
          onDisconnectGoogle={handleDisconnectGoogle}
          onConnectOutlook={handleConnectOutlook}
          onDisconnectOutlook={handleDisconnectOutlook}
          onSyncOutlook={handleSyncOutlook}
        />

        <div className="rounded-[2rem] border border-slate-200/60 bg-white p-6 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-widest text-slate-400">
            Quick Search
          </p>
          <div className="relative mt-4">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking, city, item, status..."
              className="w-full rounded-[1.5rem] border-0 bg-slate-50 py-4 pl-12 pr-4 text-sm font-medium text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200/80 outline-none transition-all focus:ring-2 focus:ring-inset focus:ring-indigo-600"
            />
          </div>
          <button
            onClick={fetchAll}
            disabled={loading || profileLoading}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[1.5rem] bg-slate-900 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCcw
              className={`h-4 w-4 ${loading || profileLoading ? "animate-spin" : ""}`}
            />
            Sync Data
          </button>
        </div>
      </div>

      {isEmployee ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] border border-emerald-200/70 bg-[linear-gradient(135deg,rgba(240,253,250,0.95)_0%,rgba(255,251,235,0.95)_100%)] p-6 shadow-sm"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700">
                Employee Workspace
              </p>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
                {company?.displayName || company?.legalName || "Assigned company workspace"}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Track your assigned workspace usage, active reservations, and company-linked booking activity from one place.
              </p>
            </div>
            {workspaceHome ? (
              <Link
                href={workspaceHome}
                className="inline-flex items-center justify-center rounded-[1.4rem] bg-slate-900 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                Open Workspace
              </Link>
            ) : null}
          </div>
        </motion.div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((item, idx) => (
          <StatCard key={item.title} item={item} index={idx} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <AccessSpaceCard booking={nextAccessBooking} />
      </motion.div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-[2.5rem] border border-slate-200/60 bg-[#F8FAFC] p-6 shadow-sm sm:p-8 xl:col-span-2">
          <SectionTitle
            title="Upcoming Bookings"
            action="Refresh"
            onAction={fetchAll}
          />
          <div className="mt-6 space-y-4">
            {loading ? (
              <>
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-36 w-full" />
              </>
            ) : upcomingBookings.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {upcomingBookings.map((item) => (
                  <BookingRow
                    key={item._id}
                    item={item}
                    onCancel={handleCancel}
                    isCancelling={cancellingId === item._id}
                  />
                ))}
              </AnimatePresence>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/50 py-16 text-center backdrop-blur-sm">
                <div className="mb-4 rounded-full bg-slate-100 p-4">
                  <Inbox className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-base font-bold text-slate-900">
                  No upcoming bookings
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Your future reservations will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-[2.5rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
          <SectionTitle title="Saved Spaces" />
          <div className="mt-2 flex-1 space-y-3">
            {savedSpaces.map((item) => (
              <SavedCard key={item.name} item={item} />
            ))}
          </div>
          <button className="mt-6 group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-50 py-4 text-sm font-bold text-indigo-600 transition-all hover:bg-indigo-600 hover:text-white">
            Explore More Spaces{" "}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2.5rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
          <SectionTitle title="Completed Bookings" action="View History" />
          <div className="mt-6 space-y-3">
            {loading ? (
              <Skeleton className="h-28 w-full" />
            ) : completedBookings.length > 0 ? (
              completedBookings.map((item) => (
                <div
                  key={item._id}
                  className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition-all hover:border-slate-200 hover:bg-white hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                      {item?.space?.name || "Workspace"}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <CalendarDays className="h-3 w-3" />
                      {formatDateTime(item?.startDateTime)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-3 sm:border-0 sm:pt-0 sm:text-right">
                    <p className="rounded-md bg-indigo-50 px-2 py-1 text-sm font-black text-slate-900 sm:bg-transparent sm:p-0">
                      {getDurationHours(item).toFixed(1)} hrs
                    </p>
                    <p className="mt-0 text-xs font-bold text-slate-400 sm:mt-1">
                      ₹{item?.priceBreakdown?.totalAmount ?? 0}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center text-sm font-medium text-slate-500">
                There are no completed bookings yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[2.5rem] border border-slate-200/60 bg-white p-6 shadow-sm sm:p-8">
          <SectionTitle title="Cancelled Bookings" action="View All" />
          <div className="mt-6 space-y-3">
            {loading ? (
              <Skeleton className="h-28 w-full" />
            ) : cancelledBookings.length > 0 ? (
              cancelledBookings.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50/30 p-4 transition-all hover:bg-rose-50 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {item?.space?.name || "Workspace"}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Cancelled on{" "}
                      {formatDate(item?.cancellation?.cancelledAt || item?.updatedAt)}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <span className="inline-flex items-center justify-center rounded-lg bg-rose-100 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-rose-700">
                      Cancelled
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center text-sm font-medium text-slate-500">
                No cancelled bookings found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
