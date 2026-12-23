"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  getStoredUser,
  getToken,
  clearAuth,
  getMe,
  login as apiLogin,
  signup as apiSignup,
  type UserProfile,
} from "@/lib/api";

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  signup: (name: string, email: string, password: string) => Promise<UserProfile>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => ({} as UserProfile),
  signup: async () => ({} as UserProfile),
  logout: () => {},
  refreshUser: async () => {},
});

const UNPROTECTED = ["/login", "/signup"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => getStoredUser());
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    const stored = getStoredUser();
    if (stored) setUser(stored);
    try {
      const fresh = await getMe();
      setUser(fresh);
    } catch {
      // If token is invalid or server unavailable, fallback to stored user if available
      const fallback = getStoredUser();
      if (!fallback) {
        clearAuth();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Route protection
  useEffect(() => {
    if (isLoading) return;
    const onUnprotected = UNPROTECTED.includes(pathname);
    if (!user && !onUnprotected) {
      router.replace("/login");
    } else if (user && onUnprotected) {
      router.replace("/");
    }
  }, [user, isLoading, pathname, router]);

  const login = async (email: string, password: string): Promise<UserProfile> => {
    const res = await apiLogin(email, password);
    setUser(res.user);
    setIsLoading(false);
    return res.user;
  };

  const signup = async (name: string, email: string, password: string): Promise<UserProfile> => {
    const res = await apiSignup(name, email, password);
    setUser(res.user);
    setIsLoading(false);
    return res.user;
  };

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    router.replace("/login");
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
