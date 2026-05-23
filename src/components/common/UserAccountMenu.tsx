'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import { useAuth } from '@/context/AuthContext';

interface UserAccountMenuProps {
  className?: string;
}

const UserAccountMenu = ({ className = '' }: UserAccountMenuProps) => {
  const router = useRouter();
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const menuItems = [
    { label: 'My Bookings', href: '/dashboard/bookings', icon: 'CalendarIcon' },
    { label: 'Favorites', href: '/favorites', icon: 'HeartIcon' },
    { label: 'Profile Settings', href: '/dashboard/profile', icon: 'UserIcon' },
    { label: 'Payment Methods', href: '/payment-methods', icon: 'CreditCardIcon' },
    { label: 'Help & Support', href: '/support', icon: 'QuestionMarkCircleIcon' },
  ];

  return (
    <div ref={menuRef} className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 rounded-lg p-2 text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        aria-label="User account menu"
        aria-expanded={isOpen}
      >
        <Icon name="UserCircleIcon" size={24} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-[1200] mt-2 w-64 animate-scale-in rounded-xl bg-popover shadow-warm-xl">
          {/* User Info */}
          <div className="border-b border-border p-4">
            <div className="flex items-center space-x-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Icon name="UserIcon" size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-body text-sm font-medium text-foreground">Guest User</p>
                <p className="font-caption text-xs text-muted-foreground">guest@example.com</p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="p-2">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-3 rounded-lg px-4 py-3 font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted"
              >
                <Icon name={item.icon} size={18} className="text-muted-foreground" />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Sign Out */}
          <div className="border-t border-border p-2">
            <button
              onClick={() => {
                setIsOpen(false);
                logout?.();
                router.replace('/login');
              }}
              className="flex w-full items-center space-x-3 rounded-lg px-4 py-3 font-body text-sm font-medium text-error transition-smooth hover:bg-error/10"
            >
              <Icon name="ArrowRightOnRectangleIcon" size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserAccountMenu;
