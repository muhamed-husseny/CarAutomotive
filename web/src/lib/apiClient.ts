import type { ApiErrorPayload, AppUserDto, AuthSession, TokenRequestDto, UserRole } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:5050/api/v1";

const AUTH_STORAGE_KEY = "karkit_auth_session";

export class ApiError extends Error {
  statusCode: number;
  errors?: string[];

  constructor(statusCode: number, message: string, errors?: string[]) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/** Decode role claim from JWT payload safely on the client (for UI routing only; backend enforces RBAC). */
export function decodeRoleFromJwt(token: string): UserRole {
  try {
    const [, payloadBase64] = token.split(".");
    if (!payloadBase64) return "User";
    const normalized = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(normalized);
    const payload = JSON.parse(json) as Record<string, unknown>;
    const rawRole =
      payload["role"] ??
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

    const firstRole = Array.isArray(rawRole) ? rawRole[0] : rawRole;
    if (
      firstRole === "Admin" ||
      firstRole === "Mechanic" ||
      firstRole === "Merchant" ||
      firstRole === "User"
    ) {
      return firstRole;
    }
    return "User";
  } catch {
    return "User";
  }
}

export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function saveStoredSession(user: AppUserDto): AuthSession {
  const session: AuthSession = {
    email: user.email,
    displayName: user.displayName,
    token: user.token,
    refreshToken: user.refreshToken,
    role: decodeRoleFromJwt(user.token),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
  }
  return session;
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

// Single-flight mutex so concurrent 401s trigger ONLY ONE refresh-token call (protects StrictPolicy 5/min limit)
let inflightRefresh: Promise<AuthSession | null> | null = null;

async function refreshAccessToken(): Promise<AuthSession | null> {
  if (inflightRefresh) {
    return inflightRefresh;
  }

  inflightRefresh = (async () => {
    const current = getStoredSession();
    if (!current?.token || !current?.refreshToken) {
      clearStoredSession();
      return null;
    }

    try {
      const body: TokenRequestDto = {
        accessToken: current.token,
        refreshToken: current.refreshToken,
      };
      const res = await fetch(`${API_BASE_URL}/account/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        clearStoredSession();
        return null;
      }

      const refreshed = (await res.json()) as AppUserDto;
      return saveStoredSession(refreshed);
    } catch {
      clearStoredSession();
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();

  return inflightRefresh;
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  if (res.status === 429) {
    return new ApiError(429, "Too many requests. Please wait a moment and try again.");
  }

  try {
    const data = (await res.json()) as Partial<ApiErrorPayload>;
    return new ApiError(
      data.statusCode ?? res.status,
      data.message || res.statusText || "Request failed",
      data.errors
    );
  } catch {
    return new ApiError(res.status, res.statusText || "Request failed");
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, auth = true, headers: customHeaders, ...rest } = options;
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const buildHeaders = (token?: string): HeadersInit => {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (body !== undefined && !(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    if (auth && token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (customHeaders) {
      Object.assign(headers, customHeaders);
    }
    return headers;
  };

  const session = auth ? getStoredSession() : null;
  const serializedBody =
    body === undefined
      ? undefined
      : body instanceof FormData
      ? body
      : JSON.stringify(body);

  let response = await fetch(url, {
    ...rest,
    headers: buildHeaders(session?.token),
    body: serializedBody,
  });

  // Attempt single-flight refresh on 401 when we had a session
  if (response.status === 401 && auth && session?.refreshToken && !path.includes("/account/refresh-token")) {
    const renewed = await refreshAccessToken();
    if (renewed?.token) {
      response = await fetch(url, {
        ...rest,
        headers: buildHeaders(renewed.token),
        body: serializedBody,
      });
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as unknown as T;
}

export const apiClient = {
  baseUrl: API_BASE_URL,
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
