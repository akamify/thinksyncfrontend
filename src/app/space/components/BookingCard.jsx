'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, ChevronDown, Loader2, ShoppingCart, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { createBookingDraft, getAccessToken, listBookingDrafts } from '../../../lib/api';
import { addGuestCartBundle, readGuestCartBundles } from '../../../lib/guestCart';
import { CART_BUNDLES_QUERY_KEY } from '../../../hooks/useCartBundles';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useWorkingDraftStore } from '../../../store/useWorkingDraftStore';
import {
  buildLegacyCheckoutStateFromWorkingDraft,
  buildCartBundleDraftPayload,
  getPrimaryPlanForPricing,
} from '../../../utils/bookingDraft';
import {
  buildChargeBreakdown,
  getPlanUnitLabel,
  normalizePlan,
  normalizePricing,
} from '../../../utils/booking';
import ShopAddonQuantityControl from './ShopAddonQuantityControl';

function formatMoney(value) {
  return Number(Math.round(Number(value || 0))).toLocaleString('en-IN');
}

function humanize(value) {
  return String(value || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function toIsoSignature(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function getPrimaryResourceIdFromBundle(bundle = {}) {
  const primary = bundle?.selection?.primaryItem || {};
  if (String(primary?.source || '').toLowerCase() === 'resource' && primary?.id) {
    return String(primary.id);
  }
  return String(bundle?.resources?.[0]?.resourceId || '');
}

function getBundleSignature(bundle = {}) {
  return JSON.stringify({
    spaceId: String(bundle?.space?.spaceId || ''),
    resourceId: getPrimaryResourceIdFromBundle(bundle),
    bookingType: String(bundle?.selection?.bookingType || '').toLowerCase(),
    startDateTime: toIsoSignature(bundle?.selection?.startDateTime),
    endDateTime: toIsoSignature(bundle?.selection?.endDateTime),
  });
}

function hasStartedHourlyBookingWindow(selection = {}, referenceDate = new Date()) {
  if (!selection?.canBook) return false;
  if (normalizePlan(selection?.bookingType) !== 'hourly') return false;

  const starts = [];
  if (Array.isArray(selection?.selectedSlots)) {
    selection.selectedSlots.forEach((slot) => {
      if (slot?.start) starts.push(slot.start);
    });
  }
  if (Array.isArray(selection?.bookingSegments)) {
    selection.bookingSegments.forEach((segment) => {
      if (segment?.startDateTime || segment?.start) {
        starts.push(segment.startDateTime || segment.start);
      }
    });
  }
  if (selection?.startDateTime) starts.push(selection.startDateTime);

  return starts.some((value) => {
    const start = new Date(value);
    return Number.isFinite(start.getTime()) && start.getTime() <= referenceDate.getTime();
  });
}

export default function BookingCard({
  space: propSpace = null,
  spaceName: propSpaceName = '',
  className = '',
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const selectedSpace = useSpaceStore((state) => state.selectedSpace);
  const setSelectedSpace = useSpaceStore((state) => state.setSelectedSpace);
  const setBaseItem = useSpaceStore((state) => state.setBaseItem);
  const clearBaseItem = useSpaceStore((state) => state.clearBaseItem);
  const addToCart = useSpaceStore((state) => state.addToCart);
  const clearCart = useSpaceStore((state) => state.clearCart);
  const setSelectedBooking = useSpaceStore((state) => state.setSelectedBooking);
  const clearSelectedBooking = useSpaceStore((state) => state.clearSelectedBooking);
  const setSelectedResourceId = useSpaceStore((state) => state.setSelectedResourceId);
  const setBookingTarget = useSpaceStore((state) => state.setBookingTarget);

  const resource = useWorkingDraftStore((state) => state.resource);
  const additionalResources = useWorkingDraftStore((state) => state.additionalResources);
  const addons = useWorkingDraftStore((state) => state.addons);
  const availabilitySelection = useWorkingDraftStore((state) => state.availabilitySelection);
  const setSelectedPlan = useWorkingDraftStore((state) => state.setSelectedPlan);
  const addShopAddon = useWorkingDraftStore((state) => state.addShopAddon);
  const setShopAddonQuantity = useWorkingDraftStore((state) => state.setShopAddonQuantity);
  const removeAddon = useWorkingDraftStore((state) => state.removeAddon);
  const removeAdditionalResource = useWorkingDraftStore((state) => state.removeAdditionalResource);
  const clearDraft = useWorkingDraftStore((state) => state.clearDraft);

  const [pendingAction, setPendingAction] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [bundleItemsOpen, setBundleItemsOpen] = useState(false);

  const bundleButtonRef = useRef(null);
  const bundlePopoverRef = useRef(null);

  const space = propSpace || selectedSpace || null;
  const normalizedAddons = Array.isArray(addons) ? addons : [];
  const normalizedAdditionalResources = Array.isArray(additionalResources) ? additionalResources : [];

  const resourcePricing = useMemo(
    () => normalizePricing(resource?.pricing, 0),
    [resource?.pricing]
  );

  const selectedPlan = useMemo(() => {
    if (!resource) return 'daily';
    return normalizePlan(resource.selectedPlan || getPrimaryPlanForPricing(resourcePricing));
  }, [resource, resourcePricing]);

  const effectivePlanKey = useMemo(() => {
    const firstChargeLinePlan = Array.isArray(availabilitySelection?.chargeLines)
      ? availabilitySelection.chargeLines.find((line) => line?.planType)?.planType
      : '';

    if (availabilitySelection?.bookingType === 'mixed') {
      return normalizePlan(firstChargeLinePlan || selectedPlan || 'daily');
    }

    return normalizePlan(availabilitySelection?.bookingType || selectedPlan || 'daily');
  }, [availabilitySelection?.bookingType, availabilitySelection?.chargeLines, selectedPlan]);

  const availablePlanKeys = useMemo(() => {
    if (!resource?.pricing) return [];
    return ['hourly', 'daily', 'weekly', 'monthly'].filter(
      (key) =>
        Number(resource.pricing?.[key] || 0) > 0 && resource.pricing?.show?.[key] !== false
    );
  }, [resource?.pricing]);

  const appliedPlanKey = useMemo(() => {
    const autoPlan = normalizePlan(availabilitySelection?.autoSwitchedPlan || '');

    if (
      availabilitySelection?.canBook &&
      autoPlan &&
      autoPlan !== 'mixed' &&
      availablePlanKeys.includes(autoPlan)
    ) {
      return autoPlan;
    }

    if (effectivePlanKey && effectivePlanKey !== 'mixed' && availablePlanKeys.includes(effectivePlanKey)) {
      return effectivePlanKey;
    }

    return selectedPlan;
  }, [
    availabilitySelection?.autoSwitchedPlan,
    availabilitySelection?.canBook,
    availablePlanKeys,
    effectivePlanKey,
    selectedPlan,
  ]);

  const pricingModeLocked = useMemo(() => {
    return Boolean(
      resource &&
        availabilitySelection?.canBook &&
        availabilitySelection?.bookingType &&
        normalizePlan(availabilitySelection.bookingType) !== 'mixed'
    );
  }, [availabilitySelection?.bookingType, availabilitySelection?.canBook, resource]);

  const currentPlanPrice = useMemo(
    () => Number(resourcePricing?.[effectivePlanKey] || resourcePricing?.[selectedPlan] || 0),
    [effectivePlanKey, resourcePricing, selectedPlan]
  );

  const getItemPricing = useCallback((item) => {
    return normalizePricing(item?.pricing || item?.meta?.pricing || item?.meta?.prices, 0);
  }, []);

  const getChargeBreakdownForItem = useCallback(
    (item) => {
      if (!item) return { lines: [], subtotal: 0, gstAmount: 0, total: 0 };

      const source = String(item?.source || '').toLowerCase();
      const itemType = String(item?.type || '').toLowerCase();

      if (source === 'addon' || itemType === 'shop' || itemType === 'food') {
        const qty = Math.max(1, Number(item.qty || 1));
        const itemPrice = Number(item?.unitPrice || item?.price || item?.meta?.price || 0);
        const subtotal = Math.round(itemPrice * qty);

        return {
          lines: [],
          subtotal,
          gstAmount: Math.round(subtotal * 0.18),
          total: Math.round(subtotal * 1.18),
        };
      }

      const qty = Math.max(1, Number(item?.qty || 1));
      const itemPricing = getItemPricing(item);
      const chargeLines =
        availabilitySelection?.canBook &&
        Array.isArray(availabilitySelection?.chargeLines) &&
        availabilitySelection.chargeLines.length > 0
          ? availabilitySelection.chargeLines
          : [
              {
                planType: selectedPlan,
                units: 1,
                label: `${humanize(selectedPlan)} rate`,
              },
            ];

      return buildChargeBreakdown(
        itemPricing,
        chargeLines.map((line) => ({
          ...line,
          planType: normalizePlan(line?.planType),
          units: Number(line?.units || 0) * qty,
        }))
      );
    },
    [
      availabilitySelection?.canBook,
      availabilitySelection?.chargeLines,
      getItemPricing,
      selectedPlan,
    ]
  );

  const selectedItems = useMemo(() => {
    const items = [];

    if (resource) {
      items.push({
        id: resource.id,
        source: 'resource',
        breakdown: getChargeBreakdownForItem({
          ...resource,
          source: 'resource',
          qty: 1,
        }),
      });
    }

    normalizedAdditionalResources.forEach((item) => {
      items.push({
        id: item.id,
        source: 'resource',
        breakdown: getChargeBreakdownForItem({
          ...item,
          source: 'resource',
          qty: 1,
        }),
      });
    });

    normalizedAddons.forEach((item) => {
      items.push({
        id: item.id,
        source: 'addon',
        breakdown: getChargeBreakdownForItem({
          ...item,
          source: 'addon',
          qty: Math.max(1, Number(item.qty || 1)),
        }),
      });
    });

    return items;
  }, [getChargeBreakdownForItem, normalizedAdditionalResources, normalizedAddons, resource]);

  const pricingTotals = useMemo(() => {
    const subtotal = selectedItems.reduce(
      (sum, item) => sum + Number(item?.breakdown?.subtotal || 0),
      0
    );
    const gstAmount = Math.round(subtotal * 0.18);

    return {
      subtotal: Math.round(subtotal),
      gstAmount,
      total: Math.round(subtotal + gstAmount),
    };
  }, [selectedItems]);

  const bundleItemCount = normalizedAdditionalResources.length + normalizedAddons.length;
  const saving = pendingAction !== '';

  useEffect(() => {
    if (!bundleItemsOpen) return undefined;

    const handlePointerDown = (event) => {
      const target = event.target;
      if (
        bundleButtonRef.current?.contains(target) ||
        bundlePopoverRef.current?.contains(target)
      ) {
        return;
      }
      setBundleItemsOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setBundleItemsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [bundleItemsOpen]);

  useEffect(() => {
    setBundleItemsOpen(false);
    setErrorMessage('');
    setSuccessMessage('');
  }, [resource?.id]);

  const persistBundle = async (action = 'cart') => {
    if (!space?._id || !resource?.id) {
      setErrorMessage('');
      setSuccessMessage('');
      return null;
    }

    if (action === 'cart' && !availabilitySelection?.canBook) {
      setErrorMessage('Select date, duration, or time slot before adding this bundle to cart.');
      setSuccessMessage('');
      return null;
    }

    if (hasStartedHourlyBookingWindow(availabilitySelection)) {
      setErrorMessage('This hourly slot has already started. Please choose a future time slot.');
      setSuccessMessage('');
      return null;
    }

    try {
      setPendingAction(action);
      setErrorMessage('');
      setSuccessMessage('');

      const payload = buildCartBundleDraftPayload({
        selectedSpace: space,
        resource: {
          ...resource,
          selectedPlan,
        },
        additionalResources: normalizedAdditionalResources.map((item) => ({
          ...item,
          selectedPlan,
        })),
        addons: normalizedAddons,
        selection: availabilitySelection,
      });

      if (!payload) {
        throw new Error('Unable to prepare this bundle.');
      }

      const nextSignature = getBundleSignature(payload);

      if (!getAccessToken()) {
        const existingGuestBundle = readGuestCartBundles().find(
          (bundle) => getBundleSignature(bundle) === nextSignature
        );
        const guestBundle = addGuestCartBundle(payload);
        await queryClient.invalidateQueries({ queryKey: CART_BUNDLES_QUERY_KEY });
        if (existingGuestBundle) {
          setSuccessMessage('This booking is already in your cart. We refreshed the existing bundle.');
        }
        return guestBundle?.id || null;
      }

      const existingCart = await listBookingDrafts({
        status: 'active',
        draftStage: 'cart',
        page: 1,
        limit: 100,
      });
      const existingBundle = (existingCart?.data?.drafts || []).find(
        (bundle) => getBundleSignature(bundle) === nextSignature
      );

      const created = await createBookingDraft(payload);
      if (!created?.success) {
        throw new Error(created?.error || 'Failed to save cart bundle.');
      }
      const nextDraftId = created?.data?.draft?.id || created?.data?.draft?._id || '';

      useWorkingDraftStore.setState({ sourceBundleId: '' });

      await queryClient.invalidateQueries({ queryKey: CART_BUNDLES_QUERY_KEY });
      if (existingBundle) {
        setSuccessMessage('This booking is already in your cart. We refreshed the existing bundle.');
      }
      return nextDraftId || null;
    } catch (error) {
      setErrorMessage(error?.message || 'Failed to save this bundle.');
      return null;
    } finally {
      setPendingAction('');
    }
  };

  const handleAddToCart = async () => {
    const draftId = await persistBundle('cart');
    if (!draftId) return;
    setSuccessMessage((current) => current || 'Bundle saved to cart.');
  };

  const handleReserveNow = async () => {
    if (!space || !resource || !availabilitySelection?.canBook) {
      setErrorMessage('Select date, duration, or time slot before continuing to checkout.');
      setSuccessMessage('');
      return;
    }

    if (hasStartedHourlyBookingWindow(availabilitySelection)) {
      setErrorMessage('This hourly slot has already started. Please choose a future time slot.');
      setSuccessMessage('');
      return;
    }

    try {
      setPendingAction('reserve');
      setErrorMessage('');
      setSuccessMessage('');

      const restored = buildLegacyCheckoutStateFromWorkingDraft({
        selectedSpace: space,
        resource: {
          ...resource,
          selectedPlan,
        },
        additionalResources: normalizedAdditionalResources.map((item) => ({
          ...item,
          selectedPlan,
        })),
        addons: normalizedAddons,
        selection: availabilitySelection,
      });

      if (!restored?.baseItem || !restored?.selectedBooking) {
        throw new Error('Checkout could not be prepared for this booking.');
      }

      clearBaseItem();
      clearCart();
      clearSelectedBooking();
      setSelectedSpace(space);
      setBaseItem(restored.baseItem);
      restored.cart.forEach((item) => addToCart(item));
      setSelectedBooking(restored.selectedBooking);
      setSelectedResourceId(restored.selectedResourceId || null);
      setBookingTarget(restored.bookingTarget || null);

      router.push('/checkout');
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to continue to checkout.');
    } finally {
      setPendingAction('');
    }
  };

  const handleClearDraft = () => {
    setErrorMessage('');
    setSuccessMessage('');
    clearDraft();
  };

  const handlePlanChange = (planKey) => {
    if (pricingModeLocked && planKey !== appliedPlanKey) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    setSelectedPlan(planKey);
  };

  const headerTitle =
    resource?.name || (propSpaceName || space?.name ? 'Select a resource' : 'Booking');
  const headerSubtitle = resource?.type ? humanize(resource.type) : '';
  const bookingModeLabel = availabilitySelection?.bookingType
    ? availabilitySelection.bookingType === 'mixed'
      ? 'Mixed pricing'
      : `${humanize(availabilitySelection.bookingType)} pricing`
    : resource
      ? `${humanize(selectedPlan)} pricing`
      : 'Bundle builder';

  return (
    <div
      className={`relative w-full overflow-visible rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] ${className}`}
    >
      <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-slate-900">{headerTitle}</h3>
            {headerSubtitle ? (
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-600">
                {headerSubtitle}
              </p>
            ) : null}
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {bookingModeLabel}
            </p>
          </div>

          {resource && bundleItemCount > 0 ? (
            <button
              ref={bundleButtonRef}
              type="button"
              onClick={() => setBundleItemsOpen((value) => !value)}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Add-ons
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                {bundleItemCount}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${bundleItemsOpen ? 'rotate-180' : ''}`}
              />
            </button>
          ) : null}
        </div>

        {!resource ? (
          <div className="mt-4 rounded-[20px] border border-dashed border-slate-200 bg-white px-4 py-6" />
        ) : (
          <>
            <div className="mt-4 flex items-end gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900">
                Rs. {formatMoney(currentPlanPrice)}
              </span>
              <span className="pb-1 text-sm font-semibold text-slate-500">
                / {getPlanUnitLabel(effectivePlanKey)}
              </span>
            </div>

            {availablePlanKeys.length > 1 ? (
              <div className="mt-4 flex w-full rounded-2xl bg-white p-1 shadow-inner">
                {availablePlanKeys.map((planKey) => {
                  const active = planKey === appliedPlanKey;
                  const disabled = pricingModeLocked && planKey !== appliedPlanKey;
                  return (
                    <button
                      key={planKey}
                      type="button"
                      disabled={disabled}
                      onClick={() => handlePlanChange(planKey)}
                      aria-pressed={active}
                      className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        active
                          ? 'bg-slate-900 text-white'
                          : disabled
                            ? 'cursor-not-allowed text-slate-300'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                      title={
                        disabled
                          ? `${humanize(appliedPlanKey)} pricing is active for the current availability selection.`
                          : ''
                      }
                    >
                      {humanize(planKey)}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </>
        )}
      </div>

      {resource && bundleItemsOpen ? (
        <div
          ref={bundlePopoverRef}
          className="absolute right-5 top-[92px] z-30 w-[min(360px,calc(100%-2.5rem))] rounded-[24px] border border-slate-200 bg-white p-3 shadow-[0_24px_80px_rgba(15,23,42,0.18)]"
        >
          <div className="flex items-center justify-between gap-3 px-1 pb-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">Bundle extras</p>
              <p className="text-xs text-slate-500">
                Manage selected add-ons without increasing card height.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBundleItemsOpen(false)}
              className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close bundle extras"
            >
              <ChevronDown className="h-4 w-4 rotate-180" />
            </button>
          </div>

          <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
            {normalizedAdditionalResources.length > 0 ? (
              <div className="space-y-2">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Resources
                </p>
                {normalizedAdditionalResources.map((item) => (
                  <div
                    key={`resource-${item.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs uppercase tracking-[0.12em] text-slate-500">
                        Extra resource
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAdditionalResource(item.id)}
                      className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            {normalizedAddons.length > 0 ? (
              <div className="space-y-2">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Shop add-ons
                </p>
                {normalizedAddons.map((addon) => {
                  const quantity = Math.max(1, Number(addon.qty || 1));
                  const stock =
                    addon.stock === null || addon.stock === undefined
                      ? null
                      : Math.max(0, Number(addon.stock || 0));
                  const canIncrease = stock === null || quantity < stock;

                  return (
                    <div key={`addon-${addon.id}`} className="rounded-2xl bg-slate-50 px-3 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {addon.title || addon.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Rs. {formatMoney(addon.price || addon.unitPrice || 0)} each
                            {stock !== null ? ` · Stock ${stock}` : ''}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeAddon(addon.id)}
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${addon.title || addon.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">
                          Rs. {formatMoney(Number(addon.price || addon.unitPrice || 0) * quantity)}
                        </p>

                        <ShopAddonQuantityControl
                          quantity={quantity}
                          onDecrease={() => setShopAddonQuantity(addon.id, quantity - 1)}
                          onIncrease={() => addShopAddon(addon)}
                          disableIncrease={!canIncrease}
                          compact
                          className="border-slate-200 bg-white text-slate-800"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {resource ? (
        <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Bundle total
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Rs. {formatMoney(pricingTotals.total)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Resource + selected shop add-ons
              </p>
            </div>

            <div className="min-w-[132px] rounded-[20px] bg-white px-4 py-3 text-right shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Subtotal
              </p>
              <p className="mt-2 text-lg font-bold text-slate-900">
                Rs. {formatMoney(pricingTotals.subtotal)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                GST Rs. {formatMoney(pricingTotals.gstAmount)}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {successMessage}
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleReserveNow}
          disabled={!resource || saving || !availabilitySelection?.canBook}
          className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-4 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(249,115,22,0.22)] transition hover:from-orange-600 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pendingAction === 'reserve' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CalendarDays className="h-4 w-4" />
          )}
          {pendingAction === 'reserve' ? 'Opening reserve...' : 'Reserve Now'}
        </button>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!resource || saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pendingAction === 'cart' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingCart className="h-4 w-4" />
          )}
          {pendingAction === 'cart'
            ? 'Saving bundle...'
            : 'Add to Cart'}
        </button>

        <div className="flex items-center justify-end gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={handleClearDraft}
            disabled={!resource}
            className="inline-flex h-10 items-center justify-center rounded-full px-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear Booking
          </button>
        </div>
      </div>
    </div>
  );
}
