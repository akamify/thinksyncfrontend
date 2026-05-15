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
    <nav aria-label="Breadcrumb" className={`min-w-0 overflow-hidden py-2 ${className}`}>
      <ol className="flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:whitespace-normal">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          const isFirst = index === 0;

          return (
            <li
              key={`${item.href}-${index}`}
              className="flex shrink-0 items-center gap-2 sm:min-w-0 sm:shrink"
            >
              {!isFirst && (
                <Icon name="ChevronRightIcon" size={16} className="text-muted-foreground" />
              )}

              {isLast ? (
                <span className="max-w-[11rem] truncate font-caption text-sm font-medium text-foreground sm:max-w-none">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="max-w-[9rem] truncate font-caption text-sm font-medium text-muted-foreground transition-smooth hover:text-primary sm:max-w-none"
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
