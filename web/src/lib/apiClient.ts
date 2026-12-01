import type { ApiErrorPayload, AppUserDto, AuthSession, TokenRequestDto, UserRole } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:5050/api/v1";

export const AUTH_STORAGE_KEY = "karkit_auth_session";
export const AUTH_CHANGE_EVENT = "karkit-auth-change";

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

export function getStoredSessionRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredSession(): AuthSession | null {
  const raw = getStoredSessionRaw();
  if (!raw) return null;
  try {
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
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
  return session;
}

export function clearStoredSession(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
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

interface IdentityErrorItem {
  code?: string;
  description?: string;
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  if (res.status === 429) {
    return new ApiError(429, "Too many requests. Please wait a moment and try again.");
  }

  const text = await res.text();
  if (!text) {
    return new ApiError(res.status, res.statusText || "Request failed");
  }

  try {
    const parsed: unknown = JSON.parse(text);

    // Case 1: ASP.NET Identity error array: [{ code, description }]
    if (Array.isArray(parsed)) {
      const messages = parsed
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            return (item as IdentityErrorItem).description || (item as IdentityErrorItem).code;
          }
          return undefined;
        })
        .filter((m): m is string => Boolean(m));
      if (messages.length > 0) {
        return new ApiError(res.status, messages[0], messages);
      }
    }

    // Case 2: Plain JSON string (e.g., Unauthorized("Invalid email or password"))
    if (typeof parsed === "string" && parsed.trim()) {
      return new ApiError(res.status, parsed.trim());
    }

    // Case 3: ApiResponse / ApiValidationErrorResponse / ProblemDetails
    if (parsed && typeof parsed === "object") {
      const obj = parsed as Partial<ApiErrorPayload> & {
        title?: string;
        errors?: string[] | Record<string, string[]>;
      };

      let flattenedErrors: string[] | undefined;
      if (Array.isArray(obj.errors)) {
        flattenedErrors = obj.errors.filter(
          (e): e is string => typeof e === "string" && e.length > 0
        );
      } else if (obj.errors && typeof obj.errors === "object") {
        flattenedErrors = Object.values(obj.errors)
          .flat()
          .filter((e): e is string => typeof e === "string" && e.length > 0);
      }

      const message =
        obj.message ||
        (flattenedErrors && flattenedErrors.length > 0 ? flattenedErrors[0] : undefined) ||
        obj.title ||
        res.statusText ||
        "Request failed";

      return new ApiError(obj.statusCode ?? res.status, message, flattenedErrors);
    }
  } catch {
    // Plain text response (e.g., Unauthorized("Invalid email or password"))
    const cleaned = text.replace(/^"|"$/g, "").trim();
    if (cleaned) {
      return new ApiError(res.status, cleaned);
    }
  }

  return new ApiError(res.status, res.statusText || "Request failed");
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
  /** Optional in-memory client GET cache TTL in milliseconds (defaults to 60s for GET catalog/directory routes). */
  cacheTtlMs?: number;
  /** Bypass client GET cache and force a fresh network request. */
  forceRefresh?: boolean;
}

interface ClientCacheEntry {
  data: unknown;
  expiresAt: number;
}

const clientGetCache = new Map<string, ClientCacheEntry>();
const inflightGets = new Map<string, Promise<unknown>>();

const DEFAULT_CACHEABLE_PREFIXES = [
  "/mechanics",
  "/products",
  "/categories",
  "/brands",
  "/reviews",
];

function getDefaultCacheTtl(path: string): number {
  if (path.includes("search-nearby")) return 0;
  return DEFAULT_CACHEABLE_PREFIXES.some((prefix) => path.startsWith(prefix)) ? 60_000 : 0;
}

function buildCacheKey(path: string, auth: boolean): string {
  if (!auth) return `pub:${path}`;
  const email = getStoredSession()?.email ?? "anon";
  return `usr:${email}:${path}`;
}

export function peekApiCache<T>(path: string, auth = true): T | undefined {
  const key = buildCacheKey(path, auth);
  const hit = clientGetCache.get(key);
  if (!hit) return undefined;
  return hit.data as T;
}

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    clientGetCache.clear();
    return;
  }
  for (const key of clientGetCache.keys()) {
    if (key.includes(prefix)) {
      clientGetCache.delete(key);
    }
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    body,
    auth = true,
    cacheTtlMs,
    forceRefresh = false,
    headers: customHeaders,
    ...rest
  } = options;
  const method = (rest.method ?? "GET").toUpperCase();
  const isGet = method === "GET";
  const effectiveTtl = isGet ? (cacheTtlMs ?? getDefaultCacheTtl(path)) : 0;
  const cacheKey = isGet && effectiveTtl > 0 ? buildCacheKey(path, auth) : null;

  if (cacheKey && !forceRefresh) {
    const cached = clientGetCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    const existingFlight = inflightGets.get(cacheKey);
    if (existingFlight) {
      return existingFlight as Promise<T>;
    }
  }

  const execute = async (): Promise<T> => {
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

    const performFetch = (token?: string) =>
      fetch(url, {
        ...rest,
        headers: buildHeaders(token),
        body: serializedBody,
      });

    let response: Response;
    try {
      response = await performFetch(session?.token);
    } catch {
      if (isGet) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        try {
          response = await performFetch(session?.token);
        } catch {
          throw new ApiError(
            0,
            "Unable to reach Karkit server. Please try again in a moment."
          );
        }
      } else {
        throw new ApiError(
          0,
          "Unable to reach Karkit server. Please try again in a moment."
        );
      }
    }

    // Attempt single-flight refresh on 401 when we had a session
    if (
      response.status === 401 &&
      auth &&
      session?.refreshToken &&
      !path.includes("/account/refresh-token")
    ) {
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

    let result: T;
    if (response.status === 204) {
      result = undefined as T;
    } else {
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        result = (await response.json()) as T;
      } else {
        result = (await response.text()) as unknown as T;
      }
    }

    if (cacheKey && effectiveTtl > 0) {
      clientGetCache.set(cacheKey, {
        data: result,
        expiresAt: Date.now() + effectiveTtl,
      });
    } else if (!isGet) {
      // Auto-invalidate matching resource caches after mutations
      const firstSegment = `/${path.replace(/^\/+/, "").split("/")[0]}`;
      if (firstSegment && firstSegment !== "/cart") {
        invalidateApiCache(firstSegment);
      }
    }

    return result;
  };

  if (cacheKey) {
    const promise = execute().finally(() => {
      inflightGets.delete(cacheKey);
    });
    inflightGets.set(cacheKey, promise);
    return promise;
  }

  return execute();
}

export const apiClient = {
  baseUrl: API_BASE_URL,
  peekCache: peekApiCache,
  invalidateCache: invalidateApiCache,
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
