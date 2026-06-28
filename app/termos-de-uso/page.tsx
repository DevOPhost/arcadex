import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Termos de Uso - ArcadeX",
  description: "Termos de uso da plataforma ArcadeX.",
};

const sections = [
  {
    title: "Uso da plataforma",
    body: [
      "A ArcadeX é uma plataforma de jogos casuais, ranking, missões, conquistas e cosméticos digitais. Ao criar conta ou jogar, você concorda em usar a plataforma de forma honesta e respeitosa.",
      "O acesso pode depender de conexão, disponibilidade do serviço e configurações de autenticação. Podemos ajustar recursos, regras e modos de jogo para melhorar segurança, estabilidade e experiência.",
    ],
  },
  {
    title: "Conta e segurança",
    body: [
      "Você é responsável por manter seu e-mail e senha protegidos. Use uma senha única e avise se perceber acesso indevido.",
      "Podemos limitar, suspender ou bloquear contas que tentem manipular partidas, rankings, recompensas, moedas, itens ou sistemas de segurança.",
    ],
  },
  {
    title: "Progresso, ranking e anti-cheat",
    body: [
      "Partidas podem passar por validações automáticas. Scores impossíveis, frequência abusiva ou comportamento suspeito podem ficar em revisão e não gerar XP, moedas, ranking, missões ou conquistas.",
      "Rankings e históricos podem mudar quando partidas suspeitas são revistas ou invalidadas.",
    ],
  },
  {
    title: "Loja cosmética",
    body: [
      "A loja da ArcadeX oferece itens cosméticos como avatares, molduras, temas, badges e efeitos visuais. Esses itens não devem oferecer vantagem competitiva nos jogos.",
      "X-Coins e itens digitais fazem parte da experiência da plataforma e podem ser ajustados conforme regras de produto, segurança ou operação.",
    ],
  },
  {
    title: "Conduta",
    body: [
      "Não use automações, explorações de falhas, engenharia reversa abusiva, scripts de score ou qualquer forma de manipulação da competição.",
      "Também não use nomes, textos ou conteúdos ofensivos, ilegais, discriminatórios ou que violem direitos de outras pessoas.",
    ],
  },
  {
    title: "Limites e mudanças",
    body: [
      "A ArcadeX ainda está em evolução. Algumas telas podem mudar, e certos recursos podem ser ajustados antes de uma versão comercial final.",
      "Estes termos são uma base clara para uso do produto, mas podem precisar de revisão jurídica final antes de lançamento público amplo.",
    ],
  },
  {
    title: "Contato",
    body: [
      "Para dúvidas sobre conta, segurança, privacidade ou uso da plataforma, use os canais de contato definidos pelo responsável do projeto.",
    ],
  },
];

export default function TermosDeUsoPage() {
  return (
    <LegalPage
      eyebrow="Termos"
      title="Termos de Uso"
      intro="Uma versão clara das regras principais para jogar, competir, evoluir sua conta e usar a loja cosmética da ArcadeX."
      sections={sections}
    />
  );
}
