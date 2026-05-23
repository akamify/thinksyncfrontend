"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Icon from "@/components/ui/AppIcon";
import MobileMenu from "./MobileMenu";
import { useAuth } from "@/context/AuthContext";
import { getAdminDestination, redirectTo } from "@/lib/auth";

const HOVER_CLOSE_DELAY = 180;

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const accountRef = useRef(null);
  const closeTimerRef = useRef(null);

  const { role, status, loading, logout, user } = useAuth();

  const isAdmin = role === "admin" || role === "super_admin";
  const isPendingAdmin = role === "pending_admin" || status === "pending";
  const isLoggedIn = Boolean(role || user);

  const navigationItems = [
    { label: "Home", href: "/", icon: "HomeIcon" },
    { label: "Browse", href: "/listings-grid", icon: "BuildingOfficeIcon" },
    { label: "Pricing", href: "/pricing-plans", icon: "CurrencyRupeeIcon" },
    { label: "Offers", href: "/offers-and-coupons", icon: "TagIcon" },
    { label: "Contact", href: "/contact-form", icon: "EnvelopeIcon" },
  ];

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openAccountMenu = useCallback(() => {
    clearCloseTimer();
    setIsAccountOpen(true);
  }, [clearCloseTimer]);

  const closeAccountMenu = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setIsAccountOpen(false);
    }, HOVER_CLOSE_DELAY);
  }, [clearCloseTimer]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setIsAccountOpen(false);
        clearCloseTimer();
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [clearCloseTimer]);

  useEffect(() => {
    setIsAccountOpen(false);
    setIsMobileMenuOpen(false);
    clearCloseTimer();
  }, [pathname, clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  const isActive = (href) => pathname === href;

  const getCtaConfig = () => {
    if (loading) return { text: "Loading...", href: "#", disabled: true };
    if (isAdmin) return { text: "Admin Panel", href: getAdminDestination() };
    if (isPendingAdmin) return { text: "Complete KYC", href: "/kyc" };
    return { text: "List Space", href: "/admin-registration" };
  };

  const cta = getCtaConfig();

  const getAccountLabel = () => {
    if (!isLoggedIn) return "Login";
    if (isAdmin) return "Admin Panel";
    return "Dashboard";
  };

  const handleLogout = () => {
    try {
      if (typeof logout === "function") {
        logout();
      } else {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    } catch (e) {
      // ignore storage issues
    }

    setIsAccountOpen(false);
    router.replace("/");
  };

  const handleAccountAction = () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    if (isAdmin) {
      redirectTo(getAdminDestination(), router);
      return;
    }

    if (isPendingAdmin) {
      router.push("/kyc");
      return;
    }

    setIsAccountOpen((prev) => !prev);
  };

  const renderDropdown = () => {
    if (!isLoggedIn) {
      return (
        <div className="grid gap-1">
          <DropdownItem href="/login" icon="ArrowRightOnRectangleIcon" label="Login" />
          <DropdownItem href="/signup" icon="UserPlusIcon" label="Create Account" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <DropdownItem href="/listings-grid" icon="BuildingOfficeIcon" label="Browse Spaces" />
          <DropdownItem href="/book-space" icon="CalendarDaysIcon" label="Book a Visit" />
          <DropdownItem href="/admin-registration" icon="BuildingOfficeIcon" label="List Space" />
        </div>  
      );
    }

    if (isPendingAdmin) {
      return (
        <div className="grid gap-1">
          <DropdownItem href="/kyc" icon="DocumentCheckIcon" label="KYC / Onboarding" />
          <DropdownItem href="/dashboard/profile" icon="UserCircleIcon" label="Profile" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <MenuButton onClick={handleLogout} icon="ArrowLeftOnRectangleIcon" label="Logout" />
        </div>
      );
    }

    if (isAdmin) {
      return (
        <div className="grid gap-1">
          <DropdownItem href={getAdminDestination()} icon="Cog8ToothIcon" label="Admin Panel" />
          <DropdownItem href="/dashboard" icon="HomeIcon" label="User Dashboard" />
          <DropdownItem href="/dashboard/profile" icon="UserCircleIcon" label="Profile" />
          <DropdownItem href="/dashboard/bookings" icon="CalendarDaysIcon" label="Bookings" />
          <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
          <MenuButton onClick={handleLogout} icon="ArrowLeftOnRectangleIcon" label="Logout" />
        </div>
      );
    }

    return (
      <div className="grid gap-1">
        <DropdownItem href="/dashboard" icon="HomeIcon" label="Dashboard" />
        <DropdownItem href="/dashboard/profile" icon="UserCircleIcon" label="My Profile" />
        <DropdownItem href="/dashboard/bookings" icon="CalendarDaysIcon" label="Bookings" />
        <div className="h-px bg-gray-100 dark:bg-white/5 my-1" />
        <MenuButton onClick={handleLogout} icon="ArrowLeftOnRectangleIcon" label="Logout" />
      </div>
    );
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-500 ${isScrolled
            ? "py-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] border-b border-white/20"
            : "py-5 bg-transparent"
          }`}
      >
        <div className="max-w-8xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-2">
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

            <nav className="hidden lg:flex items-center gap-1 p-1.5 bg-gray-100/50 dark:bg-white/5 rounded-full border border-gray-200/50 dark:border-white/10 backdrop-blur-md">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isActive(item.href)
                      ? "bg-white dark:bg-primary text-primary dark:text-white shadow-sm scale-105"
                      : "text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-white hover:bg-white/50"
                    }`}
                >
                  <Icon name={item.icon} size={16} />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <button className="hidden md:flex p-2.5 rounded-full text-slate-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                <Icon name="MagnifyingGlassIcon" size={20} />
              </button>

              <div
                ref={accountRef}
                className="relative hidden md:block"
                onMouseEnter={openAccountMenu}
                onMouseLeave={closeAccountMenu}
                onFocus={openAccountMenu}
                onBlur={(e) => {
                  if (!accountRef.current?.contains(e.relatedTarget)) {
                    closeAccountMenu();
                  }
                }}
              >
                <button
                  type="button"
                  onClick={handleAccountAction}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 dark:border-white/10 font-semibold text-sm transition-all duration-300 hover:border-primary/50 hover:shadow-md active:scale-95 ${isAccountOpen ? "bg-gray-50 dark:bg-white/5" : "bg-white dark:bg-slate-800"
                    }`}
                  aria-expanded={isAccountOpen}
                  aria-haspopup="menu"
                >
                  <Icon name="UserCircleIcon" size={18} className="text-primary" />
                  <span>{getAccountLabel()}</span>
                  {isLoggedIn && (
                    <Icon
                      name="ChevronDownIcon"
                      size={14}
                      className={`transition-transform duration-300 ${isAccountOpen ? "rotate-180" : ""}`}
                    />
                  )}
                </button>

                {isAccountOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-56 p-2 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-white/10 shadow-2xl"
                    onMouseEnter={openAccountMenu}
                    onMouseLeave={closeAccountMenu}
                  >
                    {renderDropdown()}
                  </div>
                )}
              </div>

              <Link
                href={cta.href}
                onClick={(event) => {
                  if (cta.disabled) {
                    event.preventDefault();
                    return;
                  }

                  if (cta.href === getAdminDestination()) {
                    event.preventDefault();
                    redirectTo(cta.href, router);
                  }
                }}
                className={`hidden sm:flex items-center px-6 py-2.5 bg-primary text-white rounded-full text-sm font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all active:scale-95 ${cta.disabled ? "pointer-events-none opacity-60" : ""
                  }`}
              >
                {cta.text}
              </Link>

              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors"
                type="button"
              >
                <Icon name="Bars3Icon" size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="h-20" />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navigationItems={navigationItems}
        currentPath={pathname}
      />
    </>
  );
};

const DropdownItem = ({ href, icon, label }) => (
  <Link
    href={href}
    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-primary/5 hover:text-primary rounded-xl transition-all"
  >
    <Icon name={icon} size={18} />
    {label}
  </Link>
);

const MenuButton = ({ onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-primary/5 hover:text-primary rounded-xl transition-all w-full text-left"
  >
    <Icon name={icon} size={18} />
    {label}
  </button>
);

export default Header;
