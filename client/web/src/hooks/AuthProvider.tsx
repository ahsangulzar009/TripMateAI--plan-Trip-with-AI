
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { tripApi } from "@/lib/tripApiCall";

type User = {
  id: string;
  email: string;
  name: string | null;
  role: "ADMIN" | "USER";
  tripCoins: number
};

type LogoutResult = {
  success: boolean;
  message: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  logout: () => Promise<LogoutResult>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function refreshUser() {
    try {
      const { data, status } = await tripApi.getCurrentUser();
      setUser(status === 200 && data.success ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isCancelled = false;
    if (!isCancelled) refreshUser();

    return () => {
      isCancelled = true;
    };
  }, []);

  async function logout(): Promise<LogoutResult> {
    try {
      const { data } = await tripApi.logout();

      if (!data?.success) {
        return {
          success: data.success,
          message: data.message
        };
      }

      setUser(null);

      router.replace("/login");
      router.refresh();

      return {
        success: true,
        message: "Logged out successfully",
      };
    } catch {
      return {
        success: false,
        message: "Logout failed",
      };
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return ctx;
}
