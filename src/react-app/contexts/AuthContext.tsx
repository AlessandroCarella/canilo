import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { Role } from "../../shared/types";
import {
  getStoredToken,
  storeToken,
  clearStoredToken,
  login as apiLogin,
  checkAuth as apiCheckAuth,
  logout as apiLogout,
} from "../../lib/client/api";

export type AuthState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "authenticated"; username: string; role: Role };

interface AuthContextValue {
  auth: AuthState;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    const token = getStoredToken();
    if (!token) { setAuth({ status: "anonymous" }); return; }
    apiCheckAuth(token)
      .then((user) => {
        if (user) setAuth({ status: "authenticated", username: user.username, role: user.role as Role });
        else { clearStoredToken(); setAuth({ status: "anonymous" }); }
      })
      .catch(() => { clearStoredToken(); setAuth({ status: "anonymous" }); });
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { token, username: returnedUsername, role } = await apiLogin(username, password);
    storeToken(token);
    setAuth({ status: "authenticated", username: returnedUsername, role: role as Role });
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();
    if (token) { await apiLogout(token); clearStoredToken(); }
    setAuth({ status: "anonymous" });
  }, []);

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
