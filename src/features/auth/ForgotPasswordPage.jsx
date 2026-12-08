import { useState } from "react";
import { Link } from "react-router-dom";

import Button from "../../components/ui/Button";

import { requestPasswordReset } from "./authService";

import "./auth.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending) return;

    setIsPending(true);
    setError("");
    setMessage("");

    try {
      await requestPasswordReset(email);

      setMessage(
        "If an account exists for this email, you’ll receive password reset instructions."
      );
    } catch (error) {
      console.error("Password reset request failed:", error);

      setError(
        "We couldn’t send reset instructions. Please try again later."
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="forgot-title">
        <p className="auth-brand">SoloDesk</p>

        <h1 id="forgot-title">Forgot your password?</h1>

        <p className="auth-description">
          Enter your account email to request a reset link.
        </p>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          aria-busy={isPending}
        >
          <div className="auth-field">
            <label htmlFor="forgot-email">Email</label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
                setMessage("");
              }}
              autoComplete="email"
              disabled={isPending}
              required
            />
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}

          <Button type="submit" disabled={isPending}>
            {isPending ? "Sending…" : "Send reset link"}
          </Button>
        </form>

        <p className="auth-footer">
          <Link to="/sign-in">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}