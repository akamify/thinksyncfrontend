'use client';

import { create } from 'zustand';
import { normalizePlan, normalizePricing } from '../utils/booking';

function resolvePrimaryPlan(pricing = {}) {
  return (
    ['hourly', 'daily', 'weekly', 'monthly'].find(
      (key) => Number(pricing?.[key] || 0) > 0 && pricing?.show?.[key] !== false
    ) || 'daily'
  );
}

function normalizeResource(resource = {}, space = null) {
  const pricing = normalizePricing(resource?.prices || resource?.pricing || resource?.meta?.pricing, 0);
  const selectedPlan = normalizePlan(resource?.selectedPlan || resolvePrimaryPlan(pricing));

  return {
    id: String(resource?._id || resource?.id || ''),
    name: resource?.name || 'Resource',
    type: resource?.type || 'resource',
    pricing,
    selectedPlan,
    meta: {
      ...(resource?.meta || {}),
      ...(resource || {}),
      spaceId: space?._id || resource?.meta?.spaceId || null,
      spaceSlug: space?.slug || resource?.meta?.spaceSlug || '',
      spaceType: space?.spaceType || resource?.meta?.spaceType || '',
    },
  };
}

function normalizeAddon(addon = {}) {
  const rawStock = Number(addon?.stock);
  const normalizedStock = Number.isFinite(rawStock) ? Math.max(0, Math.round(rawStock)) : null;
  const normalizedQty = Math.max(
    1,
    Math.round(Number(addon?.qty || addon?.quantity || 1) || 1)
  );

  return {
    id: String(addon?._id || addon?.id || ''),
    title: addon?.title || addon?.name || 'Add-on',
    name: addon?.title || addon?.name || 'Add-on',
    type: addon?.type || 'shop',
    category: addon?.category || '',
    price: Number(addon?.price || addon?.unitPrice || 0),
    unitPrice: Number(addon?.price || addon?.unitPrice || 0),
    qty:
      normalizedStock !== null ? Math.min(normalizedQty, Math.max(1, normalizedStock)) : normalizedQty,
    stock: normalizedStock,
    meta: addon,
  };
}

