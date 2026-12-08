import { useState } from "react";
import { Link } from "react-router-dom";

import Button from "../../components/ui/Button";
import ErrorState from "../../components/ui/ErrorState";
import LoadingState from "../../components/ui/LoadingState";

import { updatePassword } from "./authService";
import useAuth from "./UseAuth";

import "./auth.css";

export default function ResetPasswordPage() {
  const {
    user,
    isLoading,
    authError,
    retryAuth,
    finishPasswordRecovery,
  } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending) return;

    setError("");

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsPending(true);

    try {
      await updatePassword(password);

      finishPasswordRecovery();
      setPassword("");
      setConfirmPassword("");
      setIsComplete(true);
    } catch (error) {
      console.error("Password update failed:", error);

      setError(
        error.code === "weak_password"
          ? "Choose a stronger password that meets the account requirements."
          : error.code === "same_password"
          ? "Choose a password different from your current password."
          : "We couldn’t update your password. Your link may have expired; request a new link if needed."
      );
    } finally {
      setIsPending(false);
    }
  }

  if (isLoading) {
    return <LoadingState message="Checking your reset session…" />;
  }

  if (authError) {
    return (
      <ErrorState
        message={authError}
        onRetry={retryAuth}
      />
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="reset-title">
        <p className="auth-brand">SoloDesk</p>

        <h1 id="reset-title">Reset your password</h1>

        {isComplete ? (
          <>
            <p className="auth-success" role="status">
              Your password has been updated. You are still signed in.
            </p>

            <p className="auth-footer">
              <Link to="/overview">Continue to dashboard</Link>
            </p>
          </>
        ) : !user ? (
          <>
            <p className="auth-description">
              Open the password reset link from your email.
              If it has expired, request a new one.
            </p>

            <p className="auth-footer">
              <Link to="/forgot-password">Request a reset link</Link>
            </p>
          </>
        ) : (
          <form
            className="auth-form"
            onSubmit={handleSubmit}
            aria-busy={isPending}
          >
            <div className="auth-field">
              <label htmlFor="reset-password">New password</label>
              <input
                id="reset-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                disabled={isPending}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reset-confirm-password">
                Confirm new password
              </label>
              <input
                id="reset-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                minLength={8}
                disabled={isPending}
                required
              />
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" disabled={isPending}>
              {isPending ? "Updating…" : "Update password"}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}