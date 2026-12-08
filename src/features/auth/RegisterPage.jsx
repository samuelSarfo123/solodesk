import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Button from "../../components/ui/Button";

import { registerAccount } from "./authService";

import "./auth.css";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setError("");
    setMessage("");

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isPending) return;

    setError("");
    setMessage("");

    if (!values.fullName.trim()) {
      setError("Enter your full name.");
      return;
    }

    if (values.password !== values.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsPending(true);

    try {
      const data = await registerAccount(values);

      if (data.session) {
        navigate("/overview", { replace: true });
      } else {
        setMessage(
          "Check your email for account confirmation instructions. If you already have an account, sign in."
        );

        setValues((previous) => ({
          ...previous,
          password: "",
          confirmPassword: "",
        }));
      }
    } catch (error) {
      console.error("Registration failed:", error);

      setError(
        error.code === "weak_password"
          ? "Choose a stronger password that meets the account requirements."
          : "We couldn’t create your account. Check your details and try again."
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <p className="auth-brand">SoloDesk</p>

        <h1 id="register-title">Create your account</h1>

        <p className="auth-description">
          Start organising your freelance business.
        </p>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          aria-busy={isPending}
        >
          <fieldset disabled={isPending} className="auth-fields">
            <legend className="sr-only">Account information</legend>

            <div className="auth-field">
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                name="fullName"
                value={values.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                aria-describedby="register-password-help"
                required
              />
              <p id="register-password-help" className="auth-help">
                Use at least eight characters.
              </p>
            </div>

            <div className="auth-field">
              <label htmlFor="register-confirm-password">
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                type="password"
                name="confirmPassword"
                value={values.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
          </fieldset>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}

          <Button type="submit" disabled={isPending}>
            {isPending ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/sign-in">Sign in</Link>
        </p>
      </section>
    </main>
  );
}