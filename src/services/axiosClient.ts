import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";
import type { ApiEnvelope, AuthTokens } from "../types";

const API_BASE_URL = (import.meta as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || "http://localhost:3000";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
});

let isRefreshing = false;
let refreshPromise: Promise<AuthTokens> | null = null;

function getAccessToken() {
  return localStorage.getItem("accessToken");
}

function saveTokens(tokens: AuthTokens) {
  localStorage.setItem("accessToken", tokens.accessToken);
  if (tokens.refreshToken) {
    localStorage.setItem("refreshToken", tokens.refreshToken);
  }
}

function clearAuthStorage() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("authUser");
}

async function refreshTokens(): Promise<AuthTokens> {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) {
    throw new Error("No refresh token");
  }
  const response = await axios.post<ApiEnvelope<AuthTokens>>(
    `${API_BASE_URL}/api/v1/auth/refresh-token`,
    { refreshToken },
    { headers: { "Content-Type": "application/json" } },
  );
  const tokens = response.data.data;
  saveTokens(tokens);
  return tokens;
}

axiosClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  } else if (!config.headers["Content-Type"]) {
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiEnvelope<unknown>;
    if (payload && typeof payload === "object" && "success" in payload) {
      return payload.data;
    }
    return response.data;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;

    if (status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if ((originalRequest.url || "").includes("/api/v1/auth/refresh-token")) {
      clearAuthStorage();
      window.location.href = "/";
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = refreshTokens().finally(() => {
          isRefreshing = false;
          refreshPromise = null;
        });
      }

      const tokens = await refreshPromise!;

      // FormData cannot be replayed
      if (originalRequest.data instanceof FormData) {
        const err = new Error("TOKEN_REFRESHED_RETRY_UPLOAD") as Error & { isTokenRefreshed: boolean };
        err.isTokenRefreshed = true;
        return Promise.reject(err);
      }

      originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
      return axiosClient(originalRequest);
    } catch (refreshError) {
      const e = refreshError as Error & { isTokenRefreshed?: boolean };
      if (e?.isTokenRefreshed) {
        return Promise.reject(refreshError);
      }
      clearAuthStorage();
      window.location.href = "/";
      return Promise.reject(refreshError);
    }
  },
);

const apiClient = {
  get<T>(url: string, config?: AxiosRequestConfig) {
    return axiosClient.get<T, T>(url, config);
  },

  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return axiosClient.post<T, T>(url, data, config);
  },

  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return axiosClient.put<T, T>(url, data, config);
  },

  delete<T>(url: string, config?: AxiosRequestConfig) {
    return axiosClient.delete<T, T>(url, config);
  },
};

export default apiClient;
