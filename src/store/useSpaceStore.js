import { create } from 'zustand';
import { produce } from 'immer';

export const useSpaceStore = create((set) => ({
  selectedSpace: null,
  setSelectedSpace: (space) => set({ selectedSpace: space }),

  baseItem: null,
  setBaseItem: (item) => set({ baseItem: item }),
  clearBaseItem: () => set({ baseItem: null }),

  selectedResourceId: null,
  setSelectedResourceId: (id) => set({ selectedResourceId: id }),
  clearSelectedResourceId: () => set({ selectedResourceId: null }),

  // ✅ NEW: one source of truth for calendar scope
  bookingTarget: null,
  setBookingTarget: (target) => set({ bookingTarget: target }),
  clearBookingTarget: () => set({ bookingTarget: null }),

  selectedBooking: null,
  setSelectedBooking: (booking) => set({ selectedBooking: booking }),
  clearSelectedBooking: () => set({ selectedBooking: null }),

  cart: [],

  addToCart: (entry) =>
    set(
      produce((state) => {
        const bookingKey =
          entry.meta?.bookingSignature ||
          [
            entry.source || 'resource',
            entry.id,
            entry.meta?.bookingType || '',
            entry.meta?.bookingDate || '',
            entry.meta?.startDateTime || '',
            entry.meta?.endDateTime || '',
          ].join(':');

        const normalized = {
          ...entry,
          _key: bookingKey,
          qty: Math.max(1, entry.qty || 1),
          unitPrice: Number(entry.unitPrice || 0),
        };

        const existingIndex = state.cart.findIndex((c) => c._key === bookingKey);

        if (existingIndex >= 0) {
          const existingItem = state.cart[existingIndex];

          if (existingItem.type === 'food') {
            existingItem.qty += normalized.qty;
            return;
          }

          state.cart[existingIndex] = {
            ...existingItem,
            ...normalized,
          };
          return;
        }

        state.cart.push(normalized);
      })
    ),

  removeFromCart: (keyOrId) =>
    set(
      produce((state) => {
        state.cart = state.cart.filter(
          (c) => c._key !== keyOrId && `${c.source}:${c.id}` !== keyOrId
        );
      })
    ),

  updateCartQty: (keyOrId, qty) =>
    set(
      produce((state) => {
        const i = state.cart.findIndex(
          (c) => c._key === keyOrId || `${c.source}:${c.id}` === keyOrId
        );

        if (i >= 0) {
          const item = state.cart[i];
          if (item.type !== 'food') return;
          item.qty = Math.max(1, qty);
        }
      })
    ),

  clearCart: () => set({ cart: [] }),
}));
