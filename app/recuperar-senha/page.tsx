import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import PasswordRecoveryForm from "@/components/PasswordRecoveryForm";

export const metadata: Metadata = {
  title: "Recuperar senha - ArcadeX",
  description: "Receba um link para redefinir sua senha da ArcadeX.",
};

export default function RecuperarSenhaPage() {
  return (
    <AuthShell
      eyebrow="Recuperacao"
      title="Vamos devolver o controle da sua conta."
      subtitle="Informe seu e-mail e enviaremos um link seguro para criar uma nova senha."
    >
      <PasswordRecoveryForm />
    </AuthShell>
  );
}
