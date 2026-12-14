import {
  clearAuthSession,
  getAccessToken,
} from "@/lib/services/auth-storage";

export const API_BASE_URL =
  typeof window !== "undefined" && process.env.NEXT_PUBLIC_DIRECT_API !== "true"
    ? ""
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(
        /\/+$/,
        ""
      );

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  validationErrors?: Record<string, string>;
  timestamp: string;
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  skipRefresh?: boolean;
}

export class ApiClientError extends Error {
  status: number;
  validationErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    validationErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

function extractErrorMessage(
  payload: Partial<ApiErrorResponse> | null,
  fallbackStatus: number
): string {
  if (!payload) {
    return `Request failed with status ${fallbackStatus}`;
  }
  const validationValues = payload.validationErrors
    ? Object.values(payload.validationErrors).filter(Boolean)
    : [];
  if (validationValues.length > 0) {
    return `${payload.message || "Validation failed"}: ${validationValues.join(", ")}`;
  }
  return payload.message || payload.error || `Request failed with status ${fallbackStatus}`;
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Performs a request to endpoints returning raw DTO JSON (e.g. /api/razorpay-key, /api/create-order).
 * Sends credentials (HttpOnly cookies) and optional Bearer token; clears session on 401.
 */
export async function apiRequest<T>(
  path: string,
  options?: ApiRequestOptions
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  const { skipAuth, skipRefresh, headers, ...fetchOptions } = options ?? {};

  const buildHeaders = (tokenOverride?: string | null): HeadersInit => {
    const token = tokenOverride !== undefined ? tokenOverride : skipAuth ? null : getAccessToken();
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    };
  };

  const res = await fetch(url, {
    ...fetchOptions,
    credentials: "include",
    headers: buildHeaders(),
  });

  if (res.status === 401 && !skipAuth) {
    clearAuthSession();
  }

  const body = await parseJsonSafe(res);

  if (!res.ok) {
    const errPayload = (body ?? null) as Partial<ApiErrorResponse> | null;
    throw new ApiClientError(
      extractErrorMessage(errPayload, res.status),
      res.status,
      errPayload?.validationErrors
    );
  }

  return body as T;
}

/**
 * Performs a request to /api/v1/* endpoints wrapped in Spring Boot's ApiResponse<T>.
 */
export async function apiV1Request<T>(
  path: string,
  options?: ApiRequestOptions
): Promise<T> {
  const wrapped = await apiRequest<ApiResponse<T>>(path, options);
  return wrapped.data;
}
