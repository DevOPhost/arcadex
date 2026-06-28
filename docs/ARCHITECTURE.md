# Arquitetura do ArcadeX

Este documento descreve a arquitetura atual do ArcadeX depois da Fase 1 de estabilização técnica. O projeto ainda é um frontend sem backend real, mas já foi organizado para evoluir para uma plataforma com autenticação, banco de dados, rankings reais, economia, missões, conquistas e admin funcional.

## Visão geral

O ArcadeX usa Next.js 14 com App Router. As rotas ficam em `app/`, a interface reutilizável fica em `components/`, os 18 jogos ficam isolados em `components/games/`, e os dados, hooks e utilitários ficam em `lib/`.

Hoje a aplicação combina:

- páginas estáticas e client components;
- dados mockados centralizados;
- persistência local via `localStorage`;
- jogos carregados dinamicamente;
- sistema de recordes local com metadados por jogo;
- painel admin somente leitura;
- validação visual e estrutural com lint/build.

Essa divisão ajuda a manter o frontend claro, mas ainda existe uma fronteira importante a criar: uma camada real de domínio/API para substituir mocks e `localStorage` quando o backend entrar.

## `app/`

`app/` concentra as rotas do App Router:

- `/`: home;
- `/jogos`: biblioteca;
- `/jogos/[slug]`: página individual de jogo;
- `/dashboard`: painel do jogador;
- `/perfil`: perfil;
- `/ranking`: ranking;
- `/loja`: loja cosmética;
- `/missoes`: missões;
- `/conquistas`: conquistas;
- `/configuracoes`: preferências e conta;
- `/sobre`: página institucional;
- `/login` e `/cadastro`: autenticação prototipada;
- `/admin/*`: painel administrativo;
- `not-found.tsx`: 404 customizada.

A rota `/jogos/[slug]` usa `generateStaticParams()` para gerar as 18 páginas de jogo. Isso mantém navegação rápida e previsível.

## `components/`

`components/` contém componentes de tela e componentes reutilizáveis de UI:

- navegação e layout: `Navbar`, `Footer`, `Ticker`;
- home: `Hero`, `FeaturedGames`, `ProgressionHud`, `RankingPreview`, `AchievementsPreview`, `FinalCta`;
- biblioteca e detalhe de jogo: `GamesLibraryView`, `GameLibraryCard`, `GameDetailView`;
- dashboard/perfil: `DashboardHero`, `StatsOverview`, `XpProgress`, `ProfileHeader`, `RealGameRecords`;
- sistemas de produto: `RankingTable`, `ShopView`, `MissionsView`, `AchievementsView`, `SettingsView`;
- autenticação: `AuthShell`, `LoginForm`, `SignupForm`, `AuthField`.

Boa parte desses componentes é client component porque depende de estado local, animações, filtros, hooks ou `localStorage`.

## `components/games/`

Cada jogo tem seu próprio arquivo em `components/games/`. Atualmente existem 18 jogos conectados ao `GameDetailView`:

- `SnakeNeonGame`;
- `TicTacToeGame`;
- `Game2048`;
- `MinesweeperGame`;
- `Connect4Game`;
- `HangmanGame`;
- `MemoryGame`;
- `QuizGame`;
- `PalavraSecretaGame`;
- `ReflexArenaGame`;
- `TowerGame`;
- `WordSearchGame`;
- `PegSolitaireGame`;
- `MazeGame`;
- `NavalBattleGame`;
- `DotsBoxesGame`;
- `CheckersGame`;
- `ChessPuzzleGame`.

Os jogos misturam UI, regra e estado no mesmo componente. Isso é aceitável no estágio atual, mas jogos mais complexos devem evoluir para uma divisão entre:

- regra pura;
- estado/controlador;
- camada visual;
- adaptador de persistência.

Essa separação vai facilitar testes, multiplayer e validação server-side.

## `components/admin/`

O admin usa uma estrutura própria:

- `AdminSidebar`: navegação desktop e menu mobile;
- `AdminTopbar`: cabeçalho de páginas admin;
- `StatusBadge`: padronização de status.

O painel é somente leitura. As ações de edição, moderação e gestão ainda dependem de autenticação, roles, APIs e logs de auditoria.

## `lib/`

`lib/` centraliza dados e lógica auxiliar:

