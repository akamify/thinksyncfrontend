"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getAccessToken, getKycConfigAndStatus } from "../lib/api";


export const useRedirectIfLoggedIn = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    async function check() {
      const token = getAccessToken();
      if (!token) return;

      // If the URL contains an auth intent, do not auto-redirect.
      // This lets fresh verify/otp flows work even if a token exists in storage.
      const intent = searchParams?.get?.("intent");
      if (intent) return;

      try {
        const { role, customRoles } = await getKycConfigAndStatus();

        const hasCustomRoles = customRoles?.length > 0;

        if (role === "pending_admin") {
          router.replace("/kyc");
          return;
        }

        if (role === "admin" || role === "super_admin" || hasCustomRoles) {
          router.replace("/admin");
          return;
        }

        // not an admin-like role -> let login continue (or redirect to /)
      } catch (err) {
        // If token invalid or API fails, send user to login (clearing bad state handled elsewhere).
        router.replace("/login");
      }
    }

    check();
    // watch searchParams string so effect re-runs when query changes
  }, [router, searchParams?.toString?.()]);
};


export const useRequireIdentifier = (identifier) => {
  const router = useRouter();

  useEffect(() => {
    async function check() {
      const token = getAccessToken();

      if (token) {
        try {
          const { role, customRoles } = await getKycConfigAndStatus();
          const hasCustomRoles = customRoles?.length > 0;

          if (role === "pending_admin") {
            router.replace("/kyc");
            return;
          }

          if (role === "admin" || role === "super_admin" || hasCustomRoles) {
            router.replace("/admin");
            return;
          }

          router.replace("/");
          return;
        } catch {
          router.replace("/login");
        }
      }

      if (!identifier) {
        router.replace("/login");
      }
    }

    check();
  }, [identifier, router]);
};



export default function useUserRedirectIfLoggedIn({ redirectUrl = "http://localhost:4028/landing-page" } = {}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    try {
      const token = getAccessToken();
      if (!token) return;

      const intent = searchParams?.get?.("intent");
      if (intent) return; 
      window.location.replace(redirectUrl);
    } catch (e) {
      console.log(e)
    
    }
    // re-run when search params string changes
  }, [searchParams?.toString?.()]);
}