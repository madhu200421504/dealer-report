import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext';
import Login from '../pages/Login/Login.jsx';
import ProtectedRoute from './ProtectedRoute';
import GMDashboard from '../pages/Dashboard/GMDashboard';
import DealerDashboard from '../pages/Dashboard/DealerDashboard';
import Unauthorized from '../pages/Unauthorized/Unauthorized';

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
      </div>
    );
  }

  const getRedirectPath = () => {
    if (!user) return "/login";
    return user.role === 'GM' ? "/gm/dashboard" : "/dealer/dashboard";
  };

  return (
    <Routes>
      {/* Root path redirects based on user role */}
      <Route 
        path="/" 
        element={<Navigate to={getRedirectPath()} replace />} 
      />
      
      {/* Login route - redirect if already logged in */}
      <Route 
        path="/login" 
        element={
          user ? (
            <Navigate to={getRedirectPath()} replace />
          ) : (
            <Login />
          )
        } 
      />

    <Route
  path="/gm/dashboard/*"
  element={
    <ProtectedRoute allowedRoles={['GM']}>
      <GMDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/dealer/dashboard/*"
  element={
    <ProtectedRoute allowedRoles={['DEALER', 'CEO']}>
      <DealerDashboard />
    </ProtectedRoute>
  }
/>


      {/* Unauthorized page */}
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;