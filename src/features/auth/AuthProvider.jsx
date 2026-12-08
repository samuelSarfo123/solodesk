import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { AuthContext } from "./AuthContext";

import {
  getCurrentSession,
  signOut,
  subscribeToAuthChanges,
} from "./authService";

export default function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    let ignore = false;
    let receivedAuthEvent = false;

    setIsLoading(true);
    setAuthError("");

    const unsubscribe = subscribeToAuthChanges(
      (event, nextSession) => {
        if (ignore) return;

        receivedAuthEvent = true;

        setSession(nextSession);
        setAuthError("");
        setIsLoading(false);

        if (event === "PASSWORD_RECOVERY") {
          setIsPasswordRecovery(true);
        }

        if (event === "SIGNED_OUT") {
          setIsPasswordRecovery(false);
        }
      }
    );

    async function loadSession() {
      try {
        const currentSession = await getCurrentSession();

        if (!ignore && !receivedAuthEvent) {
          setSession(currentSession);
        }
      } catch (error) {
        console.error("Could not load session:", error);

        if (!ignore && !receivedAuthEvent) {
          setAuthError(
            "We couldn’t check your session. Please try again."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      ignore = true;
      unsubscribe();
    };
  }, [retryCount]);

  useEffect(() => {
    if (
      isPasswordRecovery &&
      location.pathname !== "/reset-password"
    ) {
      navigate("/reset-password", { replace: true });
    }
  }, [isPasswordRecovery, location.pathname, navigate]);

  function retryAuth() {
    setRetryCount((count) => count + 1);
  }

  function finishPasswordRecovery() {
    setIsPasswordRecovery(false);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        authError,
        isPasswordRecovery,
        retryAuth,
        finishPasswordRecovery,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}