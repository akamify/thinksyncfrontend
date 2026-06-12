'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import CheckoutUI from '../components/CheckoutUI';
import OfferApplyCard from '../components/OfferApplyCard';
import { loadCashfreeSdk } from '../../../lib/checkoutUtils';
import {
  cancelBookingDraft,
  checkoutBookingDraft,
  getBookingDraft,
  verifyRazorpayPayment,
  updateBookingDraft,
} from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { redirectToLoginWithIntent } from '../../../lib/auth';
import { useSpaceStore } from '../../../store/useSpaceStore';
import { useWorkingDraftStore } from '../../../store/useWorkingDraftStore';

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN');
}

function getIssueMessage(error) {
  const issues = error?.response?.data?.data?.draft?.validation?.issues || [];
  if (issues.length > 0) {
    return issues.map((issue) => issue?.message).filter(Boolean).join(' ');
  }

  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong while preparing checkout.'
  );
}

function getDraftCompletionRoute(draft) {
  return draft?.selection?.purchaseIntent === 'PLAN_MEMBERSHIP'
    ? '/dashboard/plan-reservations'
    : '/dashboard/bookings';
}

export default function CheckoutDraftPage({ params }) {
  const resolvedParams = React.use(params);
  const draftId = resolvedParams?.draftId;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const clearCart = useSpaceStore((state) => state.clearCart);
  const clearBaseItem = useSpaceStore((state) => state.clearBaseItem);
  const clearSelectedBooking = useSpaceStore((state) => state.clearSelectedBooking);
  const clearSelectedSpace = useSpaceStore((state) => state.clearSelectedSpace);
  const clearWorkingDraft = useWorkingDraftStore((state) => state.clearDraft);
  const setCheckoutResumeState = useWorkingDraftStore((state) => state.setCheckoutResumeState);

  const [draft, setDraft] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [method, setMethod] = useState('upi');
  const [couponCode, setCouponCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const draftRef = useRef(null);
  const saveTimerRef = useRef(null);
  const hydratedRef = useRef(false);
  const razorpayDismissedRef = useRef(false);

  const clearSelectionState = useCallback(() => {
    clearCart?.();
    clearBaseItem?.();
    clearSelectedBooking?.();
    clearSelectedSpace?.();
    clearWorkingDraft?.();
  }, [clearBaseItem, clearCart, clearSelectedBooking, clearSelectedSpace, clearWorkingDraft]);

  const applyDraft = useCallback((nextDraft, { syncLocal = false } = {}) => {
    draftRef.current = nextDraft || null;
    setDraft(nextDraft || null);

    if (syncLocal && nextDraft) {
      setCheckoutResumeState({
        draftId: nextDraft.id || nextDraft._id || '',
        bookingId: nextDraft.checkout?.bookingId || '',
      });
      setSpecialRequests(nextDraft.specialRequests || '');
      setMethod(nextDraft.checkout?.paymentMethod || 'upi');
      setCouponCode(nextDraft.pricingSummary?.couponCode || '');
      hydratedRef.current = true;
    }
  }, [setCheckoutResumeState]);

  const loadDraft = useCallback(async () => {
    if (!draftId) {
      setErrorMessage('Booking draft is missing.');
      setInitializing(false);
      return;
    }

    try {
      setInitializing(true);
      setErrorMessage('');
      const result = await getBookingDraft(draftId);
      const nextDraft = result?.data?.draft || null;

      if (!nextDraft) {
        setErrorMessage('Booking draft was not found.');
        return;
      }

      if (nextDraft.status === 'completed') {
        clearSelectionState();
        router.replace(getDraftCompletionRoute(nextDraft));
        return;
      }

      applyDraft(nextDraft, { syncLocal: true });
    } catch (error) {
      setErrorMessage(getIssueMessage(error));
    } finally {
      setInitializing(false);
    }
  }, [applyDraft, clearSelectionState, draftId, router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user?._id) {
      redirectToLoginWithIntent(router);
      return;
    }

    loadDraft();
  }, [authLoading, loadDraft, router, user?._id]);

  const localDirty = useMemo(() => {
    if (!draft) return false;
    return (
      specialRequests !== (draft.specialRequests || '') ||
      method !== (draft.checkout?.paymentMethod || 'upi') ||
      couponCode !== (draft.pricingSummary?.couponCode || '')
    );
  }, [couponCode, draft, method, specialRequests]);

  const persistDraftNow = useCallback(async () => {
    if (!draftRef.current || !localDirty) {
      return draftRef.current;
    }

    try {
      setSaving(true);
      setErrorMessage('');
      const result = await updateBookingDraft(draftId, {
        version: draftRef.current.version,
        specialRequests,
        pricingSummary: {
          couponCode,
        },
        checkout: {
          paymentMethod: method,
        },
      });

      const nextDraft = result?.data?.draft || draftRef.current;
      draftRef.current = nextDraft;
      setDraft(nextDraft);
      return nextDraft;
    } catch (error) {
      if (error?.response?.status === 409) {
        const latestDraft = error?.response?.data?.data?.draft || null;
        if (latestDraft) {
          applyDraft(latestDraft, { syncLocal: true });
        }
      }

      setErrorMessage(getIssueMessage(error));
      return null;
    } finally {
      setSaving(false);
    }
  }, [applyDraft, couponCode, draftId, localDirty, method, specialRequests]);

  useEffect(() => {
    if (!draft || !hydratedRef.current || !localDirty) return undefined;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      persistDraftNow();
    }, 700);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [draft, localDirty, persistDraftNow]);

  const handleConfirm = async () => {
    if (!draftRef.current || submitting) return;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    const persisted = await persistDraftNow();
    if (!persisted) return;

    setSubmitting(true);
    setErrorMessage('');

    try {
      const result = await checkoutBookingDraft(draftId, {
        paymentMethod: method,
        specialRequests,
      });
      const { payment, gateway, bookingId, alreadyCompleted } = result?.data || {};

      if (alreadyCompleted || !gateway) {
        clearSelectionState();
        router.replace(getDraftCompletionRoute(persisted));
        return;
      }

      if (gateway === 'razorpay') {
        if (typeof window.Razorpay !== 'function') {
          throw new Error('Razorpay checkout is still loading. Please try again.');
        }

        razorpayDismissedRef.current = false;
        const modalAmount =
          Number(
            payment?.amount ??
              payment?.raw?.amount ??
              Math.round(
                Number(
                  result?.data?.finalAmount ??
                    persisted?.livePricingSummary?.totalAmount ??
                    persisted?.pricingSummary?.totalAmount ??
                    0
                ) * 100
              )
          ) || 0;

        const options = {
          key: payment.key,
          amount: modalAmount,
          currency: 'INR',
          order_id: payment.orderId,
          name: 'ThinkSync',
          description: 'Workspace booking payment',
          prefill: {
            name: user?.username || user?.displayName || '',
            email: user?.email || '',
            contact: user?.phoneNumber || '',
          },
          modal: {
            ondismiss: () => {
              razorpayDismissedRef.current = true;
              setErrorMessage('Payment window closed. Your booking is still saved and you can retry anytime.');
            },
          },
          handler: async (response) => {
            try {
              const verification = await verifyRazorpayPayment({
                orderId: payment.orderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              });

              if (verification?.success === false) {
                throw new Error(verification?.error || 'Payment verification failed');
              }

              clearSelectionState();
              router.replace(getDraftCompletionRoute(persisted));
            } catch (verificationError) {
              setErrorMessage(
                verificationError?.message || 'Payment verification failed.',
              );
            }
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response) => {
          if (razorpayDismissedRef.current) {
            razorpayDismissedRef.current = false;
            return;
          }
          setErrorMessage(
            response?.error?.description || 'Payment failed. You can retry from this draft.',
          );
        });
        rzp.open();
      } else if (gateway === 'cashfree') {
        const sessionId = payment?.payment_session_id;
        if (!sessionId) {
          throw new Error('Payment session could not be created.');
        }

        const Cashfree = await loadCashfreeSdk();
        const cashfreeEnvironment = String(
          process.env.NEXT_PUBLIC_CASHFREE_ENV || 'sandbox',
        ).toLowerCase();
        const mode =
          cashfreeEnvironment === 'prod' || cashfreeEnvironment === 'production'
            ? 'production'
            : 'sandbox';

        const cf = Cashfree({ mode });
        const checkoutResult = await cf.checkout({
          paymentSessionId: sessionId,
          redirectTarget: '_self',
        });

        if (checkoutResult?.error) {
          throw new Error(checkoutResult.error.message || 'Cashfree checkout failed');
        }
      } else {
        throw new Error('Unsupported payment gateway');
      }

      if (bookingId) {
        await loadDraft();
      }
    } catch (error) {
      if (error?.response?.status === 409) {
        const latestDraft = error?.response?.data?.data?.draft || null;
        if (latestDraft) {
          applyDraft(latestDraft, { syncLocal: true });
        }
      }
      setErrorMessage(getIssueMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = async () => {
    try {
      await cancelBookingDraft(draftId, { reason: 'user_cleared_checkout' });
    } catch {
      // best-effort cancellation; local recovery still matters
    }

    clearSelectionState();
    router.replace('/');
  };

  const pricing = draft?.livePricingSummary || draft?.pricingSummary || {};
  const validationIssues = draft?.validation?.issues || [];

  if (initializing || authLoading) {
    return null;
  }

  if (!draft) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
        {errorMessage || 'This booking draft is unavailable.'}
      </div>
    );
  }

  return (
    <div>
      {errorMessage ? (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        </div>
      ) : null}

      <CheckoutUI
        selectedSpaceName={
          draft?.space?.name || draft?.space?.spaceType || 'Workspace'
        }
        displayStart={formatDateTime(draft?.selection?.startDateTime)}
        displayEnd={formatDateTime(draft?.selection?.endDateTime)}
        lineItems={pricing?.lineItems || []}
        subtotal={pricing?.basePrice || 0}
        gstAmount={pricing?.gstAmount || 0}
        total={pricing?.totalAmount || 0}
        finalTotal={pricing?.totalAmount || 0}
        discountAmount={pricing?.discount || 0}
        specialRequests={specialRequests}
        setSpecialRequests={setSpecialRequests}
        method={method}
        setMethod={setMethod}
        loading={submitting || saving}
        durableBookingStatus={draft?.status || 'active'}
        isRetryPayment={Boolean(draft?.checkout?.bookingId)}
        onConfirm={handleConfirm}
        onBack={() => router.back()}
        onClear={handleClear}
        unresolvedPlanId={
          draft?.selection?.purchaseIntent === 'PLAN_MEMBERSHIP' &&
          !draft?.selection?.planId
        }
        validationIssues={validationIssues}
        couponSection={
          draft?.space?.spaceId ? (
            <OfferApplyCard
              spaceId={draft.space.spaceId}
              planType={draft?.selection?.bookingType || 'daily'}
              bookingAmount={pricing?.totalAmount || 0}
              userId={user?._id}
              appliedOffer={
                couponCode
                  ? {
                      code: couponCode,
                      finalAmount: pricing?.totalAmount || 0,
                      discountAmount: pricing?.discount || 0,
                    }
                  : null
              }
              onApplied={(offer) => setCouponCode(offer?.code || '')}
              onCleared={() => setCouponCode('')}
            />
          ) : null
        }
      />
    </div>
  );
}
