import type { PublicPortalUser, Session } from './types';

const SESSION_KEY = 'cardstock.session';
const DEVICE_KEY = 'cardstock.device';
/** sessionStorage key for the pending OTP challenge between /login and /verify. */
export const CHALLENGE_KEY = 'cardstock.challenge';
const SESSION_MS = 12 * 60 * 60 * 1000 - 60_000; // a minute under the server's 12 h

export interface StoredSession {
  token: string;
  user: PublicPortalUser;
  expiresAt: number;
}

export function getSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as StoredSession;
    if (!s.token || !s.user || s.expiresAt <= Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function saveSession(s: Session): void {
  const stored: StoredSession = { token: s.token, user: s.user, expiresAt: Date.now() + SESSION_MS };
  localStorage.setItem(SESSION_KEY, JSON.stringify(stored));
  localStorage.setItem(DEVICE_KEY, s.deviceToken);
}

/** Signs out. The device token stays so this browser can skip the OTP next time. */
export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getDeviceToken(): string | undefined {
  return localStorage.getItem(DEVICE_KEY) ?? undefined;
}
