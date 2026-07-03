const DEFAULT_BACKEND_URL = '/api';

/** Initial attempt plus retries for transient API Gateway / Lambda throttling. */
const GET_RETRY_MAX_ATTEMPTS = 4;

const GET_RETRY_STATUS_CODES = new Set([429, 503]);

function getBackendBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();

  if (configured) {
    return configured.replace(/\/$/, '');
  }

  return DEFAULT_BACKEND_URL;
}

function toAbsoluteUrl(path: string): string {
  const base = getBackendBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const baseIsApi = /\/api$/.test(base);
  const deDuplicatedPath = baseIsApi
    ? normalizedPath.replace(/^\/api(?=\/|$)/, '')
    : normalizedPath;
  return `${base}${deDuplicatedPath}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Exported for unit tests. */
export function shouldRetryBackendGet(
  status: number,
  attempt: number,
  maxAttempts: number = GET_RETRY_MAX_ATTEMPTS,
): boolean {
  return GET_RETRY_STATUS_CODES.has(status) && attempt < maxAttempts - 1;
}

/** Exported for unit tests. */
export function computeBackendGetRetryDelayMs(
  attempt: number,
  retryAfterHeader: string | null,
): number {
  if (retryAfterHeader != null && retryAfterHeader.trim() !== '') {
    const retryAfterSeconds = Number(retryAfterHeader);
    if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds >= 0) {
      return Math.min(retryAfterSeconds * 1000, 5000);
    }
  }

  return 250 * 2 ** attempt;
}

export async function backendGetJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = toAbsoluteUrl(path);
  const requestInit: RequestInit = {
    method: 'GET',
    cache: 'no-store',
    credentials: 'include',
    ...init,
  };

  for (let attempt = 0; attempt < GET_RETRY_MAX_ATTEMPTS; attempt++) {
    const res = await fetch(url, requestInit);
    if (res.ok) {
      return res.json() as Promise<T>;
    }

    const body = await res.text();
    if (!shouldRetryBackendGet(res.status, attempt)) {
      throw new Error(
        `Backend GET ${path} failed (${res.status} ${res.statusText}): ${body}`,
      );
    }

    const delayMs =
      computeBackendGetRetryDelayMs(attempt, res.headers.get('Retry-After')) +
      Math.floor(Math.random() * 100);
    await sleep(delayMs);
  }

  throw new Error(`Backend GET ${path} failed after retries`);
}

/**
 * Mutations (POST / PATCH / PUT / DELETE) returning JSON or empty 204.
 */
export async function backendMutateJson<T>(
  path: string,
  init: RequestInit,
): Promise<T | undefined> {
  const res = await fetch(toAbsoluteUrl(path), {
    cache: 'no-store',
    credentials: 'include',
    ...init,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Backend ${init.method ?? 'REQUEST'} ${path} failed (${res.status} ${res.statusText}): ${body}`,
    );
  }

  if (res.status === 204) {
    return undefined;
  }

  const text = await res.text();
  if (!text.trim()) {
    return undefined;
  }

  return JSON.parse(text) as T;
}
