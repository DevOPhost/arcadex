"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Lock, Sparkles } from "lucide-react";
import AuthField from "./AuthField";
import { canUseSupabase, createClient } from "@/lib/supabase/client";

export default function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function prepareSession() {
      if (!canUseSupabase()) {
        setError("Redefinição indisponível neste ambiente. Tente novamente mais tarde.");
        return;
      }

      const supabase = createClient();
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          setError("Este link não está mais válido. Solicite um novo e-mail de recuperação.");
          return;
        }
      }

      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      if (accessToken && refreshToken) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError) {
          setError("Este link não está mais válido. Solicite um novo e-mail de recuperação.");
          return;
        }
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError("Abra esta pagina pelo link enviado ao seu e-mail.");
        return;
      }

      setReady(true);
    }

    void prepareSession();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await createClient().auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError("Não foi possível atualizar a senha agora. Tente novamente.");
      return;
    }

    setMessage("Senha atualizada. Você já pode entrar com a nova senha.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      <AuthField
        id="new-password"
        label="Nova senha"
        type="password"
        icon={Lock}
        value={password}
        onChange={setPassword}
        placeholder="Minimo de 8 caracteres"
        autoComplete="new-password"
        disabled={loading || !ready}
      />
      <AuthField
        id="confirm-new-password"
        label="Confirmar senha"
        type="password"
        icon={Lock}
        value={confirmPassword}
        onChange={setConfirmPassword}
        placeholder="Repita a nova senha"
        autoComplete="new-password"
        disabled={loading || !ready}
      />

      <button
        type="submit"
        disabled={loading || !ready}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90 disabled:opacity-60"
      >
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Salvando...</> : "Atualizar senha"}
      </button>

      {(error || message) && (
        <p className={`rounded-xl border px-4 py-3 font-body text-xs ${error ? "border-amber/30 bg-amber/10 text-amber" : "border-cyan/30 bg-cyan/10 text-cyan"}`}>
          {error || message}
        </p>
      )}

      <p className="flex items-start gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 font-body text-xs text-muted">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber" />
        Use uma senha unica para proteger seu progresso, inventario e ranking.
      </p>

      {message && (
        <Link href="/login" className="block text-center font-body text-sm font-medium text-cyan transition hover:text-ink">
          Ir para login
        </Link>
      )}
    </form>
  );
}
