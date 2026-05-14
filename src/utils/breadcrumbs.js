import { humanizeLabel } from './workspaceExperience';

const INTERNAL_BASE_URL = 'https://thinksync.local';

const ROUTE_LABELS = {
  'listings-grid': 'Browse Spaces',
  'listing-details': 'Space Details',
  'pricing-plans': 'Pricing',
  'offers-and-coupons': 'Offers',
  'contact-form': 'Contact',
  spaces: 'Browse Spaces',
};

const MARKETPLACE_CATEGORY_LABELS = {
  dedicated: 'Coworking Space',
  flexi: 'Coworking Space',
  'managed-office': 'Managed Office',
  'office-commercial': 'Private Office',
  'virtual-office': 'Virtual Office',
};

function normalizeRouteValue(route) {
  if (typeof route !== 'string') return null;

  const trimmed = route.trim();

  if (!trimmed || !trimmed.startsWith('/')) {
    return null;
  }

  try {
    const url = new URL(trimmed, INTERNAL_BASE_URL);

    if (url.origin !== INTERNAL_BASE_URL) {
      return null;
    }

    return {
      pathname: url.pathname,
      fullPath: `${url.pathname}${url.search}`,
    };
  } catch {
    return null;
  }
}

function getPathSegments(pathname = '') {
  return String(pathname).split('/').filter(Boolean);
}

function getMarketplaceCategoryLabel(category = '') {
  return MARKETPLACE_CATEGORY_LABELS[String(category || '').toLowerCase()] || humanizeLabel(category);
}

function getMarketplaceListingLabel(city = '', category = '', type = '') {
  const normalizedType = String(type || '').toLowerCase();
  const normalizedCity = String(city || '').toLowerCase();
  const citySuffix = normalizedCity ? `-in-${normalizedCity}` : '';

  const baseTypeLabel = normalizedType.endsWith(citySuffix)
    ? normalizedType.slice(0, -citySuffix.length)
    : normalizedType;

  return humanizeLabel(baseTypeLabel) || getMarketplaceCategoryLabel(category) || 'Browse Spaces';
}

function isMarketplaceListingRoute(segments = []) {
  if (segments.length < 3) return false;

  const [, category, type] = segments;
  return Boolean(
    MARKETPLACE_CATEGORY_LABELS[String(category || '').toLowerCase()] ||
      String(type || '').toLowerCase().includes('-in-')
  );
}

function isMarketplaceCategoryRoute(segments = []) {
  if (segments.length < 2) return false;

  const [, category] = segments;
  return Boolean(MARKETPLACE_CATEGORY_LABELS[String(category || '').toLowerCase()]);
}

export function buildAutomaticBreadcrumbItems(route) {
  const normalizedRoute = normalizeRouteValue(route);

  if (!normalizedRoute) {
    return [];
  }

  const { pathname } = normalizedRoute;
  const pathSegments = getPathSegments(pathname);

  if (!pathSegments.length) {
    return [{ label: 'Home', href: '/' }];
  }

  if (pathSegments[0] === 'space') {
    return [];
  }

  if (isMarketplaceListingRoute(pathSegments)) {
    const [city, category, type] = pathSegments;

    return [
      { label: 'Home', href: '/' },
      { label: humanizeLabel(city), href: `/${city}` },
      {
        label: getMarketplaceListingLabel(city, category, type),
        href: `/${city}/${category}/${type}`,
      },
    ];
  }

  if (isMarketplaceCategoryRoute(pathSegments)) {
    const [city, category] = pathSegments;

    return [
      { label: 'Home', href: '/' },
      { label: humanizeLabel(city), href: `/${city}` },
      {
        label: getMarketplaceCategoryLabel(category),
        href: `/${city}/${category}`,
      },
    ];
  }

  const breadcrumbs = [{ label: 'Home', href: '/' }];
  let currentPath = '';

  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`;

    const isSlug = index === pathSegments.length - 1 && !ROUTE_LABELS[segment];
    const label = isSlug ? humanizeLabel(segment) : ROUTE_LABELS[segment] || humanizeLabel(segment);

    breadcrumbs.push({
      label,
      href: currentPath,
    });
  });

  return breadcrumbs;
}

export function buildContextualDetailBreadcrumbItems({ fromRoute, slug, spaceName }) {
  const detailLabel = String(spaceName || '').trim() || humanizeLabel(slug) || 'Workspace';
  const detailHref = slug ? `/space/${slug}` : '/space';
  const normalizedOriginRoute = normalizeRouteValue(fromRoute);

  if (!normalizedOriginRoute || normalizedOriginRoute.pathname.startsWith('/space/')) {
    return [
      { label: 'Home', href: '/' },
      { label: detailLabel, href: detailHref },
    ];
  }

  const originItems = buildAutomaticBreadcrumbItems(normalizedOriginRoute.fullPath);

  if (!originItems.length) {
    return [
      { label: 'Home', href: '/' },
      { label: detailLabel, href: detailHref },
    ];
  }

  const breadcrumbTrail = originItems.map((item, index) => {
    const isLastOriginItem = index === originItems.length - 1;

    if (!isLastOriginItem) {
      return item;
    }

    return {
      ...item,
      href: normalizedOriginRoute.fullPath,
    };
  });

  return [
    ...breadcrumbTrail,
    { label: detailLabel, href: detailHref },
  ];
}

export function buildSpaceDetailHref(slug, fromRoute) {
  const detailHref = slug ? `/space/${slug}` : '/space';
  const normalizedOriginRoute = normalizeRouteValue(fromRoute);

  if (!normalizedOriginRoute || normalizedOriginRoute.pathname.startsWith('/space/')) {
    return detailHref;
  }

  const params = new URLSearchParams({
    from: normalizedOriginRoute.fullPath,
  });

  return `${detailHref}?${params.toString()}`;
}
