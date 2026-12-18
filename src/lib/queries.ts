import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, call } from './api';
import type * as T from './types';

/** A mutation that refreshes the given query keys when it succeeds. */
export function useAction<V, R>(fn: (v: V) => Promise<R>, keys: string[][]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all(keys.map(queryKey => qc.invalidateQueries({ queryKey }))),
  });
}

export { keepPreviousData, useQuery };

// ---- auth
export const login = (body: { email: string; password: string; deviceToken?: string }) =>
  call<T.LoginResult>(api.post('/auth/login', body));
export const verifyOtp = (body: { challenge: string; code: string }) => call<T.Session>(api.post('/auth/verify-otp', body));
export const setPassword = (body: { token: string; password: string }) => call<null>(api.post('/auth/set-password', body));
export const forgotPassword = (body: { email: string }) => call<null>(api.post('/auth/forgot-password', body));
