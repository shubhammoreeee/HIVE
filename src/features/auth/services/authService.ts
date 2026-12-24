
import {API_BASE_URL} from "../../../core/config/env"

export type UserRole = "admin" | "judge" | "volunteer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  };
}

export interface RefreshResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

async function apiRequest<T>(
  endpoint: string,
  method: string,
  body?: unknown,
  token?: string
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(result.message || `Request failed: ${response.status}`);
    }

    return result as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Server timeout. Check your backend connection.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function loginUser(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/api/auth/login",
    "POST",
    credentials
  );
}

export function registerUser(
  registerData: RegisterData
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/api/auth/register",
    "POST",
    registerData
  );
}

export async function refreshAuthToken(
  refreshToken: string
): Promise<RefreshResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${refreshToken}`,
      "Content-Type": "application/json",
    },
  });

  const data: RefreshResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Token refresh failed");
  }

  return data;
}
