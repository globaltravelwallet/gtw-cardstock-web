import { AxiosError, AxiosHeaders } from 'axios';
import { ApiError, call, setUnauthorizedHandler, toApiError } from '../api';
import { getSession, saveSession } from '../session';

const axiosError = (status: number, data: unknown) =>
  new AxiosError('x', 'ERR', undefined, undefined, {
    status,
    data,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe('toApiError', () => {
  it('uses the first validation message', () => {
    const e = toApiError(axiosError(400, { status: 'error', message: 'Validation failed', details: { errors: [{ field: 'code', message: 'Enter the 6-digit code.' }] } }));
    expect(e).toMatchObject({ status: 400, message: 'Enter the 6-digit code.' });
  });
  it('uses the server message otherwise', () => {
    expect(toApiError(axiosError(409, { status: 'error', message: 'Already dispatched: GH0001-01' })).message).toBe(
      'Already dispatched: GH0001-01'
    );
  });
  it('explains a network failure', () => {
    expect(toApiError(new AxiosError('Network Error'))).toMatchObject({
      status: 0,
      message: 'We could not reach the server. Check your connection and try again.',
    });
  });
});

describe('call', () => {
  it('unwraps data', async () => {
    await expect(call(Promise.resolve({ data: { data: 42 } }))).resolves.toBe(42);
  });
  it('discards late responses from a previous account without signing the new user out', async () => {
    const late = call(Promise.reject(axiosError(401, {})));
    const old = call(Promise.resolve({ data: { data: 'old data' } }));
    saveSession({
      token: 'new',
      deviceToken: 'd',
      user: { id: 2, email: 'ops@example.com', name: 'B', phone: null, role: 'GTW_OPS', locationId: null, active: true, invitePending: false, lastLoginAt: null },
    });
    await expect(late).rejects.toBeInstanceOf(ApiError);
    await expect(old).rejects.toBeInstanceOf(ApiError);
    expect(getSession()?.token).toBe('new');
  });
  it('signs out and notifies on 401', async () => {
    saveSession({
      token: 't',
      deviceToken: 'd',
      user: { id: 1, email: 'a@b.c', name: 'A', phone: null, role: 'GTW_OPS', locationId: null, active: true, invitePending: false, lastLoginAt: null },
    });
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    await expect(call(Promise.reject(axiosError(401, { message: 'Please sign in again.' })))).rejects.toBeInstanceOf(ApiError);
    expect(getSession()).toBeNull();
    expect(handler).toHaveBeenCalledOnce();
  });
});
