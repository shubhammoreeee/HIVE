import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import * as SecureStore from "expo-secure-store";
import {
  AuthUser,
  AuthResponse,
  RegisterData,
  UpdateProfileData,
  loginUser,
  registerUser,
  getCurrentUser,
  updateCurrentUser,
  deleteCurrentUser,
  refreshAuthToken,
  logoutUser,
} from "../services/authService";

const ACCESS_TOKEN_KEY = "authToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "authUser";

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
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  // SAVE SESSION
  const saveSession = async (
    accessToken: string,
    newRefreshToken: string,
    currentUser: AuthUser
  ): Promise<void> => {
    if (
      typeof accessToken !== "string" ||
      !accessToken.trim()
    ) {
      throw new Error("Invalid access token received.");
    }

    if (
      typeof newRefreshToken !== "string" ||
      !newRefreshToken.trim()
    ) {
      throw new Error("Invalid refresh token received.");
    }

    if (
      !currentUser ||
      typeof currentUser.id !== "string" ||
      typeof currentUser.name !== "string" ||
      typeof currentUser.email !== "string" ||
      typeof currentUser.role !== "string"
    ) {
      throw new Error("Invalid user profile received.");
    }

    const userString = JSON.stringify(currentUser);

    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(
        REFRESH_TOKEN_KEY,
        newRefreshToken
      ),
      SecureStore.setItemAsync(USER_KEY, userString),
    ]);

    setToken(accessToken);
    setRefreshToken(newRefreshToken);
    setUser(currentUser);
  };

  // CLEAR SESSION
  const clearSession = async (): Promise<void> => {
    await Promise.allSettled([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);

    setToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  // LOGIN
  const login = async (
    email: string,
    password: string
  ): Promise<void> => {
    const response = await loginUser({
      email: email.trim(),
      password,
    });

    if (
      !response?.accessToken ||
      !response?.refreshToken
    ) {
      throw new Error("Login response is missing tokens.");
    }

    const currentUser = await getCurrentUser(
      response.accessToken
    );

    await saveSession(
      response.accessToken,
      response.refreshToken,
      currentUser
    );
  };

  // REGISTER
  const register = async (
    data: RegisterData
  ): Promise<AuthResponse> => {
    return registerUser(data);
  };

  // UPDATE PROFILE
  const updateProfile = async (
    profileData: UpdateProfileData
  ): Promise<void> => {
    if (!token || !user) {
      throw new Error("You are not logged in.");
    }

    const response = await updateCurrentUser(
      token,
      profileData
    );

    if (!response?.user) {
      throw new Error(
        "Invalid profile response received from server."
      );
    }

    // Preserve existing tokens if the backend does not
    // return replacement tokens.
    const newAccessToken =
      response.accessToken || token;

    const newRefreshToken =
      response.refreshToken || refreshToken;

    if (!newRefreshToken) {
      throw new Error("Refresh token is missing.");
    }

    // PATCH response does not include role.
    const updatedUser: AuthUser = {
      ...user,
      ...response.user,
    };

    await saveSession(
      newAccessToken,
      newRefreshToken,
      updatedUser
    );
  };

  // DELETE ACCOUNT
  const deleteAccount = async (): Promise<void> => {
    if (!token) {
      throw new Error("You are not logged in.");
    }

    // First delete the account on the backend.
    // If this fails, keep the local session intact.
    await deleteCurrentUser(token);

    // Clear local session after successful deletion.
    await clearSession();
  };

  // REFRESH SESSION
  const refreshSession = async (): Promise<string> => {
    if (!refreshToken) {
      throw new Error("Refresh token not available.");
    }

    const response = await refreshAuthToken(refreshToken);

    if (!response?.accessToken) {
      throw new Error("New access token was not received.");
    }

    const newRefreshToken =
      response.refreshToken || refreshToken;

    const currentUser = await getCurrentUser(
      response.accessToken
    );

    await saveSession(
      response.accessToken,
      newRefreshToken,
      currentUser
    );

    return response.accessToken;
  };

  // LOGOUT
  const logout = async (): Promise<void> => {
    try {
      if (token) {
        await logoutUser(token);
      }
    } catch (error) {
      console.log("Logout error:", error);
    } finally {
      await clearSession();
    }
  };

  // RESTORE SESSION WHEN APP OPENS
  const restoreSession = async (): Promise<void> => {
    try {
      const [storedToken, storedRefreshToken] =
        await Promise.all([
          SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
          SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        ]);

      if (!storedToken || !storedRefreshToken) {
        await clearSession();
        return;
      }

      try {
        // Try existing access token first.
        const currentUser = await getCurrentUser(storedToken);

        await saveSession(
          storedToken,
          storedRefreshToken,
          currentUser
        );
      } catch {
        // If access token has expired, refresh it.
        const refreshed = await refreshAuthToken(
          storedRefreshToken
        );

        if (!refreshed?.accessToken) {
          throw new Error("Token refresh failed.");
        }

        const newRefreshToken =
          refreshed.refreshToken || storedRefreshToken;

        const currentUser = await getCurrentUser(
          refreshed.accessToken
        );

        await saveSession(
          refreshed.accessToken,
          newRefreshToken,
          currentUser
        );
      }
    } catch (error) {
      console.log("Session restore error:", error);
      await clearSession();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();
  }, []);

  const value: AuthContextType = {
    user,
    token,
    refreshToken,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    register,
    logout,
    refreshSession,
    updateProfile,
    deleteAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// CUSTOM AUTH HOOK
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
