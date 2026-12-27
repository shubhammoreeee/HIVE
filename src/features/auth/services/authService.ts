
import { API_BASE_URL } from "../../../core/config/env";

// Keep these role values identical to your backend.
export type UserRole = "admin" | "user" | "judge";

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

// General API response
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user?: AuthUser;
    accessToken?: string;
    refreshToken?: string;
    [key: string]: unknown;
  };
}

// Login response: tokens and user are required
export interface LoginResponse extends AuthResponse {
  data: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  };
}

// Refresh response
export interface RefreshResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

// Reusable API request function
async function apiRequest<T>(
  endpoint: string,
  method: string,
  body?: unknown,
  token?: string
): Promise<T> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 10000);

  try {
    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),
        },
        ...(body !== undefined
          ? { body: JSON.stringify(body) }
          : {}),
        signal: controller.signal,
      }
    );

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(
        result.message || `Request failed: ${response.status}`
      );
    }

    return result as T;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw new Error(
        "Server timeout. Check your backend connection."
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// Login API
export function loginUser(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>(
    "/api/auth/login",
    "POST",
    credentials
  );
}

// Registration API
export function registerUser(
  registerData: RegisterData
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/api/auth/register",
    "POST",
    registerData
  );
}

// Refresh token API
export function refreshAuthToken(
  refreshToken: string
): Promise<RefreshResponse> {
  return apiRequest<RefreshResponse>(
    "/api/auth/refresh",
    "POST",
    undefined,
    refreshToken
  );
}
