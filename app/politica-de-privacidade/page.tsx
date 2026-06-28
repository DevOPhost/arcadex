import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Política de Privacidade - ArcadeX",
  description: "Política de privacidade da plataforma ArcadeX.",
};

const sections = [
  {
    title: "Dados que usamos",
    body: [
      "Podemos tratar dados de conta, como e-mail, identificador de usuário, nome exibido e data de criação. Também tratamos dados de jogo, como partidas, scores, recordes, XP, moedas, conquistas, missões e itens cosméticos.",
      "Em modo visitante, alguns dados podem ficar apenas no navegador para manter preferências e progresso básico.",
    ],
  },
  {
    title: "Finalidades",
    body: [
      "Usamos dados para autenticar sua conta, salvar progresso, operar rankings, entregar recompensas, exibir inventário cosmético e proteger a competição contra abuso.",
      "Também usamos informações técnicas essenciais para diagnosticar erros, manter segurança e melhorar estabilidade.",
    ],
  },
  {
    title: "Cookies e armazenamento local",
    body: [
      "A ArcadeX pode usar cookies de sessão e armazenamento no navegador para manter login, preferências, reduzir animações, progresso visitante e estado visual.",
      "Você pode limpar dados do navegador, mas isso pode remover preferências e progresso salvo apenas no dispositivo.",
    ],
  },
  {
    title: "Compartilhamento",
    body: [
      "Não vendemos dados pessoais. Podemos usar provedores de infraestrutura, autenticação e banco de dados para operar a plataforma.",
      "Dados públicos de ranking podem exibir nome de jogador, nível, pontuação e desempenho relacionado aos jogos.",
    ],
  },
  {
    title: "Segurança",
    body: [
      "Adotamos controles de sessão, permissões, validação de partidas e revisão de segurança para reduzir abuso e proteger a integridade do produto.",
      "Nenhum sistema é perfeito. Por isso, recomendamos senha única e cuidado com links de recuperação.",
    ],
  },
  {
    title: "Direitos do usuário",
    body: [
      "Você pode solicitar acesso, correção ou exclusão de dados conforme a legislação aplicável, incluindo a LGPD. Alguns registros podem ser mantidos quando necessários para segurança, auditoria ou cumprimento de obrigações.",
    ],
  },
  {
    title: "Atualizações",
    body: [
      "Esta política pode mudar conforme a ArcadeX evolui. Quando houver mudanças relevantes, a versão atualizada será publicada nesta página.",
    ],
  },
];

export default function PoliticaDePrivacidadePage() {
  return (
    <LegalPage
      eyebrow="Privacidade"
      title="Política de Privacidade"
      intro="Como a ArcadeX trata dados de conta, progresso, rankings, loja, segurança e preferências de navegação."
      sections={sections}
    />
  );
}
