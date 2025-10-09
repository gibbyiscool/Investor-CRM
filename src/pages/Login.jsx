import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { http } from "../lib/http.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [mode, setMode] = React.useState("signin"); // 'signin' | 'signup'
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const toggleMode = () => {
    setError("");
    setMode((m) => (m === "signin" ? "signup" : "signin"));
  };

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    const name = String(form.get("name") || "").trim();
    const confirm = String(form.get("confirm") || "");

    try {
      if (mode === "signup") {
        if (!email || !password) throw new Error("Email and password are required.");
        if (password.length < 6) throw new Error("Password must be at least 6 characters.");
        if (password !== confirm) throw new Error("Passwords do not match.");

        // Create account
        await http.post("/auth/register", { email, password, name: name || null });

        // Then log in
        const { data } = await http.post("/auth/login", { email, password });
        login(data.token);
        navigate(from, { replace: true });
      } else {
        // Sign in
        const { data } = await http.post("/auth/login", { email, password });
        login(data.token);
        navigate(from, { replace: true });
      }
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        (mode === "signup"
          ? "Sign up failed. Try a different email."
          : "Invalid credentials. Try demo@crm.dev / demo123");
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-neutral-950">
      <div className="w-full max-w-md p-6">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-6">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md
                           bg-gradient-to-br from-violet-500 to-cyan-400 text-black font-bold">
            I
          </span>
          <div>
            <div className="text-lg font-semibold tracking-tight">Investor CRM</div>
            <div className="text-xs text-neutral-400">
              {mode === "signin" ? "Sign in to continue" : "Create your account"}
            </div>
          </div>
        </div>

        <div className="card">
          <form className="space-y-4" onSubmit={onSubmit}>
            {mode === "signup" && (
              <div>
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" name="name" type="text" className="input" placeholder="Ada Lovelace" />
              </div>
            )}

            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="input"
                defaultValue={mode === "signin" ? "demo@crm.dev" : ""}
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                defaultValue={mode === "signin" ? "demo123" : ""}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className="label" htmlFor="confirm">Confirm password</label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            )}

            {error && (
              <div className="text-sm text-red-400 border border-red-500/40 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? (mode === "signup" ? "Creating…" : "Signing in…") : mode === "signup" ? "Create account" : "Sign in"}
            </button>
          </form>

          <div className="mt-4 text-xs text-center text-neutral-400">
            {mode === "signin" ? (
              <>
                Don’t have an account?{" "}
                <button className="underline text-neutral-200" onClick={toggleMode}>
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button className="underline text-neutral-200" onClick={toggleMode}>
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
