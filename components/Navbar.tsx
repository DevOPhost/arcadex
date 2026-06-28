import Link from "next/link";
import { LayoutDashboard, Settings, ShieldCheck } from "lucide-react";
import Avatar from "./Avatar";
import BrandMark from "./BrandMark";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

type NavUser = {
  name: string;
  initials: string;
  isAdmin: boolean;
};

function initialsFrom(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "AX";
}

async function getNavUser(): Promise<NavUser | null> {
  if (!canUseSupabaseServer()) return null;

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: context, error: contextError } = await supabase.rpc("get_nav_context");
  if (!contextError && Array.isArray(context) && context[0]) {
    const navContext = context[0];
    const name =
      navContext.display_name ||
      navContext.username ||
      (typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "") ||
      user.email?.split("@")[0] ||
      "Jogador ArcadeX";

    return {
      name,
      initials: initialsFrom(name),
      isAdmin: Boolean(navContext.is_admin),
    };
  }

  const [{ data: profile }, { data: isAdmin }, { data: isOwner }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, username")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.rpc("has_role", { role_name: "admin" }),
    supabase.rpc("has_role", { role_name: "owner" }),
  ]);

  const name =
    profile?.display_name ||
    profile?.username ||
    (typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "") ||
    user.email?.split("@")[0] ||
    "Jogador ArcadeX";

  return {
    name,
    initials: initialsFrom(name),
    isAdmin: Boolean(isAdmin || isOwner),
  };
}

export default async function Navbar() {
  const navUser = await getNavUser();
  const isAuthenticated = Boolean(navUser);

  const primaryLinks = [
    { label: "Jogos", href: "/jogos" },
    { label: "Ranking", href: "/ranking" },
    { label: "Loja", href: "/loja" },
    { label: "Missões", href: "/missoes" },
    ...(isAuthenticated ? [{ label: "Painel", href: "/dashboard", icon: LayoutDashboard }] : []),
    ...(navUser?.isAdmin ? [{ label: "Admin", href: "/admin", icon: ShieldCheck }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-void/86 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <BrandMark />

        <div className="hidden items-center gap-6 font-body text-sm text-muted lg:flex">
          {primaryLinks.map((link) => (
            <Link key={link.href} href={link.href} className="flex items-center gap-1.5 transition hover:text-ink">
              {link.icon ? <link.icon className="h-3.5 w-3.5" /> : null}
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated && navUser ? (
            <>
              <Link
                href="/configuracoes"
                aria-label="Configurações"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-cyan/40 hover:text-ink sm:flex"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <Link href="/perfil" aria-label={`Perfil de ${navUser.name}`} className="flex items-center gap-2">
                <Avatar initials={navUser.initials} gradient="from-cyan to-violet" size="sm" frame="circuit" />
                <span className="hidden max-w-[9rem] truncate font-body text-sm text-ink md:block">{navUser.name}</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-body text-sm font-medium text-muted transition hover:text-ink"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="rounded-full bg-ink px-4 py-2 font-body text-sm font-semibold text-void transition hover:bg-cyan"
              >
                Criar conta
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 pb-3 font-body text-xs text-muted lg:hidden">
        {primaryLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 rounded-full border border-white/10 px-3 py-1.5 transition hover:border-cyan/40 hover:text-ink"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
