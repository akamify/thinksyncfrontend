"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  getAccessToken,
  getKycConfigAndStatus,
  getUserProfile,
  clearAccessToken,
} from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    loading: true,
    role: null,
    accountType: null,
    isEmployee: false,
    isCompanyAdmin: false,
    isAdmin: false,
    isPendingAdmin: false,
    status: null,
    customRoles: [],
    user: null,
  });

  useEffect(() => {
    async function init() {
      try {
        const token = getAccessToken();

        if (!token) {
          setAuth({
            loading: false,
            role: null,
            accountType: null,
            isEmployee: false,
            isCompanyAdmin: false,
            isAdmin: false,
            isPendingAdmin: false,
            status: null,
            customRoles: [],
            user: null,
          });
          return;
        }

        const [kycRes, userRes] = await Promise.all([
          getKycConfigAndStatus(),
          getUserProfile(),
        ]);

        const u = userRes?.user || userRes;
        const accountType = kycRes?.accountType || null;
        const roleValue = kycRes?.role || null;

        // Determine role flags
        const isAdmin = roleValue === "admin" || roleValue === "super_admin";
        const isPendingAdmin = roleValue === "pending_admin";
        const hasCustomRoles = kycRes?.customRoles?.length > 0;

        setAuth({
          loading: false,
          role: roleValue,
          accountType,
          isEmployee: accountType === "employee" || kycRes?.isEmployee === true,
          isCompanyAdmin:
            accountType === "company_admin" || kycRes?.isCompanyAdmin === true,
          isAdmin: isAdmin || hasCustomRoles,
          isPendingAdmin,
          status: kycRes?.status || null,
          customRoles: kycRes?.customRoles || [],
          user: {
            _id: u?._id,
            username: u?.username,
            email: u?.email,
            phoneNumber: u?.phoneNumber,
          },
        });
      } catch (err) {
        console.error("Auth init error:", err);
        setAuth({
          loading: false,
          role: null,
          accountType: null,
          isEmployee: false,
          isCompanyAdmin: false,
          isAdmin: false,
          isPendingAdmin: false,
          status: null,
          customRoles: [],
          user: null,
        });
      }
    }

    init();
  }, []);

  const setAuthData = ({
    role,
    accountType,
    isEmployee = false,
    isCompanyAdmin = false,
    status,
    customRoles = [],
    user = null,
  }) => {
    const normalizedRole = role ? String(role).toLowerCase() : null;
    const isAdmin = normalizedRole === "admin" || normalizedRole === "super_admin";
    const isPendingAdmin = normalizedRole === "pending_admin";
    const hasCustomRoles = customRoles?.length > 0;

    setAuth((prev) => ({
      ...prev,
      loading: false,
      role: normalizedRole,
      accountType: accountType || null,
      isEmployee: Boolean(isEmployee),
      isCompanyAdmin: Boolean(isCompanyAdmin),
      isAdmin: isAdmin || hasCustomRoles,
      isPendingAdmin,
      status: status || null,
      customRoles,
      user,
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
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setAuth({
      loading: false,
      role: null,
      accountType: null,
      isEmployee: false,
      isCompanyAdmin: false,
      isAdmin: false,
      isPendingAdmin: false,
      status: null,
      customRoles: [],
      user: null,
    });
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