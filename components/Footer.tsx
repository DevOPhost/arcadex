import Link from "next/link";
import BrandMark from "./BrandMark";

const COLUMNS = [
  {
    title: "Plataforma",
    links: [
      { label: "Jogos", href: "/jogos" },
      { label: "Ranking", href: "/ranking" },
      { label: "Loja", href: "/loja" },
      { label: "Conquistas", href: "/conquistas" },
      { label: "Missões", href: "/missoes" },
    ],
  },
  {
    title: "Conta",
    links: [
      { label: "Entrar", href: "/login" },
      { label: "Criar conta", href: "/cadastro" },
      { label: "Perfil", href: "/perfil" },
      { label: "Painel", href: "/dashboard" },
      { label: "Configurações", href: "/configuracoes" },
    ],
  },
  {
    title: "Sobre",
    links: [
      { label: "Sobre a ArcadeX", href: "/sobre" },
      { label: "Novidades", href: "/missoes" },
      { label: "Suporte", href: "/configuracoes" },
      { label: "Termos de Uso", href: "/termos-de-uso" },
      { label: "Privacidade", href: "/politica-de-privacidade" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandMark />
            <p className="mt-3 max-w-[18rem] font-body text-sm text-muted">
              Clássicos reinventados em uma experiência arcade moderna.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-body text-sm text-ink/80 transition hover:text-cyan"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-white/5 pt-6 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 ArcadeX. Todos os direitos reservados.</span>
          <div className="flex items-center gap-4">
            <span>Feito para quem joga todo dia.</span>
            <Link href="/termos-de-uso" className="transition hover:text-ink">Termos</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