function toIsoOrNull(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function sanitizeAvailabilitySelection(selection = null) {
  if (!selection || typeof selection !== 'object') return null;

  return {
    mode: selection?.mode || null,
    selectedDate: toIsoOrNull(selection?.selectedDate),
    selectedSlot: selection?.selectedSlot
      ? {
          start: toIsoOrNull(selection.selectedSlot?.start),
          end: toIsoOrNull(selection.selectedSlot?.end),
          label: selection.selectedSlot?.label || '',
        }
      : null,
    selectedSlots: Array.isArray(selection?.selectedSlots)
      ? selection.selectedSlots.map((slot) => ({
          id: slot?.id || `${slot?.start || ''}-${slot?.end || ''}`,
          label: slot?.label || '',
          start: toIsoOrNull(slot?.start),
          end: toIsoOrNull(slot?.end),
        }))
      : [],
    selectedSlotCount: Number(selection?.selectedSlotCount || 0),
    selectedDates: Array.isArray(selection?.selectedDates)
      ? selection.selectedDates.map((date) => toIsoOrNull(date)).filter(Boolean)
      : [],
    selectedDateKeys: Array.isArray(selection?.selectedDateKeys)
      ? selection.selectedDateKeys.filter(Boolean)
      : [],
    durationCount: Number(selection?.durationCount || 0),
    selectedTimeRangeLabel: selection?.selectedTimeRangeLabel || '',
    rangeStart: toIsoOrNull(selection?.rangeStart),
    rangeEnd: toIsoOrNull(selection?.rangeEnd),
    selectedDateRangeLabel: selection?.selectedDateRangeLabel || '',
    bookingCount: Number(selection?.bookingCount || 0),
    bookingType: selection?.bookingType || null,
    chargeLines: Array.isArray(selection?.chargeLines)
      ? selection.chargeLines.map((line) => ({
          planType: line?.planType || null,
          units: Number(line?.units || 0),
          dateKeys: Array.isArray(line?.dateKeys) ? line.dateKeys.filter(Boolean) : [],
          label: line?.label || '',
        }))
      : [],
    bookingSegments: Array.isArray(selection?.bookingSegments)
      ? selection.bookingSegments.map((segment) => ({
          ...segment,
          startDateTime: toIsoOrNull(segment?.startDateTime || segment?.start),
          endDateTime: toIsoOrNull(segment?.endDateTime || segment?.end),
        }))
      : [],
    startDateTime: toIsoOrNull(selection?.startDateTime),
    endDateTime: toIsoOrNull(selection?.endDateTime),
    displayStart: selection?.displayStart || '',
    displayEnd: selection?.displayEnd || '',
    summaryLabel: selection?.summaryLabel || '',
    canBook: Boolean(selection?.canBook),
    autoSwitchedPlan: selection?.autoSwitchedPlan || null,
    hasGaps: Boolean(selection?.hasGaps),
    hasPartialDays: Boolean(selection?.hasPartialDays),
    selectedDateCount: Number(selection?.selectedDateCount || 0),
    validationIssues: Array.isArray(selection?.validationIssues)
      ? selection.validationIssues.map((issue) => ({
          code: issue?.code || '',
          message: issue?.message || '',
          blocking: issue?.blocking !== false,
          severity: issue?.severity || 'error',
          meta: issue?.meta || null,
        }))
      : [],
    needsReview: Boolean(selection?.needsReview),
    spaceId: selection?.spaceId || '',
    bookingTarget: selection?.bookingTarget
      ? {
          id: selection.bookingTarget?.id || null,
          resourceId: selection.bookingTarget?.resourceId || null,
          mode: selection.bookingTarget?.mode || null,
          planId: selection.bookingTarget?.planId || null,
          planType: selection.bookingTarget?.planType || null,
          type: selection.bookingTarget?.type || null,
          spaceType: selection.bookingTarget?.spaceType || null,
        }
      : null,
  };
}

function getSelectionSignature(selection = null) {
  return JSON.stringify(sanitizeAvailabilitySelection(selection));
}

const EMPTY_DRAFT = {
  spaceId: '',
  spaceSlug: '',
  spaceName: '',
  spaceType: '',
  sourceBundleId: '',
  checkoutDraftId: '',
  checkoutBookingId: '',
  resource: null,
  additionalResources: [],
  addons: [],
  availabilitySelection: null,
};

export const useWorkingDraftStore = create((set, get) => ({
  ...EMPTY_DRAFT,

  selectResource: ({ space, resource }) =>
    set((state) => {
      const nextResource = normalizeResource(resource, space);
      const shouldReuseSourceBundle =
        String(state.spaceId || '') === String(space?._id || nextResource?.meta?.spaceId || '') &&
        String(state.resource?.id || '') === String(nextResource?.id || '');

      return {
        spaceId: String(space?._id || nextResource?.meta?.spaceId || ''),
        spaceSlug: space?.slug || nextResource?.meta?.spaceSlug || '',
        spaceName: space?.name || '',
        spaceType: space?.spaceType || nextResource?.meta?.spaceType || '',
        sourceBundleId: shouldReuseSourceBundle ? state.sourceBundleId || '' : '',
        checkoutDraftId: '',
        checkoutBookingId: '',
        resource: nextResource,
        additionalResources: [],
        addons: [],
        availabilitySelection: null,
      };
    }),

  addResourceToBundle: ({ space, resource }) =>
    set((state) => {
      const nextResource = normalizeResource(resource, space);

      if (!state.resource) {
        return {
          spaceId: String(space?._id || nextResource?.meta?.spaceId || ''),
          spaceSlug: space?.slug || nextResource?.meta?.spaceSlug || '',
          spaceName: space?.name || '',
          spaceType: space?.spaceType || nextResource?.meta?.spaceType || '',
          sourceBundleId: '',
          checkoutDraftId: '',
          checkoutBookingId: '',
          resource: nextResource,
          additionalResources: [],
          addons: [],
          availabilitySelection: null,
        };
      }

      if (String(state.resource.id || '') === String(nextResource.id || '')) {
        return state;
      }

      const existing = state.additionalResources.some(
        (item) => String(item.id || '') === String(nextResource.id || '')
      );

      if (existing) {
        return state;
      }

      return {
        additionalResources: [...state.additionalResources, nextResource],
        checkoutDraftId: '',
        checkoutBookingId: '',
        availabilitySelection: null,
      };
    }),

  removeAdditionalResource: (resourceId) =>
    set((state) => ({
      additionalResources: state.additionalResources.filter(
        (item) => String(item.id || '') !== String(resourceId || '')
      ),
      checkoutDraftId: '',
      checkoutBookingId: '',
      availabilitySelection: null,
    })),

  setSelectedPlan: (planKey) =>
    set((state) => {
      if (!state.resource) return state;
      return {
        resource: {
          ...state.resource,
          selectedPlan: normalizePlan(planKey),
        },
        additionalResources: state.additionalResources.map((item) => ({
          ...item,
          selectedPlan: normalizePlan(planKey),
        })),
        checkoutDraftId: '',
        checkoutBookingId: '',
        availabilitySelection: null,
      };
    }),

  setAvailabilitySelection: (selection) =>
    set((state) => {
      const nextSelection = sanitizeAvailabilitySelection(selection);
      const currentSignature = getSelectionSignature(state.availabilitySelection);
      const nextSignature = getSelectionSignature(nextSelection);

      if (currentSignature === nextSignature) {
        return state;
      }

      return {
        checkoutDraftId: '',
        checkoutBookingId: '',
        availabilitySelection: nextSelection,
      };
    }),

  clearAvailabilitySelection: () =>
    set(() => ({
      checkoutDraftId: '',
      checkoutBookingId: '',
      availabilitySelection: null,
    })),

  addShopAddon: (addon) =>
    set((state) => {
      if (!state.resource) return state;
      const normalized = normalizeAddon(addon);
      const stockLimit = normalized.stock;
      if (stockLimit === 0) return state;
      const existingIndex = state.addons.findIndex((item) => item.id === normalized.id);

      if (existingIndex >= 0) {
        return {
          addons: state.addons.map((item, index) => {
            if (index !== existingIndex) return item;
            const nextQty =
              stockLimit !== null
                ? Math.min(stockLimit, Math.max(1, Number(item.qty || 1) + 1))
                : Math.max(1, Number(item.qty || 1) + 1);
            return {
              ...item,
              qty: nextQty,
              stock: normalized.stock,
              unitPrice: normalized.unitPrice,
              price: normalized.price,
              meta: normalized.meta,
            };
          }),
          checkoutDraftId: '',
          checkoutBookingId: '',
        };
      }

      return {
        checkoutDraftId: '',
        checkoutBookingId: '',
        addons: [...state.addons, normalized],
      };
    }),

  setShopAddonQuantity: (addonOrId, quantity) =>
    set((state) => {
      const addonId =
        typeof addonOrId === 'object'
          ? String(addonOrId?._id || addonOrId?.id || '')
          : String(addonOrId || '');
      if (!addonId) return state;

      const normalizedQuantity = Math.max(0, Math.round(Number(quantity || 0)));
      const existing = state.addons.find((item) => item.id === addonId);
      if (!existing) return state;

      if (normalizedQuantity <= 0) {
        return {
          checkoutDraftId: '',
          checkoutBookingId: '',
          addons: state.addons.filter((item) => item.id !== addonId),
        };
      }

      const stockLimit =
        Number.isFinite(Number(existing.stock)) && existing.stock !== null
          ? Math.max(0, Math.round(Number(existing.stock)))
          : null;
      const nextQty =
        stockLimit !== null
          ? Math.min(Math.max(1, normalizedQuantity), Math.max(1, stockLimit))
          : Math.max(1, normalizedQuantity);

      return {
        checkoutDraftId: '',
        checkoutBookingId: '',
        addons: state.addons.map((item) =>
          item.id === addonId
            ? {
                ...item,
                qty: nextQty,
              }
            : item
        ),
      };
    }),

  toggleShopAddon: (addon) =>
    set((state) => {
      if (!state.resource) return state;
      const normalized = normalizeAddon(addon);
      const exists = state.addons.some((item) => item.id === normalized.id);
      return {
        checkoutDraftId: '',
        checkoutBookingId: '',
        addons: exists
          ? state.addons.filter((item) => item.id !== normalized.id)
          : [...state.addons, normalized],
      };
    }),

  removeAddon: (addonId) =>
    set((state) => ({
      checkoutDraftId: '',
      checkoutBookingId: '',
      addons: state.addons.filter((item) => item.id !== String(addonId || '')),
    })),

  setCheckoutResumeState: ({ draftId = '', bookingId = '' } = {}) =>
    set(() => ({
      checkoutDraftId: String(draftId || ''),
      checkoutBookingId: String(bookingId || ''),
    })),

  hydrateFromBundle: ({ bundle, space }) =>
    set(() => {
      const bundleResource = Array.isArray(bundle?.resources) ? bundle.resources[0] : null;
      const catalogResource =
        (Array.isArray(space?.resources) ? space.resources : []).find(
          (item) =>
            String(item?._id || item?.id || '') ===
            String(bundleResource?.resourceId || bundle?.selection?.primaryItem?.id || '')
        ) || null;

      const nextResource = normalizeResource(
        {
          ...(catalogResource || {}),
          _id: catalogResource?._id || bundleResource?.resourceId || bundle?.selection?.primaryItem?.id,
          name: catalogResource?.name || bundleResource?.name || bundle?.selection?.primaryItem?.name,
          type: catalogResource?.type || bundleResource?.type || bundle?.selection?.primaryItem?.type,
          selectedPlan: bundle?.selection?.bookingType || 'daily',
          meta: {
            pricing: catalogResource?.prices || bundle?.selection?.primaryItem?.pricing || null,
          },
        },
        space
      );

      const bundleAddons = Array.isArray(bundle?.addons) ? bundle.addons : [];
      const catalogAddons = Array.isArray(space?.addons) ? space.addons : [];
      const nextAddons = bundleAddons.map((bundleAddon) => {
        const catalogAddon =
          catalogAddons.find(
            (item) => String(item?._id || item?.id || '') === String(bundleAddon?.addonId || '')
          ) || bundleAddon;
        return normalizeAddon({
          ...(catalogAddon || {}),
          _id: catalogAddon?._id || bundleAddon?.addonId,
          title: catalogAddon?.title || bundleAddon?.name,
          price: catalogAddon?.price || bundleAddon?.unitPriceSnapshot || 0,
          quantity: bundleAddon?.quantity || 1,
          qty: bundleAddon?.quantity || 1,
          stock: catalogAddon?.stock ?? bundleAddon?.stock ?? null,
        });
      });

      return {
        spaceId: String(space?._id || bundle?.space?.spaceId || ''),
        spaceSlug: space?.slug || bundle?.space?.slug || '',
        spaceName: space?.name || bundle?.space?.name || '',
        spaceType: space?.spaceType || bundle?.space?.spaceType || '',
        sourceBundleId: String(bundle?.id || bundle?._id || ''),
        checkoutDraftId: '',
        checkoutBookingId: '',
        resource: nextResource,
        additionalResources: (Array.isArray(bundle?.resources) ? bundle.resources.slice(1) : [])
          .map((bundleResource) => {
            const catalogMatch =
              (Array.isArray(space?.resources) ? space.resources : []).find(
                (item) =>
                  String(item?._id || item?.id || '') === String(bundleResource?.resourceId || '')
              ) || null;

            return normalizeResource(
              {
                ...(catalogMatch || {}),
                _id: catalogMatch?._id || bundleResource?.resourceId,
                name: catalogMatch?.name || bundleResource?.name,
                type: catalogMatch?.type || bundleResource?.type,
                selectedPlan: bundle?.selection?.bookingType || 'daily',
                meta: {
                  pricing: catalogMatch?.prices || null,
                },
              },
              space
            );
          })
          .filter((item) => item?.id),
        addons: nextAddons,
        availabilitySelection: null,
      };
    }),

  clearDraft: () => set(() => ({ ...EMPTY_DRAFT })),

  clearIfDifferentSpace: (spaceId) =>
    set((state) => {
      if (!state.spaceId) return state;
      if (String(state.spaceId) === String(spaceId || '')) return state;
      return { ...EMPTY_DRAFT };
    }),
}));

export function getWorkingDraftSnapshot() {
  return useWorkingDraftStore.getState();
}
