"use client";

import CartDrawer from "./CartDrawer";
import { useSpaceStore } from "../../../store/useSpaceStore";

export default function CartDrawerWrapper() {
  const drawerOpen = useSpaceStore((s) => s.drawerOpen);
  const closeDrawer = useSpaceStore((s) => s.closeDrawer);

  return <CartDrawer open={drawerOpen} onClose={closeDrawer} />;
}