"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  AtSign,
  Globe2,
  Loader2,
  Mail,
  Phone,
  Save,
  Sparkles,
  UserRound,
} from "lucide-react";
import { getUserProfile, updateUserProfile } from "../../../../lib/api";
import { getUsernameError, normalizeUsername } from "../../../../lib/auth";
import { useAuth } from "../../../../context/AuthContext";
import VerifyModal from "../components/VerifyModal";

function FieldShell({ icon: Icon, label, description, children }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-sm font-black text-slate-800">
        <Icon className="h-4 w-4 text-indigo-600" />
        {label}
      </span>
      {children}
      {description ? <span className="mt-2 block text-xs leading-relaxed text-slate-500">{description}</span> : null}
    </label>
  );
}

const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

export default function EditProfilePage() {
  const router = useRouter();
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    bio: "",
    website: "",
    email: "",
    phoneNumber: "",
  });
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyType, setVerifyType] = useState(null);
  const [initialIdentifier, setInitialIdentifier] = useState("");

  const syncForm = (data) => {
    setProfile(data);
    setForm({
      username: data?.username || "",
      displayName: data?.displayName || "",
      bio: data?.bio || "",
      website: data?.website || "",
      email: data?.pendingEmail || data?.email || "",
      phoneNumber: data?.pendingPhone || data?.phoneNumber || "",
    });
    updateUser?.(data);
  };

  const loadProfile = async () => {
    setLoading(true);
    try {
      syncForm(await getUserProfile());
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError?.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openVerifyFor = (type, identifier) => {
    setVerifyType(type);
    setInitialIdentifier(identifier || "");
    setVerifyOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const usernameError = getUsernameError(form.username);
    if (usernameError) {
      setError(usernameError);
      return;
    }

    setSaving(true);
    try {
      const response = await updateUserProfile({
        ...form,
        username: normalizeUsername(form.username),
      });
      const updated = response.data?.data;
      if (updated) syncForm(updated);

      if (response.status === 202) {
        setNotice(response.data?.message || "Verify your pending contact update.");
        openVerifyFor(
          response.data?.pendingType,
          response.data?.pendingIdentifier,
        );
        return;
      }

      router.push("/dashboard/profile");
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 px-6 py-8 text-white shadow-xl sm:px-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative z-10">
          <Link href="/dashboard/profile" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-200 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to profile
          </Link>
          <div className="mt-7 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-indigo-200 ring-1 ring-white/15">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-300">Account settings</p>
              <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Shape your profile</h1>
            </div>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-400">
            Keep your workspace identity polished. Contact changes require a quick OTP verification, while the rest save instantly.
          </p>
        </div>
      </section>

      {error || notice ? (
        <div className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {error || notice}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_0.78fr]">
        <section className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-sm sm:p-7">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-600">Public profile</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Personal details</h2>
          </div>

          <div className="mt-6 space-y-5">
            <FieldShell
              icon={AtSign}
              label="Username"
              description="Required and unique. Use 3-20 lowercase letters, numbers, periods, or underscores. No spaces."
            >
              <input
                required
                minLength={3}
                maxLength={20}
                value={form.username}
                onChange={(event) => setField("username", normalizeUsername(event.target.value))}
                className={inputClass}
                placeholder="alex.johnson"
                autoComplete="username"
                spellCheck="false"
                autoCapitalize="none"
              />
            </FieldShell>

            <FieldShell icon={UserRound} label="Display name" description="This can be your full name or the name teammates recognize.">
              <input
                maxLength={70}
                value={form.displayName}
                onChange={(event) => setField("displayName", event.target.value)}
                className={inputClass}
                placeholder="Alex Johnson"
              />
            </FieldShell>

            <FieldShell icon={Sparkles} label="Short bio" description={`${form.bio.length}/240 characters`}>
              <textarea
                maxLength={240}
                value={form.bio}
                onChange={(event) => setField("bio", event.target.value)}
                className={`${inputClass} min-h-28 resize-y`}
                placeholder="A little about how you use your workspace..."
              />
            </FieldShell>

            <FieldShell icon={Globe2} label="Website" description="Optional. Include https:// so your link works correctly.">
              <input
                type="url"
                value={form.website}
                onChange={(event) => setField("website", event.target.value)}
                className={inputClass}
                placeholder="https://example.com"
              />
            </FieldShell>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-sm sm:p-7">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-600">Secure contacts</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Login details</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Update one contact at a time. We will verify a new email or phone before replacing the current one.</p>
          </div>

          <div className="mt-6 space-y-5">
            <FieldShell icon={Mail} label="Email address">
              <input
                type="email"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                className={inputClass}
                placeholder="you@example.com"
              />
            </FieldShell>

            <FieldShell icon={Phone} label="Phone number">
              <input
                value={form.phoneNumber}
                onChange={(event) => setField("phoneNumber", event.target.value)}
                className={inputClass}
                placeholder="+911234567890"
              />
            </FieldShell>

            {profile?.pendingEmail ? (
              <button
                type="button"
                onClick={() => openVerifyFor("email", profile.pendingEmail)}
                className="w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm font-bold text-amber-700"
              >
                Verify pending email: {profile.pendingEmail}
              </button>
            ) : null}
            {profile?.pendingPhone ? (
              <button
                type="button"
                onClick={() => openVerifyFor("phone", profile.pendingPhone)}
                className="w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm font-bold text-amber-700"
              >
                Verify pending phone: {profile.pendingPhone}
              </button>
            ) : null}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-black text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "Saving..." : "Save changes"}
            </button>
            <Link href="/dashboard/profile" className="inline-flex items-center justify-center rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50">
              Cancel
            </Link>
          </div>
        </section>
      </form>

      <VerifyModal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        type={verifyType}
        initialIdentifier={initialIdentifier}
        username={form.username}
        onSuccess={() => {
          setVerifyOpen(false);
          loadProfile();
        }}
      />
    </div>
  );
}
