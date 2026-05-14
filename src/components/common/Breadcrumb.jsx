'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import { buildAutomaticBreadcrumbItems } from '@/utils/breadcrumbs';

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
  const breadcrumbItems = items?.length ? items : buildAutomaticBreadcrumbItems(pathname);

  if (!breadcrumbItems || breadcrumbItems.length <= 1) return null;

  /* ----------------------------- */
  /* UI (UNCHANGED)
  /* ----------------------------- */

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center space-x-2 py-2 ${className}`}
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
