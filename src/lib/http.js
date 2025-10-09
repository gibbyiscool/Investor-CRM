import axios from "axios";

// Use VITE_API_URL if set, otherwise proxy "/api" (via vite.config.js)
const baseURL = import.meta?.env?.VITE_API_URL || "/api";

export const http = axios.create({
  baseURL,
  timeout: 15000
});

// Attach auth token automatically (optional)
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
