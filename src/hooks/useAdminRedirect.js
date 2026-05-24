"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { clearAccessToken, getAccessToken, getKycConfigAndStatus } from "@/lib/api";
import { getPostLoginDestination, redirectTo } from "@/lib/auth";

export const useRedirectIfLoggedIn = () => {
  const router = useRouter();

  useEffect(() => {
    let alive = true;

    const check = async () => {
      const token = getAccessToken();
      if (!token) return;

      try {
        const { role, status, customRoles } = await getKycConfigAndStatus();
        if (!alive) return;

        redirectTo(
          getPostLoginDestination({
            role,
            status,
            customRoles,
          }),
          router,
        );
      } catch (error) {
        console.error("Redirect check failed:", error);
        clearAccessToken();

        if (alive) {
          router.replace("/login");
        }
      }
    };

    check();

    return () => {
      alive = false;
    };
  }, [router]);
};

export const useRequireIdentifier = (identifier, fallback = "/login") => {
  const router = useRouter();

  useEffect(() => {
    if (!identifier) {
      router.replace(fallback);
    }
  }, [fallback, identifier, router]);
};

export default function useUserRedirectIfLoggedIn() {
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (auth?.loading) return;

    const token = getAccessToken();
    if (!token || searchParams?.get("intent")) return;

    if (auth?.role) {
      router.replace(getPostLoginDestination({ role: auth.role, status: auth.status }));
      return;
    }

    clearAccessToken();
    router.replace(pathname === "/signup" ? "/signup" : "/login");
  }, [auth?.loading, auth?.role, auth?.status, pathname, router, searchParams]);
}
