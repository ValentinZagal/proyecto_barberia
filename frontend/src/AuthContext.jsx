// src/AuthContext.jsx
import React, { createContext, useEffect, useState } from "react";
import axios from "./api/axios";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carga /api/me/ con el token que ya está en localStorage
  async function fetchMe() {
    try {
      const res = await axios.get("/me/");
      // 👇 guardamos TODO lo que manda el backend
      setUser(res.data);
    } catch (err) {
      console.error("Error al cargar /me/:", err.response?.data || err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, []);

  async function login(username, password) {
    setLoading(true);
    try {
      const res = await axios.post("/token/", { username, password });
      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);
      await fetchMe();
      return true;
    } catch (err) {
      console.error("Error en login:", err.response?.data || err);
      setUser(null);
      setLoading(false);
      return false;
    }
  }

  function logout() {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    setUser(null);
  }

  async function refreshUser() {
    await fetchMe();
  }

  const value = {
    user,
    loading,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
