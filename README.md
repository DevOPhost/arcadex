# ArcadeX

**[English](#english) · [Português](#portugues)**

---

<a name="english"></a>

ArcadeX is a casual games web platform built with Next.js, React, TypeScript, and Tailwind CSS. The idea is to bring multiple simple games into a single experience with a game library, rankings, player profile, missions, achievements, cosmetic shop, and an administrative panel.

[View live demo](https://arcadex-iota.vercel.app/) · [Source code](https://github.com/DevOPhost/arcadex)

> Public demo: this deployment runs in visitor mode without Supabase configured. The games and local fallbacks are available, but real authentication, account synchronization, server rankings, administrative features, and server-side progression are not active. Visitor records and preferences stay in the browser, and no demo credentials are provided.

The project now has a real backend foundation with Supabase, without exposing real keys in the repository. The frontend can still run in prototype mode without a `.env.local` file, but login, registration, sessions, protected routes, matches, progression, rankings, shop, missions, achievements, admin features, and an initial security layer are already connected to real integrations when Supabase is configured and the migrations are applied.

## About the project

I created ArcadeX to bring together several areas I wanted to practice and organize better: game logic, modern frontend development, UI/UX, animations, responsiveness, gamification, and the architecture of a larger application.

I did not want to build only a nice-looking visual showcase. The goal was to create a product foundation: an arcade platform that feels like a real application, where each screen has a purpose inside the experience. The home page presents the project universe, the library organizes the games, the dashboard shows player progress, the profile tracks records, the shop uses a cosmetic economy, and the admin panel already shows how the project can grow with a backend.

Today, ArcadeX works as an advanced frontend platform with a real product foundation. It does not try to hide its current limitations: anti-cheat is still heuristic, tests need to grow, and observability/CI are still next steps before production.

## What ArcadeX offers today

* Home page with its own visual identity, ticker, hero section, featured games, ranking preview, achievements, and CTA.
* Game library with 18 games, search by name, and category filters.
* Individual page for each game, statically generated with `generateStaticParams`.
* 18 playable games inside the platform.
* Player dashboard with authenticated profile data when Supabase is available, plus progress, missions, ranking, and recent/favorite games.
* Profile page with avatar, real badges when authenticated, synced records, and mocked history.
* Ranking page with tabs for overall, weekly, monthly, per game, wins, and streaks, using Supabase when the RPCs are available.
* Cosmetic shop with real Supabase items for authenticated users and local fallback for visitors.
* Daily and weekly missions with real progress/claim flow for authenticated users and local fallback for visitors.
* Achievements with rarity, filters, and real unlocks based on game/shop events.
* Settings page with local preferences, prototyped notifications, and reduced motion support.
* Login, registration, and password recovery connected to Supabase Auth when configured, with client-side validation and informative fallback without `.env.local`.
* Functional admin panel for games, users, shop, missions, and achievements.
* Responsive layout, including a mobile menu for the admin area.
* Basic accessibility: visible focus, labels, `aria-describedby`, some `aria-live` regions, and reduced motion support.
* Dynamic game loading to reduce the initial weight of the game page.
* `POST /api/matches` endpoint to register authenticated matches and update Supabase records.
* `/api/shop`, `/api/shop/purchase`, and `/api/shop/equip` endpoints to list items, buy cosmetics, and equip inventory through Supabase.
* `/api/missions`, `/api/missions/claim`, and `/api/achievements` endpoints for real missions and achievements.
* `/api/admin/*` endpoints for protected administrative CRUD and security review by role.

## Available games

All 18 games below are connected to the platform and have playable mechanics:

| Game                | Status   | Main mechanic                                   | Record             |
| ------------------- | -------- | ----------------------------------------------- | ------------------ |
| Snake Neon          | Playable | Canvas snake with keyboard, touch, and D-pad    | Points             |
| Jogo da Velha X     | Playable | 3x3 tic-tac-toe against AI or local 1v1         | Wins               |
| 2048 Evolution      | Playable | Slide and merge tiles                           | Points             |
| Campo Minado Cyber  | Playable | Minesweeper with safe first click               | Best time          |
| Lig 4 Turbo         | Playable | Connect four against AI or local player         | Wins               |
| Forca Challenge     | Playable | Hangman with categories and on-screen keyboard  | Streak             |
| Memória Quest       | Playable | Matching pairs, combos, and variable difficulty | Points             |
| Quiz Battle         | Playable | Quiz with timer, combo, and speed bonus         | Points             |
| Palavra Secreta X   | Playable | Daily word in 6 attempts                        | Daily streak       |
| Reflex Arena        | Playable | Reaction test in rounds                         | Best average in ms |
| Torre de Blocos     | Playable | Stack blocks with precision on canvas           | Blocks             |
| Caça-Palavras Rush  | Playable | Word selection with Pointer Events              | Best time          |
| Resta Um Journey    | Playable | Classic peg solitaire with undo                 | Fewest pieces      |
| Labirinto Diário    | Playable | Maze generated by date                          | Best time          |
| Batalha Naval Radar | Playable | Place fleet and battle against AI               | Fewest shots       |
| Pontinhos Arena     | Playable | Complete squares against AI/local player        | Wins               |
| Dama Elite          | Playable | Checkers against AI with minimax                | Wins               |
| Xadrez Rápido       | Playable | Checkmate puzzles                               | Solved puzzles     |

## Tech stack

* **Next.js 14**: App Router, routes, static generation, and production build.
* **React 18**: components, local state, and game interactions.
* **TypeScript**: typing for the project, data, and hooks.
* **Tailwind CSS**: design system, responsiveness, and visual identity.
* **Framer Motion**: animations, transitions, and microinteractions.
* **Lucide React**: interface icons.
* **next/font/google**: Space Grotesk, Inter, and JetBrains Mono fonts.
* **localStorage**: local fallback for records, visitor shop, missions, and preferences.
* **Supabase**: Auth, PostgreSQL, RLS, roles, SSR session, matches, records, XP, X-Coins, rankings, shop, inventory, missions, achievements, security, and admin.
* **ESLint + eslint-config-next**: frontend quality validation.

## Project structure

```txt
app/
  page.tsx                         home
  jogos/page.tsx                    game library
  jogos/[slug]/page.tsx             individual game page
  dashboard/page.tsx                player dashboard
  perfil/page.tsx                   profile
  ranking/page.tsx                  ranking
  loja/page.tsx                     cosmetic shop
  missoes/page.tsx                  missions
  conquistas/page.tsx               achievements
  configuracoes/page.tsx            settings
  sobre/page.tsx                    about the project
  login/page.tsx                    login
  cadastro/page.tsx                 registration
  recuperar-senha/page.tsx          password recovery request
  redefinir-senha/page.tsx          password reset through secure link
  admin/                            functional admin panel
  not-found.tsx                     custom 404

components/
  screen components, navigation, cards, ranking, profile, shop, and missions

components/games/
  the 18 playable games in the platform

components/admin/
  sidebar, topbar, and admin-specific components

lib/
  fallback data, game catalog, hooks, records, shop, missions,
  achievements, ranking, deterministic hash, and utilities

Configuration files:
  package.json
  package-lock.json
  tsconfig.json
  tailwind.config.ts
  postcss.config.mjs
  next.config.mjs
  .eslintrc.json
```

## Technical documentation

More detailed documentation is available in `docs/`:

* [Architecture](docs/ARCHITECTURE.md)
* [Product vision](docs/PRODUCT_VISION.md)
* [Roadmap](docs/ROADMAP.md)
* [Backend plan](docs/BACKEND_PLAN.md)
* [Supabase setup](docs/SUPABASE_SETUP.md)
* [Scalability notes](docs/SCALABILITY_NOTES.md)
* [Production checklist](docs/PRODUCTION_CHECKLIST.md)
* [Changelog](docs/CHANGELOG.md)

## Running locally

```bash
npm install
npm run dev
```

Then open:

```txt
http://localhost:3000
```

Useful commands:

```bash
npm run lint
npm run build
npm run test:games
npm run smoke:security
npm start
```

Note: fonts are loaded through `next/font/google`, so the first install/build needs internet access.

## About the data

ArcadeX has an initial backend foundation, but it does not cover every part of the product yet.

This means that:

* login and registration use Supabase Auth when `.env.local` is configured;
* without Supabase configured, the project still runs in frontend/prototype mode;
* the authenticated user profile comes from `profiles`, with fallback to `lib/user-data.ts`;
* overall, weekly, monthly, per-game, wins, and streak rankings use real data when migration 007 has been applied;
* the admin panel is functional for the main product foundation;
* XP, level, and X-Coins are calculated on the server when matches are registered;
* missions and achievements are updated on the server based on real events.

Some parts still persist in the browser to make the prototype feel more alive:

* game records: `arcadex:record:{gameId}`, synced with `user_game_records` when there is a Supabase session;
* shop: `arcadex:shop`, only as fallback for visitors/non-authenticated users;
* claimed missions: `arcadex:missions:claimed`, only as fallback for visitors/non-authenticated users;
* reduced motion: `arcadex:reduce-motion`;
* notifications: `arcadex:notifications`;
* local scores for some games;
* Palavra Secreta streak.

This persistence is useful for the prototype, but it is not enough for real users. Any data in `localStorage` can be deleted, changed, or remain tied to a single browser.

## Recent Phase 1 improvements

Phase 1 focused on technical frontend stabilization. The main improvements were:

* `npm install`, lint, and build validated.
* `package-lock.json` created.
* ESLint configured with `next/core-web-vitals`.
* Record system restructured with `recordMode`, `recordUnit`, `recordLabel`, and centralized formatting.
* Record unit fixes for milliseconds, shots, pieces, wins, streaks, and time.
* Single source of truth for available games and record metadata.
* Dynamic loading of game components with `next/dynamic`.
* Consistent visual loading state when loading a game.
* Responsive admin with mobile menu.
* Caça-Palavras migrated to Pointer Events, improving touch support.
* Placeholder links removed or turned into "coming soon" states.
* Basic accessibility improvements in forms and games.
* Better control of loops/timers when the browser tab is hidden.

After these changes, the `/jogos/[slug]` page became lighter because it no longer needs to load the logic for all 18 games at once.

## Recent product improvements

* ArcadeX visual brand applied to navbar, footer, authentication pages, and favicon.
* Game library with original covers and a premium catalog look.
* Individual game page with Game Shell, larger play area, expanded boards, and clearer HUD.
* Shop with cosmetic previews, more visible rarity, and separated visitor/account modes.
* Base avatar with frames and cosmetics displayed on dashboard/profile.
* Ready demo account removed from public fallback.
* Navbar now respects the real session: visitors do not see profile/dashboard, and admin only appears for `admin`/`owner`.
* Password recovery and reset added with their own routes.
* Terms of Use and Privacy Policy pages added.
* Supabase email templates documented in `docs/email-templates/`.
* Technical texts removed from public screens.
* Historical documents moved to `docs/archive/`, with summarized history in `docs/CHANGELOG.md`.

## Recent backend improvements

* Auth, profile, matches, records, XP, level, and X-Coins integrated with Supabase.
* Overall, per-game, and wins rankings with real RPCs.
* Weekly, monthly, and streak rankings with real RPCs in migration `007_security_anticheat_rankings.sql`.
* X-Coins rewards recalibrated in migration `008_gameplay_rewards_quality.sql`, including wins, draws, losses, and accepted completed matches.
* Aggregated contexts, navigation performance, and anti-cheat improvements in migration `009_launch_performance_security.sql`.
* Shop prepared for real backend with migration `005_shop_inventory.sql`.
* Seed `002_shop_items.sql` with the current 16 cosmetics.
* Item purchase through transactional RPC, debiting `profiles.x_coins`.
* Server-side inventory in `user_inventory`.
* Coin history in `x_coin_transactions`.
* Item equip through RPC, ensuring only one equipped item per category.
* Dynamic missions with match-based progress and transactional claim flow.
* Achievements unlocked through real events.
* Functional admin with protected APIs and auditing.
* Initial server-side anti-cheat with per-game rules, validation flags, quarantine/rejection, and security events.
* `/admin/seguranca` area to review suspicious matches and events.
* On-demand ranking with HTTP cache, avoiding loading all RPCs when opening the ranking page.
* Paginated admin, aggregated overview, and searchable auditing.
* Security headers, local rate limit, and health check at `/api/health`.
* `npm run test:games` covering integration contracts for all 18 games.
* `npm run smoke:security` script to validate critical RPCs in a real Supabase environment.
* Local fallback preserved for visitors/non-authenticated users.

## Current limitations

ArcadeX already has a strong frontend foundation, but it is not a complete product yet. The main limitations today are:

* Supabase backend is still evolving;
* database migrations still need to be applied manually through SQL;
* real authentication is limited to email/password;
* protected routes depend on Supabase environment variables;
* anti-cheat is still heuristic and does not fully simulate every game server-side;
* weekly/monthly rankings query transactional data in real time and may need snapshots at high volume;
* admin is still an initial operational foundation, without advanced moderation UX;
* structural tests cover the 18 games, but E2E tests for gameplay mechanics are still needed;
* in-memory rate limiting needs to be replaced by a distributed solution in deployment;
* game accessibility can still evolve significantly.

## Roadmap

Next steps that make sense to turn ArcadeX into a real product:

1. Create E2E tests for gameplay and authentication with Playwright.
2. Calibrate anti-cheat using real telemetry from each game.
3. Connect observability, distributed rate limiting, and CI.
4. Improve game accessibility.
5. Study PWA, sounds, notifications, and multiplayer.

## Current status

ArcadeX is still evolving, but it has already moved beyond being just a visual idea. Today it is a playable frontend platform, organized and supported by a more solid technical foundation after Phase 1.

There is still work to do around tests, observability, and CI. Even so, the current structure was designed to grow in that direction without needing to start over from scratch.

## License

This project is available under the [MIT License](./LICENSE).

---

<a name="portugues"></a>

ArcadeX é uma plataforma web de jogos casuais feita com Next.js, React, TypeScript e Tailwind CSS. A ideia é reunir vários jogos simples em uma experiência única, com biblioteca, ranking, perfil, missões, conquistas, loja cosmética e painel administrativo.

[Ver demonstração](https://arcadex-iota.vercel.app/) · [Código-fonte](https://github.com/DevOPhost/arcadex)

> Demonstração pública: este deploy funciona em modo visitante, sem Supabase configurado. Os jogos e fallbacks locais estão disponíveis, mas autenticação real, sincronização de conta, rankings do servidor, recursos administrativos e progressão server-side não estão ativos. Recordes e preferências do visitante ficam no navegador, e não há credenciais de demonstração.

O projeto agora tem uma base real de backend com Supabase, sem chaves reais no repositório. O frontend continua funcionando em modo protótipo sem `.env.local`, mas login, cadastro, sessão, rotas protegidas, partidas, progressão, rankings, loja, missões, conquistas, admin e uma camada inicial de segurança já têm integração real quando o Supabase está configurado e as migrations foram aplicadas.

## Sobre o projeto

Eu criei o ArcadeX para juntar, em um único projeto, várias áreas que eu queria praticar e organizar melhor: lógica de jogos, frontend moderno, UI/UX, animações, responsividade, gamificação e arquitetura de uma aplicação maior.

Não quis fazer só uma vitrine visual bonita. A proposta foi construir uma base de produto: uma plataforma arcade com cara de aplicação real, onde cada tela tem uma função dentro da experiência. A home apresenta o universo do projeto, a biblioteca organiza os jogos, o dashboard mostra progresso, o perfil acompanha recordes, a loja usa economia cosmética, e o painel admin já indica como o projeto pode crescer quando existir backend.

Hoje o ArcadeX funciona como uma plataforma frontend avançada com uma base real de produto. Ele não tenta esconder suas limitações: anti-cheat ainda é heurístico, os testes precisam crescer e observabilidade/CI ainda são próximos passos antes de produção.

## O que o ArcadeX oferece hoje

* Home com identidade visual própria, ticker, hero, jogos em destaque, ranking preview, conquistas e CTA.
* Biblioteca com 18 jogos, busca por nome e filtro por categoria.
* Página individual para cada jogo, gerada estaticamente com `generateStaticParams`.
* 18 jogos jogáveis dentro da própria plataforma.
* Dashboard do jogador com dados do perfil autenticado quando houver Supabase, além de progresso, missões, ranking e jogos recentes/favoritos.
* Perfil com avatar, badges reais quando autenticado, recordes sincronizados e histórico mockado.
* Ranking com abas de geral, semanal, mensal, por jogo, vitórias e sequência, usando Supabase quando as RPCs estão disponíveis.
* Loja cosmética com itens reais no Supabase para usuários autenticados e fallback local para visitantes.
* Missões diárias e semanais com progresso/resgate real para usuários autenticados e fallback local para visitantes.
* Conquistas com raridade, filtros e desbloqueio real por eventos de jogo/loja.
* Configurações com preferências locais, notificações prototipadas e redução de animações.
* Login, cadastro e recuperação de senha conectados ao Supabase Auth quando configurado, com validação client-side e fallback informativo sem `.env.local`.
* Painel administrativo funcional para jogos, usuários, loja, missões e conquistas.
* Layout responsivo, incluindo menu mobile no admin.
* Acessibilidade básica: foco visível, labels, `aria-describedby`, alguns `aria-live` e suporte a reduzir movimento.
* Carregamento dinâmico dos jogos para reduzir o peso inicial da página de jogo.
* Endpoint `POST /api/matches` para registrar partidas autenticadas e atualizar recordes no Supabase.
* Endpoints `/api/shop`, `/api/shop/purchase` e `/api/shop/equip` para listar itens, comprar cosméticos e equipar inventário via Supabase.
* Endpoints `/api/missions`, `/api/missions/claim` e `/api/achievements` para missões e conquistas reais.
* Endpoints `/api/admin/*` para CRUD administrativo e revisão de segurança protegidos por role.

## Jogos disponíveis

Todos os 18 jogos abaixo estão conectados à plataforma e possuem mecânica jogável:

| Jogo                | Estado  | Mecânica principal                          | Recorde            |
| ------------------- | ------- | ------------------------------------------- | ------------------ |
| Snake Neon          | Jogável | Snake em canvas com teclado, touch e D-pad  | Pontos             |
| Jogo da Velha X     | Jogável | 3x3 contra IA ou 1x1 local                  | Vitórias           |
| 2048 Evolution      | Jogável | Deslizar e fundir blocos                    | Pontos             |
| Campo Minado Cyber  | Jogável | Campo minado com primeiro clique seguro     | Menor tempo        |
| Lig 4 Turbo         | Jogável | Quatro em linha contra IA ou local          | Vitórias           |
| Forca Challenge     | Jogável | Forca com categorias e teclado na tela      | Sequência          |
| Memória Quest       | Jogável | Pares, combos e dificuldade variável        | Pontos             |
| Quiz Battle         | Jogável | Quiz com timer, combo e bônus de velocidade | Pontos             |
| Palavra Secreta X   | Jogável | Palavra diária em 6 tentativas              | Sequência diária   |
| Reflex Arena        | Jogável | Teste de reação em rodadas                  | Menor média em ms  |
| Torre de Blocos     | Jogável | Empilhar blocos com precisão em canvas      | Blocos             |
| Caça-Palavras Rush  | Jogável | Seleção de palavras com Pointer Events      | Menor tempo        |
| Resta Um Journey    | Jogável | Tabuleiro clássico com desfazer             | Menos peças        |
| Labirinto Diário    | Jogável | Labirinto gerado por data                   | Menor tempo        |
| Batalha Naval Radar | Jogável | Posicionar frota e batalhar contra IA       | Menos tiros        |
| Pontinhos Arena     | Jogável | Fechar quadrados contra IA/local            | Vitórias           |
| Dama Elite          | Jogável | Dama contra IA com minimax                  | Vitórias           |
| Xadrez Rápido       | Jogável | Puzzles de xeque-mate                       | Puzzles resolvidos |

## Stack utilizada

* **Next.js 14**: App Router, rotas, geração estática e build de produção.
* **React 18**: componentes, estado local e interações dos jogos.
* **TypeScript**: tipagem do projeto, dados e hooks.
* **Tailwind CSS**: design system, responsividade e identidade visual.
* **Framer Motion**: animações, transições e microinterações.
* **Lucide React**: ícones da interface.
* **next/font/google**: fontes Space Grotesk, Inter e JetBrains Mono.
* **localStorage**: fallback local de recordes, loja para visitantes, missões e preferências.
* **Supabase**: Auth, PostgreSQL, RLS, roles, sessão SSR, partidas, recordes, XP, X-Coins, rankings, loja, inventário, missões, conquistas, segurança e admin.
* **ESLint + eslint-config-next**: validação de qualidade do frontend.

## Estrutura do projeto

```txt
app/
  page.tsx                         home
  jogos/page.tsx                    biblioteca de jogos
  jogos/[slug]/page.tsx             página individual dos jogos
  dashboard/page.tsx                painel do jogador
  perfil/page.tsx                   perfil
  ranking/page.tsx                  ranking
  loja/page.tsx                     loja cosmética
  missoes/page.tsx                  missões
  conquistas/page.tsx               conquistas
  configuracoes/page.tsx            configurações
  sobre/page.tsx                    sobre o projeto
  login/page.tsx                    login
  cadastro/page.tsx                 cadastro
  recuperar-senha/page.tsx          solicitação de recuperação
  redefinir-senha/page.tsx          troca de senha por link seguro
  admin/                            painel admin funcional
  not-found.tsx                     404 personalizada

components/
  componentes de tela, navegação, cards, ranking, perfil, loja e missões

components/games/
  os 18 jogos jogáveis da plataforma

components/admin/
  sidebar, topbar e componentes específicos do painel admin

lib/
  dados de fallback, catálogo de jogos, hooks, recordes, loja, missões,
  conquistas, ranking, hash determinístico e utilitários

Arquivos de configuração:
  package.json
  package-lock.json
  tsconfig.json
  tailwind.config.ts
  postcss.config.mjs
  next.config.mjs
  .eslintrc.json
```

## Documentação técnica

A documentação mais detalhada fica em `docs/`:

* [Arquitetura](docs/ARCHITECTURE.md)
* [Visão de produto](docs/PRODUCT_VISION.md)
* [Roadmap](docs/ROADMAP.md)
* [Plano de backend](docs/BACKEND_PLAN.md)
* [Setup Supabase](docs/SUPABASE_SETUP.md)
* [Notas de escalabilidade](docs/SCALABILITY_NOTES.md)
* [Checklist de produção](docs/PRODUCTION_CHECKLIST.md)
* [Changelog](docs/CHANGELOG.md)

## Como rodar localmente

```bash
npm install
npm run dev
```

Depois abra:

```txt
http://localhost:3000
```

Comandos úteis:

```bash
npm run lint
npm run build
npm run test:games
npm run smoke:security
npm start
```

Observação: as fontes são carregadas via `next/font/google`, então a primeira instalação/build precisa de acesso à internet.

## Sobre os dados

Existe uma base inicial de backend no ArcadeX, mas ela ainda não cobre todas as áreas do produto.

Isso significa que:

* login e cadastro usam Supabase Auth quando `.env.local` está configurado;
* sem Supabase configurado, o projeto continua em modo frontend/protótipo;
* o perfil do usuário autenticado vem de `profiles`, com fallback para `lib/user-data.ts`;
* rankings geral, semanal, mensal, por jogo, por vitórias e por sequência usam dados reais quando a migration 007 foi aplicada;
* o painel admin é funcional para a base principal do produto;
* XP, nível e X-Coins são calculados no servidor no registro de partidas;
* missões e conquistas são atualizadas no servidor a partir de eventos reais.

Algumas partes persistem no navegador para deixar o protótipo mais vivo:

* recordes por jogo: `arcadex:record:{gameId}`, sincronizados com `user_game_records` quando há sessão Supabase;
* loja: `arcadex:shop`, apenas como fallback para visitante/não autenticado;
* missões resgatadas: `arcadex:missions:claimed`, apenas como fallback para visitante/não autenticado;
* reduzir animações: `arcadex:reduce-motion`;
* notificações: `arcadex:notifications`;
* placares locais de alguns jogos;
* sequência da Palavra Secreta.

Essa persistência é útil para o protótipo, mas não é suficiente para usuários reais. Qualquer dado em `localStorage` pode ser apagado, alterado ou ficar preso a um único navegador.

## Melhorias recentes da Fase 1

A Fase 1 foi focada em estabilização técnica do frontend. As principais melhorias foram:

* `npm install`, lint e build validados.
* Criação do `package-lock.json`.
* Configuração do ESLint com `next/core-web-vitals`.
* Sistema de recordes reestruturado com `recordMode`, `recordUnit`, `recordLabel` e formatação centralizada.
* Correção de unidades de recorde, como milissegundos, tiros, peças, vitórias, sequência e tempo.
* Fonte única para jogos disponíveis e metadados de recorde.
* Carregamento dinâmico dos componentes de jogos com `next/dynamic`.
* Loading visual coerente ao carregar um jogo.
* Admin responsivo com menu mobile.
* Caça-Palavras migrado para Pointer Events, melhorando suporte a toque.
* Links placeholder removidos ou transformados em estados "em breve".
* Melhorias básicas de acessibilidade em formulários e jogos.
* Melhor controle de loops/timers quando a aba fica oculta.

Depois dessas mudanças, a página `/jogos/[slug]` ficou mais leve porque não precisa carregar a lógica dos 18 jogos de uma vez.

## Melhorias recentes de produto

* Marca visual ArcadeX aplicada em navbar, footer, autenticação e favicon.
* Biblioteca de jogos com capas autorais e visual de catálogo premium.
* Página individual de jogo com Game Shell, mesa maior, tabuleiros ampliados e HUD mais claro.
* Loja com previews de cosméticos, raridade mais visível e modo visitante separado da conta.
* Avatar base com molduras e cosméticos exibidos em dashboard/perfil.
* Conta demo pronta removida do fallback público.
* Navbar passa a respeitar sessão real: visitante não vê perfil/dashboard e admin só aparece para `admin`/`owner`.
* Recuperação e redefinição de senha adicionadas com rotas próprias.
* Páginas de Termos de Uso e Política de Privacidade adicionadas.
* Templates de e-mail do Supabase documentados em `docs/email-templates/`.
* Textos técnicos removidos das telas públicas.
* Documentos históricos movidos para `docs/archive/` e histórico resumido em `docs/CHANGELOG.md`.

## Melhorias recentes de backend

* Auth, profile, partidas, recordes, XP, level e X-Coins integrados ao Supabase.
* Ranking geral, por jogo e por vitórias com RPCs reais.
* Ranking semanal, mensal e sequência com RPCs reais na migration `007_security_anticheat_rankings.sql`.
* Recompensas de X-Coins recalibradas na migration `008_gameplay_rewards_quality.sql`, incluindo vitória, empate, derrota e partida concluída aceita.
* Contextos agregados, performance de navegação e anti-cheat reforçado na migration `009_launch_performance_security.sql`.
* Loja preparada para backend real com migration `005_shop_inventory.sql`.
* Seed `002_shop_items.sql` com os 16 cosméticos atuais.
* Compra de item via RPC transacional, debitando `profiles.x_coins`.
* Inventário server-side em `user_inventory`.
* Histórico de moedas em `x_coin_transactions`.
* Equipar item via RPC, garantindo apenas um item equipado por categoria.
* Missões dinâmicas com progresso por partida e resgate transacional.
* Conquistas desbloqueadas por eventos reais.
* Admin funcional com APIs protegidas e auditoria.
* Anti-cheat server-side inicial com regras por jogo, flags de validação, quarentena/rejeição e eventos de segurança.
* Área `/admin/seguranca` para revisar partidas suspeitas e eventos.
* Ranking sob demanda com cache HTTP, sem carregar todas as RPCs ao abrir a página.
* Admin paginado, overview agregado e auditoria consultável.
* Headers de segurança, rate limit local e health check em `/api/health`.
* Teste `npm run test:games` cobrindo os contratos de integração dos 18 jogos.
* Script `npm run smoke:security` para validar RPCs críticas no Supabase real.
* Fallback local preservado para visitante/não autenticado.

## Limitações atuais

O ArcadeX já tem uma base forte de frontend, mas ainda não é um produto completo. Os principais limites hoje são:

* backend Supabase ainda em evolução;
* banco de dados ainda precisa ser aplicado manualmente via SQL;
* autenticação real limitada a e-mail/senha;
* proteção de rotas depende das variáveis Supabase;
* anti-cheat ainda heurístico, sem simulação completa server-side de cada jogo;
* rankings semanais/mensais consultam dados transacionais em tempo real e podem precisar de snapshots em alto volume;
* admin ainda é uma base operacional inicial, sem UX avançada de moderação;
* testes estruturais cobrem os 18 jogos, mas testes E2E de mecânica ainda são necessários;
* rate limit em memória precisa ser substituído por solução distribuída no deploy;
* acessibilidade dos jogos ainda pode evoluir bastante.

## Roadmap

Próximos passos que fazem sentido para transformar o ArcadeX em um produto real:

1. Criar testes E2E de jogabilidade e autenticação com Playwright.
2. Calibrar anti-cheat por telemetria real de cada jogo.
3. Conectar observabilidade, rate limit distribuído e CI.
4. Evoluir acessibilidade dos jogos.
5. Estudar PWA, sons, notificações e multiplayer.

## Status atual

O ArcadeX está em evolução, mas já passou da fase de ser apenas uma ideia visual. Hoje ele é uma plataforma frontend jogável, organizada e com uma base técnica mais sólida depois da Fase 1.

Ainda falta amadurecer testes, observabilidade e CI. Mesmo assim, a estrutura atual já foi pensada para crescer nessa direção sem precisar recomeçar do zero.

## Licença

Este projeto está disponível sob a [licença MIT](./LICENSE).
