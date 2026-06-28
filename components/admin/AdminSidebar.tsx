"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, LayoutGrid, Users, Award, ShoppingBag, Gauge, ArrowLeft, Menu, X, ShieldAlert } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Visão geral", icon: Gauge, exact: true },
  { href: "/admin/jogos", label: "Jogos", icon: LayoutGrid },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
  { href: "/admin/conquistas-missoes", label: "Conquistas & Missões", icon: Award },
  { href: "/admin/loja", label: "Itens da loja", icon: ShoppingBag },
  { href: "/admin/seguranca", label: "Segurança", icon: ShieldAlert },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const navItems = (
    <>
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 font-body text-sm transition ${
              active ? "bg-violet/15 text-ink" : "text-muted hover:bg-white/5 hover:text-ink"
            }`}
          >
            <item.icon className="h-4 w-4" strokeWidth={2} />
            {item.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-white/8 bg-panel/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <Gamepad2 className="h-5 w-5 text-cyan" strokeWidth={2.25} />
          <span className="font-display text-base font-semibold tracking-tight text-ink">
            Arcade<span className="text-violet">X</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((next) => !next)}
          aria-expanded={open}
          aria-controls="admin-mobile-menu"
          aria-label={open ? "Fechar menu admin" : "Abrir menu admin"}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-ink transition hover:border-cyan/50 hover:text-cyan"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-30 bg-void/80 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <nav
            id="admin-mobile-menu"
            aria-label="Navegação admin"
            className="absolute inset-x-4 top-20 rounded-2xl border border-white/10 bg-panel p-3 shadow-glow-violet"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-col gap-1">{navItems}</div>
            <Link
              href="/"
              className="mt-3 flex items-center gap-2 rounded-lg border border-white/8 px-3 py-2 font-body text-xs text-muted transition hover:border-white/20 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar para o site
            </Link>
          </nav>
        </div>
      )}

      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/8 bg-panel/60 px-4 py-6 lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <Gamepad2 className="h-5 w-5 text-cyan" strokeWidth={2.25} />
          <span className="font-display text-base font-semibold tracking-tight text-ink">
            Arcade<span className="text-violet">X</span>
          </span>
        </Link>
        <p className="mt-1 px-2 font-mono text-[10px] uppercase tracking-wider text-muted">Admin</p>

        <nav className="mt-8 flex flex-col gap-1" aria-label="Navegação admin">
          {navItems}
        </nav>

        <Link
          href="/"
          className="mt-auto flex items-center gap-2 px-3 py-2 font-body text-xs text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o site
        </Link>
      </aside>
    </>
  );
}