- `games-data.ts`: catálogo dos jogos, categorias, featured games, metadados de recorde e formatação;
- `ranking-data.ts`: ranking mockado;
- `user-data.ts`: usuário atual mockado;
- `missions-data.ts`: missões estáticas;
- `achievements-data.ts`: conquistas estáticas;
- `shop-data.ts`: itens cosméticos;
- `match-history.ts`: histórico mockado;
- `game-stats.ts`: estatísticas geradas por hash;
- `admin-data.ts`: KPIs e tabelas mockadas do admin;
- `hash.ts`: hash determinístico;
- hooks de persistência: `useLocalRecord`, `useAllGameRecords`, `useShopState`, `useMissionClaims`, `useMotionPreference`;
- dados auxiliares dos jogos: palavras, perguntas e puzzles.

Essa centralização é boa para o protótipo, mas a próxima fase deve começar a separar o que é catálogo estático do que será dado remoto.

## Dados mockados

Os dados mockados dão forma de produto ao frontend sem depender de servidor. Eles aparecem principalmente em:

- usuário atual;
- ranking geral/semanal/mensal;
- conquistas desbloqueadas;
- progresso de missões;
- histórico de partidas;
- KPIs do admin;
- estatísticas por jogo.

O hash determinístico evita hidratação inconsistente em dados derivados. Ele é útil para mock, mas não deve ser confundido com dado real.

## Persistência local

Hoje o `localStorage` guarda:

- `arcadex:record:{gameId}`: recorde e partidas por jogo;
- `arcadex:shop`: saldo local, itens comprados e equipados;
- `arcadex:missions:claimed`: missões resgatadas;
- `arcadex:reduce-motion`: preferência de reduzir animações;
- `arcadex:notifications`: preferências de notificação;
- placares locais de alguns jogos;
- sequência da Palavra Secreta.

Essa persistência deixa o protótipo agradável, mas não é confiável para produto real. Dados importantes devem migrar para o servidor.

## Sistema de recordes

Depois da Fase 1, cada jogo tem metadados explícitos:

- `recordMode`: `max` ou `min`;
- `recordUnit`: `score`, `seconds`, `milliseconds`, `shots`, `pieces`, `wins`, `streak`, `puzzles`, `blocks` etc.;
- `recordLabel`: texto curto para UI;
- `formatRecordValue()`: formatação centralizada.

Isso evita tratar todo recorde `min` como tempo. Reflex Arena, Batalha Naval e Resta Um, por exemplo, usam unidades diferentes.

## Carregamento dinâmico dos jogos

`GameDetailView` usa `next/dynamic` para carregar o componente do jogo sob demanda. Antes, a página individual importava os 18 jogos diretamente. Agora a rota de jogo fica mais leve e cada cartucho carrega apenas quando necessário.

Essa decisão ajuda a controlar bundle size conforme novos jogos forem adicionados.

## Decisões que ajudam na escalabilidade

- Rotas bem separadas no App Router.
- Catálogo de jogos centralizado.
- Metadados de recorde explícitos.
- Jogos isolados por componente.
- Dynamic imports nos jogos.
- Dados mockados concentrados em `lib/`.
- Hooks específicos para persistência local.
- Admin separado em `app/admin` e `components/admin`.
- Build estático para páginas de jogo.

## Pontos que precisam evoluir

- Criar backend real.
- Criar camada de API/dados.
- Remover dependência de `localStorage` para progresso crítico.
- Separar regras dos jogos da camada visual.
- Adicionar testes para regras de jogos e recordes.
- Implementar autenticação e proteção de rotas.
- Criar roles para admin.
- Padronizar eventos de partida para XP, missões, conquistas e ranking.

## Riscos técnicos atuais

- Scores e moedas podem ser alterados pelo usuário.
- Ranking global ainda é mockado.
- Jogos complexos podem ficar difíceis de manter se crescerem no mesmo arquivo.
- Admin é acessível sem proteção real.
- Falta teste automatizado para regras críticas.
- Acessibilidade de jogos em canvas/SVG ainda é limitada.

## Recomendações

- Não espalhar novas regras de produto em componentes visuais.
- Criar uma camada `services` ou `data` quando o backend entrar.
- Tratar cada partida como evento de domínio.
- Validar score no servidor sempre que possível.
- Manter catálogo de jogos e metadados centralizados.
- Ao adicionar jogo novo, exigir: componente, metadados, record unit, eventos de fim de partida e critério de validação.
- Evitar que `localStorage` vire API permanente.
