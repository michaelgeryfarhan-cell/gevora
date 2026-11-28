"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Lock, LoaderCircle, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login gagal.");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="login-ambient login-ambient-one" aria-hidden="true" />
      <div className="login-ambient login-ambient-two" aria-hidden="true" />

      <div className="admin-login-shell">
        <Link href="/" className="login-back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          Kembali ke website
        </Link>

        <section className="admin-login-card-wrap" aria-labelledby="admin-login-title">
          <div className="login-brand-lockup">
            <span className="admin-login-brand-mark" aria-hidden="true">Q</span>
            <span className="login-brand-copy">
              <strong>GEVORA</strong>
              <small>FREELANCE WORKSPACE</small>
            </span>
          </div>

          <div className="login-card-top">
            <span className="login-secure-icon" aria-hidden="true"><Lock size={19} strokeWidth={1.9} /></span>
            <span className="login-secure-label"><span aria-hidden="true" /> PRIVATE ADMIN ACCESS</span>
          </div>

          <form className="admin-login-card" onSubmit={submit}>
            <span className="admin-eyebrow">WELCOME BACK</span>
            <h2 id="admin-login-title">Masuk ke workspace<span>.</span></h2>
            <p>Kelola portfolio, klien, proyek, dan invoice Anda dalam satu tempat.</p>

            <div className="admin-login-form">
              <label htmlFor="admin-login-email">Email address
                <input
                  id="admin-login-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="username"
                  inputMode="email"
                  required
                />
              </label>

              <label htmlFor="admin-login-password">Password
                <div className="login-password-wrap">
                  <input
                    id="admin-login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}>
                    {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              {error ? <div className="admin-error" role="alert">{error}</div> : null}

              <button className="admin-login-submit" type="submit" disabled={loading}>
                {loading ? <LoaderCircle className="spin" size={17} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                <span>{loading ? "Memeriksa akun..." : "Masuk ke Dashboard"}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>

          <div className="login-card-security">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Akses privat untuk pemilik workspace</span>
          </div>
        </section>

        <p className="login-mobile-foot">© {new Date().getFullYear()} GEVORA · Crafted with care</p>
      </div>
    </main>
  );
}
