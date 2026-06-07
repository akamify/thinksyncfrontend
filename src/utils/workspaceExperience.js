const VIRTUAL_PLAN_ORDER = [
  { key: 'gst_registration', label: 'GST Registration' },
  { key: 'company_registration', label: 'Company Registration' },
  { key: 'business_address', label: 'Business Address' },
];

const FALLBACK_IMAGE = '/assets/images/no_image.png';

export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

export function humanizeLabel(value) {
  const normalized = normalizeText(value);

  if (!normalized) return '';

  return normalized.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function slugifyText(value) {
  return normalizeText(value).replace(/\s+/g, '-');
}

export function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '-';

  const num = Number(value);

  if (Number.isNaN(num)) return String(value);

  return new Intl.NumberFormat('en-IN').format(num);
}

export function formatCurrency(value, currency = 'INR') {
  if (value === null || value === undefined || value === '') return '-';

  const amount = Number(value);

  if (Number.isNaN(amount)) return String(value);

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `Rs. ${formatNumber(amount)}`;
  }
}

export function formatMonths(value) {
  if (value === null || value === undefined || value === '') return '-';

  const num = Number(value);

  if (Number.isNaN(num)) return String(value);

  return `${num} month${num === 1 ? '' : 's'}`;
}

export function getSpaceVariant(space = {}) {
  const variant = normalizeText(space?.cardVariant || space?.spaceType);

  if (variant.includes('virtual')) return 'virtual_office';
  if (variant.includes('event')) return 'event_space';
  if (variant.includes('managed')) return 'managed_office';
  if (variant.includes('private')) return 'private_office';
  if (variant.includes('short')) return 'coworking_short_term';
  if (variant.includes('long')) return 'coworking_long_term';

  if (space?.listingModes?.shortTerm) return 'coworking_short_term';
  if (space?.listingModes?.longTerm && variant.includes('cowork')) return 'coworking_long_term';

  const spaceType = normalizeText(space?.spaceType);

  if (spaceType === 'virtual office') return 'virtual_office';
  if (spaceType === 'event space') return 'event_space';
  if (spaceType === 'managed office') return 'managed_office';
  if (spaceType === 'private office') return 'private_office';
  if (spaceType.includes('cowork')) {
    if (space?.listingModes?.shortTerm) return 'coworking_short_term';
    return 'coworking_long_term';
  }

  return variant || 'workspace';
}

export function isShortTermSpace(space) {
  return getSpaceVariant(space) === 'coworking_short_term';
}

export function isVirtualOfficeSpace(space) {
  return getSpaceVariant(space) === 'virtual_office';
}

export function isEventSpace(space) {
  return getSpaceVariant(space) === 'event_space';
}

export function isEnterpriseOfficeSpace(space) {
  return ['private_office', 'managed_office'].includes(getSpaceVariant(space));
}

export function isLongTermSeatSpace(space) {
  return ['coworking_long_term', 'private_office', 'managed_office'].includes(
    getSpaceVariant(space)
  );
}

export function getLocationLabel(spaceOrLocation = {}) {
  const location = spaceOrLocation?.location || spaceOrLocation;
  const address = spaceOrLocation?.address || {};

  if (typeof location === 'string') return location;

  const city = typeof address?.city === 'object' ? address?.city?.name : address?.city;

  return (
    location?.addressLine ||
    [location?.cityName, location?.street, location?.state, address?.street, city, address?.state]
      .filter(Boolean)
      .join(', ')
  );
}
export function getDisplaySpaceTypeLabel(space) {
  const variant = getSpaceVariant(space);

  if (variant === 'coworking_short_term') return 'Flexi / Book Instantly';
  if (variant === 'coworking_long_term') return 'Long-term Coworking';
  if (variant === 'private_office') return 'Private Office';
  if (variant === 'managed_office') return 'Managed Office';
  if (variant === 'virtual_office') return 'Virtual Office';
  if (variant === 'event_space') return 'Event Space';

  return humanizeLabel(space?.spaceType || variant || 'Workspace');
}

