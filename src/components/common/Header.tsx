'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import MobileMenu from './MobileMenu';


interface HeaderProps {
  className?: string;
}

const Header = ({ className = '' }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigationItems = [
    { label: 'Home', href: '/landing-page', icon: 'HomeIcon' },
    { label: 'Browse Spaces', href: '/listings-grid', icon: 'BuildingOfficeIcon' },
    { label: 'Pricing', href: '/pricing-plans', icon: 'CurrencyRupeeIcon' },
    { label: 'Offers', href: '/offers-and-coupons', icon: 'TagIcon' },
    { label: 'Contact', href: '/contact-form', icon: 'EnvelopeIcon' },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header
        className={`sticky top-0 z-[1000] w-full bg-card shadow-warm-md transition-smooth ${
          isScrolled ? 'shadow-warm-lg' : ''
        } ${className}`}
      >
        <div className="mx-auto max-w-9xl">
          <div className="flex h-14 items-center justify-between px-4 sm:h-16 md:px-6 lg:px-8">
            {/* Logo */}
            <Link
              href="/landing-page"
              className="flex items-center space-x-2 transition-smooth hover:opacity-80 sm:space-x-3"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary sm:h-10 sm:w-10">
                <Icon name="BuildingOffice2Icon" size={20} className="text-primary-foreground sm:h-6 sm:w-6" variant="solid" />
              </div>
              <span className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                ThinkSync
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center space-x-1 md:flex">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center space-x-2 rounded-lg px-4 py-2 font-body text-sm font-medium transition-smooth hover:bg-muted ${
                    isActive(item.href)
                      ? 'text-primary' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon
                    name={item.icon as any}
                    size={18}
                    className={`transition-smooth ${
                      isActive(item.href) ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                    }`}
                  />
                  <span>{item.label}</span>
                  {isActive(item.href) && (
                    <span className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary" />
                  )}
                </Link>
              ))}
            </nav>

            {/* Right Section */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Search Icon - Desktop */}
              <button
                className="hidden rounded-lg p-2 text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground md:block"
                aria-label="Search"
              >
                <Icon name="MagnifyingGlassIcon" size={18} className="sm:h-5 sm:w-5" />
              </button>

              {/* User Account */}
              <button
                className="hidden rounded-lg p-2 text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground md:block"
                aria-label="User account"
              >
                <Icon name="UserCircleIcon" size={22} className="sm:h-6 sm:w-6" />
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="rounded-lg p-2 text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground md:hidden"
                aria-label="Open menu"
              >
                <Icon name="Bars3Icon" size={22} className="sm:h-6 sm:w-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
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