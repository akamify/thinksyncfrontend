"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Bookmark,
  User,
  Bell,
  Search,
  Menu,
  X,
  Loader2,
  ArrowLeft,
  BadgeCheck,
} from "lucide-react";
import { getUserProfile } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { redirectToLoginWithIntent } from "../../lib/auth";
import PendingReviewPrompt from "../../components/PendingReviewPrompt";

const navItems = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "plans", label: "Membership Plans", href: "/dashboard/plans", icon: BadgeCheck },
  { key: "plan-reservations", label: "Plan Reservations", href: "/dashboard/plan-reservations", icon: CalendarDays },
  { key: "bookings", label: "My Bookings", href: "/dashboard/bookings", icon: CalendarDays },
  { key: "saved", label: "Saved Spaces", href: "/dashboard/saved-spaces", icon: Bookmark },
  { key: "payments", label: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { key: "profile", label: "Profile", href: "/dashboard/profile", icon: User },
];

function safeTrim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function getDisplayName(profile, fallback = "User") {
  const username = safeTrim(profile?.username);
  const name = safeTrim(profile?.name);
  const email = safeTrim(profile?.email);
  const phone = safeTrim(
    profile?.phone || profile?.mobile || profile?.phoneNumber || profile?.mobileNumber
  );

  if (username) return username;
  if (name) return name;
  if (email) return email.split("@")[0];
  if (phone) return phone;
  return fallback;
}

