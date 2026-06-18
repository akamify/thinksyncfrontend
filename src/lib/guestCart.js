'use client';

export const GUEST_CART_STORAGE_KEY = 'thinksync-guest-cart-bundles';
export const GUEST_CART_CHANGED_EVENT = 'thinksync-guest-cart-changed';

function safeWindow() {
  return typeof window !== 'undefined' ? window : null;
}

function createGuestId() {
  const win = safeWindow();
  if (typeof win?.crypto?.randomUUID === 'function') {
    return `guest_${win.crypto.randomUUID()}`;
  }
  return `guest_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function normalizeGuestBundle(payload = {}) {
  const now = new Date().toISOString();
  const id = payload.id || payload._id || createGuestId();

  return {
    ...payload,
    id,
    _id: id,
    status: payload.status || 'active',
    draftStage: payload.draftStage || 'cart',
    cartLifecycle: payload.cartLifecycle || {
      state: 'ACTIVE',
      reason: '',
      message: '',
      checkedAt: now,
      updatedAt: now,
    },
    createdAt: payload.createdAt || now,
    updatedAt: now,
    isGuestCartBundle: true,
  };
}

function toIso(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function getPrimaryResourceId(bundle = {}) {
  const primary = bundle?.selection?.primaryItem || {};
  if (String(primary?.source || '').toLowerCase() === 'resource' && primary?.id) {
    return String(primary.id);
  }
  return String(bundle?.resources?.[0]?.resourceId || '');
}

function getBundleHoldSignature(bundle = {}) {
  return JSON.stringify({
    spaceId: String(bundle?.space?.spaceId || ''),
    resourceId: getPrimaryResourceId(bundle),
    bookingType: String(bundle?.selection?.bookingType || '').toLowerCase(),
    startDateTime: toIso(bundle?.selection?.startDateTime),
    endDateTime: toIso(bundle?.selection?.endDateTime),
  });
}

function notifyGuestCartChanged() {
  const win = safeWindow();
  if (!win) return;
  win.dispatchEvent(new Event(GUEST_CART_CHANGED_EVENT));
}

export function readGuestCartBundles() {
  const win = safeWindow();
  if (!win) return [];

  try {
    const parsed = JSON.parse(win.localStorage.getItem(GUEST_CART_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function writeGuestCartBundles(bundles = []) {
  const win = safeWindow();
  if (!win) return [];

  const normalized = Array.isArray(bundles) ? bundles.map(normalizeGuestBundle) : [];
  win.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(normalized));
  notifyGuestCartChanged();
  return normalized;
}

export function addGuestCartBundle(payload) {
  if (!payload) return null;
  const bundle = normalizeGuestBundle(payload);
  const current = readGuestCartBundles();
  const incomingSignature = getBundleHoldSignature(bundle);
  const existingIndex = current.findIndex(
    (item) => getBundleHoldSignature(item) === incomingSignature
  );

  if (existingIndex >= 0) {
    const existing = current[existingIndex];
    const mergedBundle = normalizeGuestBundle({
      ...existing,
      ...bundle,
      id: existing.id || existing._id || bundle.id,
      _id: existing._id || existing.id || bundle._id,
      createdAt: existing.createdAt || bundle.createdAt,
    });
    const nextBundles = [...current];
    nextBundles[existingIndex] = mergedBundle;
    writeGuestCartBundles(nextBundles);
    return mergedBundle;
  }

  writeGuestCartBundles([bundle, ...current]);
  return bundle;
}

export function removeGuestCartBundle(bundleId) {
  const id = String(bundleId || '');
  if (!id) return readGuestCartBundles();

  return writeGuestCartBundles(
    readGuestCartBundles().filter((bundle) => String(bundle?.id || bundle?._id || '') !== id)
  );
}

export function clearGuestCartBundles() {
  const win = safeWindow();
  if (!win) return;
  win.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  notifyGuestCartChanged();
}

export function getGuestCartCount() {
  return readGuestCartBundles().length;
}

export function getServerCartPayloadFromGuestBundle(bundle = {}) {
  const {
    id,
    _id,
    createdAt,
    updatedAt,
    isGuestCartBundle,
    validation,
    version,
    ...payload
  } = bundle || {};

  const nextPayload = {
    ...payload,
    draftStage: 'cart',
  };

  delete nextPayload.status;
  return nextPayload;
}

export function subscribeGuestCart(listener) {
  const win = safeWindow();
  if (!win || typeof listener !== 'function') return () => {};

  const handler = () => listener(readGuestCartBundles());
  const storageHandler = (event) => {
    if (event.key === GUEST_CART_STORAGE_KEY) handler();
  };

  win.addEventListener(GUEST_CART_CHANGED_EVENT, handler);
  win.addEventListener('storage', storageHandler);

  return () => {
    win.removeEventListener(GUEST_CART_CHANGED_EVENT, handler);
    win.removeEventListener('storage', storageHandler);
  };
}
