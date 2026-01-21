import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export function Auth() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string>("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMsg("Signed in.");
        navigate("/admin");
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg("Signed up. If email confirmation is on, check your inbox.");
      }
    } catch (err: any) {
      setMsg(err?.message ?? "Auth error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-16 pb-16">
      <div className="w-full max-w-sm border border-stone-200 rounded-2xl p-6 relative z-10">
        <h1 className="text-lg font-semibold text-stone-900 mb-1">
          Admin Login
        </h1>
        <p className="text-sm text-stone-600 mb-6">
          Sign in to edit site content.
        </p>

        <div className="flex gap-2 mb-4">
          <button
            className={`text-sm px-3 py-1 rounded-lg border ${mode === "signin" ? "border-stone-900" : "border-stone-200"}`}
            onClick={() => setMode("signin")}
            type="button"
          >
            Sign in
          </button>
          <button
            className={`text-sm px-3 py-1 rounded-lg border ${mode === "signup" ? "border-stone-900" : "border-stone-200"}`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs text-stone-600 mb-1">Email</label>
            <input
              className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-stone-600 mb-1">Password</label>
            <input
              className="w-full border border-stone-200 rounded-xl px-3 py-2 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={8}
            />
          </div>

          <button
            className="w-full rounded-xl px-3 py-2 text-sm border border-stone-900"
            disabled={loading}
            type="submit"
          >
            {loading ? "Working..." : mode === "signin" ? "Sign in" : "Sign up"}
          </button>

          {msg ? <p className="text-xs text-stone-600 mt-2">{msg}</p> : null}
        </form>
      </div>
    </div>
  );
}
