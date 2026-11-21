"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function Header() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    api("/api/auth/me").then((d) => setUser(d.user)).catch(() => {});
  }, []);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.location.assign("/");
  }

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link href="/" className="brand">
          <span className="brand-mark">MMS 2026–2028</span>
          <span className="brand-sub">Placement notifications</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/">Dashboard</Link>
          {user?.role === "admin" && <Link href="/admin">Admin</Link>}
          {user ? (
            <>
              <span className="nav-user">{user.name || user.username}</span>
              <button className="btn btn-ghost btn-sm on-dark" onClick={logout}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login">Sign in</Link>
              <Link href="/register" className="btn btn-mark btn-sm">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
