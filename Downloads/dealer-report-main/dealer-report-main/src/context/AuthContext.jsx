// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("userRole");
    const data = localStorage.getItem("userData");

    if (token && role && data) {
      try {
        setUser({ token, role, ...JSON.parse(data) });
      } catch (e) {
        localStorage.clear(); // if corrupted
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, token, role) => {
    localStorage.setItem("token", token);
    localStorage.setItem("userRole", role);
    localStorage.setItem("userData", JSON.stringify(userData));
    setUser({ token, role, ...userData });
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