function getContactLabel(profile) {
  const email = safeTrim(profile?.email);
  const phone = safeTrim(
    profile?.phone || profile?.mobile || profile?.phoneNumber || profile?.mobileNumber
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

function getVerificationLabel(profile) {
  if (profile?.emailVerified) return "Email verified";
  if (profile?.phoneVerified) return "Phone verified";
  return "Not verified";
}

function getVerificationTone(profile) {
  if (profile?.emailVerified || profile?.phoneVerified) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
  return "bg-amber-50 text-amber-700 ring-amber-200";
}

function SidebarNav({ pathname, onNavigate }) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-4 lg:px-4">
      <div className="space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname?.startsWith(item.href));

          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={onNavigate}
              className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all duration-300 ${
                active
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                  active ? "scale-110" : "group-hover:scale-110"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default function DashboardLayout({ children, user: initialUser = null }) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout, isEmployee, workspaceHome, company, user, loading: authLoading } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profile, setProfile] = useState(initialUser);
  const [profileLoading, setProfileLoading] = useState(true);

  const closeMobile = () => setMobileMenuOpen(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      redirectToLoginWithIntent(router);
    }
  }, [authLoading, router, user?._id]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        const user = await getUserProfile();
        setProfile(user);
      } catch (error) {
        console.error("getUserProfile failed:", error);
      } finally {
        setProfileLoading(false);
      }
    };

    loadProfile();
  }, [initialUser]);

  const handleLogout = () => {
    logout?.();
    router.replace("/login");
  };

  const resolvedUser = useMemo(() => {
    const current = profile || initialUser;
    return {
      name: getDisplayName(current),
      contact: getContactLabel(current),
      initials: getInitials(current),
      avatarUrl: current?.profileImage?.url || "",
      verification: getVerificationLabel(current),
      verificationTone: getVerificationTone(current),
      role: current?.role || "user",
    };
  }, [profile, initialUser]);

  useEffect(() => {
    const mainRef = document.getElementById("main-scroll-area");
    if (!mainRef) return;

    const handleScroll = (e) => setScrolled(e.target.scrollTop > 20);
    mainRef.addEventListener("scroll", handleScroll);

    return () => {
      mainRef.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-[#F8FAFC] font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <div className="grid h-screen lg:grid-cols-[280px_1fr]">
        <aside className="relative z-30 hidden h-screen overflow-hidden border-r border-slate-200/60 bg-white lg:flex lg:flex-col">
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-100 p-5 lg:p-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="mb-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/30">
                  <LayoutDashboard className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-black tracking-tight text-slate-900">
                    WorkSpace
                  </h1>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Dashboard
                  </p>
                </div>
              </div>

              {isEmployee && workspaceHome ? (
                <Link
                  href={workspaceHome}
                  className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <span>{company?.displayName || "Workspace"}</span>
                  <span>Open</span>
                </Link>
              ) : null}
            </div>

            <SidebarNav pathname={pathname} onNavigate={closeMobile} />

            <div className="mt-auto border-t border-slate-100 p-4 lg:p-5">
              <button
                type="button"
                onClick={handleLogout}
                className="group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold text-slate-500 transition-all hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-x-1" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="relative flex h-screen min-w-0 flex-col overflow-hidden">
          <header
            className={`sticky top-0 z-20 transition-all duration-300 ${
              scrolled
                ? "border-b border-slate-200/50 bg-white/80 shadow-sm backdrop-blur-xl"
                : "border-b border-transparent bg-transparent"
            }`}
          >
            <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl p-2.5 text-slate-600 transition-all hover:bg-white hover:shadow-sm lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </button>

              <div className="relative hidden max-w-2xl flex-1 group sm:block">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-600" />
                <input
                  type="text"
                  placeholder="Quick search bookings..."
                  className="w-full rounded-2xl border-0 bg-white py-2.5 pl-11 pr-4 text-sm shadow-sm ring-1 ring-inset ring-slate-200/60 outline-none transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                />
              </div>

              <div className="flex-1 sm:hidden" />

              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  type="button"
                  className="relative rounded-full p-2.5 text-slate-500 transition-all hover:bg-white hover:text-indigo-600 hover:shadow-sm"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                </button>

                <div className="flex items-center gap-3 pl-2 sm:border-l sm:border-slate-200 sm:pl-4">
                  <div className="hidden text-right sm:block">
                    {profileLoading ? (
                      <div className="space-y-2">
                        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-bold leading-none text-slate-900">
                          {resolvedUser.name}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {resolvedUser.contact}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white shadow-md ring-2 ring-white transition-transform hover:scale-105">
                    {profileLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : resolvedUser.avatarUrl ? (
                      <img
                        src={resolvedUser.avatarUrl}
                        alt={`${resolvedUser.name} profile`}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      resolvedUser.initials
                    )}
                  </div>
                </div>
              </div>
            </div>
          </header>

          <section
            id="main-scroll-area"
            className="min-h-0 flex-1 overflow-y-auto px-4 py-6 scroll-smooth sm:px-6 lg:px-8 lg:py-8"
          >
            {children}
          </section>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={closeMobile}
          />

          <aside className="absolute bottom-0 left-0 top-0 w-[85%] max-w-sm bg-white shadow-2xl transition-transform animate-in slide-in-from-left">
            <div className="flex h-full flex-col overflow-hidden">
              <div className="border-b border-slate-100 p-5">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="mb-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <LayoutDashboard className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-slate-900">
                      WorkSpace
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Dashboard
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto py-4">
                <SidebarNav pathname={pathname} onNavigate={closeMobile} />
              </div>

              <div className="mt-auto border-t border-slate-100 bg-slate-50 p-4">
                <div className="mb-4 flex items-center gap-3 px-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white shadow-md">
                    {profileLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : resolvedUser.avatarUrl ? (
                      <img
                        src={resolvedUser.avatarUrl}
                        alt={`${resolvedUser.name} profile`}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      resolvedUser.initials
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {profileLoading ? (
                      <>
                        <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
                        <div className="mt-2 h-3 w-36 animate-pulse rounded bg-slate-200" />
                      </>
                    ) : (
                      <>
                        <p className="truncate text-sm font-bold text-slate-900">
                          {resolvedUser.name}
                        </p>
                        <p className="truncate text-xs font-medium text-slate-500">
                          {resolvedUser.contact}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-600 shadow-sm transition hover:border-rose-100 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
      <PendingReviewPrompt enabled={pathname === "/dashboard" || pathname === "/dashboard/bookings"} />
    </div>
  );
}
