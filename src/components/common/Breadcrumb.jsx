'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';

/**
 * Breadcrumb.jsx
 *
 * ✔ Works with manual items
 * ✔ Works auto with route
 * ✔ Works with slug routes (/space/my-slug)
 * ✔ No TS errors
 */

const Breadcrumb = ({ items, className = '' }) => {
  const pathname = usePathname();

  /* ----------------------------- */
  /* AUTO GENERATE
  /* ----------------------------- */
  const generateBreadcrumbs = () => {
    if (items?.length) return items;

    if (!pathname) return [];

    const pathSegments = pathname.split('/').filter(Boolean);

    const breadcrumbs = [
      { label: 'Home', href: '/' }
    ];

    const routeLabels = {
      'landing-page': 'Home',
      'listings-grid': 'Browse Spaces',
      'listing-details': 'Space Details',
      'pricing-plans': 'Pricing',
      'offers-and-coupons': 'Offers',
      'contact-form': 'Contact',
      'spaces': 'Browse Spaces',
      'space': 'Space Details',
    };

    let currentPath = '';

    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;

      // slug detect (last segment + not known route)
      const isSlug =
        index === pathSegments.length - 1 &&
        !routeLabels[segment];

      const label = isSlug
        ? decodeURIComponent(segment)
          .replace(/-/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase())
        : routeLabels[segment] ||
        segment
          .replace(/-/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());

      breadcrumbs.push({
        label,
        href: currentPath,
      });
    });

    return breadcrumbs;
  };

  const breadcrumbItems = generateBreadcrumbs();

  if (!breadcrumbItems || breadcrumbItems.length <= 1) return null;

  /* ----------------------------- */
  /* UI (UNCHANGED)
  /* ----------------------------- */

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center space-x-2 py-4 ${className}`}
    >
      <ol className="flex flex-wrap items-center space-x-2">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          const isFirst = index === 0;

          return (
            <li key={`${item.href}-${index}`} className="flex items-center space-x-2">
              {!isFirst && (
                <Icon
                  name="ChevronRightIcon"
                  size={16}
                  className="text-muted-foreground"
                />
              )}

              {isLast ? (
                <span className="font-caption text-sm font-medium text-foreground">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="font-caption text-sm font-medium text-muted-foreground transition-smooth hover:text-primary"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;