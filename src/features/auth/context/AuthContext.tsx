import React, { createContext, useContext, useState, useEffect } from "react";

import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../services/authService";

export type UserRole = "admin" | "volunteer" | "judge";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AuthUser, token: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

async function clearStoredSession() {
  await SecureStore.deleteItemAsync("authToken");
  await SecureStore.deleteItemAsync("refreshToken");
  await SecureStore.deleteItemAsync("authUser");
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session when app starts
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedToken = await SecureStore.getItemAsync("authToken");
        const savedRefreshToken =
          await SecureStore.getItemAsync("refreshToken");
        const savedUser = await SecureStore.getItemAsync("authUser");

        if (savedToken && savedRefreshToken && savedUser) {
          const parsedUser: AuthUser = JSON.parse(savedUser);

          setToken(savedToken);
          setRefreshToken(savedRefreshToken);
          setUser(parsedUser);
        } else {
          await clearStoredSession();
        }
      } catch (error) {
        console.error("Session restoration failed:", error);

        setToken(null);
        setRefreshToken(null);
        setUser(null);

        await clearStoredSession();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Save session after login
  // Save session after login
  const login = async (
    userData: AuthUser,
    authToken: string,
    authRefreshToken: string,
  ) => {
    await Promise.all([
      SecureStore.setItemAsync("authToken", authToken),
      SecureStore.setItemAsync("refreshToken", authRefreshToken),
      SecureStore.setItemAsync("authUser", JSON.stringify(userData)),
    ]);

    setUser(userData);
    setToken(authToken);
    setRefreshToken(authRefreshToken);
  };

  // Clear session during logout
  const logout = async () => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);

    await clearStoredSession();
  };

  // Get a new access token using the refresh token
  const refreshSession = async (): Promise<string> => {
    if (!refreshToken) {
      await logout();
      throw new Error("No refresh token available. Please log in again.");
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${refreshToken}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Session refresh failed.");
      }

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
        result.data;

      if (!newAccessToken || !newRefreshToken) {
        throw new Error("Invalid token refresh response.");
      }

      // Save the new tokens
      await SecureStore.setItemAsync("authToken", newAccessToken);
      await SecureStore.setItemAsync("refreshToken", newRefreshToken);

      setToken(newAccessToken);
      setRefreshToken(newRefreshToken);

      return newAccessToken;
    } catch (error) {
      await logout();
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        refreshToken,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
