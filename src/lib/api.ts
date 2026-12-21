export interface ApiErrorSource {
  path?: string | number | Array<string | number>;
  field?: string;
  message?: string;
}

export interface ApiErrorPayload {
  success?: boolean;
  message?: string;
  errors?: ApiErrorSource[] | Record<string, string>;
  errorSources?: ApiErrorSource[];
}

export class ApiError extends Error {
  status: number;
  payload: ApiErrorPayload | null;

  constructor(
    message: string,
    status: number,
    payload: ApiErrorPayload | null = null
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export function getApiRootUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  return raw.replace(/\/+$/, "").replace(/\/api$/i, "");
}

function formatErrorPath(
  path?: string | number | Array<string | number>
): string {
  if (Array.isArray(path)) {
    return path.map(String).filter(Boolean).join(".");
  }
  return path !== undefined && path !== null ? String(path) : "";
}

export function formatApiErrorMessage(
  payload: ApiErrorPayload | null,
  fallback: string
): string {
  if (!payload) return fallback;
  const details: string[] = [];

  if (Array.isArray(payload.errorSources)) {
    for (const src of payload.errorSources) {
      if (src?.message) {
        const pathLabel = formatErrorPath(src.path);
        details.push(pathLabel ? `${pathLabel}: ${src.message}` : src.message);
      }
    }
  } else if (Array.isArray(payload.errors)) {
    for (const err of payload.errors) {
      if (err?.message) {
        const key = err.field || formatErrorPath(err.path);
        details.push(key ? `${key}: ${err.message}` : err.message);
      }
    }
  } else if (payload.errors && typeof payload.errors === "object") {
    for (const [key, value] of Object.entries(payload.errors)) {
      if (typeof value === "string" && value) {
        details.push(`${key}: ${value}`);
      }
    }
  }

  const base = payload.message || fallback;
  return details.length > 0 ? `${base} (${details.join(", ")})` : base;
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  includeCredentials?: boolean;
  fallbackError?: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    body,
    includeCredentials = true,
    fallbackError = "Request failed",
    headers,
    ...rest
  } = options;

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${getApiRootUrl()}/api${normalizedEndpoint}`;

  const hasBody = body !== undefined;
  const response = await fetch(url, {
    ...rest,
    cache: rest.cache ?? "no-store",
    ...(includeCredentials ? { credentials: "include" as RequestCredentials } : {}),
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: hasBody ? JSON.stringify(body) : undefined,
  });

  const payload = (await response
    .json()
    .catch(() => null)) as (ApiErrorPayload & T) | null;

  if (!response.ok || payload === null) {
    throw new ApiError(
      formatApiErrorMessage(payload, fallbackError),
      response.status,
      payload
    );
  }

  return payload as T;
}
