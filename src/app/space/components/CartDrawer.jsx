'use client';

import React from 'react';
import Icon from '../../../components/ui/AppIcon';
import { useRouter } from 'next/navigation';
import { useSpaceStore } from '../../../store/useSpaceStore';

/**
 * Props:
 *  - open: boolean
 *  - onClose: () => void
 */
export default function CartDrawer({ open = false, onClose = () => {} }) {
  const router = useRouter();

  // store selectors
  const cart = useSpaceStore((s) => s.cart) || [];
  const baseItem = useSpaceStore((s) => s.baseItem) || null;
  const removeFromCart = useSpaceStore((s) => s.removeFromCart);
  const updateCartQty = useSpaceStore((s) => s.updateCartQty);
  const clearCart = useSpaceStore((s) => s.clearCart);

  // helpers
  const formatINR = (n) =>
    '₹' + (Number.isFinite(Number(n)) ? Number(n).toLocaleString('en-IN') : '0');

  // addons total (items in cart are addons/resources/food etc)
  const addonsTotal = (cart || []).reduce(
    (s, it) => s + Number(it.unitPrice || 0) * (it.qty || 1),
    0
  );

  // ----- base / plan logic -----
  let planTotal = 0; // plan price (without addons)
  let planGst = 0;
  let planPriceOnly = 0; // plan price without gst
  let addonsGst = Math.round(addonsTotal * 0.18); // GST on addons (always 18%)

  if (baseItem?.source === 'plan') {
    // Prefer explicit meta fields (price, gst)
    const meta = baseItem.meta || {};
    const qty = Math.max(1, Number(baseItem.qty || 1));

    if (typeof meta.price === 'number' && !Number.isNaN(meta.price)) {
      planPriceOnly = Number(meta.price || 0) * qty;
      planGst = Number(meta.gst || 0) * qty; // meta.gst expected to be absolute amount PER unit
      planTotal = planPriceOnly + planGst;
    } else if (typeof meta.total === 'number' && !Number.isNaN(meta.total)) {
      // if meta.total provided (maybe total including GST)
      planTotal = Number(meta.total || 0) * qty;
      // try to derive planGst if provided separately
      planGst = Number(meta.gst || 0) * qty;
      planPriceOnly = planTotal - planGst;
    } else {
      // fallback: if baseItem.unitPrice is set and likely includes GST (common in some flows)
      planTotal = Number(baseItem.unitPrice || 0) * qty;
      planGst = Number(meta.gst || 0) * qty; // may be zero
      planPriceOnly = Math.max(0, planTotal - planGst);
    }
  }

  // ----- space logic -----
  let spaceBase = 0; // pre-GST base amount for "space" booking
  let spaceGst = 0;
  if (baseItem?.source === 'space') {
    const qty = Math.max(1, Number(baseItem.qty || 1));
    spaceBase = Number(baseItem.unitPrice || 0) * qty; // unitPrice is pre-GST for space
    // GST for space + addons
    spaceGst = Math.round((spaceBase + addonsTotal) * 0.18);
  }

  // ----- final aggregations -----
  // Subtotal shown = (planTotal OR spaceBase) + addonsTotal
  const subtotal = baseItem?.source === 'plan' ? planTotal + addonsTotal : spaceBase + addonsTotal;

  // GST to display:
  // - if plan selected: planGst (already included in planTotal) + addonsGst (addons taxed separately)
  // - if space selected: spaceGst (GST on space+addons)
  // - if no base item: addonsGst (GST on addons)
  let displayedGst = 0;
  if (baseItem?.source === 'plan') {
    displayedGst = (planGst || 0) + addonsGst;
  } else if (baseItem?.source === 'space') {
    displayedGst = spaceGst;
  } else {
    displayedGst = addonsGst;
  }

  // Total to pay:
  // - if plan: planTotal + addonsTotal + addonsGst (note: planTotal already includes planGst)
  // - if space: spaceBase + addonsTotal + spaceGst
  // - no base: addonsTotal + addonsGst
  const total =
    baseItem?.source === 'plan'
      ? (planTotal || 0) + addonsTotal + addonsGst
      : (spaceBase || 0) + addonsTotal + (baseItem?.source === 'space' ? spaceGst : addonsGst);

  // remove handler
  const handleRemove = (keyOrId) => {
    if (typeof removeFromCart === 'function') removeFromCart(keyOrId);
  };

  // qty handler: update store
  const handleQty = (item, nextQty) => {
    if (nextQty <= 0) return;
    if (typeof updateCartQty === 'function')
      updateCartQty(item._key || item.id || `${item.source}:${item.id}`, nextQty);
  };

  if (!open) return null;

  return (
    <>
      {/* backdrop */}

      {/* drawer */}
      <aside
        className="fixed right-0 top-16 h-[calc(100vh-64px)] z-50 w-[400px] max-w-full bg-card shadow-xl p-4 overflow-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Your Cart</h3>
        

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (typeof clearCart === 'function') {
                  if (window.confirm('Clear cart?')) clearCart();
                }
              }}
              className="rounded px-3 py-1 text-sm border border-border/50"
            >
              Clear
            </button>
            <button
              onClick={onClose}
              aria-label="Close cart"
              className="rounded-full p-2 hover:bg-muted"
            >
              <Icon name="XMarkIcon" size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {(cart || []).length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">Your cart is empty</div>
          ) : (
            cart.map((it) => (
              <div
                key={it._key || `${it.source}:${it.id}`}
                className="flex items-start gap-3 rounded-lg border p-3"
              >
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-sm">{it.name}</div>
                      <div className="text-xs text-muted-foreground">{it.type}</div>
                    </div>

                    <button
                      onClick={() => handleRemove(it._key || it.id)}
                      className="text-xs px-2 py-1 rounded hover:bg-muted"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQty(it, (it.qty || 1) - 1)}
                        disabled={(it.qty || 1) <= 1}
                        className="h-8 w-8 rounded border flex items-center justify-center"
                      >
                        <Icon name="MinusIcon" size={14} />
                      </button>

                      <input
                        type="number"
                        value={it.qty || 1}
                        onChange={(e) => {
                          const v = Math.max(1, parseInt(e.target.value || '1', 10));
                          handleQty(it, v);
                        }}
                        className="h-8 w-14 text-center rounded border"
                      />

                      <button
                        onClick={() => handleQty(it, (it.qty || 1) + 1)}
                        className="h-8 w-8 rounded border flex items-center justify-center"
                      >
                        <Icon name="PlusIcon" size={14} />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="font-medium">
                        {formatINR(Number(it.unitPrice || 0) * (it.qty || 1))}
                      </div>
                      {it.meta?.price ? (
                        <div className="text-xs text-muted-foreground">{`(${formatINR(it.meta.price)} + GST)`}</div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* footer totals */}
        <div className="mt-6 border-t pt-4">
          {/* If plan selected, show plan breakdown */}
          {baseItem?.source === 'plan' && (
            <>
              <div className="flex justify-between text-sm">
                <span>Plan (price)</span>
                <span>{formatINR(planPriceOnly)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Plan GST</span>
                <span>{formatINR(planGst)}</span>
              </div>

              <div className="flex justify-between text-sm border-t pt-2">
                <span>Addons</span>
                <span>{formatINR(addonsTotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Addons GST (18%)</span>
                <span>{formatINR(addonsGst)}</span>
              </div>
            </>
          )}

          {/* If space selected, show space + addons subtotal and GST on both */}
          {baseItem?.source === 'space' && (
            <>
              <div className="flex justify-between text-sm">
                <span>Space</span>
                <span>{formatINR(spaceBase)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Addons</span>
                <span>{formatINR(addonsTotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>GST (18%)</span>
                <span>{formatINR(spaceGst)}</span>
              </div>
            </>
          )}

          {/* No base item — only addons */}
          {!baseItem && (
            <>
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatINR(addonsTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>GST (18%)</span>
                <span>{formatINR(addonsGst)}</span>
              </div>
            </>
          )}

          {/* Total */}
          <div className="flex justify-between font-bold text-lg border-t mt-3 pt-3">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>

          <div className="mt-4 space-y-2">
            <button
              onClick={() => {
                onClose();
                router.push('/checkout');
              }}
              className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Checkout
            </button>

            <button
              onClick={() => {
                if (typeof clearCart === 'function') {
                  if (window.confirm('Clear cart?')) clearCart();
                }
              }}
              className="w-full rounded-lg border px-4 py-2 text-sm"
            >
              Clear Cart
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
