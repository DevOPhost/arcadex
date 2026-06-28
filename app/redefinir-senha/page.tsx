import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Redefinir senha - ArcadeX",
  description: "Crie uma nova senha para sua conta ArcadeX.",
};

export default function RedefinirSenhaPage() {
  return (
    <AuthShell
      eyebrow="Nova senha"
      title="Crie uma senha nova para continuar jogando."
      subtitle="Depois de salvar, voce pode voltar ao login e acessar seu progresso normalmente."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
