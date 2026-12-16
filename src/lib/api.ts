import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { clearAccessToken, getAccessToken, readCachedToken } from "./token";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
  headers: { "Content-Type": "application/json" },
});

/* Attach the JWT (cached, never fetched synchronously) to every request. */
api.interceptors.request.use((config) => {
  const token = readCachedToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* On an expired/invalid token: refresh once and replay the request. */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;

    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const freshToken = await getAccessToken(true);
      if (freshToken) {
        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${freshToken}`;
        return api(original);
      }
      clearAccessToken();
    }

    return Promise.reject(error);
  }
);

/** Pulls the human readable message the API put in the response body. */
export function apiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (error.code === "ECONNABORTED") return "The request timed out – please try again";
    if (!error.response) return "Cannot reach the server – please check your connection";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export default api;
