// lib/centralapi.js
import axios from "axios";
import { clearAuthStorage, getCurrentRelativeUrl, getLoginRouteForPath } from "./auth";
import { getApiBaseUrl } from "./apiBase";

const api = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true, // cookies/refresh token ke liye
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatic token attach (har request mein)
api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatic refresh on 401
let isRefreshing = false;
let failedQueue = [];
const PUBLIC_ENDPOINTS = [
  "/send-otp",
  "/verify-otp",
  "/signup",
  "/auth/password-signup",
  "/auth/password-login",
  "/auth/forgot-password/request",
  "/auth/forgot-password/verify",
  "/auth/forgot-password/reset",
  "/auth/2fa/verify-login",
  "/enquiries",
  "/visit-requests",
];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || "";
    const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) =>
      requestUrl.includes(endpoint),
    );
    const hasToken =
      typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"));

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !isPublicEndpoint &&
      hasToken
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${api.defaults.baseURL}/refresh-token`,
          {},
          { withCredentials: true },
        );

        const newToken = data.accessToken;
        localStorage.setItem("accessToken", newToken);

        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAuthStorage();

        if (typeof window !== "undefined") {
          const loginRoute = getLoginRouteForPath(getCurrentRelativeUrl());
          window.location.replace(loginRoute);
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
