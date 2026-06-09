'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  createBookingDraft,
  getActiveBookingDraft,
  getCheckoutBooking,
} from '../../lib/api';
import { useSpaceStore } from '../../store/useSpaceStore';
import { buildBookingDraftPayloadFromSelection } from '../../utils/bookingDraft';

export default function CheckoutBridgePage() {
  const router = useRouter();
  const selectedSpace = useSpaceStore((state) => state.selectedSpace);
  const baseItem = useSpaceStore((state) => state.baseItem);
  const cart = useSpaceStore((state) => state.cart);
  const selectedBooking = useSpaceStore((state) => state.selectedBooking);

  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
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

        if (payload?.space?.spaceId && payload?.selection?.startDateTime && payload?.selection?.endDateTime) {
          const created = await createBookingDraft(payload);
          const draft = created?.data?.draft;
          if (active && draft?.id) {
            router.replace(`/checkout/${draft.id}`);
            return;
          }
        }

        const latest = await getActiveBookingDraft();
        const existingDraft = latest?.data?.draft || null;
        if (active && existingDraft?.id) {
          router.replace(`/checkout/${existingDraft.id}`);
          return;
        }

        if (active) {
          setErrorMessage(
            'No active booking draft was found. Please return to a workspace and choose a slot first.',
          );
        }
      } catch (error) {
        if (!active) return;
        setErrorMessage(
          error?.response?.data?.error ||
            error?.message ||
            'Checkout could not be restored. Please try your booking again.',
        );
      }
    };

    resolveCheckoutDraft();

    return () => {
      active = false;
    };
  }, [baseItem, cart, router, selectedBooking, selectedSpace]);

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
      {errorMessage || 'Preparing your checkout...'}
    </div>
  );
}
