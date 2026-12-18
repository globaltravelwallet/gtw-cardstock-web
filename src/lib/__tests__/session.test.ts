import { accountKey, queryClient, clearSession, getDeviceToken, getSession, saveSession } from '../session';
import type { Session } from '../types';

const session: Session = {
  token: 't1',
  deviceToken: 'd1',
  user: { id: 1, email: 'a@b.c', name: 'A', phone: null, role: 'GTW_OPS', locationId: null, active: true, invitePending: false, lastLoginAt: null },
};

describe('session storage', () => {
  it('saves and reads a session', () => {
    saveSession(session);
    expect(getSession()).toMatchObject({ token: 't1', user: { id: 1 } });
    expect(getDeviceToken()).toBe('d1');
  });
  it('drops an expired session', () => {
    saveSession(session);
    const stored = JSON.parse(localStorage.getItem('cardstock.session')!);
    localStorage.setItem('cardstock.session', JSON.stringify({ ...stored, expiresAt: Date.now() - 1 }));
    expect(getSession()).toBeNull();
    expect(localStorage.getItem('cardstock.session')).toBeNull();
  });
  it('isolates shared-browser queries across accounts and assignments', () => {
    saveSession(session);
    const key = ['me-summary', accountKey()];
    queryClient.setQueryData(key, { location: 'Accra' });
    clearSession();
    expect(queryClient.getQueryData(key)).toBeUndefined();
    queryClient.setQueryData(key, { location: 'Accra' });
    saveSession({ ...session, token: 't2', user: { ...session.user, id: 2, role: 'LOCATION_STAFF', locationId: 7 } });
    expect(queryClient.getQueryData(key)).toBeUndefined();
    expect(accountKey()).toEqual([2, 'LOCATION_STAFF', 7]);
  });
  it('keeps the device token on sign-out', () => {
    saveSession(session);
    clearSession();
    expect(getSession()).toBeNull();
    expect(getDeviceToken()).toBe('d1');
  });
  it('ignores corrupted storage', () => {
    localStorage.setItem('cardstock.session', '{not json');
    expect(getSession()).toBeNull();
  });
});
