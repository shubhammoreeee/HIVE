
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

import {
  loginUser,
  registerUser,
  refreshAuthToken,
} from "../services/authService";

import type {
  AuthUser,
  RegisterData,
  AuthResponse,
} from "../services/authService";

// Auth context interface
interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

// Clear stored authentication data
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

          const validRoles = ["admin", "user", "judge"];

          if (
            parsedUser.id &&
            parsedUser.email &&
            validRoles.includes(parsedUser.role)
          ) {
            setToken(savedToken);
            setRefreshToken(savedRefreshToken);
            setUser(parsedUser);
          } else {
            await clearStoredSession();
          }
        } else {
          await clearStoredSession();
        }
      } catch (error) {
        console.error("Session restoration failed:", error);

        setUser(null);
        setToken(null);
        setRefreshToken(null);

        await clearStoredSession();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // LOGIN
  const login = async (email: string, password: string) => {
    const response = await loginUser({
      email: email.trim().toLowerCase(),
      password,
    });

    const {
      user: userData,
      accessToken,
      refreshToken: newRefreshToken,
    } = response.data;

    await Promise.all([
      SecureStore.setItemAsync("authToken", accessToken),
      SecureStore.setItemAsync("refreshToken", newRefreshToken),
      SecureStore.setItemAsync(
        "authUser",
        JSON.stringify(userData)
      ),
    ]);

    setUser(userData);
    setToken(accessToken);
    setRefreshToken(newRefreshToken);
  };

  // REGISTER
  const register = async (
    data: RegisterData
  ): Promise<AuthResponse> => {
    return await registerUser({
      ...data,
      email: data.email.trim().toLowerCase(),
    });
  };

  // LOGOUT
  const logout = async () => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);

    await clearStoredSession();
  };

  // REFRESH ACCESS TOKEN
  const refreshSession = async (): Promise<string> => {
    if (!refreshToken) {
      await logout();

      throw new Error(
        "No refresh token available. Please log in again."
      );
    }

    try {
      const response = await refreshAuthToken(refreshToken);

      const {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      } = response.data;

      if (!newAccessToken || !newRefreshToken) {
        throw new Error("Invalid token refresh response.");
      }

      await Promise.all([
        SecureStore.setItemAsync("authToken", newAccessToken),
        SecureStore.setItemAsync(
          "refreshToken",
          newRefreshToken
        ),
      ]);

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
        register,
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
