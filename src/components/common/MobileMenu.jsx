"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/ui/AppIcon";
import { useAuth } from "@/context/AuthContext";
import { getAdminDestination, redirectTo } from "@/lib/auth";

const MobileMenu = ({ isOpen, onClose, navigationItems, currentPath }) => {
  const router = useRouter();

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const isActive = (href) => currentPath === href;
  const { role, status, loading, logout, user } = useAuth();
  const isLoggedIn = Boolean(role || user);

  // CTA in footer only; quick actions in body should NOT duplicate CTA
  const getCtaConfig = () => {
    if (loading) return { text: "Loading...", href: "#" };
    if (!role) return { text: "List Your Space", href: "/admin-registration" };
    if (role === "pending_admin" || status === "pending") return { text: "Complete KYC", href: "/kyc" };
    if (role === "admin" || role === "super_admin") return { text: "Go Admin", href: getAdminDestination() };
    return { text: "Bookings", href: "/dashboard/bookings" };
  };
  const cta = getCtaConfig();

  const handleLogout = () => {
    logout?.();
    onClose?.();
    router.replace("/");
  };

  return (
    <>
      {/* Backdrop */}
      <div aria-hidden={!isOpen} onClick={onClose} className={`fixed inset-0 z-[1100] bg-slate-900/40 backdrop-blur-sm transition-opacity duration-500 lg:hidden ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} />

      {/* Side Panel */}
      <div className={`fixed right-0 top-0 z-[1200] h-full w-[85vw] max-w-[380px] bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-500 ease-out lg:hidden ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex flex-col h-full">
          {/* Mobile Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/5">
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">Menu</span>
            <button onClick={onClose} aria-label="Close menu" className="p-2 rounded-full bg-gray-100 dark:bg-white/5 text-slate-500 hover:rotate-90 transition-all duration-300">
              <Icon name="XMarkIcon" size={22} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {navigationItems.map((item, idx) => (
              <Link
                key={item.href || idx}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-4 px-5 py-4 rounded-2xl text-base font-semibold transition-all duration-300 ${isActive(item.href) ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" : "text-slate-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-white/5"}`}
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                <Icon name={item.icon} size={22} />
                {item.label}
              </Link>
            ))}

            <div className="h-px bg-gray-100 dark:bg-white/5 my-4 mx-4" />

            {/* Quick Actions (no CTA repetition) */}
            <div className="grid gap-2 px-4">
              {!isLoggedIn && (
                <>
                  <Link href="/login" onClick={onClose} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    <Icon name="UserCircleIcon" size={22} /> Login
                  </Link>
                  <Link href="/signup" onClick={onClose} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    <Icon name="UserPlusIcon" size={22} /> Sign Up
                  </Link>
                </>
              )}

              {role === "pending_admin" && (
                <>
                  <Link href="/dashboard/profile" onClick={onClose} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    <Icon name="UserIcon" size={22} /> My Profile
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold text-left">
                    <Icon name="ArrowLeftOnRectangleIcon" size={22} /> Logout
                  </button>
                </>
              )}

              {(role === "admin" || role === "super_admin") && (
                <>
                  <button onClick={() => {
                    onClose?.();
                    redirectTo(getAdminDestination(), router);
                  }} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold text-left">
                    <Icon name="Cog8ToothIcon" size={22} /> Admin Panel
                  </button>
                  <Link href="/dashboard/profile" onClick={onClose} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    <Icon name="UserIcon" size={22} /> My Profile
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold text-left">
                    <Icon name="ArrowLeftOnRectangleIcon" size={22} /> Logout
                  </button>
                </>
              )}

              {role && role !== "pending_admin" && role !== "admin" && role !== "super_admin" && (
                <>
                  <Link href="/dashboard/profile" onClick={onClose} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    <Icon name="UserIcon" size={22} /> My Profile
                  </Link>
                  <Link href="/dashboard/bookings" onClick={onClose} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    <Icon name="CalendarDaysIcon" size={22} /> Bookings
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-4 px-5 py-4 text-slate-600 dark:text-slate-400 font-semibold text-left">
                    <Icon name="ArrowLeftOnRectangleIcon" size={22} /> Logout
                  </button>
                </>
              )}
            </div>
          </nav>

          {/* Mobile Footer CTA (single place for CTA) */}
          <div className="p-6 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-100 dark:border-white/5">
            <Link
              href={cta.href}
              onClick={(event) => {
                onClose?.();
                if (cta.href === getAdminDestination()) {
                  event.preventDefault();
                  redirectTo(cta.href, router);
                }
              }}
              className="flex items-center justify-center w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 active:scale-95 transition-transform"
            >
              {cta.text}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
