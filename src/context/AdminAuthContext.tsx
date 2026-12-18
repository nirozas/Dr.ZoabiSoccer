import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api, ApiError, UNAUTHORIZED_EVENT } from "@/lib/api";

const HINT_KEY = "drzoabi_admin_hint_v2";

interface AdminAuthContextValue {
  isAuthenticated: boolean;
  /** True while the first session check is in flight. */
  checking: boolean;
  username: string;
  editMode: boolean;
  setEditMode: (enabled: boolean) => void;
  login: (username: string, password: string, remember?: boolean) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function readHint(): boolean {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function writeHint(on: boolean) {
  try {
    if (on) localStorage.setItem(HINT_KEY, "1");
    else localStorage.removeItem(HINT_KEY);
  } catch {
    // Ignore storage failures
  }
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // The hint only avoids UI flicker; the signed server cookie is the real credential.
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readHint);
  const [checking, setChecking] = useState<boolean>(true);
  const [editMode, setEditMode] = useState<boolean>(true);
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    api<{ authenticated: boolean; email: string | null }>("/api/session")
      .then((s) => {
        if (cancelled) return;
        setIsAuthenticated(s.authenticated);
        setUsername(s.email || "");
        writeHint(s.authenticated);
      })
      .catch(() => {
        if (cancelled) return;
        // API unreachable (e.g. plain `vite` dev) -> public mode
        setIsAuthenticated(false);
        writeHint(false);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      setIsAuthenticated(false);
      writeHint(false);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(
    async (email: string, password: string, remember = true): Promise<boolean> => {
      try {
        const res = await api<{ ok: boolean; email: string }>("/api/login", {
          json: { email, password, remember },
        });
        setIsAuthenticated(true);
        setUsername(res.email);
        setEditMode(true);
        writeHint(true);
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return false;
        throw err;
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api("/api/logout", { method: "POST" });
    } catch {
      // Cookie may already be invalid
    }
    setIsAuthenticated(false);
    setEditMode(false);
    writeHint(false);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        isAuthenticated,
        checking,
        username,
        editMode: isAuthenticated && editMode,
        setEditMode,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
