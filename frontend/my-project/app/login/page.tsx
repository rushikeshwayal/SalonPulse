"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Scissors, ShieldCheck } from "@/components/icons";
import { ApiError, api } from "@/lib/api";
import type { AuthResult, StaffUser } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "change">("login");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const enter = useCallback(
    (user: StaffUser) => {
      router.replace(user.role === "owner" ? "/owner" : "/barber");
    },
    [router],
  );

  useEffect(() => {
    if (!sessionStorage.getItem("salonpulse_token")) {
      return;
    }

    let active = true;

    api<StaffUser>("/api/auth/me")
      .then((user) => {
        if (!active) {
          return;
        }

        if (user.must_change_password) {
          setMode("change");
          setCurrentPassword("");
        } else {
          enter(user);
        }
      })
      .catch((cause) => {
        if (!active) {
          return;
        }

        if (cause instanceof ApiError && cause.status === 401) {
          sessionStorage.removeItem("salonpulse_token");
          return;
        }

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to verify your session. Try again.",
        );
      })
      .finally(() => {
        if (active) {
          setBusy(false);
        }
      });

    return () => {
      active = false;
    };
  }, [enter]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await api<AuthResult>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      sessionStorage.setItem("salonpulse_token", result.access_token);

      if (result.user.must_change_password) {
        setCurrentPassword(password);
        setMode("change");
      } else {
        enter(result.user);
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to sign in.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (nextPassword.length < 12) {
      setError("Use at least 12 characters.");
      return;
    }

    if (nextPassword !== confirm) {
      setError("The new passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const result = await api<{ user: StaffUser }>(
        "/api/auth/change-password",
        {
          method: "POST",
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: nextPassword,
          }),
        },
      );

      enter(result.user);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update password.",
      );
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("salonpulse_token");
    setMode("login");
    setPassword("");
    setCurrentPassword("");
    setNextPassword("");
    setConfirm("");
    setError("");
  }

  return (
    <main className="login-background">
      <div className="login-layout">
        <section className="login-story">
          <div className="brand-lockup">
            <span className="brand-mark">
              <Scissors size={24} />
            </span>
            <span className="brand-name">SalonPulse</span>
          </div>

          <span className="eyebrow story-eyebrow">
            SALON OPERATIONS PLATFORM
          </span>

          <h1>
            Good service.
            <br />
            <span>Clearly recorded.</span>
          </h1>

          <p className="login-story-copy">
            Manage customer visits, preserve every correction, and understand
            how your salon is doing.
          </p>

          <div className="login-proof">
            <ShieldCheck size={18} />
            Separate owner and barber workspaces
          </div>
          <div className="login-proof">
            <ShieldCheck size={18} />
            Versioned customer visit records
          </div>
          <div className="login-proof">
            <ShieldCheck size={18} />
            Branch insights for owners
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-top">
            <span className="eyebrow">
              {mode === "login" ? "WELCOME BACK" : "ACCOUNT SECURITY"}
            </span>
            <span className="login-card-mark">
              <Scissors size={21} />
            </span>
          </div>

          <h2>
            {mode === "login"
              ? "Sign in to SalonPulse"
              : "Choose a new password"}
          </h2>

          <p className="text-muted">
            {mode === "login"
              ? "Use your email or username to continue."
              : "Replace your temporary password before opening the workspace."}
          </p>

          {mode === "login" ? (
            <form onSubmit={login} className="form-stack">
              <label className="field-label">
                Email or username
                <input
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="you@salonpulse.demo"
                  required
                />
              </label>

              <label className="field-label">
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </label>

              {error ? (
                <p role="alert" className="alert-error">
                  {error}
                </p>
              ) : null}

              <button
                className="button-primary w-full"
                type="submit"
                disabled={busy}
              >
                {busy ? "Signing in…" : "Sign in"}
                <ArrowRight size={17} />
              </button>
            </form>
          ) : (
            <form onSubmit={change} className="form-stack">
              <label className="field-label">
                Current password
                <input
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                />
              </label>

              <label className="field-label">
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  value={nextPassword}
                  onChange={(event) => setNextPassword(event.target.value)}
                  required
                />
              </label>

              <label className="field-label">
                Confirm new password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  required
                />
              </label>

              {error ? (
                <p role="alert" className="alert-error">
                  {error}
                </p>
              ) : null}

              <button
                className="button-primary w-full"
                type="submit"
                disabled={busy}
              >
                {busy ? "Saving…" : "Save new password"}
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                className="button-quiet w-full"
                onClick={logout}
              >
                Sign out instead
              </button>
            </form>
          )}

          <p className="login-footnote">
            Prototype · Fictional demo data · Messaging delivery is disabled
          </p>
        </section>
      </div>
    </main>
  );
}
