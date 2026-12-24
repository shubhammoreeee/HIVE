
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

import { refreshAuthToken } from "../services/authService";

// User roles
export type UserRole = "admin" | "user" | "judge";

// User interface
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Auth context interface
interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (
    user: AuthUser,
    token: string,
    refreshToken: string
  ) => Promise<void>;

  logout: () => Promise<void>;

  refreshSession: () => Promise<string>;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Provider props
interface AuthProviderProps {
  children: ReactNode;
}

// Clear stored session
async function clearStoredSession() {
  await Promise.all([
    SecureStore.deleteItemAsync("authToken"),
    SecureStore.deleteItemAsync("refreshToken"),
    SecureStore.deleteItemAsync("authUser"),
  ]);
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const [token, setToken] = useState<string | null>(null);

  const [refreshToken, setRefreshToken] = useState<string | null>(
    null
  );

  const [isLoading, setIsLoading] = useState(true);

  // Restore session when app starts
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedToken =
          await SecureStore.getItemAsync("authToken");

        const savedRefreshToken =
          await SecureStore.getItemAsync("refreshToken");

        const savedUser =
          await SecureStore.getItemAsync("authUser");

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

  // Login function
  const login = async (
    userData: AuthUser,
    authToken: string,
    authRefreshToken: string
  ) => {
    await Promise.all([
      SecureStore.setItemAsync("authToken", authToken),
      SecureStore.setItemAsync("refreshToken", authRefreshToken),
      SecureStore.setItemAsync(
        "authUser",
        JSON.stringify(userData)
      ),
    ]);

    setUser(userData);
    setToken(authToken);
    setRefreshToken(authRefreshToken);
  };

  // Logout function
  const logout = async () => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);

    await clearStoredSession();
  };

  // Refresh access token
  const refreshSession = async (): Promise<string> => {
    if (!refreshToken) {
      await logout();

      throw new Error(
        "No refresh token available. Please log in again."
      );
    }

    try {
      // Call refresh API from authService
      const response = await refreshAuthToken(refreshToken);

      const {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      } = response.data;

      if (!newAccessToken || !newRefreshToken) {
        throw new Error("Invalid token refresh response.");
      }

      // Save updated tokens
      await Promise.all([
        SecureStore.setItemAsync("authToken", newAccessToken),
        SecureStore.setItemAsync("refreshToken", newRefreshToken),
      ]);

      // Update React state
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

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}
