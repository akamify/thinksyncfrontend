'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';

const Footer = () => {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const footerLinks = {
    company: [
      { label: 'About Us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Blog', href: '/blog' },
    ],
    resources: [
      { label: 'Help Center', href: '/help' },
      { label: 'Community', href: '/community' },
      { label: 'Guides', href: '/guides' },
      { label: 'Partners', href: '/partners' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Refund Policy', href: '/refunds' },
    ],
    contact: [
      { label: 'Contact Us', href: '/contact-form' },
      { label: 'Support', href: '/support' },
      { label: 'Locations', href: '/locations' },
      { label: 'List Your Space', href: '/list-space' },
    ],
  };

  const socialLinks = [
    { name: 'Facebook', icon: 'ShareIcon', href: '#' },
    { name: 'Twitter', icon: 'ChatBubbleLeftIcon', href: '#' },
    { name: 'Instagram', icon: 'PhotoIcon', href: '#' },
    { name: 'LinkedIn', icon: 'BriefcaseIcon', href: '#' },
  ];

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-12 md:py-16">
        {/* Main Footer Content */}
        <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/landing-page" className="mb-3 flex items-center space-x-2 sm:mb-4 sm:space-x-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary sm:h-10 sm:w-10">
                <Icon name="BuildingOffice2Icon" size={20} className="text-primary-foreground sm:h-6 sm:w-6" variant="solid" />
              </div>
              <span className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                ThinkSync
              </span>
            </Link>
            <p className="mb-4 max-w-sm font-body text-xs text-muted-foreground sm:mb-6 sm:text-sm">
              India's premier co-working space marketplace. Find your perfect workspace solution from hourly passes to corporate plans across 50+ cities.
            </p>
            <div className="flex items-center space-x-3 sm:space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-smooth hover:bg-primary hover:text-primary-foreground sm:h-10 sm:w-10"
                  aria-label={social.name}
                >
                  <Icon name={social.icon as any} size={16} className="sm:h-4.5 sm:w-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="mb-3 font-heading text-sm font-semibold text-foreground sm:mb-4 sm:text-base">Company</h3>
            <ul className="space-y-2 sm:space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-xs text-muted-foreground transition-smooth hover:text-primary sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="mb-3 font-heading text-sm font-semibold text-foreground sm:mb-4 sm:text-base">Resources</h3>
            <ul className="space-y-2 sm:space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-xs text-muted-foreground transition-smooth hover:text-primary sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Links */}
          <div>
            <h3 className="mb-3 font-heading text-sm font-semibold text-foreground sm:mb-4 sm:text-base">Get in Touch</h3>
            <ul className="space-y-2 sm:space-y-3">
              {footerLinks.contact.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-xs text-muted-foreground transition-smooth hover:text-primary sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-border pt-6 sm:mt-12 sm:pt-8">
          <div className="flex flex-col items-center justify-between gap-3 sm:gap-4 md:flex-row">
            <p className="font-caption text-xs text-muted-foreground sm:text-sm">
              © {currentYear || '2026'} ThinkSync Marketplace. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-caption text-xs text-muted-foreground transition-smooth hover:text-primary sm:text-sm"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;