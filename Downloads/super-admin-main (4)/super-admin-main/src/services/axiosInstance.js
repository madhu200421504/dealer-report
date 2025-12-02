// src/services/axiosInstance.js
import axios from "axios";
import { toast } from "react-toastify";

const axiosInstance = axios.create({
  baseURL: "https://your-api-url.com", // replace with your API base URL
  headers: { "Content-Type": "application/json" },
});

// Flag to prevent multiple logout attempts
let isLoggingOut = false;

// Request interceptor to attach token if available
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor to handle 401 globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Only handle logout once, even if multiple 401s occur
      if (!isLoggingOut) {
        isLoggingOut = true;
        toast.error("Session expired. Logging out...");
        localStorage.removeItem("authToken");

        // Small delay to ensure toast shows before redirect
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
