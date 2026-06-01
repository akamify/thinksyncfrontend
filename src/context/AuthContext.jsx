"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  getAccessToken,
  getKycConfigAndStatus,
  getUserProfile,
  clearAccessToken,
} from "../lib/api";
import { buildAuthState, getAuthUserFromResponse, getDefaultAuthState } from "../lib/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    ...getDefaultAuthState(),
    loading: true,
  });

  useEffect(() => {
    async function init() {
      try {
        const token = getAccessToken();

        if (!token) {
          setAuth({
            ...getDefaultAuthState(),
            loading: false,
          });
          return;
        }

        const [userRes, kycResult] = await Promise.allSettled([
          getUserProfile(),
          getKycConfigAndStatus(),
        ]);

        if (userRes.status !== "fulfilled" || !userRes.value) {
          throw userRes.status === "rejected" ? userRes.reason : new Error("Profile not found.");
        }

        const profile = userRes.value?.user || userRes.value;
        const kycRes = kycResult.status === "fulfilled" ? kycResult.value : null;
        const authUser = getAuthUserFromResponse(profile);

        setAuth(
          buildAuthState({
            role: kycRes?.role || authUser.role,
            accountType: kycRes?.accountType || profile?.accountType || null,
            companyId: kycRes?.companyId || profile?.companyId || null,
            company: kycRes?.company || profile?.company || null,
            workspaceAccess: kycRes?.workspaceAccess || null,
            workspaceHome: kycRes?.workspaceHome || null,
            whiteLabel: kycRes?.whiteLabel || null,
            branding: kycRes?.branding || null,
            isEmployee:
              kycRes?.isEmployee === true || profile?.isEmployee === true,
            isCompanyAdmin:
              kycRes?.isCompanyAdmin === true || profile?.isCompanyAdmin === true,
            status: kycRes?.status || authUser.status || profile?.status || null,
            customRoles: kycRes?.customRoles || authUser.customRoles,
            user: authUser.user,
          }),
        );
      } catch (err) {
        console.error("Auth init error:", err);
        clearAccessToken?.();
        setAuth({
          ...getDefaultAuthState(),
          loading: false,
        });
      }
    }

    init();
  }, []);

  const setAuthData = ({
    role,
    accountType,
    companyId = null,
    company = null,
    workspaceAccess = null,
    workspaceHome = null,
    whiteLabel = null,
    branding = null,
    isEmployee = false,
    isCompanyAdmin = false,
    status,
    customRoles = [],
    user = null,
  }) => {
    setAuth((prev) => ({
      ...prev,
      ...buildAuthState({
        role,
        accountType,
        companyId,
        company,
        workspaceAccess,
        workspaceHome,
        whiteLabel,
        branding,
        isEmployee,
        isCompanyAdmin,
        status,
        customRoles,
        user,
      }),
      loading: false,

    }));
  };

  const updateUser = (user) => {
    setAuth((prev) => ({
      ...prev,
      user: user || null,
    }));
  };

  const logout = () => {
    clearAccessToken?.();
    setAuth(getDefaultAuthState());
  };

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        setAuthData,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
