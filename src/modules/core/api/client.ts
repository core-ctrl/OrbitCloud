export const API_BASE = "http://localhost:3000/api/v1";
export const LEGACY_API_BASE = "http://localhost:3000/api";

interface FetchOptions extends RequestInit {
  useLegacy?: boolean;
}

/**
 * Core API Client for Orbit Platform Backend
 */
export async function fetchOrbit(endpoint: string, options: FetchOptions = {}) {
  const { useLegacy, headers, ...rest } = options;
  const baseUrl = useLegacy ? LEGACY_API_BASE : API_BASE;
  const url = `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const token = typeof window !== "undefined" ? localStorage.getItem("orbit_token") : null;
  const apiKey = typeof window !== "undefined" ? localStorage.getItem("orbit_api_key") : null;

  const authHeaders: Record<string, string> = {};
  
  if (apiKey) {
    // API Keys take precedence for programmatic-like dashboard flows
    authHeaders["Authorization"] = `Bearer ${apiKey}`;
  } else if (token) {
    // Fallback to JWT
    authHeaders["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...headers,
    },
  });

  if (!response.ok) {
    let errorMsg = response.statusText;
    try {
      const errorData = await response.json();
      errorMsg = errorData.message || errorData.error || errorMsg;
    } catch {
      // Ignored
    }
    throw new Error(errorMsg);
  }

  return response.json();
}
