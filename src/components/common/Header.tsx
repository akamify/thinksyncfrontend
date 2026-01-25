'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import MobileMenu from './MobileMenu';
import Image from 'next/image';

interface HeaderProps {
  className?: string;
}

const Header = ({ className = '' }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigationItems = [
    { label: 'Home', href: '/landing-page', icon: 'HomeIcon' },
    { label: 'Browse', href: '/listings-grid', icon: 'BuildingOfficeIcon' },
    { label: 'Pricing', href: '/pricing-plans', icon: 'CurrencyRupeeIcon' },
    { label: 'Offers', href: '/offers-and-coupons', icon: 'TagIcon' },
    { label: 'Contact', href: '/contact-form', icon: 'EnvelopeIcon' },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] w-full transition-all duration-300 ease-in-out ${isScrolled
          ? 'bg-card/80 backdrop-blur-lg py-2 shadow-lg border-b border-border/40'
          : 'bg-transparent py-4'
          } ${className}`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">

            {/* Logo Section */}
            <Link
              href="/landing-page"
              className="relative z-10 flex items-center transition-transform duration-200 active:scale-95"
            >
              <Image
                src="/thinkSyncLogo.png"
                width={120}
                height={40}
                alt="ThinkSyncSpace Logo"
                className={`transition-all duration-300 ${isScrolled ? 'w-[100px]' : 'w-[120px]'}`}
                priority
              />
            </Link>

            {/* Desktop Navigation - Pill Style */}
            <nav className="hidden items-center bg-muted/50 rounded-full px-2 py-1.5 border border-border/20 md:flex">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${isActive(item.href)
                    ? 'text-primary-foreground bg-primary shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/80'
                    }`}
                >
                  <Icon
                    name={item.icon as any}
                    size={16}
                    className={isActive(item.href) ? 'text-current' : 'opacity-70'}
                  />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* Right Section / Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                className="hidden rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:flex"
                aria-label="Search"
              >
                <Icon name="MagnifyingGlassIcon" size={20} />
              </button>

              <Link
                href="/login"
                className="hidden items-center space-x-2 rounded-full border border-border px-5 py-2 text-sm font-semibold transition-all hover:bg-muted md:flex"
              >
                <Icon name="UserCircleIcon" size={18} />
                <span>Login</span>
              </Link>

              {/* Mobile Menu Toggle - Distinctive Style */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="flex items-center justify-center rounded-xl bg-primary p-2 text-primary-foreground shadow-md transition-transform active:scale-90 md:hidden"
                aria-label="Open menu"
              >
                <Icon name="Bars3Icon" size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer to prevent content jump due to fixed header */}
      <div className="h-16 md:h-20" />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navigationItems={navigationItems}
        currentPath={pathname}
      />
    </>
  );
};

export default Header;