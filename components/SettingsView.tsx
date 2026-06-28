"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, LogOut, Trash2 } from "lucide-react";
import Toggle from "./Toggle";
import Avatar from "./Avatar";
import { useMotionPreference } from "@/lib/useMotionPreference";
import { currentUser, type CurrentUser } from "@/lib/user-data";
import { canUseSupabase, createClient } from "@/lib/supabase/client";

type Notifications = { missions: boolean; achievements: boolean; ranking: boolean };
const NOTIF_KEY = "arcadex:notifications";
const DEFAULT_NOTIFS: Notifications = { missions: true, achievements: true, ranking: false };

type SettingsViewProps = {
  user?: CurrentUser;
  email?: string;
  isRealSession?: boolean;
};

export default function SettingsView({
  user = currentUser,
  email = "marina@email.com",
  isRealSession = false,
}: SettingsViewProps) {
  const router = useRouter();
  const { enabled: reduceMotion, toggle: setReduceMotion } = useMotionPreference();
  const [notifs, setNotifs] = useState<Notifications>(DEFAULT_NOTIFS);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(NOTIF_KEY);
      if (raw) setNotifs(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  function updateNotif(key: keyof Notifications, value: boolean) {
    const next = { ...notifs, [key]: value };
    setNotifs(next);
    try {
      window.localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      if (canUseSupabase() && isRealSession) {
        await createClient().auth.signOut();
      }
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Perfil */}
      <section className="rounded-2xl border border-white/8 bg-panel p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Perfil</p>
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar initials={user.avatarInitials} gradient={user.avatarGradient} size="lg" />
            <div>
              <p className="font-body text-sm font-medium text-ink">{user.name}</p>
              <p className="font-mono text-xs text-muted">@{user.handle}</p>
            </div>
          </div>
          <Link
            href="/perfil"
            className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 font-body text-xs font-medium text-ink transition hover:border-cyan/50 hover:text-cyan"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar no perfil
          </Link>
        </div>
      </section>

      {/* Notificações */}
      <section className="rounded-2xl border border-white/8 bg-panel p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet">Notificações</p>
        <div className="mt-2 divide-y divide-white/8">
          <Toggle
            label="Missões diárias"
            description="Avise quando uma missão nova estiver disponível."
            checked={notifs.missions}
            onChange={(v) => updateNotif("missions", v)}
          />
          <Toggle
            label="Conquistas"
            description="Avise quando eu desbloquear uma medalha."
            checked={notifs.achievements}
            onChange={(v) => updateNotif("achievements", v)}
          />
          <Toggle
            label="Ranking semanal"
            description="Avise quando minha posição mudar no ranking."
            checked={notifs.ranking}
            onChange={(v) => updateNotif("ranking", v)}
          />
        </div>
        <p className="mt-3 font-body text-xs text-muted">
          Suas preferencias ficam salvas. Avisos por e-mail e push entram em uma etapa futura.
        </p>
      </section>

      {/* Acessibilidade */}
      <section className="rounded-2xl border border-white/8 bg-panel p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">Acessibilidade</p>
        <div className="mt-2">
          <Toggle
            label="Reduzir animações"
            description="Desativa transições e efeitos de movimento em toda a ArcadeX."
            checked={reduceMotion ?? false}
            onChange={setReduceMotion}
          />
        </div>
      </section>

      {/* Conta */}
      <section className="rounded-2xl border border-white/8 bg-panel p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Conta</p>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-body text-sm text-ink">E-mail</span>
            <span className="font-mono text-xs text-muted">{email}</span>
          </div>
          <button
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-body text-xs font-medium text-ink transition hover:border-amber/50 hover:text-amber disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isSigningOut ? "Saindo..." : "Sair da conta"}
          </button>
        </div>
      </section>

      {/* Zona de perigo */}
      <section className="rounded-2xl border border-amber/20 bg-amber/5 p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">Zona de perigo</p>
        <p className="mt-2 font-body text-sm text-muted">
          Excluir sua conta apaga seu perfil, progresso e itens da loja.
          Essa ação ainda não está disponível.
        </p>
        <button
          disabled
          title="Disponivel em uma etapa futura"
          className="mt-4 flex cursor-not-allowed items-center gap-2 rounded-full border border-amber/30 px-4 py-2 font-body text-xs font-medium text-amber/50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Excluir conta
        </button>
      </section>
    </div>
  );
}
