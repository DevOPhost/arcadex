# Visão de produto do ArcadeX

ArcadeX é uma plataforma de jogos casuais com foco em progressão, competição leve e experiência visual bem cuidada. A proposta é transformar jogos simples em um ambiente único, onde cada partida contribui para recordes, ranking, missões, conquistas e personalização.

## Proposta

A ideia central é simples: reunir jogos fáceis de entender, rápidos de jogar e variados o suficiente para fazer o usuário voltar. Em vez de cada jogo ser uma experiência isolada, o ArcadeX cria um contexto ao redor deles.

O valor não está apenas em jogar Snake, 2048, Forca ou Campo Minado. Está em jogar dentro de uma plataforma que registra progresso, mostra evolução, compara desempenho e dá pequenos objetivos.

## Oportunidade

Jogos casuais continuam funcionando porque têm baixa barreira de entrada. A pessoa entende rápido, joga por poucos minutos e sente progresso quase imediatamente.

O ArcadeX explora essa oportunidade juntando:

- catálogo variado;
- sessões curtas;
- ranking;
- objetivos diários/semanais;
- conquistas;
- cosméticos;
- perfil e histórico.

Isso cria uma camada de retenção em cima de mecânicas conhecidas.

## Público-alvo provável

- Pessoas que gostam de jogos rápidos no navegador.
- Estudantes e desenvolvedores interessados em lógica de jogos.
- Usuários que curtem ranking, recordes e desafios leves.
- Pessoas que querem jogar sem instalar nada.
- Comunidades pequenas que podem competir entre si.

O público inicial mais realista é pequeno e engajado, não massivo. O produto deve primeiro provar que as pessoas voltam.

## Diferencial

O diferencial do ArcadeX é juntar vários jogos simples em uma experiência com identidade e progressão. Muitos projetos têm um jogo isolado. O ArcadeX tenta ser uma plataforma: uma conta, um perfil, vários jogos, um histórico e uma camada de gamificação.

Esse diferencial só fica forte de verdade quando o backend existir. Sem servidor, a experiência é boa como protótipo, mas ainda não tem confiança para competição real.

## Por que vários jogos simples geram valor

Um único jogo casual pode cansar rápido. Vários jogos pequenos permitem alternância de ritmo:

- raciocínio;
- palavras;
- estratégia;
- reflexo;
- arcade.

Essa variedade aumenta a chance de existir pelo menos um jogo para cada momento. A plataforma também pode recomendar desafios diferentes conforme o comportamento do usuário.

## Retenção

Ranking, missões, conquistas e loja funcionam como camadas de retorno:

- ranking dá comparação;
- missões dão motivo para jogar hoje;
- conquistas dão objetivos de médio prazo;
- loja dá personalização e uso para X-Coins;
- perfil dá sensação de progresso acumulado.

Esses sistemas precisam ser usados com cuidado. Se virarem obrigação ou excesso de ruído, prejudicam a experiência. O ideal é reforçar o prazer de jogar, não substituir.

## Caminho para virar produto real

Para sair de protótipo, o ArcadeX precisa de:

1. autenticação real;
2. banco de dados;
3. partidas salvas no servidor;
4. recordes confiáveis;
5. ranking global;
6. XP e moedas server-side;
7. missões e conquistas dinâmicas;
8. admin funcional;
9. deploy com observabilidade;
10. testes e segurança.

O frontend já demonstra a visão. A próxima etapa é dar confiabilidade aos dados.

## Monetização possível

Monetização deve evitar vantagem competitiva. Caminhos aceitáveis:

- cosméticos pagos ou premium;
- passes de temporada cosméticos;
- temas visuais;
- badges especiais;
- apoiador/fundador;
- torneios patrocinados sem pay-to-win;
- anúncios leves apenas se não prejudicarem os jogos.

O ponto mais importante: nunca vender vantagem de score ou ranking.

## Riscos de produto

- O usuário jogar uma vez e não voltar.
- Ranking parecer falso enquanto não houver backend.
- Muitos sistemas competindo por atenção.
- Jogos simples demais para sustentar retenção.
- Falta de comunidade inicial.
- Cheating quando scores virarem competitivos.
- Admin e economia sem utilidade real antes do backend.

## Funcionalidades com maior impacto

As próximas funcionalidades com maior chance de aumentar valor são:

- login real;
- ranking real por jogo;
- histórico de partidas;
- missões diárias reais;
- conquistas desbloqueadas por eventos;
- perfil público;
- compartilhamento de recordes;
- temporadas ou desafios semanais.

## Métricas futuras

Quando houver backend, vale medir:

- usuários ativos diários e semanais;
- taxa de retorno no dia seguinte;
- partidas por usuário;
- jogos mais jogados;
- tempo médio por sessão;
- missões concluídas;
- conquistas desbloqueadas;
- conversão de cadastro;
- retenção por jogo;
- taxa de abandono em cada tela.

## Prioridades de validação

Antes de construir recursos caros, o ArcadeX precisa responder:

- usuários voltam sem eu pedir?
- quais jogos seguram mais tempo?
- ranking aumenta retorno?
- missões ajudam ou são ignoradas?
- loja cosmética faz sentido?
- perfil público gera motivação?
- as pessoas preferem competir por jogo ou ranking geral?

Essas respostas devem guiar o backend e não o contrário.