export function getInventoryCategory(space = {}) {
  const variant = getSpaceVariant(space);
  const categories = Array.isArray(space?.categories)
    ? space.categories.map((item) => normalizeText(item).replace(/\s+/g, '_'))
    : [];

  if (variant === 'virtual_office') return 'virtual_office';
  if (variant === 'event_space') return 'event_space';
  if (variant === 'managed_office') return 'managed_office';
  if (variant === 'private_office') return 'private_office';
  if (variant === 'coworking_short_term' || categories.includes('short_term_leasing')) {
    return 'short_term_leasing';
  }
  if (variant === 'coworking_long_term' || categories.includes('long_term_leasing')) {
    return 'long_term_leasing';
  }

  return normalizeText(space?.spaceType || variant || 'workspace').replace(/\s+/g, '_');
}

export function getInventoryCategoryLabel(spaceOrCategory = {}) {
  const category =
    typeof spaceOrCategory === 'string'
      ? spaceOrCategory
      : getInventoryCategory(spaceOrCategory);

  const labels = {
    short_term_leasing: 'Short-term leasing',
    long_term_leasing: 'Long-term leasing',
    private_office: 'Private office',
    managed_office: 'Managed office',
    virtual_office: 'Virtual office',
    event_space: 'Event space',
  };

  return labels[category] || humanizeLabel(category);
}

export function isPhysicalVisitEligible(spaceOrCategory = {}) {
  const category =
    typeof spaceOrCategory === 'string'
      ? spaceOrCategory
      : getInventoryCategory(spaceOrCategory);

  return category !== 'virtual_office';
}

export function canCompareTogether(spaces = []) {
  const categories = [
    ...new Set(
      (Array.isArray(spaces) ? spaces : [])
        .map((space) => getInventoryCategory(space))
        .filter(Boolean)
    ),
  ];

  return categories.length <= 1;
}

export function getLeadCtaLabel(space) {
  if (space?.ctaLabel) return space.ctaLabel;

  const variant = getSpaceVariant(space);

  if (variant === 'virtual_office') return 'Get Quote';
  if (variant === 'event_space') return 'Enquire Now';
  if (variant === 'coworking_short_term') return 'Book Now';
  if (variant === 'private_office') return 'View Details';
  if (variant === 'managed_office') return 'Get Best Price';
  return 'Get Best Price';
}

export function getPrimaryImage(space = {}) {
  return (
    space?.thumbnail ||
    space?.media?.images?.[0]?.url ||
    space?.images?.[0]?.url ||
    space?.seatingOptions?.[0]?.images?.[0]?.url ||
    space?.resources?.[0]?.images?.[0]?.url ||
    FALLBACK_IMAGE
  );
}

export function getVideoUrl(space = {}) {
  return space?.media?.video?.url || space?.video?.url || space?.video || null;
}

export function getSpaceCoordinates(space = {}) {
  const coordinates =
    space?.address?.location?.coordinates ||
    space?.location?.coordinates ||
    space?.coordinates?.coordinates ||
    null;

  if (!Array.isArray(coordinates) || coordinates.length < 2) return null;

  const lng = Number(coordinates[0]);
  const lat = Number(coordinates[1]);

  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (lat === 0 && lng === 0) return null;

  return { lat, lng };
}

export function getVirtualOfficeCategories(space = {}) {
  const responseCategories = Array.isArray(space?.pricingSummary?.categories)
    ? space.pricingSummary.categories
    : [];
  const planMap =
    space?.virtualOfficePlans && typeof space.virtualOfficePlans === 'object'
      ? space.virtualOfficePlans
      : {};

  return VIRTUAL_PLAN_ORDER.map((category) => {
    const plans = Array.isArray(planMap?.[category.key])
      ? planMap[category.key]
          .filter((plan) => plan?.isActive !== false)
          .sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0))
      : [];
    const summary = responseCategories.find((item) => item?.category === category.key) || null;
    const monthlyPrice =
      summary?.monthlyPrice ??
      plans.reduce((lowest, plan) => {
        const value = Number(plan?.price?.monthly || 0);
        if (!value) return lowest;
        if (!lowest || value < lowest) return value;
        return lowest;
      }, 0);

    return {
      key: category.key,
      label: category.label,
      title: summary?.title || category.label,
      monthlyPrice: monthlyPrice || 0,
      totalPrice: summary?.totalPrice || plans?.[0]?.price?.total || 0,
      durationMonths: summary?.durationMonths || plans?.[0]?.durationMonths || null,
      popular: Boolean(summary?.popular || plans.some((plan) => plan?.popular)),
      plans,
    };
  }).filter((category) => category.monthlyPrice > 0 || category.plans.length > 0);
}

