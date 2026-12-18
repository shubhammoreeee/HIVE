
import { useCallback } from "react";
import { API_BASE_URL } from "./authService";
import { useAuth } from "../context/AuthContext";

// Prevent multiple simultaneous refresh requests
let refreshPromise: Promise<string> | null = null;

export function useApi() {
  const { token, refreshSession } = useAuth();

  const apiRequest = useCallback(
    async (
      endpoint: string,
      options: RequestInit = {}
    ): Promise<Response> => {
      const makeRequest = (authToken: string | null) => {
        const headers = new Headers(options.headers);

        if (authToken) {
          headers.set("Authorization", `Bearer ${authToken}`);
        }

        return fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers,
        });
      };

      // First request
      let response = await makeRequest(token);

      // If unauthorized, refresh the token
      if (response.status === 401) {
        try {
          if (!refreshPromise) {
            refreshPromise = refreshSession().finally(() => {
              refreshPromise = null;
            });
          }

          const newToken = await refreshPromise;

          // Retry original request with new token
          response = await makeRequest(newToken);
        } catch (error) {
          throw error;
        }
      }

      return response;
    },
    [token, refreshSession]
  );

  return { apiRequest };
}
