// app/profile/edit/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getUserProfile, updateUserProfile } from "../../../../lib/api";
import VerifyModal from "../components/VerifyModal"; // path adjust

export default function EditProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // form state
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [displayName, setDisplayName] = useState("");

  // verify modal
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyType, setVerifyType] = useState(null);
  const [initialIdentifier, setInitialIdentifier] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const data = await getUserProfile();
        if (!mounted) return;
        setProfile(data);
        setUsername(data.username || "");
        setEmail(data.email || "");
        setPhoneNumber(data.phoneNumber || "");
        setDisplayName(data.displayName || "");
      } catch (err) {
        console.error(err);
        setError(err?.response?.data?.message || err?.message || "Failed to load profile");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => (mounted = false);
  }, []);

  const openVerifyFor = (type, identifier) => {
    setVerifyType(type);
    setInitialIdentifier(identifier);
    setVerifyOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      // Call backend; updateUserProfile returns full axios response
      const payload = { username, displayName, email, phoneNumber };
      const res = await updateUserProfile(payload);

      // If server responded 202 -> pending verification required
      if (res.status === 202) {
        const pendingId = res.data?.pendingIdentifier || email || phoneNumber;
        const isEmail = String(pendingId || "").includes("@");
        openVerifyFor(isEmail ? "email" : "phone", pendingId);
      } else {
        // successful update
        const updated = res.data?.data || res.data;
        setProfile(updated);
        // navigate back to profile read page
        router.push("/dashboard/profile");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center">Loading…</div>;

  return (
    <div className="min-h-[70vh] py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold">Edit Profile</h1>
          <Link href="/dashboard/profile" className="text-sm text-primary hover:underline">Back to profile</Link>
        </div>

        {error && <div className="text-red-600 mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <div className="text-sm text-slate-600 mb-1">Username</div>
            <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </label>

          <label className="block">
            <div className="text-sm text-slate-600 mb-1">Display name</div>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </label>

          <label className="block">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-slate-600">Email</span>
              {profile.email && (
                <span className="text-xs text-slate-500">{profile.emailVerified ? "Verified" : "Not verified"}</span>
              )}
            </div>
            <div className="flex gap-2">
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 px-3 py-2 border rounded" />
              {email && email !== profile.email && (
                <button type="button" onClick={() => openVerifyFor("email", email)} className="px-3 py-2 bg-orange-500 text-white rounded">
                  Verify
                </button>
              )}
            </div>
          </label>

          <label className="block">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-slate-600">Phone</span>
              {profile.phoneNumber && (
                <span className="text-xs text-slate-500">{profile.phoneVerified ? "Verified" : "Not verified"}</span>
              )}
            </div>
            <div className="flex gap-2">
              <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="flex-1 px-3 py-2 border rounded" />
              {phoneNumber && phoneNumber !== profile.phoneNumber && (
                <button type="button" onClick={() => openVerifyFor("phone", phoneNumber)} className="px-3 py-2 bg-orange-500 text-white rounded">
                  Verify
                </button>
              )}
            </div>
          </label>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-white rounded disabled:opacity-60">
              {saving ? "Saving…" : "Save changes"}
            </button>
            <Link href="/dashboard/profile" className="px-4 py-2 border rounded">Cancel</Link>
          </div>
        </form>
      </div>

      <VerifyModal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        type={verifyType}
        initialIdentifier={initialIdentifier}
        onSuccess={() => {
          setVerifyOpen(false);
          // refresh profile after successful confirm
          getUserProfile().then((d) => setProfile(d)).catch(() => {});
        }}
      />
    </div>
  );
}