export function getVirtualOfficeStartingPrice(space = {}) {
  const categories = getVirtualOfficeCategories(space);

  return categories.reduce((lowest, item) => {
    const current = Number(item?.monthlyPrice || 0);
    if (!current) return lowest;
    if (!lowest || current < lowest) return current;
    return lowest;
  }, 0);
}

export function getSeatingOptions(space = {}) {
  const directOptions = [
    space?.seatingOptions,
    space?.seatOptions,
    space?.seating,
  ].find((value) => Array.isArray(value) && value.length);
  const options = Array.isArray(directOptions) ? directOptions : [];

  if (!options.length) {
    const featured = space?.pricingSummary?.featuredSeat || null;
    const summaryTypes =
      Array.isArray(space?.pricingSummary?.seatTypes) &&
      space.pricingSummary.seatTypes.length
        ? space.pricingSummary.seatTypes
        : featured
          ? [{ type: featured?.type, label: featured?.label || featured?.title }]
          : [];

    return summaryTypes
      .map((item, index) => {
        const isFeatured =
          featured &&
          normalizeText(featured?.type || featured?.label) ===
            normalizeText(item?.type || item?.label);

        return {
          _id: item?._id || `summary-seat-${item?.type || index}`,
          title: item?.label || humanizeLabel(item?.type),
          type: item?.type,
          shortDescription: isFeatured ? featured?.shortDescription || '' : '',
          pricing: {
            amount: isFeatured
              ? Number(featured?.amount || space?.pricingSummary?.startingFrom || 0)
              : 0,
            unit: featured?.unit || space?.pricingSummary?.unit || 'per_desk',
            billingCycle: 'monthly',
            currency: featured?.currency || space?.pricingSummary?.currency || 'INR',
            isNegotiable: true,
          },
          availability: {
            status: isFeatured ? featured?.availability || 'available' : 'price on request',
          },
          furnishing: isFeatured ? featured?.furnishing || '' : '',
          images: isFeatured && featured?.image ? [{ url: featured.image }] : [],
          displayOrder: index,
          isActive: true,
        };
      })
      .sort((a, b) => Number(b?.pricing?.amount || 0) - Number(a?.pricing?.amount || 0));
  }

  return options
    .filter((item) => item && item?.isActive !== false)
    .sort((a, b) => {
      const aPrice = Number(a?.pricing?.amount || 0);
      const bPrice = Number(b?.pricing?.amount || 0);

      if (aPrice === bPrice) {
        return Number(a?.displayOrder || 0) - Number(b?.displayOrder || 0);
      }

      if (!aPrice) return 1;
      if (!bPrice) return -1;
      return aPrice - bPrice;
    });
}

export function getCheapestSeatingOption(space = {}) {
  const options = getSeatingOptions(space);

  if (options.length > 0) return options[0];

  const featured = space?.pricingSummary?.featuredSeat;

  if (!featured) return null;

  return {
    title: featured?.title || featured?.label,
    type: featured?.type,
    pricing: {
      amount: featured?.amount || space?.pricingSummary?.startingFrom || 0,
      unit: featured?.unit || space?.pricingSummary?.unit || 'per_desk',
      billingCycle: 'monthly',
      currency: featured?.currency || space?.pricingSummary?.currency || 'INR',
      isNegotiable: true,
    },
    images: featured?.image ? [{ url: featured.image }] : [],
    shortDescription: featured?.shortDescription || '',
    furnishing: featured?.furnishing || '',
  };
}

