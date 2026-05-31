import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import {
  getStoredToken,
  storeToken,
  clearStoredToken,
  apiLogin,
  apiCheckAuth,
  apiLogout,
} from "../../lib/client/api";

interface AuthContextValue {
  isLoggedIn: boolean;
  username: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({
    isLoggedIn: false as boolean,
    username: null as string | null,
    isAdmin: false as boolean,
    isLoading: true as boolean,
  });

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setState({ isLoggedIn: false, username: null, isAdmin: false, isLoading: false });
      return;
    }
    apiCheckAuth(token)
      .then((user) => {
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
    const { token, username: returnedUsername } = await apiLogin(username, password);
    storeToken(token);
    setState({ isLoggedIn: true, username: returnedUsername, isAdmin: returnedUsername === "admin", isLoading: false });
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();
    if (token) {
      await apiLogout(token);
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
