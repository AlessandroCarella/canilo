import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

const STORAGE_KEY = "canilo_auth_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function storeToken(token: string): void {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(STORAGE_KEY);
}

interface AuthState {
  isLoggedIn: boolean;
  username: string | null;
  isAdmin: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isLoggedIn: false,
    username: null,
    isAdmin: false,
    isLoading: true,
  });

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setState({ isLoggedIn: false, username: null, isAdmin: false, isLoading: false });
      return;
    }
    fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((user: { username: string } | null) => {
        if (user) {
          setState({ isLoggedIn: true, username: user.username, isAdmin: user.username === "admin", isLoading: false });
        } else {
          clearStoredToken();
          setState({ isLoggedIn: false, username: null, isAdmin: false, isLoading: false });
        }
      })
      .catch(() => {
        clearStoredToken();
        setState({ isLoggedIn: false, username: null, isAdmin: false, isLoading: false });
      });
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json() as { error: string };
      throw new Error(err.error || "Login fallito");
    }
    const { token, username: returnedUsername } = await res.json() as { token: string; username: string };
    storeToken(token);
    setState({ isLoggedIn: true, username: returnedUsername, isAdmin: returnedUsername === "admin", isLoading: false });
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();
    if (token) {
      await fetch("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
      clearStoredToken();
    }
    setState({ isLoggedIn: false, username: null, isAdmin: false, isLoading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
