


"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearAccessToken, getAccessToken, getKycConfigAndStatus } from "../lib/api";

export const useRedirectIfLoggedIn = () => {
  const router = useRouter();

  useEffect(() => {
    let alive = true;

    const check = async () => {
      const token = getAccessToken();
      if (!token) return;

      try {
        const { role, customRoles } = await getKycConfigAndStatus();
        if (!alive) return;

        const hasCustomRoles = Array.isArray(customRoles) && customRoles.length > 0;

        if (role === "pending_admin") {
          router.replace("/kyc");
          return;
        }

        if (role === "admin" || role === "super_admin" || hasCustomRoles) {
          router.replace("/admin");
          return;
        }

        clearAccessToken();
        router.replace("/admin-login");
      } catch {
        clearAccessToken();
        router.replace("/admin-login");
      }
    };

    check();

    return () => {
      alive = false;
    };
  }, [router]);
};

export const useRequireIdentifier = (identifier) => {
  const router = useRouter();

  useEffect(() => {
    if (!identifier) {
      router.replace("/admin-login");
    }
  }, [identifier, router]);
};

export default function useUserRedirectIfLoggedIn({ redirectUrl = "/landing-page" } = {}) {
  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    const params =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const intent = params?.get("intent");
    if (intent) return;

    window.location.replace(redirectUrl);
  }, [redirectUrl]);
}