export function getResourcePricingEntries(resource = {}) {
  const prices = resource?.prices || resource?.meta?.prices || resource?.pricing || {};

  return [
    {
      key: 'hourly',
      label: 'hour',
      value: Number(prices?.hourly || 0),
    },
    {
      key: 'daily',
      label: 'day',
      value: Number(prices?.daily || 0),
    },
    {
      key: 'weekly',
      label: 'week',
      value: Number(prices?.weekly || 0),
    },
    {
      key: 'monthly',
      label: 'month',
      value: Number(prices?.monthly || 0),
    },
  ].filter((entry) => entry.value > 0);
}

export function getBookableResources(space = {}) {
  const resources = Array.isArray(space?.resources) ? space.resources : [];

  return resources
    .filter((resource) => resource && resource?.isActive !== false)
    .filter((resource) => normalizeText(resource?.type) !== 'food')
    .sort((a, b) => {
      const aMin = getResourcePricingEntries(a)?.[0]?.value || 0;
      const bMin = getResourcePricingEntries(b)?.[0]?.value || 0;

      if (!aMin && !bMin) return 0;
      if (!aMin) return 1;
      if (!bMin) return -1;
      return aMin - bMin;
    });
}

export function getCheapestResource(space = {}) {
  const resources = getBookableResources(space);

  if (resources.length > 0) {
    const resource = resources[0];
    const firstPrice = getResourcePricingEntries(resource)?.[0] || null;

    return {
      ...resource,
      primaryPrice: firstPrice,
    };
  }

  const featured = space?.pricingSummary?.featuredResource;

  if (!featured) return null;

  return {
    title: featured?.title || featured?.label,
    name: featured?.title || featured?.label,
    type: featured?.type,
    images: featured?.image ? [{ url: featured.image }] : [],
    primaryPrice: {
      key: featured?.unit || space?.pricingSummary?.unit || 'hourly',
      label:
        featured?.unit === 'daily'
          ? 'day'
          : featured?.unit === 'weekly'
            ? 'week'
            : featured?.unit === 'monthly'
              ? 'month'
              : 'hour',
      value: Number(featured?.amount || space?.pricingSummary?.startingFrom || 0),
    },
  };
}

export function getCommercialPrice(space = {}) {
  const priceBreakup = space?.priceBreakup || {};
  const summary = space?.pricingSummary || {};
  const variant = getSpaceVariant(space);

  if (variant === 'event_space' && Number(summary?.startingFrom || 0) > 0) {
    const unitLabels = {
      hourly: '/ hour',
      half_day: '/ half day',
      full_day: '/ full day',
      daily: '/ day',
    };

    return {
      amount: Number(summary.startingFrom),
      currency: summary.currency || 'INR',
      unit: unitLabels[summary.unit] || '',
      label: 'Event pricing starts at',
    };
  }

  if (Number(priceBreakup?.totalPerSqFt || 0) > 0) {
    return {
      amount: Number(priceBreakup.totalPerSqFt),
      currency: priceBreakup.currency || 'INR',
      unit: '/ sq.ft. / month',
      label: 'All-inclusive monthly charges',
    };
  }

  if (Number(summary?.pricePerSqFt || 0) > 0) {
    return {
      amount: Number(summary.pricePerSqFt),
      currency: summary.currency || 'INR',
      unit: '/ sq.ft. / month',
      label: 'Starting rental',
    };
  }

  if (Number(summary?.startingPrice || 0) > 0) {
    return {
      amount: Number(summary.startingPrice),
      currency: summary.currency || 'INR',
      unit: '/ month',
      label: 'Starting from',
    };
  }

  if (Number(summary?.startingFrom || 0) > 0) {
    return {
      amount: Number(summary.startingFrom),
      currency: summary.currency || 'INR',
      unit: summary?.unit === 'per_desk' ? '/ desk / month' : '/ month',
      label: 'Starting from',
    };
  }

  return {
    amount: Number(space?.startingPrice || 0),
    currency: 'INR',
    unit: '/ month',
    label: 'Starting from',
  };
}

