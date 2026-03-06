const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export async function http<T>(path: string, options?: RequestInit) {
  const res = await fetch(`${baseURL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return (await res.json()) as T;
}
