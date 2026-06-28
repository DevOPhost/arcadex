"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, Loader2, Sparkles } from "lucide-react";
import AuthField from "./AuthField";
import { canUseSupabase, createClient } from "@/lib/supabase/client";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function authErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (normalized.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar.";
  return "Não foi possível entrar agora. Verifique seus dados e tente novamente.";
}

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const next: typeof errors = {};
    if (!email.trim()) next.email = "Informe seu e-mail.";
    else if (!isValidEmail(email)) next.email = "E-mail inválido.";
    if (!password) next.password = "Informe sua senha.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);

    if (!canUseSupabase()) {
      setErrors({ form: "Login indisponível neste ambiente. Tente novamente mais tarde." });
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrors({ form: authErrorMessage(error.message) });
      setLoading(false);
      return;
    }

    const destination = new URLSearchParams(window.location.search).get("next") || "/dashboard";
    router.push(destination.startsWith("/") ? destination : "/dashboard");
    router.refresh();
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Bem-vindo de volta</p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Entrar na ArcadeX</h2>
      <p className="mt-2 font-body text-sm text-muted">
        Continue sua sequência de vitórias de onde parou.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <AuthField
          id="email"
          label="E-mail"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="voce@email.com"
          autoComplete="email"
          error={errors.email}
          disabled={loading}
        />
        <div>
          <AuthField
            id="password"
            label="Senha"
            type="password"
            icon={Lock}
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password}
            disabled={loading}
          />
          <div className="mt-2 text-right">
            <Link
              href="/recuperar-senha"
              className="font-body text-xs font-medium text-cyan transition hover:text-ink"
            >
              Esqueci minha senha
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90 disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Entrando...
            </>
          ) : (
            "Entrar"
          )}
        </button>

        {errors.form && (
          <p className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 font-body text-xs text-amber">
            {errors.form}
          </p>
        )}

        <p className="flex items-start gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 font-body text-xs text-muted">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber" />
          Se voce acabou de criar sua conta, talvez precise confirmar o e-mail antes de entrar.
        </p>
      </form>

      <p className="mt-8 text-center font-body text-sm text-muted">
        Não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-cyan transition hover:text-ink">
          Criar conta
        </Link>
      </p>
    </motion.div>
  );
}
