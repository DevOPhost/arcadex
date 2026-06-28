"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail, Sparkles } from "lucide-react";
import AuthField from "./AuthField";
import { canUseSupabase, createClient } from "@/lib/supabase/client";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function PasswordRecoveryForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Informe seu e-mail.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("E-mail inválido.");
      return;
    }

    if (!canUseSupabase()) {
      setError("Recuperação indisponível neste ambiente. Tente novamente mais tarde.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    setLoading(false);

    if (resetError) {
      setError("Não foi possível enviar o e-mail agora. Tente novamente.");
      return;
    }

    setMessage("Enviamos um link para redefinir sua senha. Confira sua caixa de entrada.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
      <AuthField
        id="recovery-email"
        label="E-mail"
        type="email"
        icon={Mail}
        value={email}
        onChange={setEmail}
        placeholder="voce@email.com"
        autoComplete="email"
        error={error}
        disabled={loading}
      />

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90 disabled:opacity-70"
      >
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Enviando...</> : "Enviar link de recuperacao"}
      </button>

      {message && (
        <p className="rounded-xl border border-cyan/30 bg-cyan/10 px-4 py-3 font-body text-xs text-cyan">
          {message}
        </p>
      )}

      <p className="flex items-start gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 font-body text-xs text-muted">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber" />
        O link expira por segurança. Se ele vencer, solicite outro e-mail.
      </p>

      <p className="text-center font-body text-sm text-muted">
        Lembrou a senha?{" "}
        <Link href="/login" className="font-medium text-cyan transition hover:text-ink">
          Entrar
        </Link>
      </p>
    </form>
  );
}
