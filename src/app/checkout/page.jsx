'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import {
  createBookingDraft,
  getAccessToken,
  listBookingDrafts,
  getCheckoutBooking,
} from '../../lib/api';
import { redirectToLoginWithIntent } from '../../lib/auth';
import { useSpaceStore } from '../../store/useSpaceStore';
import { useWorkingDraftStore } from '../../store/useWorkingDraftStore';
import { buildBookingDraftPayloadFromSelection } from '../../utils/bookingDraft';
import CartCheckoutReview from './components/CartCheckoutReview';

function normalizeComparableId(value) {
  return String(value || '');
}

function buildDraftComparisonSignature(source = {}) {
  const primaryItem = source?.selection?.primaryItem || null;
  const resources = Array.isArray(source?.resources) ? source.resources : [];
  const addons = Array.isArray(source?.addons) ? source.addons : [];

  return JSON.stringify({
    spaceId: normalizeComparableId(source?.space?.spaceId),
    bookingType: String(source?.selection?.bookingType || ''),
    startDateTime: source?.selection?.startDateTime || '',
    endDateTime: source?.selection?.endDateTime || '',
    purchaseIntent: String(source?.selection?.purchaseIntent || 'BOOKING'),
    primaryItem: {
      source: String(primaryItem?.source || ''),
      id: normalizeComparableId(primaryItem?.id),
    },
    resources: resources
      .map((item) => ({
        id: normalizeComparableId(item?.resourceId),
        qty: Number(item?.quantity || 1),
      }))
      .sort((left, right) => left.id.localeCompare(right.id)),
    addons: addons
      .map((item) => ({
        id: normalizeComparableId(item?.addonId),
        qty: Number(item?.quantity || 1),
      }))
      .sort((left, right) => left.id.localeCompare(right.id)),
  });
}

function findReusableCheckoutDraft(payload, drafts = []) {
  if (!payload) return null;

  const targetSignature = buildDraftComparisonSignature(payload);
  return (
    drafts.find((draft) => buildDraftComparisonSignature(draft) === targetSignature) || null
  );
}

export default function CheckoutBridgePage() {
  const router = useRouter();
  const auth = useAuth();
  const selectedSpace = useSpaceStore((state) => state.selectedSpace);
  const baseItem = useSpaceStore((state) => state.baseItem);
  const cart = useSpaceStore((state) => state.cart);
  const selectedBooking = useSpaceStore((state) => state.selectedBooking);
  const checkoutDraftId = useWorkingDraftStore((state) => state.checkoutDraftId);
  const setCheckoutResumeState = useWorkingDraftStore((state) => state.setCheckoutResumeState);

  const [errorMessage, setErrorMessage] = useState('');
  const [isCartReviewFlow, setIsCartReviewFlow] = useState(false);
  const [checkoutModeResolved, setCheckoutModeResolved] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setIsCartReviewFlow(params.get('from') === 'cart');
    setCheckoutModeResolved(true);
  }, []);

  useEffect(() => {
    if (!checkoutModeResolved) {
      return undefined;
    }
    if (auth?.loading) {
      return undefined;
    }

    if (!getAccessToken() || !auth?.role) {
      redirectToLoginWithIntent(router, '/checkout');
      return undefined;
    }

    let active = true;

    const resolveCheckoutDraft = async () => {
      try {
        const currentSearchParams =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search)
            : new URLSearchParams();
        const retryBookingId = currentSearchParams.get('bookingId') || '';
        if (retryBookingId) {
          const checkoutBooking = await getCheckoutBooking(retryBookingId);
          const linkedDraftId = checkoutBooking?.data?.booking?.sourceDraftId || '';
          if (active && linkedDraftId) {
            setCheckoutResumeState({
              draftId: linkedDraftId,
              bookingId: retryBookingId,
            });
            router.replace(`/checkout/${linkedDraftId}`);
            return;
          }
        }

        const payload = buildBookingDraftPayloadFromSelection({
          selectedSpace,
          baseItem,
          cart,
          selectedBooking,
          couponCode: currentSearchParams.get('coupon') || '',
          sourceRoute:
            typeof window !== 'undefined'
              ? `${window.location.pathname}${window.location.search}`
              : '/checkout',
        });

        if (
          payload?.space?.spaceId &&
          payload?.selection?.startDateTime &&
          payload?.selection?.endDateTime
        ) {
          if (checkoutDraftId) {
            setCheckoutResumeState({
              draftId: checkoutDraftId,
              bookingId: '',
            });
            router.replace(`/checkout/${checkoutDraftId}`);
            return;
          }

          const draftList = await listBookingDrafts({
            status: 'active',
            draftStage: 'checkout',
            limit: 15,
          });
          const reusableDraft = findReusableCheckoutDraft(
            payload,
            draftList?.data?.drafts || []
          );

          if (active && reusableDraft?.id) {
            setCheckoutResumeState({
              draftId: reusableDraft.id,
              bookingId: reusableDraft?.checkout?.bookingId || '',
            });
            router.replace(`/checkout/${reusableDraft.id}`);
            return;
          }

          const created = await createBookingDraft(payload);
          const draft = created?.data?.draft;
          if (active && draft?.id) {
            setCheckoutResumeState({
              draftId: draft.id,
              bookingId: draft?.checkout?.bookingId || '',
            });
            router.replace(`/checkout/${draft.id}`);
            return;
          }
        }

        if (active) {
          setErrorMessage(
            'No active booking draft was found. Please return to a workspace and choose a slot first.'
          );
        }
      } catch (error) {
        if (!active) return;
        setErrorMessage(
          error?.response?.data?.error ||
            error?.message ||
            'Checkout could not be restored. Please try your booking again.'
        );
      }
    };

    resolveCheckoutDraft();

    return () => {
      active = false;
    };
  }, [
    auth?.loading,
    auth?.role,
    baseItem,
    cart,
    checkoutModeResolved,
    checkoutDraftId,
    router,
    selectedBooking,
    selectedSpace,
    setCheckoutResumeState,
  ]);

  if (!checkoutModeResolved) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
        Preparing your checkout...
      </div>
    );
  }

  if (isCartReviewFlow) {
    return <CartCheckoutReview />;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
      {errorMessage || 'Preparing your checkout...'}
    </div>
  );
}
