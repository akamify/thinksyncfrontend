"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken, getKycConfigAndStatus } from "../lib/api";




export const useRedirectIfLoggedIn = () => {
  const router = useRouter();

  useEffect(() => {
    async function check() {
      const token = getAccessToken();
      if (!token) return;

      try {
        const { role, customRoles } = await getKycConfigAndStatus();

        const hasCustomRoles = customRoles?.length > 0;

        if (role === "pending_admin") {
          router.replace("/kyc");
          return;
        }

        if (role === "admin" || role === "super_admin" || hasCustomRoles) {
          router.replace("http://localhost:3000/admin");
          return;
        }

        // admin OR manager
      } catch {
        router.replace("/login");
      }
    }

    check();
  }, [router]);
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
            router.replace("http://localhost:3000/admin");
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
  useEffect(() => {
    try {
      const token = getAccessToken();
      if (!token) return;

      const params =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : null;
      const intent = params?.get("intent");
      if (intent) return; 
      window.location.replace(redirectUrl);
    } catch (e) {
      console.log(e)
    
    }
  }, [redirectUrl]);
}
