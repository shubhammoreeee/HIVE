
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
  UserRole,
  AuthResponse,
} from "../services/authService";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const savedToken = await SecureStore.getItemAsync("authToken");
      const savedRefreshToken = await SecureStore.getItemAsync("refreshToken");
      const savedUser = await SecureStore.getItemAsync("authUser");

      if (savedToken && savedRefreshToken && savedUser) {
        const parsedUser: AuthUser = JSON.parse(savedUser);

        const validRoles: UserRole[] = [
          "admin",
          "judge",
          "volunteer",
        ];

        if (
          parsedUser.id &&
          parsedUser.email &&
          validRoles.includes(parsedUser.role)
        ) {
          setToken(savedToken);
          setRefreshToken(savedRefreshToken);
          setUser(parsedUser);
        }
      }
    } catch (error) {
      console.log("Restore session error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // LOGIN
  const login = async (email: string, password: string) => {
    const response = await loginUser({
      email: email.trim().toLowerCase(),
      password,
    });

    const {
      user,
      accessToken,
      refreshToken: newRefreshToken,
    } = response.data;

    await SecureStore.setItemAsync("authToken", accessToken);
    await SecureStore.setItemAsync("refreshToken", newRefreshToken);
    await SecureStore.setItemAsync("authUser", JSON.stringify(user));

    setUser(user);
    setToken(accessToken);
    setRefreshToken(newRefreshToken);
  };

  // REGISTER
  const register = async (data: RegisterData): Promise<AuthResponse> => {
    const response = await registerUser(data);

    console.log("Registration response:", response);

    return response;
  };

  // LOGOUT
  const logout = async () => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);

    await SecureStore.deleteItemAsync("authToken");
    await SecureStore.deleteItemAsync("refreshToken");
    await SecureStore.deleteItemAsync("authUser");
  };

  // REFRESH TOKEN
  const refreshSession = async () => {
    if (!refreshToken) {
      throw new Error("Refresh token not found");
    }

    const response = await refreshAuthToken(refreshToken);

    const newAccessToken = response.data.accessToken;
    const newRefreshToken = response.data.refreshToken;

    await SecureStore.setItemAsync("authToken", newAccessToken);
    await SecureStore.setItemAsync("refreshToken", newRefreshToken);

    setToken(newAccessToken);
    setRefreshToken(newRefreshToken);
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
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
