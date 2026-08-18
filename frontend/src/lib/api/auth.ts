export interface AuthUser {
  id: string;
  name: string;
  email: string;
  onboarding_completed: boolean;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request(
  path: string,
  body: Record<string, unknown>
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.detail || 'Authentication failed');
  }

  return data;
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  return request('/api/auth/register', {
    name,
    email,
    password,
  });
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  return request('/api/auth/login', {
    email,
    password,
  });
}

export function saveSession(auth: AuthResponse): void {
  if (typeof window === 'undefined') return;

  localStorage.setItem(
    'sb_session',
    JSON.stringify({
      name: auth.user.name,
      email: auth.user.email,
      token: auth.token,
      userId: auth.user.id,
      onboarding_completed: auth.user.onboarding_completed,
    })
  );
}

export function getSession(): AuthResponse['user'] & { token: string } | null {
  if (typeof window === 'undefined') return null;

  const raw = localStorage.getItem('sb_session');
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function logout(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('sb_session');
  localStorage.removeItem('sb_onboarding_completed');
  localStorage.removeItem('sb_notion_synced');
}