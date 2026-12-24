
import { API_BASE_URL } from "../../../core/config/env";

// Login request interface
export interface LoginCredentials {
  email: string;
  password: string;
}

// Login response interface
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
    };
    accessToken: string;
    refreshToken: string;
  };
}

// Refresh token response interface
export interface RefreshResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

// Reusable fetch function with 10-second timeout
async function fetchWithTimeout(
  url: string,
  options: RequestInit
): Promise<Response> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 10000);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(
        "Server is taking too long to respond. Check your backend connection."
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// Login API
export async function loginUser(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    }
  );

  const data: LoginResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Login failed");
  }

  return data;
}

// Refresh token API
export async function refreshAuthToken(
  refreshToken: string
): Promise<RefreshResponse> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/auth/refresh`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${refreshToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data: RefreshResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Token refresh failed");
  }

  return data;
}
