"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getAccessToken, getKycConfigAndStatus, getUserProfile } from "../lib/api";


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
          setAuth({
            loading: false,
            role: null,
            status: null,
            customRoles: [],
            user: null,
          });
          return;
        }

        // const res = await getKycConfigAndStatus();

        const [kycRes, userRes] = await Promise.all([
          getKycConfigAndStatus(),
          getUserProfile(),
        ]);

        const u = userRes?.user || userRes;

        setAuth({
          loading: false,
          role: kycRes?.role || null,
          status: kycRes?.status || null,
          customRoles: kycRes?.customRoles || [],
          user: {
            _id: u?._id,                 // 🔥 important
            username: u?.username,       // 🔥 correct field
            email: u?.email,
            phoneNumber: u?.phoneNumber, // 🔥 correct field
          },
        });
      } catch (err) {
        setAuth({
          loading: false,
          role: null,
          status: null,
          customRoles: [],
          user: null,
        });
      }
    }

    init();
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);