// app/profile/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "../../../components/ui/AppIcon";
import { getUserProfile } from "../../../lib/api";
import VerifyModal from "./components/VerifyModal"; // adjust path if needed
import { useAuth } from "../../../context/AuthContext";

export default function ProfilePage() {
  const router = useRouter();
  const { logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // modal state
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyType, setVerifyType] = useState(null); // "email" | "phone"
  const [initialIdentifier, setInitialIdentifier] = useState("");
  const [modalUsername, setModalUsername] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getUserProfile();
        if (!mounted) return;
        if (!data) {
          setError("Profile not found");
          return;
        }
        setProfile(data);
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401) {
          router.replace("/login");
          return;
        }
        setError(err?.response?.data?.message || err?.message || "Failed to load profile");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [router]);

  const refreshProfile = async () => {
    try {
      const data = await getUserProfile();
      setProfile(data);
    } catch (err) {
      console.error("refreshProfile error", err);
    }
  };

  // open modal and pass username to API so backend receives it
  const openVerify = (type) => {
    if (!profile) return;
    setVerifyType(type);
    setInitialIdentifier(type === "email" ? (profile.pendingEmail || profile.email || "") : (profile.pendingPhone || profile.phoneNumber || ""));
    setModalUsername(profile.username || "");
    setVerifyOpen(true);
  };

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center">Loading profile…</div>;
  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-xl w-full bg-white rounded-lg shadow p-6 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            <Link href="/login" className="px-4 py-2 bg-primary text-white rounded">Login</Link>
            <Link href="/" className="px-4 py-2 border rounded">Go Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    username,
    email,
    phoneNumber,
    role,
    phoneVerified,
    emailVerified,
    kyc,
    isActive,
    createdAt,
    updatedAt,
    pendingEmail,
    pendingPhone,
  } = profile;

  const fmtDate = (iso) => {
    if (!iso) return "-";
    try { return new Date(iso).toLocaleString(); } catch { return iso; }
  };

  const handleLogout = () => {
    logout?.();
    router.replace("/login");
  };

  return (
    <div className="min-h-[70vh] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">My Profile</h1>
          <div className="flex items-center gap-3">
            <Link href="/dashboard/profile/edit" className="px-4 py-2 border rounded-md hover:shadow-sm">Edit Profile</Link>
            <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-2xl font-bold text-slate-600">
                {(username && username.charAt(0).toUpperCase()) || <Icon name="UserCircleIcon" size={32} />}
              </div>
              <div>
                <h2 className="text-lg font-semibold">{username || "—"}</h2>
                <p className="text-sm text-slate-500">{email || phoneNumber || "—"}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Role</span>
                <span className="font-medium">{role}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Account active</span>
                <span>{isActive ? "Yes" : "No"}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500">Email verified</span>
                <div className="flex items-center gap-2">
                  <span>{emailVerified ? "Yes" : (pendingEmail ? "Pending" : "No")}</span>
                  {!emailVerified && (
                    <button
                      onClick={() => openVerify("email")}
                      className="px-3 py-1 rounded-md bg-orange-500 text-white text-sm"
                    >
                      {pendingEmail ? "Verify Pending Email" : "Verify Email"}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500">Phone verified</span>
                <div className="flex items-center gap-2">
                  <span>{phoneVerified ? "Yes" : (pendingPhone ? "Pending" : "No")}</span>
                  {!phoneVerified && (
                    <button
                      onClick={() => openVerify("phone")}
                      className="px-3 py-1 rounded-md bg-orange-500 text-white text-sm"
                    >
                      {pendingPhone ? "Verify Pending Phone" : "Verify Phone"}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Member since</span>
                <span>{fmtDate(createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
                <div>
                  <h3 className="text-md font-semibold">KYC Summary</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {kyc?.status === "approved"
                      ? "Your KYC is complete. You can book coworking space without interruption."
                      : "Complete your KYC to unlock bookings, space access, and full membership features."
                    }
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className={`text-sm font-semibold px-3 py-1 rounded-full ${
                      (kyc?.status === "approved" && "bg-green-100 text-green-700") ||
                      (kyc?.status === "pending" && "bg-yellow-100 text-yellow-800") ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {(kyc?.status || "not_submitted").toUpperCase()}
                  </div>
                  {kyc?.status !== "approved" ? (
                    <button
                      type="button"
                      onClick={() => router.push("/user-kyc")}
                      className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      {kyc?.status === "pending" ? "Continue KYC" : "Complete KYC"}
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
                <div>
                  <div className="mb-2"><strong>PAN</strong></div>
                  <div className="text-slate-600">
                    {kyc?.pan?.status ? (
                      <>
                        <div>Status: <span className="font-medium">{kyc.pan.status}</span></div>
                        {kyc.pan.data?.pan && <div>PAN: {kyc.pan.data.pan}</div>}
                        {kyc.pan.data?.registered_name && <div>Name: {kyc.pan.data.registered_name}</div>}
                      </>
                    ) : <div className="text-slate-500">Not provided</div>}
                  </div>
                </div>

                <div>
                  <div className="mb-2"><strong>Aadhaar</strong></div>
                  <div className="text-slate-600">
                    {kyc?.aadhaar?.url ? (
                      <>
                        <div>Uploaded: {kyc.aadhaar.uploadedAt ? fmtDate(kyc.aadhaar.uploadedAt) : "—"}</div>
                        <div>OCR verified: {kyc.aadhaar.ocr?.verified ? "Yes" : "No"}</div>
                      </>
                    ) : <div className="text-slate-500">Not provided</div>}
                  </div>
                </div>

                <div>
                  <div className="mb-2"><strong>Other</strong></div>
                  <div className="text-slate-600">
                    <div>Last reviewed: {kyc?.reviewedAt ? fmtDate(kyc.reviewedAt) : "—"}</div>
                    <div>Updated: {fmtDate(updatedAt)}</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <VerifyModal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        type={verifyType}
        initialIdentifier={initialIdentifier}
        username={modalUsername}
        onSuccess={() => {
          setVerifyOpen(false);
          refreshProfile();
        }}
      />
    </div>
  );
}
