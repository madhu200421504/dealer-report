// src/services/masterService.js
import axios from 'axios';

// Login page ke same API URL use karein
const API_BASE_URL = 'https://dev.smartassistapp.in/api/';

// Create axios instance with proper configuration
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15000, // Thoda increase karein
});

// Login page wala token use karein
const getToken = () => {
  return localStorage.getItem('token') || localStorage.getItem('authToken');
};

// Add request interceptor to include auth token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors - UPDATED
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Sirf specific 401 errors par hi logout karein
    if (error.response?.status === 401) {
      // Check karein ki yeh pehla attempt hai ya nahi
      if (!originalRequest._retry) {
        originalRequest._retry = true;
        
        // Pehle token check karein
        const token = getToken();
        if (!token) {
          console.log('No token found, redirecting to login');
          handleLogout();
          return Promise.reject(error);
        }
        
        // Specific API endpoints ke liye alag handling
        const url = originalRequest.url || '';
        
        // Agar yeh public endpoint hai toh logout mat karo
        if (url.includes('login') || url.includes('public')) {
          return Promise.reject(error);
        }
        
        // Wait karein thoda sa aur retry karein
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        try {
          // Naya token ke saath request retry karein
          const newToken = getToken();
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return axiosInstance(originalRequest);
          }
        } catch (retryError) {
          console.log('Retry failed, redirecting to login');
          handleLogout();
        }
      } else {
        // Dobara 401 aaya toh logout karo
        console.log('Second 401 error, redirecting to login');
        handleLogout();
      }
    }
    
    return Promise.reject(error);
  }
);

const handleLogout = () => {
  // Confirm karein user se
  if (window.confirm('Your session has expired. Please login again.')) {
    localStorage.clear();
    window.location.href = '/login';
  }
};

export const masterService = {
  // Get all variants and models - CORRECTED ENDPOINTS
  getAllVariant: () => axiosInstance.get('dealer/vehicles/unique-all'),
  
  // Create variant
  createVariant: (payload) => axiosInstance.post('dealer/vehicles/variant/add', payload),
  
  // Update variant
  updateVariant: (payload) => axiosInstance.put(`dealer/variant/update/${payload.vehicleId}`, payload),
  
  // Delete variant
  deleteVariant: (payload) => axiosInstance.delete(`dealer/variant/delete/${payload.vehicleId}`),
  
  // Test API connectivity
  testConnection: () => axiosInstance.get('health-check'),
};

// Export token management functions
export const authService = {
  getToken,
  logout: handleLogout,
  isAuthenticated: () => {
    const token = getToken();
    return !!token;
  }
};