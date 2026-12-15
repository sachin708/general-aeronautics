"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { tokenStore } from "@/lib/api";
import { authService } from "@/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, restore the session if a token is saved.
  useEffect(() => {
    async function restoreSession() {
      if (!tokenStore.get()) return setLoading(false);
      try {
        const { data } = await authService.me();
        setUser(data.user);
      } catch {
        tokenStore.clear();
      } finally {
        setLoading(false);
      }
    }
    restoreSession();

    // api.js fires this when the server rejects our token.
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  function saveSession({ user, token }) {
    tokenStore.set(token);
    setUser(user);
  }

  async function login(credentials) {
    const { data } = await authService.login(credentials);
    saveSession(data);
  }

  async function register(details) {
    const { data } = await authService.register(details);
    saveSession(data);
  }

  function logout() {
    tokenStore.clear();
    setUser(null);
  }

  const value = { user, loading, isAdmin: user?.role === "ADMIN", login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
