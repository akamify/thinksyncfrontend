"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Camera,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Loader2,
  LogOut,
  Mail,
  MapPinCheck,
  Pencil,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  getUserProfile,
  removeUserProfileImage,
  uploadUserProfileImage,
} from "../../../lib/api";
import VerifyModal from "./components/VerifyModal";
import { useAuth } from "../../../context/AuthContext";

function formatDate(value) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getInitials(profile = {}) {
  const value = profile.displayName || profile.username || "User";
  return String(value)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function StatusPill({ verified, pending = false }) {
  const classes = verified
    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
    : pending
      ? "bg-amber-50 text-amber-700 ring-amber-200"
      : "bg-slate-50 text-slate-600 ring-slate-200";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${classes}`}>
      {verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
      {verified ? "Verified" : pending ? "Pending" : "Not verified"}
    </span>
  );
}

function ContactCard({ icon: Icon, label, value, verified, pending, onVerify }) {
  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon className="h-5 w-5" />
        </div>
        <StatusPill verified={verified} pending={Boolean(pending)} />
      </div>
      <p className="mt-5 text-xs font-black uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className="mt-1 truncate text-sm font-bold text-slate-900">{value || "Not added yet"}</p>
      {!verified ? (
        <button
          type="button"
          onClick={onVerify}
          className="mt-4 text-sm font-bold text-indigo-600 transition hover:text-indigo-800"
        >
          {pending ? "Verify pending update" : `Verify ${label.toLowerCase()}`}
        </button>
      ) : null}
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-3.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "Not added yet"}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const { logout, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageBusy, setImageBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyType, setVerifyType] = useState(null);
  const [initialIdentifier, setInitialIdentifier] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getUserProfile();
      setProfile(data);
      updateUser?.(data);
    } catch (requestError) {
      if (requestError?.response?.status === 401) {
        router.replace("/login");
        return;
      }
      setError(requestError?.response?.data?.message || requestError?.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const openVerify = (type) => {
    setVerifyType(type);
    setInitialIdentifier(
      type === "email"
        ? profile?.pendingEmail || profile?.email || ""
        : profile?.pendingPhone || profile?.phoneNumber || "",
    );
    setVerifyOpen(true);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must be 5 MB or smaller.");
      return;
    }

    setImageBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await uploadUserProfileImage(file);
      setProfile(updated);
      updateUser?.(updated);
      setNotice("Profile photo updated.");
    } catch (uploadError) {
      setError(uploadError?.response?.data?.message || uploadError?.message || "Image upload failed.");
    } finally {
      setImageBusy(false);
    }
  };

  const handleImageRemove = async () => {
    setImageBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await removeUserProfileImage();
      setProfile(updated);
      updateUser?.(updated);
      setNotice("Profile photo removed.");
    } catch (removeError) {
      setError(removeError?.response?.data?.message || removeError?.message || "Image removal failed.");
    } finally {
      setImageBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm">
        <p className="font-semibold text-rose-600">{error || "Profile not found."}</p>
        <Link href="/login" className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          Return to login
        </Link>
      </div>
    );
  }

  const avatarUrl = profile.profileImage?.url || "";
  const kycStatus = profile.kyc?.status || "not_submitted";
  const completedItems = [
    profile.username,
    avatarUrl,
    profile.email || profile.phoneNumber,
    profile.displayName,
    profile.bio,
  ].filter(Boolean).length;
  const completion = Math.round((completedItems / 5) * 100);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 px-6 py-8 text-white shadow-xl sm:px-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="relative w-fit">
              <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-[2rem] border-4 border-white/15 bg-gradient-to-br from-indigo-500 to-cyan-400 text-3xl font-black shadow-2xl">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={`${profile.username} profile`} className="h-full w-full object-cover" />
                ) : (
                  getInitials(profile)
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={imageBusy}
                className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-900 shadow-lg transition hover:scale-105 disabled:opacity-60"
                aria-label="Upload profile photo"
              >
                {imageBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>

            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-indigo-400/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">
                <Sparkles className="h-3.5 w-3.5" />
                Member profile
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
                {profile.displayName || profile.username}
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-300">@{profile.username}</p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
                {profile.bio || "Add a short bio so your workspace profile feels more personal and complete."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {avatarUrl ? (
              <button
                type="button"
                onClick={handleImageRemove}
                disabled={imageBusy}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                Remove photo
              </button>
            ) : null}
            <Link
              href="/dashboard/profile/edit"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-900 transition hover:bg-indigo-50"
            >
              <Pencil className="h-4 w-4" />
              Edit profile
            </Link>
          </div>
        </div>
      </section>

      {error || notice ? (
        <div className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {error || notice}
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-600">Account security</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Verified contact details</h2>
              </div>
              <ShieldCheck className="h-7 w-7 text-indigo-600" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <ContactCard
                icon={Mail}
                label="Email"
                value={profile.pendingEmail || profile.email}
                verified={profile.emailVerified && !profile.pendingEmail}
                pending={profile.pendingEmail}
                onVerify={() => openVerify("email")}
              />
              <ContactCard
                icon={Phone}
                label="Phone"
                value={profile.pendingPhone || profile.phoneNumber}
                verified={profile.phoneVerified && !profile.pendingPhone}
                pending={profile.pendingPhone}
                onVerify={() => openVerify("phone")}
              />
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-600">Profile details</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Your workspace identity</h2>
              </div>
              <UserRound className="h-7 w-7 text-indigo-600" />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <DetailRow icon={UserRound} label="Username" value={`@${profile.username}`} />
              <DetailRow icon={BriefcaseBusiness} label="Role" value={profile.role} />
              <DetailRow icon={Globe2} label="Website" value={profile.website} />
              <DetailRow icon={BadgeCheck} label="Member since" value={formatDate(profile.createdAt)} />
            </div>
            {profile.website ? (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
              >
                Visit your website
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-600">Profile strength</p>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-black text-slate-900">{completion}%</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Complete your profile to make it feel like yours.</p>
              </div>
              <Sparkles className="h-8 w-8 text-amber-500" />
            </div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-400 transition-all" style={{ width: `${completion}%` }} />
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-600">KYC status</p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Booking readiness</h2>
              </div>
              <MapPinCheck className="h-7 w-7 text-indigo-600" />
            </div>
            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-bold capitalize text-slate-800">{kycStatus.replaceAll("_", " ")}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider ${kycStatus === "approved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {kycStatus}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                {kycStatus === "approved"
                  ? "Your account is ready for smooth workspace bookings and access."
                  : "Finish KYC to keep bookings and workspace access moving without interruptions."}
              </p>
            </div>
            {kycStatus !== "approved" ? (
              <Link href="/user-kyc" className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                Continue KYC
              </Link>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => {
              logout?.();
              router.replace("/login");
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </section>

      <VerifyModal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        type={verifyType}
        initialIdentifier={initialIdentifier}
        username={profile.username}
        onSuccess={() => {
          setVerifyOpen(false);
          loadProfile();
        }}
      />
    </div>
  );
}