export function getComparablePrice(space = {}) {
  const variant = getSpaceVariant(space);

  if (variant === 'virtual_office') return getVirtualOfficeStartingPrice(space);
  if (variant === 'event_space') return Number(space?.pricingSummary?.startingFrom || 0);

  if (variant === 'coworking_long_term') {
    return Number(getCheapestSeatingOption(space)?.pricing?.amount || 0);
  }

  if (variant === 'coworking_short_term') {
    return Number(getCheapestResource(space)?.primaryPrice?.value || 0);
  }

  return Number(getCommercialPrice(space)?.amount || 0);
}

function matchesCity(space, city) {
  if (!city || city === 'all') return true;

  const candidateValues = [space?.location?.cityName, space?.address?.city, space?.location?.cityId]
    .map((value) => normalizeText(value))
    .filter(Boolean);

  const expected = normalizeText(city);
  const expectedSlug = slugifyText(city);

  return candidateValues.some((value) => value === expected || slugifyText(value) === expectedSlug);
}

function matchesSpaceType(space, type) {
  if (!type || type === 'all') return true;

  const variant = getSpaceVariant(space);
  const normalizedVariant = normalizeText(variant);
  const spaceType = normalizeText(space?.spaceType);

  if (type === 'cowork_space') {
    return normalizedVariant.startsWith('coworking') || spaceType.includes('cowork');
  }

  return normalizeText(type) === normalizedVariant || normalizeText(type) === spaceType;
}

function matchesListingMode(space, listingMode) {
  if (!listingMode || listingMode === 'all') return true;

  if (listingMode === 'short-term') return isShortTermSpace(space);
  if (listingMode === 'long-term') return !isShortTermSpace(space);

  return true;
}

export function matchesWorkspaceFilters(space, filters = {}) {
  if (!space) return false;

  if (!matchesCity(space, filters?.city)) return false;
  if (!matchesSpaceType(space, filters?.spaceType)) return false;
  if (!matchesListingMode(space, filters?.listingMode)) return false;
  if (filters?.featuredOnly && !space?.isFeatured) return false;

  const search = normalizeText(filters?.search);

  if (!search) return true;

  const haystack = [
    space?.name,
    space?.shortDescription,
    space?.tagline,
    getLocationLabel(space),
    getDisplaySpaceTypeLabel(space),
    ...(Array.isArray(space?.tags) ? space.tags : []),
  ]
    .map((value) => normalizeText(value))
    .join(' ');

  return haystack.includes(search);
}

export function sortWorkspaceResults(spaces = [], sort = 'popularity') {
  const list = [...spaces];
  const normalizedSort = normalizeText(sort);

  const sorters = {
    popularity: (a, b) => {
      const featuredDelta = Number(Boolean(b?.isFeatured)) - Number(Boolean(a?.isFeatured));
      if (featuredDelta !== 0) return featuredDelta;

      const ratingDelta = Number(b?.averageRating || 0) - Number(a?.averageRating || 0);
      if (ratingDelta !== 0) return ratingDelta;

      const reviewDelta = Number(b?.reviewCount || 0) - Number(a?.reviewCount || 0);
      if (reviewDelta !== 0) return reviewDelta;

      return String(b?.updatedAt || '').localeCompare(String(a?.updatedAt || ''));
    },
    newest: (a, b) => String(b?.createdAt || '').localeCompare(String(a?.createdAt || '')),
    rating: (a, b) => Number(b?.averageRating || 0) - Number(a?.averageRating || 0),
    'price low': (a, b) => Number(getComparablePrice(a) || 0) - Number(getComparablePrice(b) || 0),
    'price high': (a, b) => Number(getComparablePrice(b) || 0) - Number(getComparablePrice(a) || 0),
  };

  let sorter = sorters[normalizedSort];

  if (!sorter && normalizedSort.includes('low')) sorter = sorters['price low'];
  if (!sorter && normalizedSort.includes('high')) sorter = sorters['price high'];
  if (!sorter) sorter = sorters.popularity;

  return list.sort(sorter);
}
