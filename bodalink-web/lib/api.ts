export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const WS_URL = API_URL.replace(/^http/, 'ws') + '/ws';

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('bodalink_token');
}

export function setSession(token: string, user: any) {
  localStorage.setItem('bodalink_token', token);
  localStorage.setItem('bodalink_user', JSON.stringify(user));
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('bodalink_token');
  localStorage.removeItem('bodalink_user');
}

export function getStoredUser(): any | null {
  if (typeof window === 'undefined') return null;
  const u = localStorage.getItem('bodalink_user');
  return u ? JSON.parse(u) : null;
}

export async function api(
  path: string,
  opts: { method?: string; body?: any; token?: string } = {},
) {
  const { method = 'GET', body, token } = opts;
  const headers: any = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const t = token || getToken();
  if (t) headers['Authorization'] = 'Bearer ' + t;
  const res = await fetch(API_URL + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data: any = {};
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    throw new ApiError(data.error || 'Request failed', res.status, data);
  }
  return data;
}
