import { AUTH_URL } from "./constants";
import type { AuthUserData, UserData } from "../types/types";

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${AUTH_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `Error ${res.status}`);
  }

  return res.json();
}

export function signup(email: string, password: string) {
  return request<UserData>("/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signin(email: string, password: string) {
  return request<{ token: string }>("/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function checkToken(token: string) {
  return request<{ data: AuthUserData }>("/users/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
}
