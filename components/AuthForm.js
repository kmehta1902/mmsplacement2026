"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const [f, setF] = useState({ name: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/api/auth/${isRegister ? "register" : "login"}`, { method: "POST", body: f });
      window.location.assign("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="auth">
      <h1>{isRegister ? "Create your account" : "Sign in"}</h1>
      <p className="lede">
        {isRegister
          ? "An account lets you mark which opportunities you have applied to."
          : "Sign in to see your application status on each opportunity."}
      </p>
      <form onSubmit={submit} className="form">
        {isRegister && (
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" value={f.name} onChange={set("name")} autoComplete="name" required />
          </div>
        )}
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" value={f.username} onChange={set("username")} autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={f.password}
            onChange={set("password")}
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={6}
            required
          />
        </div>
        {error && <p className="msg msg-error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Please wait" : isRegister ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="hint">
        {isRegister ? (
          <>Already have an account? <Link href="/login">Sign in</Link></>
        ) : (
          <>New here? <Link href="/register">Create an account</Link></>
        )}
      </p>
    </section>
  );
}
