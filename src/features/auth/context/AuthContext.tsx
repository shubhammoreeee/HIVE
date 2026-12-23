
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

import { API_BASE_URL } from "../services/authService";

// User Role
export type UserRole = "admin" | "volunteer" | "judge";

// User Interface
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Register Interface
interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

// Auth Context Interface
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

  register: (data: RegisterData) => Promise<void>;
}

// Provider Props
interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Clear Stored Session
async function clearStoredSession() {
  await SecureStore.deleteItemAsync("authToken");
  await SecureStore.deleteItemAsync("refreshToken");
  await SecureStore.deleteItemAsync("authUser");
}

// Auth Provider
export const AuthProvider = ({
  children,
}: AuthProviderProps) => {

  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore Session
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedToken = await SecureStore.getItemAsync("authToken");
        const savedRefreshToken =
          await SecureStore.getItemAsync("refreshToken");
        const savedUser = await SecureStore.getItemAsync("authUser");

        if (savedToken && savedRefreshToken && savedUser) {
          setToken(savedToken);
          setRefreshToken(savedRefreshToken);
          setUser(JSON.parse(savedUser));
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

  // Login
  const login = async (
    userData: AuthUser,
    authToken: string,
    authRefreshToken: string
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

  // Logout
  const logout = async () => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);

    await clearStoredSession();
  };

  // Refresh Session
  const refreshSession = async (): Promise<string> => {

    if (!refreshToken) {
      await logout();
      throw new Error("Please login again.");
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/refresh`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${refreshToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Session refresh failed."
        );
      }

      const {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      } = result.data;

      if (!newAccessToken || !newRefreshToken) {
        throw new Error("Invalid token response.");
      }

      await Promise.all([
        SecureStore.setItemAsync("authToken", newAccessToken),
        SecureStore.setItemAsync("refreshToken", newRefreshToken),
      ]);

      setToken(newAccessToken);
      setRefreshToken(newRefreshToken);

      return newAccessToken;

    } catch (error) {
      await logout();
      throw error;
    }
  };

  // Register
  const register = async (data: RegisterData) => {

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Registration failed"
        );
      }

      console.log("Registration successful", result);

    } catch (error) {
      console.error("Registration error:", error);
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
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
};
