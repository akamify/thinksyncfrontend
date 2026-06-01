import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { produce } from 'immer';
import { getInventoryCategory } from '@/utils/workspaceExperience';

export const useSpaceStore = create(persist((set) => ({
  selectedSpace: null,
  setSelectedSpace: (space) => set({ selectedSpace: space }),
  clearSelectedSpace: () => set({ selectedSpace: null }),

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

  compareItems: [],
  addCompareItem: (space) =>
    set(
      produce((state) => {
        const id = String(space?._id || space?.id || '');
        if (!id) return;
        if (state.compareItems.some((item) => String(item?._id || item?.id) === id)) return;
        if (state.compareItems.length >= 4) return;
        state.compareItems.push(space);
      })
    ),
  removeCompareItem: (spaceId) =>
    set(
      produce((state) => {
        const id = String(spaceId || '');
        state.compareItems = state.compareItems.filter(
          (item) => String(item?._id || item?.id) !== id
        );
      })
    ),
  toggleCompareItem: (space) =>
    set(
      produce((state) => {
        const id = String(space?._id || space?.id || '');
        if (!id) return;

        const existingIndex = state.compareItems.findIndex(
          (item) => String(item?._id || item?.id) === id
        );

        if (existingIndex >= 0) {
          state.compareItems.splice(existingIndex, 1);
          return;
        }

        if (state.compareItems.length >= 4) return;

        const currentCategory = state.compareItems[0]
          ? getInventoryCategory(state.compareItems[0])
          : null;
        const nextCategory = getInventoryCategory(space);

        if (currentCategory && nextCategory && currentCategory !== nextCategory) return;

        state.compareItems.push(space);
      })
    ),
  clearCompareItems: () => set({ compareItems: [] }),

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
}), {
  name: 'thinksync-marketplace-selection',
 partialize: (state) => ({
  compareItems: state.compareItems,
}),
}));
