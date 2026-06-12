function normalizeId(value) {
  return String(value || '');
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
  }));
}

export function getBundleResourceCount(bundle) {
  return Array.isArray(bundle?.resources) ? bundle.resources.length : 0;
}
