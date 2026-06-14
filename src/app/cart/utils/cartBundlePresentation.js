function normalizeId(value) {
  return String(value || '');
}

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getPrimaryResourceId(bundle) {
  return normalizeId(
    bundle?.selection?.primaryItem?.source === 'resource'
      ? bundle?.selection?.primaryItem?.id
      : bundle?.resources?.[0]?.resourceId
  );
}

export function resolvePrimaryResource(bundle, space = null) {
  const resourceId = getPrimaryResourceId(bundle);
  const catalogResources = Array.isArray(space?.resources) ? space.resources : [];
  const catalogResource =
    catalogResources.find(
      (resource) => normalizeId(resource?._id || resource?.id) === resourceId
    ) || null;
  const bundleResource =
    (Array.isArray(bundle?.resources) ? bundle.resources : []).find(
      (resource) => normalizeId(resource?.resourceId) === resourceId
    ) ||
    bundle?.resources?.[0] ||
    null;

  return {
    id: resourceId,
    name:
      catalogResource?.name ||
      bundleResource?.name ||
      bundle?.selection?.primaryItem?.name ||
      'Resource',
    category:
      catalogResource?.type ||
      bundleResource?.type ||
      bundle?.selection?.primaryItem?.type ||
      bundle?.selection?.bookingType ||
      'resource',
    image:
      catalogResource?.images?.[0]?.url ||
      catalogResource?.images?.[0] ||
      '',
    capacity:
      catalogResource?.capacity?.max ??
      catalogResource?.capacity ??
      bundleResource?.capacity ??
      null,
  };
}

export function getBundleAddonSummary(bundle) {
  const addons = Array.isArray(bundle?.addons) ? bundle.addons : [];
  return addons.map((addon) => ({
    id: normalizeId(addon?.addonId || addon?.id),
    name: addon?.name || 'Add-on',
    quantity: Math.max(1, Number(addon?.quantity || 1)),
    unitPrice: Number(addon?.unitPriceSnapshot || 0),
    lineTotal:
      Math.max(1, Number(addon?.quantity || 1)) * Number(addon?.unitPriceSnapshot || 0),
  }));
}

export function getBundleResourceCount(bundle) {
  return Array.isArray(bundle?.resources) ? bundle.resources.length : 0;
}

export function getBundleBookingSummary(bundle) {
  const selection = bundle?.selection || {};
  return {
    summaryLabel:
      selection?.summaryLabel ||
      selection?.selectedTimeRangeLabel ||
      selection?.selectedDateRangeLabel ||
      '',
    displayStart: selection?.displayStart || formatDateTime(selection?.startDateTime),
    displayEnd: selection?.displayEnd || formatDateTime(selection?.endDateTime),
    bookingType: selection?.bookingType || 'daily',
    selectedDateCount: Number(selection?.selectedDateCount || selection?.durationCount || 0),
  };
}

export function getBundleResourceLine(bundle) {
  const resourceLine =
    (Array.isArray(bundle?.pricingSummary?.lineItems) ? bundle.pricingSummary.lineItems : []).find(
      (line) => String(line?.source || '').toLowerCase() === 'resource'
    ) || null;
  const primaryResource = Array.isArray(bundle?.resources) ? bundle.resources[0] : null;

  return {
    name:
      resourceLine?.name ||
      bundle?.selection?.primaryItem?.name ||
      primaryResource?.name ||
      'Resource',
    quantity: Math.max(1, Number(resourceLine?.qty || 1)),
    unitPrice: Number(resourceLine?.unit || primaryResource?.unitPriceSnapshot || 0),
    lineTotal:
      Number(resourceLine?.qty || 1) * Number(resourceLine?.unit || primaryResource?.unitPriceSnapshot || 0),
    detail: resourceLine?.detail || '',
  };
}
