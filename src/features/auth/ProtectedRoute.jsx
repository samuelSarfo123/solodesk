import { Navigate, Outlet, useLocation } from "react-router-dom";

import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";

import useAuth from "./UseAuth";

export default function ProtectedRoute() {
  const location = useLocation();

  const {
    user,
    isLoading,
    authError,
    isPasswordRecovery,
    retryAuth,
  } = useAuth();

  if (isLoading) {
    return <LoadingState message="Checking your session…" />;
  }

  if (authError) {
    return (
      <ErrorState
        title="Couldn’t check your session"
        message={authError}
        onRetry={retryAuth}
      />
    );
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  if (!user) {
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{
          from: location.pathname + location.search + location.hash,
        }}
      />
    );
  }

  return <Outlet />;
}