'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';

interface NavigationItem {
  label: string;
  href: string;
  icon: string;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navigationItems: NavigationItem[];
  currentPath: string;
}

const MobileMenu = ({ isOpen, onClose, navigationItems, currentPath }: MobileMenuProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isActive = (href: string) => currentPath === href;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[1100] bg-background md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Menu Panel */}
      <div
        className={`fixed right-0 top-0 z-[1200] h-full w-[85vw] max-w-sm bg-card shadow-warm-2xl transition-smooth md:hidden ${
          isOpen ? 'animate-slide-in-right' : ''
        }`}
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-border px-4 sm:h-16 sm:px-6">
          <span className="font-heading text-lg font-semibold text-foreground sm:text-xl">Menu</span>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
            aria-label="Close menu"
          >
            <Icon name="XMarkIcon" size={24} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col space-y-1 p-4">
          {navigationItems.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center space-x-3 rounded-lg px-4 py-3 font-body text-base font-medium transition-smooth hover:bg-muted ${
                isActive(item.href)
                  ? 'bg-primary/10 text-primary' :'text-foreground'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Icon
                name={item.icon as any}
                size={22}
                className={`transition-smooth ${
                  isActive(item.href) ? 'text-primary' : 'text-muted-foreground'
                }`}
              />
              <span>{item.label}</span>
              {isActive(item.href) && (
                <Icon name="ChevronRightIcon" size={18} className="ml-auto text-primary" />
              )}
            </Link>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-border bg-card p-3 sm:p-4">
          <div className="space-y-2 sm:space-y-3">
            {/* Search */}
            <button className="flex w-full items-center space-x-3 rounded-lg bg-muted px-3 py-2.5 text-left font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted/80 sm:px-4 sm:py-3">
              <Icon name="MagnifyingGlassIcon" size={18} className="text-muted-foreground sm:h-5 sm:w-5" />
              <span>Search spaces...</span>
            </button>

            {/* User Account */}
            <button className="flex w-full items-center space-x-3 rounded-lg border border-border px-3 py-2.5 font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted sm:px-4 sm:py-3">
              <Icon name="UserCircleIcon" size={22} className="text-muted-foreground sm:h-6 sm:w-6" />
              <span>My Account</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;