export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

export type UserRole = "admin" | "user" | "judge";
export type RegistrationRole = UserRole | "volunteer";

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
  role: RegistrationRole;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface UpdateProfileData {
  name?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export interface UpdateProfileResponse {
  user: {
    id: string;
    name: string;
    email: string;
    updatedAt: string;
  };
  accessToken?: string;
  refreshToken?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

// COMMON API REQUEST FUNCTION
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

    const result: ApiResponse<T> = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Something went wrong"
      );
    }

    return result.data;
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw new Error("Request timed out. Please try again.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// LOGIN
export async function loginUser(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/api/auth/login",
    "POST",
    credentials
  );
}

// REGISTER
export async function registerUser(
  data: RegisterData
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/api/auth/register",
    "POST",
    data
  );
}

// GET CURRENT USER PROFILE
export async function getCurrentUser(
  accessToken: string
): Promise<AuthUser> {
  return apiRequest<AuthUser>(
    "/api/users/me",
    "GET",
    undefined,
    accessToken
  );
}

// UPDATE CURRENT USER PROFILE
export async function updateCurrentUser(
  accessToken: string,
  profileData: UpdateProfileData
): Promise<UpdateProfileResponse> {
  return apiRequest<UpdateProfileResponse>(
    "/api/users/me",
    "PATCH",
    profileData,
    accessToken
  );
}

// DELETE CURRENT USER ACCOUNT
export async function deleteCurrentUser(
  accessToken: string
): Promise<void> {
  await apiRequest<unknown>(
    "/api/users/me",
    "DELETE",
    undefined,
    accessToken
  );
}

// REFRESH ACCESS TOKEN
export async function refreshAuthToken(
  refreshToken: string
): Promise<RefreshResponse> {
  return apiRequest<RefreshResponse>(
    "/api/auth/refresh",
    "POST",
    undefined,
    refreshToken
  );
}

// LOGOUT
export async function logoutUser(
  accessToken: string
): Promise<void> {
  await apiRequest<unknown>(
    "/api/auth/logout",
    "POST",
    undefined,
    accessToken
  );
}
