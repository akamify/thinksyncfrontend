// src/store/useSpaceStore.js
import { create } from 'zustand';
import { produce } from 'immer';


export const useSpaceStore = create((set, get) => ({

  // 🔥 drawer state
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),

  selectedSpace: null,
  setSelectedSpace: (space) => set({ selectedSpace: space }),

  baseItem: null,
  setBaseItem: (item) => set({ baseItem: item }),
  clearBaseItem: () => set({ baseItem: null }),

  cart: [],

  addToCart: (entry) =>
    set(
      produce((state) => {
        const key = `${entry.source || "resource"}:${entry.id}`;
        const i = state.cart.findIndex((c) => c._key === key);

        const normalized = {
          ...entry,
          _key: key,
          qty: Math.max(1, entry.qty || 1),
          unitPrice: Number(entry.unitPrice || 0),
        };

        if (i >= 0) state.cart[i].qty += normalized.qty;
        else state.cart.push(normalized);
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
        if (i >= 0) state.cart[i].qty = Math.max(1, qty);
      })
    ),

  clearCart: () => set({ cart: [] }),
}));
