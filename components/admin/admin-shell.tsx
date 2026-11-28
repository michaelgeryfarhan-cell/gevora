"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, CreditCard, FileText, FolderKanban, Gauge, LogOut, Mail, Menu, Settings2, Sparkles, Users, X, Contact } from "lucide-react";
import type { AdminUser } from "@/lib/types";

type NavigationItem = { section: string } | { href: string; label: string; Icon: typeof Gauge; ownerOnly?: boolean };

const navigation: NavigationItem[] = [
  { section: "OVERVIEW" },
  { href: "/admin", label: "Dashboard", Icon: Gauge },
  { section: "BUSINESS" },
  { href: "/admin/invoices", label: "Invoices", Icon: FileText },
  { href: "/admin/clients", label: "Clients", Icon: Contact },
  { href: "/admin/pricing", label: "Service pricing", Icon: CreditCard },
  { href: "/admin/messages", label: "Client inquiries", Icon: Mail },
  { section: "PORTFOLIO" },
  { href: "/admin/projects", label: "Projects", Icon: FolderKanban },
  { href: "/admin/skills", label: "Skills", Icon: Sparkles },
  { href: "/admin/settings", label: "Website settings", Icon: Settings2 },
  { href: "/admin/admins", label: "Team access", Icon: Users, ownerOnly: true },
];

const pageDescriptions: Record<string, string> = {
  "/admin": "Ringkasan bisnis, pembayaran, dan aktivitas terbaru.",
  "/admin/invoices": "Buat tagihan, pantau pembayaran, dan kirim dokumen ke klien.",
  "/admin/clients": "Kelola kontak dan hubungan dengan klien Anda.",
  "/admin/pricing": "Kelola layanan dan harga yang tampil di website publik.",
  "/admin/messages": "Kelola pesan dan pertanyaan dari calon klien.",
  "/admin/projects": "Atur karya yang ditampilkan kepada calon klien.",
  "/admin/skills": "Perbarui teknologi dan kemampuan profesional.",
  "/admin/settings": "Identitas, konten, dan pengaturan website.",
  "/admin/admins": "Atur akses pengguna panel admin.",
};

export function AdminShell({ admin, children }: { admin: AdminUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeNavigationItem = navigation.find((item) => "href" in item && item.href === pathname);
  const title = pathname === "/admin" ? "Dashboard" : activeNavigationItem && "label" in activeNavigationItem ? activeNavigationItem.label : "Workspace";
  const description = pageDescriptions[pathname] ?? "Kelola workspace GEVORA.";

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-root">
      <div className="admin-layout">
        {mobileOpen ? <button className="admin-mobile-backdrop" type="button" aria-label="Tutup menu" onClick={() => setMobileOpen(false)} /> : null}
        <aside className={`admin-sidebar${mobileOpen ? " mobile-open" : ""}`}>
          <div className="admin-brand-row">
            <Link href="/admin" className="admin-brand" onClick={() => setMobileOpen(false)}>
              <span className="admin-brand-mark">Q</span>
              <span><strong>GEVORA</strong><small>FREELANCE WORKSPACE</small></span>
            </Link>
            <button type="button" className="admin-mobile-close" aria-label="Tutup menu" onClick={() => setMobileOpen(false)}><X size={18}/></button>
          </div>
          <nav className="admin-nav" aria-label="Admin navigation">
            {navigation.filter((item) => !(("ownerOnly" in item) && item.ownerOnly) || admin.role === "owner").map((item, index) => {
              if ("section" in item) return <span className="admin-nav-label" key={`${item.section}-${index}`}>{item.section}</span>;
              const Icon = item.Icon;
              return <Link href={item.href} key={item.href} className={pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)) ? "active" : ""} onClick={() => setMobileOpen(false)}><Icon size={17}/><span>{item.label}</span></Link>;
            })}
          </nav>
          <div className="admin-sidebar-bottom">
            <div className="admin-workspace-state"><span className="admin-state-dot"/> Workspace pribadi <small>LOCAL / MYSQL</small></div>
            <div className="admin-user-card"><span className="admin-avatar">{admin.name.slice(0, 1).toUpperCase()}</span><span className="admin-user-meta"><strong>{admin.name}</strong><small>{admin.email}</small><em>{admin.role === "owner" ? "OWNER ACCESS" : "EDITOR ACCESS"}</em></span></div>
            <button onClick={logout} disabled={loggingOut}><LogOut size={15}/> {loggingOut ? "Signing out..." : "Sign out"}</button>
          </div>
        </aside>
        <div className="admin-content">
          <main className="admin-main">
            <div className="admin-topbar">
              <div className="admin-page-title-group">
                <button type="button" className="admin-mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Buka menu admin"><Menu size={20}/></button>
                <div><span className="admin-eyebrow">QUALICODE WORKSPACE</span><h1>{title}</h1><p>{description}</p></div>
              </div>
              <div className="admin-top-actions"><span className="admin-live-indicator"><span/> System ready</span><Link className="admin-visit-link" href="/" target="_blank"><ArrowUpRight size={15}/> View website</Link></div>
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
