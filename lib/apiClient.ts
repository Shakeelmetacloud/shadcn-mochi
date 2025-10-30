"use client";

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse
} from "axios";
import { buildAppError } from "@/lib/error-utils";
import { authEvents } from "@/lib/auth-events";
import { persistToken } from "@/lib/utils";

interface ApiErrorBody {
  message?: string;
  code?: string;
  errors?: Record<string, unknown>;
}

export type AppHttpError = Error & {
  status?: number;
  code?: string;
  data?: unknown;
};

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "http://72.60.234.139/api";

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000
});

const getAccessToken = () => {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("mochi_token");
  } catch {
    return null;
  }
};

apiClient.interceptors.request.use((config: AxiosRequestConfig) => {
  const headers = config.headers ?? {};
  headers["Accept"] = headers["Accept"] ?? "application/json";
  if (config.method && config.method.toLowerCase() !== "get") {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
  }

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  config.headers = headers;
  return config;
});

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ??
      error.message ??
      "Unexpected error communicating with the server";

    if (status === 401 && typeof window !== "undefined") {
      try {
        persistToken(null);
      } catch {
        /* ignore */
      } finally {
        authEvents.emitUnauthorized();
      }
    }

    const appError = buildAppError(message, error) as AppHttpError;
    appError.status = status;
    appError.data = error.response?.data;
    appError.code =
      error.response?.data?.code ?? (status ? `HTTP_${status}` : undefined);

    return Promise.reject(appError);
  }
);

export default apiClient;
