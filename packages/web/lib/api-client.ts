'use client';

async function callBFF<T = unknown>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
  if (res.status === 401) {
    window.location.assign('/login');
    return undefined as unknown as T;
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: '請求失敗' }));
    throw err;
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  get: <T = unknown>(path: string) =>
    callBFF<T>(path, { method: 'GET' }),
  post: <T = unknown>(path: string, body: unknown) =>
    callBFF<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T = unknown>(path: string, body: unknown) =>
    callBFF<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T = unknown>(path: string) =>
    callBFF<T>(path, { method: 'DELETE' }),
};
