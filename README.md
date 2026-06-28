# ArcadeX

ArcadeX é uma plataforma web de jogos casuais feita com Next.js, React, TypeScript e Tailwind CSS. A ideia é reunir vários jogos simples em uma experiência única, com biblioteca, ranking, perfil, missões, conquistas, loja cosmética e painel administrativo.

O projeto agora tem uma base real de backend com Supabase, sem chaves reais no repositório. O frontend continua funcionando em modo protótipo sem `.env.local`, mas login, cadastro, sessão, rotas protegidas, partidas, progressão, rankings, loja, missões, conquistas, admin e uma camada inicial de segurança já têm integração real quando o Supabase está configurado e as migrations foram aplicadas.

## Sobre o projeto

Eu criei o ArcadeX para juntar, em um único projeto, várias áreas que eu queria praticar e organizar melhor: lógica de jogos, frontend moderno, UI/UX, animações, responsividade, gamificação e arquitetura de uma aplicação maior.

Não quis fazer só uma vitrine visual bonita. A proposta foi construir uma base de produto: uma plataforma arcade com cara de aplicação real, onde cada tela tem uma função dentro da experiência. A home apresenta o universo do projeto, a biblioteca organiza os jogos, o dashboard mostra progresso, o perfil acompanha recordes, a loja usa economia cosmética, e o painel admin já indica como o projeto pode crescer quando existir backend.

Hoje o ArcadeX funciona como uma plataforma frontend avançada com uma base real de produto. Ele não tenta esconder suas limitações: anti-cheat ainda é heurístico, os testes precisam crescer e observabilidade/CI ainda são próximos passos para produção.

## O que o ArcadeX oferece hoje

- Home com identidade visual própria, ticker, hero, jogos em destaque, ranking preview, conquistas e CTA.
- Biblioteca com 18 jogos, busca por nome e filtro por categoria.
- Página individual para cada jogo, gerada estaticamente com `generateStaticParams`.
- 18 jogos jogáveis dentro da própria plataforma.
- Dashboard do jogador com dados do perfil autenticado quando houver Supabase, além de progresso, missões, ranking e jogos recentes/favoritos.
- Perfil com avatar, badges reais quando autenticado, recordes sincronizados e histórico mockado.
- Ranking com abas de geral, semanal, mensal, por jogo, vitórias e sequência, usando Supabase quando as RPCs estão disponíveis.
- Loja cosmética com itens reais no Supabase para usuários autenticados e fallback local para visitantes.
- Missões diárias e semanais com progresso/resgate real para usuários autenticados e fallback local para visitantes.
- Conquistas com raridade, filtros e desbloqueio real por eventos de jogo/loja.
- Configurações com preferências locais, notificações prototipadas e redução de animações.
- Login, cadastro e recuperação de senha conectados ao Supabase Auth quando configurado, com validação client-side e fallback informativo sem `.env.local`.
- Painel administrativo funcional para jogos, usuários, loja, missões e conquistas.
- Layout responsivo, incluindo menu mobile no admin.
- Acessibilidade básica: foco visível, labels, `aria-describedby`, alguns `aria-live` e suporte a reduzir movimento.
- Carregamento dinâmico dos jogos para reduzir o peso inicial da página de jogo.
- Endpoint `POST /api/matches` para registrar partidas autenticadas e atualizar recordes no Supabase.
- Endpoints `/api/shop`, `/api/shop/purchase` e `/api/shop/equip` para listar itens, comprar cosméticos e equipar inventário via Supabase.
- Endpoints `/api/missions`, `/api/missions/claim` e `/api/achievements` para missões e conquistas reais.
- Endpoints `/api/admin/*` para CRUD administrativo e revisão de segurança protegidos por role.

## Jogos disponíveis

Todos os 18 jogos abaixo estão conectados à plataforma e possuem mecânica jogável:

| Jogo | Estado | Mecânica principal | Recorde |
|---|---|---|---|
| Snake Neon | Jogável | Snake em canvas com teclado, touch e D-pad | Pontos |
| Jogo da Velha X | Jogável | 3x3 contra IA ou 1x1 local | Vitórias |
| 2048 Evolution | Jogável | Deslizar e fundir blocos | Pontos |
| Campo Minado Cyber | Jogável | Campo minado com primeiro clique seguro | Menor tempo |
| Lig 4 Turbo | Jogável | Quatro em linha contra IA ou local | Vitórias |
| Forca Challenge | Jogável | Forca com categorias e teclado na tela | Sequência |
| Memória Quest | Jogável | Pares, combos e dificuldade variável | Pontos |
| Quiz Battle | Jogável | Quiz com timer, combo e bônus de velocidade | Pontos |
| Palavra Secreta X | Jogável | Palavra diária em 6 tentativas | Sequência diária |
| Reflex Arena | Jogável | Teste de reação em rodadas | Menor média em ms |
| Torre de Blocos | Jogável | Empilhar blocos com precisão em canvas | Blocos |
| Caça-Palavras Rush | Jogável | Seleção de palavras com Pointer Events | Menor tempo |
| Resta Um Journey | Jogável | Tabuleiro clássico com desfazer | Menos peças |
| Labirinto Diário | Jogável | Labirinto gerado por data | Menor tempo |
| Batalha Naval Radar | Jogável | Posicionar frota e batalhar contra IA | Menos tiros |
| Pontinhos Arena | Jogável | Fechar quadrados contra IA/local | Vitórias |
| Dama Elite | Jogável | Dama contra IA com minimax | Vitórias |
| Xadrez Rápido | Jogável | Puzzles de xeque-mate | Puzzles resolvidos |

## Stack utilizada

- **Next.js 14**: App Router, rotas, geração estática e build de produção.
- **React 18**: componentes, estado local e interações dos jogos.
- **TypeScript**: tipagem do projeto, dados e hooks.
- **Tailwind CSS**: design system, responsividade e identidade visual.
- **Framer Motion**: animações, transições e microinterações.
- **Lucide React**: ícones da interface.
- **next/font/google**: fontes Space Grotesk, Inter e JetBrains Mono.
- **localStorage**: fallback local de recordes, loja para visitantes, missões e preferências.
- **Supabase**: Auth, PostgreSQL, RLS, roles, sessão SSR, partidas, recordes, XP, X-Coins, rankings, loja, inventário, missões, conquistas, segurança e admin.
- **ESLint + eslint-config-next**: validação de qualidade do frontend.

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

- [Arquitetura](docs/ARCHITECTURE.md)
- [Visão de produto](docs/PRODUCT_VISION.md)
- [Roadmap](docs/ROADMAP.md)
- [Plano de backend](docs/BACKEND_PLAN.md)
- [Setup Supabase](docs/SUPABASE_SETUP.md)
- [Notas de escalabilidade](docs/SCALABILITY_NOTES.md)
- [Checklist de produção](docs/PRODUCTION_CHECKLIST.md)
- [Changelog](docs/CHANGELOG.md)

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

- login e cadastro usam Supabase Auth quando `.env.local` está configurado;
- sem Supabase configurado, o projeto continua em modo frontend/protótipo;
- o perfil do usuário autenticado vem de `profiles`, com fallback para `lib/user-data.ts`;
- rankings geral, semanal, mensal, por jogo, por vitórias e por sequência usam dados reais quando a migration 007 foi aplicada;
- o painel admin é funcional para a base principal do produto;
- XP, nível e X-Coins são calculados no servidor no registro de partidas;
- missões e conquistas são atualizadas no servidor a partir de eventos reais.

Algumas partes persistem no navegador para deixar o protótipo mais vivo:

- recordes por jogo: `arcadex:record:{gameId}`, sincronizados com `user_game_records` quando há sessão Supabase;
- loja: `arcadex:shop`, apenas como fallback para visitante/não autenticado;
- missões resgatadas: `arcadex:missions:claimed`, apenas como fallback para visitante/não autenticado;
- reduzir animações: `arcadex:reduce-motion`;
- notificações: `arcadex:notifications`;
- placares locais de alguns jogos;
- sequência da Palavra Secreta.

Essa persistência é útil para o protótipo, mas não é suficiente para usuários reais. Qualquer dado em `localStorage` pode ser apagado, alterado ou ficar preso a um único navegador.

## Melhorias recentes da Fase 1

A Fase 1 foi focada em estabilização técnica do frontend. As principais melhorias foram:

- `npm install`, lint e build validados.
- Criação do `package-lock.json`.
- Configuração do ESLint com `next/core-web-vitals`.
- Sistema de recordes reestruturado com `recordMode`, `recordUnit`, `recordLabel` e formatação centralizada.
- Correção de unidades de recorde, como milissegundos, tiros, peças, vitórias, sequência e tempo.
- Fonte única para jogos disponíveis e metadados de recorde.
- Carregamento dinâmico dos componentes de jogos com `next/dynamic`.
- Loading visual coerente ao carregar um jogo.
- Admin responsivo com menu mobile.
- Caça-Palavras migrado para Pointer Events, melhorando suporte a toque.
- Links placeholder removidos ou transformados em estados "em breve".
- Melhorias básicas de acessibilidade em formulários e jogos.
- Melhor controle de loops/timers quando a aba fica oculta.

Depois dessas mudanças, a página `/jogos/[slug]` ficou mais leve porque não precisa carregar a lógica dos 18 jogos de uma vez.

## Melhorias recentes de produto

- Marca visual ArcadeX aplicada em navbar, footer, autenticação e favicon.
- Biblioteca de jogos com capas autorais e visual de catálogo premium.
- Página individual de jogo com Game Shell, mesa maior, tabuleiros ampliados e HUD mais claro.
- Loja com previews de cosméticos, raridade mais visível e modo visitante separado da conta.
- Avatar base com molduras e cosméticos exibidos em dashboard/perfil.
- Conta demo pronta removida do fallback público.
- Navbar passa a respeitar sessão real: visitante não vê perfil/dashboard e admin só aparece para `admin`/`owner`.
- Recuperação e redefinição de senha adicionadas com rotas próprias.
- Páginas de Termos de Uso e Política de Privacidade adicionadas.
- Templates de e-mail do Supabase documentados em `docs/email-templates/`.
- Textos técnicos removidos das telas públicas.
- Documentos históricos movidos para `docs/archive/` e histórico resumido em `docs/CHANGELOG.md`.

## Melhorias recentes de backend

- Auth, profile, partidas, recordes, XP, level e X-Coins integrados ao Supabase.
- Ranking geral, por jogo e por vitórias com RPCs reais.
- Ranking semanal, mensal e sequência com RPCs reais na migration `007_security_anticheat_rankings.sql`.
- Recompensas de X-Coins recalibradas na migration `008_gameplay_rewards_quality.sql`, incluindo vitória, empate, derrota e partida concluída aceita.
- Contextos agregados, performance de navegação e anti-cheat reforçado na migration `009_launch_performance_security.sql`.
- Loja preparada para backend real com migration `005_shop_inventory.sql`.
- Seed `002_shop_items.sql` com os 16 cosméticos atuais.
- Compra de item via RPC transacional, debitando `profiles.x_coins`.
- Inventário server-side em `user_inventory`.
- Histórico de moedas em `x_coin_transactions`.
- Equipar item via RPC, garantindo apenas um item equipado por categoria.
- Missões dinâmicas com progresso por partida e resgate transacional.
- Conquistas desbloqueadas por eventos reais.
- Admin funcional com APIs protegidas e auditoria.
- Anti-cheat server-side inicial com regras por jogo, flags de validação, quarentena/rejeição e eventos de segurança.
- Área `/admin/seguranca` para revisar partidas suspeitas e eventos.
- Ranking sob demanda com cache HTTP, sem carregar todas as RPCs ao abrir a página.
- Admin paginado, overview agregado e auditoria consultável.
- Headers de segurança, rate limit local e health check em `/api/health`.
- Teste `npm run test:games` cobrindo os contratos de integração dos 18 jogos.
- Script `npm run smoke:security` para validar RPCs críticas no Supabase real.
- Fallback local preservado para visitante/não autenticado.

## Limitações atuais

O ArcadeX já tem uma base forte de frontend, mas ainda não é um produto completo. Os principais limites hoje são:

- backend Supabase ainda em evolução;
- banco de dados ainda precisa ser aplicado manualmente via SQL;
- autenticação real limitada a e-mail/senha;
- proteção de rotas depende das variáveis Supabase;
- anti-cheat ainda heurístico, sem simulação completa server-side de cada jogo;
- rankings semanais/mensais consultam dados transacionais em tempo real e podem precisar de snapshots em alto volume;
- admin ainda é uma base operacional inicial, sem UX avançada de moderação;
- testes estruturais cobrem os 18 jogos, mas testes E2E de mecânica ainda são necessários;
- rate limit em memória precisa ser substituído por solução distribuída no deploy;
- acessibilidade dos jogos ainda pode evoluir bastante.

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
