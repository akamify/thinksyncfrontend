// api/SpaceApi.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // 👈 backend port
  withCredentials: true,
});

/* listing */
export const fetchSpaces = async () => {
  const { data } = await API.get("/api/spaces");
  return data.data;
};

/* detail */
export const fetchSpaceDetails = async (slug) => {
  const { data } = await API.get(`/api/space/${slug}`);
  return data.data;
};

/* ✅ BOOKING (FINAL ADD) */
export const createBooking = async (payload) => {
  const { data } = await API.post("/api/payout/booking", payload);
  return data;
};