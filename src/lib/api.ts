import axios, { AxiosError } from 'axios';
import { clearSession, getSession } from './session';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL, timeout: 20_000 });

api.interceptors.request.use(config => {
  const session = getSession();
  if (session) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
}, undefined, { synchronous: true });

let onUnauthorized: () => void = () => undefined;
export function setUnauthorizedHandler(fn: () => void): void {
  onUnauthorized = fn;
}

interface ErrorBody {
  message?: string;
  details?: { errors?: { message?: string }[] };
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const e = error as AxiosError<ErrorBody>;
  if (e?.response) {
    const body = e.response.data;
    const message = body?.details?.errors?.[0]?.message ?? body?.message ?? 'Something went wrong. Please try again.';
    return new ApiError(e.response.status, message);
  }
  return new ApiError(0, 'We could not reach the server. Check your connection and try again.');
}

/** Unwraps `{ status, data }`. A 401 on a signed-in call ends the session. */
export async function call<T>(request: Promise<{ data: { data: T } }>): Promise<T> {
  const token = getSession()?.token;
  try {
    const response = await request;
    if (getSession()?.token !== token) throw new ApiError(401, 'Session changed. Please try again.');
    return response.data.data;
  } catch (error) {
    const err = toApiError(error);
    if (err.status === 401 && token && token === getSession()?.token) {
      clearSession();
      onUnauthorized();
    }
    throw err;
  }
}
