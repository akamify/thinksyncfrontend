"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Icon from "@/components/ui/AppIcon";
import MobileMenu from "./MobileMenu";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const loginRef = useRef(null);

  const { role, status, loading } = useAuth();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (loginRef.current && !loginRef.current.contains(e.target)) {
        setIsLoginOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navigationItems = [
    { label: "Home", href: "/landing-page", icon: "HomeIcon" },
    { label: "Browse", href: "/listings-grid", icon: "BuildingOfficeIcon" },
    { label: "Pricing", href: "/pricing-plans", icon: "CurrencyRupeeIcon" },
    { label: "Offers", href: "/offers-and-coupons", icon: "TagIcon" },
    { label: "Contact", href: "/contact-form", icon: "EnvelopeIcon" },
  ];

  const isActive = (href) => pathname === href;

  // Primary CTA (single source of truth — no duplicates)
  const getCtaConfig = () => {
    if (loading) return { text: "Loading...", href: "#" };
    if (!role) return { text: "List Space", href: "/admin-registration" };
    if (role === "pending_admin" || status === "pending") return { text: "Complete KYC", href: "/kyc" };
    if (role === "admin" || role === "super_admin") return { text: "Go Admin", href: "/admin" };
    return { text: "First booking Offers", href: "/offers" };
  };
  const cta = getCtaConfig();

  // Login / Account label (NOT the CTA, so no duplication)
  const getLoginText = () => {
    if (!role) return "Login";
    if (role === "admin" || role === "super_admin") return "Admin";
    return "Profile"; // includes pending_admin and normal users
  };
  const getLoginHref = () => {
    if (!role) return "/login";
    if (role === "admin" || role === "super_admin") return "/admin";
    return "/profile";
  };
  const loginText = getLoginText();
  const loginHref = getLoginHref();

  const handleLogout = () => {
    try {
      localStorage.removeItem("accessToken");
    } catch (e) {
      // ignore
    }
    router.replace("/landing-page");
  };

  // Dropdown: role-specific but intentionally DOES NOT repeat the CTA
  const renderDropdown = () => {
    if (!role) {
      return (
        <div className="grid gap-1">
          <DropdownItem href="/signup" icon="UserPlusIcon" label="Create Account" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <DropdownItem href="/our-spaces" icon="BuildingOfficeIcon" label="Our Spaces" />
          <DropdownItem href="/book-space" icon="CalendarDaysIcon" label="Book a Visit" />
        </div>
      );
    }

    // pending admin -> do not repeat CTA here; show KYC status link instead
    if (role === "pending_admin" || status === "pending") {
      return (
        <div className="grid gap-1">
          <DropdownItem href="/kyc" icon="DocumentCheckIcon" label="KYC Status" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <DropdownItem href="/our-spaces" icon="BuildingOfficeIcon" label="Our Spaces" />
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-primary/5 rounded-xl">
            <Icon name="ArrowLeftOnRectangleIcon" size={18} /> Logout
          </button>
        </div>
      );
    }

    // Admin dropdown
    if (role === "admin" || role === "super_admin") {
      return (
        <div className="grid gap-1">
          <DropdownItem href="/admin" icon="Cog8ToothIcon" label="Admin Panel" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <DropdownItem href="/our-spaces" icon="BuildingOfficeIcon" label="Our Spaces" />
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-primary/5 rounded-xl">
            <Icon name="ArrowLeftOnRectangleIcon" size={18} /> Logout
          </button>
        </div>
      );
    }

    // Normal user dropdown
    return (
      <div className="grid gap-1">
        <DropdownItem href="/bookings" icon="CalendarDaysIcon" label="Bookings" />
        <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
        <DropdownItem href="/our-spaces" icon="BuildingOfficeIcon" label="Our Spaces" />
        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-primary/5 rounded-xl">
          <Icon name="ArrowLeftOnRectangleIcon" size={18} /> Logout
        </button>
      </div>
    );
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-500 ${
          isScrolled
            ? "py-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] border-b border-white/20"
            : "py-5 bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/landing-page" className="group flex items-center gap-2">
              <div className="relative overflow-hidden rounded-lg transition-transform duration-300 group-hover:scale-105">
                <Image
                  src="/thinkSyncLogo.png"
                  width={isScrolled ? 110 : 130}
                  height={40}
                  alt="Logo"
                  className="transition-all duration-300"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 p-1.5 bg-gray-100/50 dark:bg-white/5 rounded-full border border-gray-200/50 dark:border-white/10 backdrop-blur-md">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                    isActive(item.href)
                      ? "bg-white dark:bg-primary text-primary dark:text-white shadow-sm scale-105"
                      : "text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-white hover:bg-white/50"
                  }`}
                >
                  <Icon name={item.icon} size={16} />
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <button className="hidden md:flex p-2.5 rounded-full text-slate-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                <Icon name="MagnifyingGlassIcon" size={20} />
              </button>

              {/* Account Button with Dropdown */}
              <div
                ref={loginRef}
                className="relative hidden md:block"
                onMouseEnter={() => setIsLoginOpen(true)}
                onMouseLeave={() => setIsLoginOpen(false)}
              >
                <Link
                  href={loginHref}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 dark:border-white/10 font-semibold text-sm transition-all duration-300 hover:border-primary/50 hover:shadow-md active:scale-95 ${
                    isLoginOpen ? "bg-gray-50 dark:bg-white/5" : "bg-white dark:bg-slate-800"
                  }`}
                >
                  <Icon name="UserCircleIcon" size={18} className="text-primary" />
                  <span>{loginText}</span>

                  {/* Chevron only when user is logged in */}
                  {role && <Icon name="ChevronDownIcon" size={14} className={`transition-transform duration-300 ${isLoginOpen ? "rotate-180" : ""}`} />}
                </Link>

                {/* Dropdown (no CTA duplication) */}
                {isLoginOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-56 p-2 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-white/10 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                    {renderDropdown()}
                  </div>
                )}
              </div>

              {/* Primary CTA (single place) */}
              <Link
                href={cta.href}
                className="hidden sm:flex items-center px-6 py-2.5 bg-primary text-white rounded-full text-sm font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all active:scale-95"
              >
                {cta.text}
              </Link>

              {/* Mobile Toggle */}
              <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors">
                <Icon name="Bars3Icon" size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer */}
      <div className="h-20" />

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} navigationItems={navigationItems} currentPath={pathname} />
    </>
  );
};

// Dropdown item helper
const DropdownItem = ({ href, icon, label }) => (
  <Link href={href} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-primary/5 hover:text-primary rounded-xl transition-all">
    <Icon name={icon} size={18} />
    {label}
  </Link>
);

export default Header;