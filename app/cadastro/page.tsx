import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import SignupForm from "@/components/SignupForm";

export const metadata: Metadata = {
  title: "Criar conta — ArcadeX",
  description: "Crie sua conta gratuita na ArcadeX e comece a jogar.",
};

export default function CadastroPage() {
  return (
    <AuthShell
      eyebrow="Vários jogos, um só universo"
      title="Crie sua conta e escolha seu primeiro cartucho."
      subtitle="Clássicos reinventados, ranking competitivo e progressão de verdade — tudo grátis."
    >
      <SignupForm />
    </AuthShell>
  );
}
