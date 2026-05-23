"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { clearAccessToken, getAccessToken } from "@/lib/api";
import {
  getAdminDestination,
  getLoginRouteForPath,
  getPostLoginDestination,
  redirectTo,
} from "@/lib/auth";

function withNext(loginRoute, pathname) {
  if (!pathname) return loginRoute;
  return `${loginRoute}?next=${encodeURIComponent(pathname)}`;
}

export function useProtectUserRoute() {
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();

  useEffect(() => {
    if (auth?.loading) return;

    const token = getAccessToken();
    if (!token) {
      router.replace(withNext("/login", pathname));
      return;
    }

    if (!auth?.role) {
      clearAccessToken();
      router.replace(withNext("/login", pathname));
      return;
    }

    if (auth?.isPendingAdmin) {
      router.replace("/kyc");
      return;
    }

    if (auth?.isAdmin) {
      const adminDestination = getAdminDestination();
      if (adminDestination !== pathname) {
        redirectTo(adminDestination, router);
      }
    }
  }, [auth?.isAdmin, auth?.isPendingAdmin, auth?.loading, auth?.role, pathname, router]);
}

export function useProtectAdminRoute() {
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();

  useEffect(() => {
    if (auth?.loading) return;

    const token = getAccessToken();
    if (!token) {
      router.replace(withNext("/admin-login", pathname));
      return;
    }

    if (auth?.isPendingAdmin) {
      router.replace("/kyc");
      return;
    }

    if (!auth?.isAdmin) {
      clearAccessToken();
      router.replace(withNext(getLoginRouteForPath(pathname || ""), pathname));
    }
  }, [auth?.isAdmin, auth?.isPendingAdmin, auth?.loading, pathname, router]);
}

export function useProtectPendingAdminRoute() {
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();

  useEffect(() => {
    if (auth?.loading) return;

    const token = getAccessToken();
    if (!token) {
      router.replace(withNext("/admin-login", pathname));
      return;
    }

    if (auth?.isPendingAdmin) {
      return;
    }

    if (auth?.isAdmin) {
      const adminDestination = getAdminDestination();
      if (adminDestination !== pathname) {
        redirectTo(adminDestination, router);
      }
      return;
    }

    if (!auth?.role) {
      clearAccessToken();
      router.replace(withNext("/admin-login", pathname));
      return;
    }

    router.replace(getPostLoginDestination({ role: auth.role, status: auth.status }));
  }, [
    auth?.isAdmin,
    auth?.isPendingAdmin,
    auth?.loading,
    auth?.role,
    auth?.status,
    pathname,
    router,
  ]);
}
