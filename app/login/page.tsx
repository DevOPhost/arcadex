import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Entrar — ArcadeX",
  description: "Entre na ArcadeX e continue sua sequência de vitórias.",
};

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Temporada 01"
      title="Sua sequência de vitórias está te esperando."
      subtitle="Entre para ver seu progresso, suas missões do dia e onde você está no ranking."
    >
      <LoginForm />
    </AuthShell>
  );
}
