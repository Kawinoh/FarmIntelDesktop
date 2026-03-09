import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest, logoutRequest, meRequest, registerRequest } from "../services/api";

const AUTH_STORAGE_KEY = "farmintel_auth_v1";
const IDLE_TIMEOUT_MS = 5 * 60 * 1000;
const IDLE_LOGOUT_NOTICE_KEY = "farmintel_idle_logout_notice";
const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredAuth());
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isSessionLoading, setIsSessionLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (!session?.token) {
      setIsSessionLoading(false);
      return () => {
        isMounted = false;
      };
    }

    meRequest(session.token)
      .then((payload) => {
        if (!isMounted) {
          return;
        }
        setSession((current) => {
          if (!current) {
            return current;
          }
          return {
            ...current,
            user: payload.user,
            serverTime: payload.serverTime
          };
        });
      })
      .catch(() => {
        if (isMounted) {
          setSession(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsSessionLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (session) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      return;
    }
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, [session]);

  useEffect(() => {
    if (!session?.token) {
      return;
    }

    const token = session.token;
    let timeoutId = null;

    const clearIdleTimer = () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const triggerIdleLogout = async () => {
      clearIdleTimer();
      try {
        await logoutRequest(token);
      } catch {
        // Ignore API errors and clear local session anyway.
      }
      sessionStorage.setItem(IDLE_LOGOUT_NOTICE_KEY, "Session expired after 5 minutes of inactivity. Please sign in again.");
      setSession((current) => (current?.token === token ? null : current));
    };

    const resetIdleTimer = () => {
      clearIdleTimer();
      timeoutId = window.setTimeout(() => {
        triggerIdleLogout();
      }, IDLE_TIMEOUT_MS);
    };

    const activityEvents = ["mousedown", "mousemove", "keydown", "scroll", "touchstart", "click"];
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, resetIdleTimer);
    });
    document.addEventListener("visibilitychange", resetIdleTimer);
    resetIdleTimer();

    return () => {
      clearIdleTimer();
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, resetIdleTimer);
      });
      document.removeEventListener("visibilitychange", resetIdleTimer);
    };
  }, [session?.token]);

  const login = async (credentials) => {
    setIsAuthenticating(true);
    try {
      const payload = await loginRequest(credentials);
      setSession({
        token: payload.token,
        user: payload.user,
        welcomeMessage: payload.welcomeMessage,
        serverTime: payload.serverTime
      });
      return payload;
    } finally {
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    if (session?.token) {
      try {
        await logoutRequest(session.token);
      } catch {
        // Ignore network issues on logout, local session still clears.
      }
    }
    setSession(null);
  };

  const register = async (payload) => {
    setIsAuthenticating(true);
    try {
      const result = await registerRequest(payload);
      setSession({
        token: result.token,
        user: result.user,
        welcomeMessage: result.welcomeMessage,
        serverTime: result.serverTime
      });
      return result;
    } finally {
      setIsAuthenticating(false);
    }
  };

  const value = useMemo(
    () => ({
      session,
      token: session?.token ?? "",
      user: session?.user ?? null,
      role: session?.user?.role ?? "guest",
      isAuthenticated: Boolean(session?.token),
      isAuthenticating,
      isSessionLoading,
      welcomeMessage: session?.welcomeMessage ?? "",
      serverTime: session?.serverTime ?? "",
      login,
      register,
      logout
    }),
    [isAuthenticating, isSessionLoading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
