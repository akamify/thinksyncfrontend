import { create } from "zustand";
import { produce } from "immer";

export const useSpaceStore = create((set) => ({
  selectedSpace: null,
  setSelectedSpace: (space) => set({ selectedSpace: space }),

  baseItem: null,
  setBaseItem: (item) => set({ baseItem: item }),
  clearBaseItem: () => set({ baseItem: null }),

  selectedBooking: null,
  setSelectedBooking: (booking) => set({ selectedBooking: booking }),
  clearSelectedBooking: () => set({ selectedBooking: null }),

  cart: [],

  // ✅ FIXED ADD TO CART
  addToCart: (entry) =>
    set(
      produce((state) => {
        const key = `${entry.source || "resource"}:${entry.id}`;
        const existingIndex = state.cart.findIndex((c) => c._key === key);

        const normalized = {
          ...entry,
          _key: key,
          qty: Math.max(1, entry.qty || 1),
          unitPrice: Number(entry.unitPrice || 0),
        };

        // 🔥 RULES:
        // 1. FOOD → quantity increase allowed
        // 2. RESOURCE (meeting room etc.) → only one allowed

        if (existingIndex >= 0) {
          const existingItem = state.cart[existingIndex];

          if (existingItem.type === "food") {
            // ✅ food → increase qty
            existingItem.qty += normalized.qty;
          } else {
            // ❌ resource → ignore duplicate
            return;
          }
        } else {
          state.cart.push(normalized);
        }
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

          // ❌ resource qty change not allowed
          if (item.type !== "food") return;

          item.qty = Math.max(1, qty);
        }
      })
    ),

  clearCart: () => set({ cart: [] }),
}));