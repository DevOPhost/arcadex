"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { User, Mail, Lock, Loader2, Sparkles } from "lucide-react";
import AuthField from "./AuthField";
import { canUseSupabase, createClient } from "@/lib/supabase/client";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function usernameFrom(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
}

function signupErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("already registered") || normalized.includes("already exists")) return "Já existe uma conta com este e-mail.";
  if (normalized.includes("password")) return "A senha não atende aos requisitos do provedor.";
  return "Não foi possível criar a conta agora. Tente novamente em instantes.";
}

export default function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    agreed?: string;
    form?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMessage("");

    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Informe seu nome.";
    if (!email.trim()) next.email = "Informe seu e-mail.";
    else if (!isValidEmail(email)) next.email = "E-mail inválido.";
    if (password.length < 8) next.password = "A senha precisa ter pelo menos 8 caracteres.";
    if (confirmPassword !== password) next.confirmPassword = "As senhas não coincidem.";
    if (!agreed) next.agreed = "Você precisa aceitar os termos para continuar.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);

    if (!canUseSupabase()) {
      setErrors({ form: "Cadastro indisponível neste ambiente. Tente novamente mais tarde." });
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          display_name: cleanName,
          username: usernameFrom(cleanName || cleanEmail.split("@")[0]),
        },
      },
    });

    if (error) {
      setErrors({ form: signupErrorMessage(error.message) });
      setLoading(false);
      return;
    }

    if (data.user && data.session) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        display_name: cleanName,
        username: usernameFrom(cleanName || cleanEmail.split("@")[0]),
      });
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setSuccessMessage("Conta criada. Confirme seu e-mail para entrar na ArcadeX.");
    setLoading(false);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet">Insira sua ficha</p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Criar conta na ArcadeX</h2>
      <p className="mt-2 font-body text-sm text-muted">
        Grátis, leva menos de um minuto.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <AuthField
          id="name"
          label="Nome"
          icon={User}
          value={name}
          onChange={setName}
          placeholder="Como podemos te chamar"
          autoComplete="name"
          error={errors.name}
          disabled={loading}
        />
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
        <AuthField
          id="password"
          label="Senha"
          type="password"
          icon={Lock}
          value={password}
          onChange={setPassword}
          placeholder="Mínimo de 8 caracteres"
          autoComplete="new-password"
          error={errors.password}
          disabled={loading}
        />
        <AuthField
          id="confirmPassword"
          label="Confirmar senha"
          type="password"
          icon={Lock}
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Repita a senha"
          autoComplete="new-password"
          error={errors.confirmPassword}
          disabled={loading}
        />

        <div>
          <label className="flex items-start gap-2.5 font-body text-xs text-muted">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              disabled={loading}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-panel accent-violet"
            />
            Concordo com os{" "}
            <Link href="/termos-de-uso" className="text-ink/80 underline decoration-dashed underline-offset-2 transition hover:text-cyan">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link href="/politica-de-privacidade" className="text-ink/80 underline decoration-dashed underline-offset-2 transition hover:text-cyan">
              Politica de Privacidade
            </Link>
            .
          </label>
          {errors.agreed && <p className="mt-1.5 font-body text-xs text-amber">{errors.agreed}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90 disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Criando conta...
            </>
          ) : (
            "Criar conta gratuita"
          )}
        </button>

        {errors.form && (
          <p className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 font-body text-xs text-amber">
            {errors.form}
          </p>
        )}

        {successMessage && (
          <p className="rounded-xl border border-cyan/30 bg-cyan/10 px-4 py-3 font-body text-xs text-cyan">
            {successMessage}
          </p>
        )}

        <p className="flex items-start gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 font-body text-xs text-muted">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber" />
          Seu perfil comeca limpo: jogue, ganhe XP e personalize a conta com o tempo.
        </p>
      </form>

      <p className="mt-8 text-center font-body text-sm text-muted">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-cyan transition hover:text-ink">
          Entrar
        </Link>
      </p>
    </motion.div>
  );
}
