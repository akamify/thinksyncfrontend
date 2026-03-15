"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getAccessToken, getKycConfigAndStatus } from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    loading: true,
    role: null,
    status: null,
    customRoles: [],
  });

  useEffect(() => {
    async function init() {
      try {
        const token = getAccessToken();

        if (!token) {
          setAuth({ loading: false, role: null, status: null, customRoles: [] });
          return;
        }

        const res = await getKycConfigAndStatus();

        setAuth({
          loading: false,
          role: res?.role || null,
          status: res?.status || null,
          customRoles: res?.customRoles || [],
        });
      } catch (err) {
        setAuth({ loading: false, role: null, status: null, customRoles: [] });
      }
    }

    init();
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);