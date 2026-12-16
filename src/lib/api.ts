import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { clearAccessToken, getAccessToken, readCachedToken } from "./token";
import type { PageMeta } from "@/types";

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

/* ------------------------------------------------------------------
   Convenience wrappers – every page talks to the API through these.
   They unwrap `{ success, data }` and throw the server's own message.
   ------------------------------------------------------------------ */

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PageMeta;
}

async function request<T>(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  body?: unknown
): Promise<T> {
  try {
    const response = await api.request<ApiEnvelope<T>>({
      method,
      url: path,
      data: body,
    });
    return response.data.data;
  } catch (error) {
    throw new Error(apiErrorMessage(error));
  }
}

export function getJson<T>(path: string): Promise<T> {
  return request<T>("GET", path);
}

/** Same as `getJson` but also returns pagination `meta`. */
export async function getJsonWithMeta<T>(
  path: string
): Promise<{ data: T; meta: PageMeta | undefined }> {
  try {
    const response = await api.get<ApiEnvelope<T>>(path);
    return { data: response.data.data, meta: response.data.meta };
  } catch (error) {
    throw new Error(apiErrorMessage(error));
  }
}

/** Full envelope – used where the response `message` / `meta` matter. */
export interface Envelope<T> {
  data: T;
  meta?: PageMeta;
  message?: string;
}

export async function getEnvelope<T>(path: string): Promise<Envelope<T>> {
  try {
    const response = await api.get<ApiEnvelope<T>>(path);
    return {
      data: response.data.data,
      meta: response.data.meta,
      message: response.data.message,
    };
  } catch (error) {
    throw new Error(apiErrorMessage(error));
  }
}

export function postJson<T>(path: string, body?: unknown): Promise<T> {
  return request<T>("POST", path, body);
}

export function patchJson<T>(path: string, body?: unknown): Promise<T> {
  return request<T>("PATCH", path, body);
}

export function putJson<T>(path: string, body?: unknown): Promise<T> {
  return request<T>("PUT", path, body);
}

export function deleteJson<T>(path: string): Promise<T> {
  return request<T>("DELETE", path);
}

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
