const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;

  const raw = localStorage.getItem('sb_session');
  if (!raw) return null;

  try {
    const session = JSON.parse(raw);
    return session?.token || null;
  } catch {
    return null;
  }
}

export function getAuthHeader(): Record<string, string> {
  const token = getToken();

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(options.headers);

  const auth = getAuthHeader();
  Object.entries(auth).forEach(([key, value]) => {
    headers.set(key, value);
  });

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sb_session');
    }
  }

  return response;
}

export async function apiJson<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await apiFetch(path, options);

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const body = await response.json();
      if (typeof body?.detail === 'string') {
        message = body.detail;
      }
    } catch {
      // Keep the default error message.
    }

    throw new Error(message);
  }

  return response.json();
}