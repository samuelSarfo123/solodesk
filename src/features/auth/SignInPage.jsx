import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signIn } from "./authService";
import { supabase } from "../../lib/Supabase.js";
import Button from "../../components/ui/Button";
import "./auth.css";

export default function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const requestedPath = location.state?.from;

  const destination =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//")
      ? requestedPath
      : "/overview";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending) return;

    setIsPending(true);
    setError("");

   try {
    await signIn({ email, password });

    navigate(destination, { replace: true });
  } catch (err) {
    console.error("Sign-in failed:", err);

    setError(
      "Couldn’t sign in. Check your email, password and connection."
    );
  } finally {
    setIsPending(false);
  }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="sign-in-title">
        <p className="auth-brand">SoloDesk</p>

        <h1 id="sign-in-title">Welcome back</h1>
        <p className="auth-description">
          Sign in to manage your freelance business.
        </p>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          aria-busy={isPending}
        >
          <div className="auth-field">
            <label htmlFor="sign-in-email">Email</label>

            <input
              id="sign-in-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              disabled={isPending}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="sign-in-password">Password</label>

            <input
              id="sign-in-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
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
            {isPending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <div className="auth-links">
        <Link to="/forgot-password">Forgot password?</Link>
        <Link to="/register">Create an account</Link>
      </div>
      </section>
    </main>
  );
}