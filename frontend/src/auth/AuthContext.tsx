import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { storage } from "@/src/utils/storage";

const TOKEN_KEY = "micha_auth_token";
const API_BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export type User = {
  user_id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  picture?: string | null;
  provider: string;
  created_at: string;
};

type AuthState = {
  status: "loading" | "authenticated" | "unauthenticated";
  user: User | null;
  token: string | null;
};

type AuthContextValue = AuthState & {
  signup: (data: { full_name: string; email: string; phone?: string; password: string }) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogleSession: (session_id: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

async function apiPost<T>(path: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as { detail?: string }).detail || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

async function apiGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as { detail?: string }).detail || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null, token: null });

  const applyAuth = useCallback(async (token: string, user: User) => {
    await storage.secureSet(TOKEN_KEY, token);
    setState({ status: "authenticated", user, token });
  }, []);

  const signup: AuthContextValue["signup"] = async (data) => {
    const res = await apiPost<{ access_token: string; user: User }>("/api/auth/signup", data);
    await applyAuth(res.access_token, res.user);
  };

  const login: AuthContextValue["login"] = async (email, password) => {
    const res = await apiPost<{ access_token: string; user: User }>("/api/auth/login", { email, password });
    await applyAuth(res.access_token, res.user);
  };

  const loginWithGoogleSession: AuthContextValue["loginWithGoogleSession"] = async (session_id) => {
    const res = await apiPost<{ access_token: string; user: User }>("/api/auth/google/session", { session_id });
    await applyAuth(res.access_token, res.user);
  };

  const logout = useCallback(async () => {
    await storage.secureRemove(TOKEN_KEY);
    setState({ status: "unauthenticated", user: null, token: null });
  }, []);

  const loadSession = useCallback(async () => {
    const token = await storage.secureGet<string>(TOKEN_KEY, "");
    if (!token) {
      setState({ status: "unauthenticated", user: null, token: null });
      return;
    }
    try {
      const user = await apiGet<User>("/api/auth/me", token);
      setState({ status: "authenticated", user, token });
    } catch {
      await storage.secureRemove(TOKEN_KEY);
      setState({ status: "unauthenticated", user: null, token: null });
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  return (
    <AuthContext.Provider
      value={{ ...state, signup, login, loginWithGoogleSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
