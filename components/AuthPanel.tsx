"use client";

import { FormEvent, useState } from "react";
import { Box, LogIn, UserPlus } from "lucide-react";
import type { PublicUser } from "@/lib/types";

type AuthMode = "login" | "signup";

type AuthPanelProps = {
  onAuthenticated: (user: PublicUser) => void;
};

export default function AuthPanel({ onAuthenticated }: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = (await response.json()) as { user?: PublicUser; error?: string };

      if (!response.ok || !data.user) {
        throw new Error(data.error || "Authentication failed.");
      }

      onAuthenticated(data.user);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel" aria-label="Authentication">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Box size={22} />
          </div>
          <div className="brand-copy">
            <strong>VR Scene Editor</strong>
            <span>Technical round workspace</span>
          </div>
        </div>

        <h1>3D Room</h1>
        <p>Sign in to continue.</p>

        <div className="mode-switch" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "signup" ? "active" : ""}
            onClick={() => setMode("signup")}
          >
            Signup
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              autoComplete="email"
              inputMode="email"
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error ? <div className="error-box">{error}</div> : null}

          <button className="primary-button" disabled={submitting} type="submit">
            {mode === "signup" ? <UserPlus size={18} /> : <LogIn size={18} />}
            {submitting ? "Working..." : mode === "signup" ? "Create Account" : "Login"}
          </button>
        </form>

        <p className="auth-footnote">Session cookie enabled.</p>
      </section>
      <section className="auth-visual" aria-hidden="true" />
    </main>
  );
}
