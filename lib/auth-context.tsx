"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface AuthUser {
  id: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  signIn: (token: string, user: AuthUser) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  signIn: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage on mount (client only)
  useEffect(() => {
    const t = localStorage.getItem("cdms_token");
    const u = localStorage.getItem("cdms_user");
    if (t && u) {
      try {
        setToken(t);
        setUser(JSON.parse(u));
      } catch {
        localStorage.removeItem("cdms_token");
        localStorage.removeItem("cdms_user");
      }
    }
    setReady(true);
  }, []);

  const signIn = useCallback((token: string, user: AuthUser) => {
    localStorage.setItem("cdms_token", token);
    localStorage.setItem("cdms_user", JSON.stringify(user));
    setToken(token);
    setUser(user);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem("cdms_token");
    localStorage.removeItem("cdms_user");
    setToken(null);
    setUser(null);
    router.push("/login");
  }, [router]);

  // Don't render children until we've read localStorage to avoid flash
  if (!ready) return null;

  return (
    <AuthContext.Provider value={{ user, token, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Returns the dashboard path for a given role */
export function dashboardFor(role: string) {
  if (role === "ADMIN") return "/dashboard/admin";
  if (role === "ORGANIZER") return "/dashboard/organizer";
  return "/dashboard/member";
}
