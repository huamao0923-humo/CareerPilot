const BACKEND = process.env.BACKEND_INTERNAL_URL || 'http://localhost:3001';

export async function fetchFromBackend<T = unknown>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    });
    if (!res.ok) {
      console.error('[api-server]', path, 'status', res.status);
      return null;
    }
    return res.json() as Promise<T>;
  } catch (err) {
    console.error('[api-server]', path, err);
    return null;
  }
}

export async function fetchFromBackendAuth<T = unknown>(
  path: string,
  token: string,
  init?: RequestInit,
): Promise<T | null> {
  return fetchFromBackend<T>(path, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
}
