'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

const MARKETPLACE_SELECTED_CITY_KEY = 'marketplaceSelectedCity';
const ADMIN_DOCS_URL = 'https://admin.thinksyncspace.com/docs';
const ADMIN_LOGIN_URL = 'https://admin.thinksyncspace.com/login';

const ADMIN_SPACE_URL = 'https://admin.thinksyncspace.com/admin/spaces';

const NON_CITY_SEGMENTS = new Set([
  'about',
  'blogs',
  'compare',
  'consultants',
  'cookies',
  'custom-plan',
  'dashboard',
  'docs',
  'interior-design',
  'list-space',
  'login',
  'pages',
  'privacy',
  'real-estate',
  'refunds',
  'schedule-visit',
  'spaces',
  'support',
  'terms',
]);

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

function normalizeCitySlug(city = '') {
  return String(city || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getCityFromPathname(pathname = '') {
  const [firstSegment] = pathname.split('/').filter(Boolean);
  const normalized = normalizeCitySlug(firstSegment);
  if (!normalized || NON_CITY_SEGMENTS.has(normalized)) return '';
  return normalized;
}

function getMarketplaceRoute(
  citySlug: string,
  type: 'short_term' | 'long_term' | 'private_office' | 'virtual_office'
) {
  const city = normalizeCitySlug(citySlug) || 'mumbai';

  if (type === 'long_term') {
    return `/${city}/dedicated/coworking-space-in-${city}`;
  }

  if (type === 'private_office') {
    return `/${city}/office-commercial/private-office-in-${city}`;
  }

  if (type === 'virtual_office') {
    return `/${city}/virtual-office/virtual-office-in-${city}`;
  }

  return `/${city}/flexi/coworking-space-in-${city}`;
}

const Footer = () => {
  const pathname = usePathname();
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string>('mumbai');

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
    const toggleVisibility = () => {
      if (window.scrollY > 300) setIsVisible(true);
      else setIsVisible(false);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  useEffect(() => {
    const applySelectedCity = () => {
      const storedCity =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(MARKETPLACE_SELECTED_CITY_KEY)
          : null;

      if (storedCity) {
        try {
          const parsed = JSON.parse(storedCity);
          const nextSlug = normalizeCitySlug(parsed?.slug || parsed?.label);
          if (nextSlug) {
            setSelectedCitySlug(nextSlug);
            return;
          }
        } catch {}
      }

      const cityFromPath = getCityFromPathname(pathname || '');
      if (cityFromPath) {
        setSelectedCitySlug(cityFromPath);
      }
    };

    applySelectedCity();

    const syncSelectedCity = () => applySelectedCity();
    window.addEventListener('marketplace-selected-city', syncSelectedCity);

    return () => {
      window.removeEventListener('marketplace-selected-city', syncSelectedCity);
    };
  }, [pathname]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerLinks: Record<string, FooterLink[]> = {
    company: [
      { label: 'Book on Demand', href: getMarketplaceRoute(selectedCitySlug, 'short_term') },
      { label: 'Long Term Leasing', href: getMarketplaceRoute(selectedCitySlug, 'long_term') },
      { label: 'Private Office', href: getMarketplaceRoute(selectedCitySlug, 'private_office') },
      { label: 'Virtual Office', href: getMarketplaceRoute(selectedCitySlug, 'virtual_office') },
    ],

    legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Refund Policy', href: '/refunds' },
    ],
    access: [
      { label: 'Admin Login', href: ADMIN_LOGIN_URL, external: true },
      { label: 'Consultant Login', href: ADMIN_LOGIN_URL, external: true },
      { label: 'Company Login', href: ADMIN_LOGIN_URL, external: true },
       { label: 'List Your Space', href: ADMIN_SPACE_URL, external: true },
    ],
    contact: [
      { label: 'Support', href: '/support' },
      { label: 'Marketplace Docs', href: ADMIN_DOCS_URL, external: true },
     
    ],
  };

  const socialLinks = [
    { name: 'LinkedIn', icon: 'BriefcaseIcon', href: '#' },
    { name: 'Instagram', icon: 'PhotoIcon', href: '#' },
    { name: 'Twitter', icon: 'ChatBubbleLeftIcon', href: '#' },
    { name: 'Facebook', icon: 'ShareIcon', href: '#' },
  ];

  return (
    <footer className="relative border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      {/* Decorative Radial Glow */}
      <div className="absolute top-0 left-1/2 -z-10 h-px w-full max-w-4xl -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="mx-auto max-w-8xl px-6 pt-16 pb-8">
        <div className="grid gap-12 lg:grid-cols-6 lg:gap-8">
          {/* Brand Identity Section */}
          <div className="col-span-full lg:col-span-2">
            <Link href="/" className="inline-block transition-transform hover:scale-95">
              <Image
                src="/thinkSyncLogo.png"
                width={140}
                height={40}
                alt="ThinkSync Logo"
                className="h-auto w-32 dark:brightness-200"
              />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Redefining the Indian workspace. Access premium co-working hubs, private cabins, and
              meeting rooms with a single click.
            </p>

            {/* Social Glass Icons */}
            <div className="mt-8 flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className="group relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-all hover:bg-primary hover:text-white dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-primary dark:hover:text-white"
                  aria-label={social.name}
                >
                  <Icon name={social.icon as any} size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Nav Links Grid */}
          <div className="col-span-full grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-900 dark:text-slate-200">
                  {category}
                </h3>
                <ul className="mt-6 space-y-4">
                  {links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group relative inline-block text-sm text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-white"
                        >
                          {link.label}
                          <span className="absolute -bottom-1 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="group relative inline-block text-sm text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-white"
                        >
                          {link.label}
                          <span className="absolute -bottom-1 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="mt-16 border-t border-slate-100 pt-8 dark:border-slate-900">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex flex-col items-center gap-2 md:items-start">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-500">
                (c) {currentYear} PARTNERSPLACE VENTURES PRIVATE LIMITED. Built for the modern
                professional.
              </p>
              <div className="flex gap-4">
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  All Systems Operational
                </span>
              </div>
            </div>

            {/* Language/Country Selector Lookalike */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                <Icon name="MapPinIcon" size={14} className="text-primary" />
                <span>India</span>
              </div>
              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
              <p className="text-xs text-slate-400">English (US)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <AnimatePresence>
        {isVisible && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-2xl shadow-primary/40 transition-transform hover:-translate-y-1 active:scale-90"
          >
            <Icon name="ChevronUpIcon" size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default Footer;
