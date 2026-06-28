# ArcadeX — Documentação Completa do Projeto

> **Versão atual:** 0.1.0 (frontend completo, sem backend)
> **Linhas de código:** ~10.000 linhas TypeScript/TSX/CSS
> **Páginas geradas:** 38 rotas estáticas no build
> **Jogos jogáveis:** 18 de 18

---

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [Stack Técnica](#2-stack-técnica)
3. [Identidade Visual](#3-identidade-visual)
4. [Estrutura de Pastas](#4-estrutura-de-pastas)
5. [Rotas — `app/`](#5-rotas--app)
6. [Componentes — `components/`](#6-componentes--components)
7. [Jogos — `components/games/`](#7-jogos--componentsgames)
8. [Painel Admin — `components/admin/`](#8-painel-admin--componentsadmin)
9. [Dados e Lógica — `lib/`](#9-dados-e-lógica--lib)
10. [Hooks de Persistência Local](#10-hooks-de-persistência-local)
11. [Sistema de Recordes por Jogo](#11-sistema-de-recordes-por-jogo)
12. [Arquivos de Configuração](#12-arquivos-de-configuração)
13. [Os 18 Jogos — Referência Completa](#13-os-18-jogos--referência-completa)
14. [Sistemas Implementados](#14-sistemas-implementados)
15. [O Que Ainda Falta](#15-o-que-ainda-falta)
16. [Como Rodar](#16-como-rodar)
17. [Decisões Técnicas Relevantes](#17-decisões-técnicas-relevantes)
18. [Bugs Conhecidos e Limitações](#18-bugs-conhecidos-e-limitações)

---

## 1. Visão Geral

A **ArcadeX** é uma plataforma web de jogos casuais com identidade visual premium, foco em gamificação e sensação de produto real. O projeto cobre toda a camada frontend de uma plataforma competitiva: home com efeito "wow", biblioteca de jogos, 18 jogos jogáveis, dashboard de jogador, perfil, ranking, loja cosmética, missões, conquistas, login/cadastro e painel administrativo.

**O que existe hoje:** frontend completo com dados mockados e persistência local via `localStorage`. Tudo o que for listado como "falta" neste documento depende de um backend real.

---

## 2. Stack Técnica

| Tecnologia | Versão | Papel |
|---|---|---|
| **Next.js** | 14.2.35 | Framework React com App Router, SSG e SSR |
| **React** | 18.3.1 | Biblioteca de UI |
| **TypeScript** | 5.5.4 | Tipagem estática em todo o projeto |
| **Tailwind CSS** | 3.4.7 | Estilização utility-first |
| **Framer Motion** | 11.3.19 | Animações declarativas (fade-in, tilt 3D, layout) |
| **Lucide React** | 0.408.0 | Biblioteca de ícones SVG |
| **PostCSS + Autoprefixer** | — | Pipeline de CSS |

**Fontes (Google Fonts via `next/font`):**

- `Space Grotesk` → `--font-display` (títulos, logos, headings)
- `Inter` → `--font-body` (parágrafos, botões, labels)
- `JetBrains Mono` → `--font-mono` (HUD, scores, dados, placares)

**Deploy recomendado:**

- Frontend: Vercel (suporte nativo a Next.js)
- Backend futuro: Railway, Render ou Supabase
- Banco de dados futuro: PostgreSQL (Supabase ou Neon)

---

## 3. Identidade Visual

### Paleta de Cores

Definida em `tailwind.config.ts` e usada via tokens semânticos em todo o projeto:

| Token | Hex | Uso |
|---|---|---|
| `void` | `#0A0A12` | Fundo principal (quase-preto violáceo) |
| `panel` | `#15131F` | Cards, sidebars, superfícies elevadas |
| `panel-line` | `#262136` | Bordas sutis internas |
| `ink` | `#F5F3FB` | Texto principal (branco levemente azulado) |
| `muted` | `#8D87AC` | Texto secundário, labels, placeholders |
| `violet` | `#B14EFF` | Accent principal — ações, seleção, progressão |
| `cyan` | `#29E6E0` | Accent secundário — sucesso, destaque, confirmação |
| `amber` | `#FFB400` | Accent terciário — recompensas, ranking, alertas |

### Sombras Neon

```
shadow-glow-violet  →  0 0 24px 0 rgba(177,78,255,0.45)
shadow-glow-cyan    →  0 0 24px 0 rgba(41,230,224,0.4)
shadow-glow-amber   →  0 0 24px 0 rgba(255,180,0,0.4)
```

### Animações CSS Customizadas

| Nome | Duração | Efeito |
|---|---|---|
| `marquee` | 32s | Ticker horizontal infinito (Attract Mode) |
| `float` | 6s | Flutuação suave das partículas no hero |
| `pulse-glow` | 3s | Pulso de opacidade nos indicadores ao vivo |
| `flicker` | 6s | Piscar de CRT no CTA "Insira sua ficha" |

### Utilitários CSS Globais (`globals.css`)

- `.glass` — glassmorphism com `backdrop-blur` e borda semi-transparente
- `.text-glow-violet` / `.text-glow-cyan` — `text-shadow` neon
- `.scanlines` — textura de linhas de varredura (efeito CRT)
- `.grain` — textura de grão via SVG inline
- `.mask-edge-fade` — máscara de desvanecimento horizontal
- `.reduce-motion *` — classe aplicável ao `<html>` pelo toggle de acessibilidade, replica `prefers-reduced-motion`

### Sistema de Accent por Jogo

Cada jogo recebe um `accent: "violet" | "cyan" | "amber"`. O arquivo `lib/accent.ts` expõe mapas de classes Tailwind pré-compostos:

```typescript
accentText        // text-violet / text-cyan / text-amber
accentBorder      // border-violet/50 etc.
accentHoverBorder // hover:border-violet/50 etc.  ← strings literais completas para o JIT
accentGlow        // shadow-glow-violet etc.
accentBg          // bg-violet etc.
accentGradient    // from-violet/30 via-violet/5 to-transparent etc.
accentSoftBg      // bg-violet/10 etc.
```

> **Por que strings literais completas?** O JIT do Tailwind faz varredura estática de arquivos. Concatenar `"hover:" + variable` em runtime não funciona — a classe não é gerada. Por isso o mapa `accentHoverBorder` guarda `"hover:border-violet/50"` como string literal inteira.

---

## 4. Estrutura de Pastas

```
arcadex/
├── app/                          # Rotas do Next.js App Router
│   ├── layout.tsx                # Layout raiz (fonts, MotionPreferenceInit)
│   ├── globals.css               # Estilos globais, utilitários, animações
│   ├── page.tsx                  # Home "/"
│   ├── not-found.tsx             # 404 personalizada
│   ├── jogos/
│   │   ├── page.tsx              # Biblioteca de jogos "/jogos"
│   │   └── [slug]/page.tsx       # Página individual "/jogos/:id"
│   ├── dashboard/page.tsx        # Painel do jogador "/dashboard"
│   ├── perfil/page.tsx           # Perfil do jogador "/perfil"
│   ├── ranking/page.tsx          # Ranking completo "/ranking"
│   ├── loja/page.tsx             # Loja cosmética "/loja"
│   ├── missoes/page.tsx          # Missões "/missoes"
│   ├── conquistas/page.tsx       # Conquistas "/conquistas"
│   ├── configuracoes/page.tsx    # Configurações "/configuracoes"
│   ├── sobre/page.tsx            # Sobre a plataforma "/sobre"
│   ├── login/page.tsx            # Login "/login"
│   ├── cadastro/page.tsx         # Cadastro "/cadastro"
│   └── admin/                    # Painel admin "/admin"
│       ├── layout.tsx            # Layout com sidebar
│       ├── page.tsx              # Visão geral
│       ├── jogos/page.tsx        # Tabela de jogos
│       ├── usuarios/page.tsx     # Tabela de usuários
│       ├── conquistas-missoes/page.tsx
│       └── loja/page.tsx
│
├── components/                   # Componentes React reutilizáveis
│   ├── games/                    # 18 jogos jogáveis
│   │   ├── SnakeNeonGame.tsx
│   │   ├── TicTacToeGame.tsx
│   │   ├── Game2048.tsx
│   │   ├── MinesweeperGame.tsx
│   │   ├── Connect4Game.tsx
│   │   ├── HangmanGame.tsx
│   │   ├── MemoryGame.tsx
│   │   ├── QuizGame.tsx
│   │   ├── PalavraSecretaGame.tsx
│   │   ├── ReflexArenaGame.tsx
│   │   ├── TowerGame.tsx
│   │   ├── WordSearchGame.tsx
│   │   ├── PegSolitaireGame.tsx
│   │   ├── MazeGame.tsx
│   │   ├── NavalBattleGame.tsx
│   │   ├── DotsBoxesGame.tsx
│   │   ├── CheckersGame.tsx
│   │   └── ChessPuzzleGame.tsx
│   ├── admin/                    # Componentes exclusivos do painel admin
│   │   ├── AdminSidebar.tsx
│   │   ├── AdminTopbar.tsx
│   │   └── StatusBadge.tsx
│   └── [componentes gerais]      # Listados na seção 6
│
└── lib/                          # Dados, tipos, hooks e utilitários
    ├── games-data.ts             # Catálogo completo dos 18 jogos
    ├── accent.ts                 # Mapas de classes de cor por accent
    ├── hash.ts                   # Hash determinístico (sem Math.random)
    ├── user-data.ts              # Usuário mock atual
    ├── ranking-data.ts           # Jogadores e funções de ranking
    ├── missions-data.ts          # Missões diárias e semanais
    ├── achievements-data.ts      # Catálogo de conquistas
    ├── shop-data.ts              # Catálogo de itens cosméticos
    ├── match-history.ts          # Histórico de partidas (mock)
    ├── game-stats.ts             # Estatísticas por jogo (hash-derived)
    ├── admin-data.ts             # KPIs e dados para o painel admin
    ├── hangman-words.ts          # Palavras por categoria (Forca)
    ├── palavra-secreta-words.ts  # Palavras de 5 letras + avaliação (Wordle)
    ├── quiz-questions.ts         # 30 perguntas de quiz (5 categorias)
    ├── wordsearch-data.ts        # Grids de caça-palavras (3 puzzles)
    ├── useLocalRecord.ts         # Hook: recorde por jogo (localStorage)
    ├── useAllGameRecords.ts      # Hook: todos os recordes de uma vez
    ├── useShopState.ts           # Hook: saldo e itens da loja
    ├── useMissionClaims.ts       # Hook: missões resgatadas
    └── useMotionPreference.ts    # Hook: preferência de animação
```

---

## 5. Rotas — `app/`

### `app/layout.tsx` — Layout raiz

Carrega as três fontes via `next/font/google` e monta o `MotionPreferenceInit` (componente invisível que aplica a classe `.reduce-motion` no `<html>` conforme o localStorage).

### `app/globals.css` — Estilos globais

Contém: diretivas Tailwind, `::selection` customizado, `:focus-visible`, classes utilitárias (`.glass`, `.text-glow-*`, `.scanlines`, `.grain`, `.mask-edge-fade`) e a regra `.reduce-motion` para o toggle de acessibilidade.

### `app/page.tsx` — Home `/`

Monta em sequência: `Navbar → Ticker → Hero → FeaturedGames → ProgressionHud → RankingPreview → AchievementsPreview → FinalCta → Footer`.

### `app/jogos/page.tsx` — Biblioteca `/jogos`

Server Component que renderiza o título e o `GamesLibraryView` (Client Component com filtro e busca).

### `app/jogos/[slug]/page.tsx` — Jogo individual `/jogos/:id`

Usa `generateStaticParams()` para gerar estaticamente as 18 páginas no build. Recebe o `slug`, busca o jogo em `games-data.ts`, e renderiza `GameDetailView` passando apenas o `gameId` (string serializable) — não o objeto inteiro, pois ele contém componentes Lucide (não serializáveis pela fronteira Server/Client).

### `app/dashboard/page.tsx` — Dashboard `/dashboard`

Compõe: `DashboardHero → StatsOverview → XpProgress → DailyMissions + RankingSnapshot + RecentAchievements → MyGames`.

### `app/perfil/page.tsx` — Perfil `/perfil`

Compõe: `ProfileHeader → ProfileBadges → RealGameRecords → ProfileStatsByGame + MatchHistory`.

### `app/ranking/page.tsx` — Ranking `/ranking`

Renderiza o `RankingTable` com 6 abas: Geral, Semanal, Mensal, Por jogo, Vitórias, Sequência.

### `app/loja/page.tsx` — Loja `/loja`

Renderiza o `ShopView` com carteira de X-Coins e grid de 16 itens cosméticos filtráveis.

### `app/missoes/page.tsx` — Missões `/missoes`

Renderiza o `MissionsView` com abas Diárias / Semanais e botão de resgatar XP.

### `app/conquistas/page.tsx` — Conquistas `/conquistas`

Renderiza o `AchievementsView` com 16 medalhas, filtros (Todas / Desbloqueadas / Bloqueadas) e raridades.

### `app/configuracoes/page.tsx` — Configurações `/configuracoes`

Renderiza o `SettingsView` com: atalho de perfil, toggles de notificação, toggle real de "Reduzir animações" e zona de perigo (excluir conta desabilitada).

### `app/sobre/page.tsx` — Sobre `/sobre`

Página estática: missão da plataforma, proposta de valor, stats (18 jogos, 4 categorias, 100% grátis), stack técnica e CTA para cadastro.

### `app/login/page.tsx` e `app/cadastro/page.tsx`

Usam o layout `AuthShell` (duas colunas: painel de marca + formulário). Login valida e-mail e senha. Cadastro valida nome, e-mail, senha (mín. 8 chars), confirmação e aceite dos termos. Como não há backend, o envio simula carregamento (700ms) e redireciona para `/dashboard`, com uma nota explícita na interface.

### `app/admin/layout.tsx` — Layout Admin

Cria o layout de duas colunas: `AdminSidebar` (fixo à esquerda) + `{children}` (conteúdo à direita).

### `app/admin/page.tsx` — Visão Geral Admin

KPIs em grid (total de jogadores, partidas hoje, jogos publicados, X-Coins em circulação) + tabela de jogos mais jogados + tabela de jogadores em destaque.

### `app/admin/jogos/page.tsx`

Tabela com todos os 18 jogos: nome, categoria, dificuldade, modo, status e link "Ver". Botão "Editar" desabilitado com explicação.

### `app/admin/usuarios/page.tsx`

Tabela com os jogadores do mock de ranking: nome, nível, partidas, pontuação, status (Ativo/Inativo). Botão "Gerenciar" desabilitado.

### `app/admin/conquistas-missoes/page.tsx`

Duas tabelas separadas: conquistas (com raridade e requisito) e missões (com frequência e recompensa XP).

### `app/admin/loja/page.tsx`

Tabela com os 16 itens cosméticos: nome, categoria, raridade, preço em X-Coins e status.

### `app/not-found.tsx` — 404

Página personalizada com visual "Game Over", contagem 404 com efeito glow e botão para voltar à biblioteca.

---

## 6. Componentes — `components/`

### Estrutura / Navegação

| Arquivo | O que faz |
|---|---|
| `Navbar.tsx` | Header fixo com logo, navegação desktop (Jogos, Ranking, Loja, Painel), avatar clicável linkando ao perfil e ícone de configurações. |
| `Footer.tsx` | Rodapé com wordmark, três colunas de links (Plataforma, Conta, Sobre) e link discreto para o painel admin. |
| `Ticker.tsx` | Barra de "attract mode" (marquee infinito) com recordes e atividade ao vivo. Inspirado nas telas de chamada dos fliperamas antigos. |
| `MotionPreferenceInit.tsx` | Componente invisível montado no layout raiz. Lê o localStorage na hidratação e aplica/remove a classe `.reduce-motion` no `<html>`, sem causar flash. |

### Home

| Arquivo | O que faz |
|---|---|
| `Hero.tsx` | Hero section completa: badge "Temporada 01 · ao vivo", nome com glow neon, slogan, CTAs, stats (18 jogos / 42k partidas / 100% grátis) e o rack de cartuchos 3D. |
| `CartridgeCard.tsx` | Card individual do rack. Tilt 3D via `useMotionValue` + `useSpring` que segue o mouse. Exibe categoria, nome, tagline, dificuldade e modo. |
| `FeaturedGames.tsx` | Grid dos jogos em destaque (os com `featured: true` nos dados). Cards com hover que sobe e border colorida pelo accent. Links reais para `/jogos/:id`. |
| `ProgressionHud.tsx` | Seção "Loop de progressão" em quatro tiles (Jogue / XP / Nível / Ranking), estilizada como leitura de HUD de videogame. |
| `RankingPreview.tsx` | Preview do ranking semanal usando dados reais de `ranking-data.ts`, com link para `/ranking`. |
| `AchievementsPreview.tsx` | Preview de medalhas: desbloqueadas com brilho, bloqueadas com cadeado. |
| `FinalCta.tsx` | CTA final "Insira sua ficha" com texto de "confete" animado (`animate-flicker`), link real para `/cadastro`. |

### Biblioteca de Jogos

| Arquivo | O que faz |
|---|---|
| `GamesLibraryView.tsx` | Client Component com filtro por categoria (Estratégia / Raciocínio / Palavras / Arcade / Todos) e busca por nome. Usa `AnimatePresence` para animar a saída/entrada dos cards. |
| `GameLibraryCard.tsx` | Card premium da biblioteca: ícone do jogo colorido pelo accent, categoria, nome, tagline, meta-dados (tempo médio, dificuldade, players) e estado "ainda sem partidas" no recorde. |

### Página de Jogo Individual

| Arquivo | O que faz |
|---|---|
| `GameDetailView.tsx` | Client Component central. Recebe `gameId`, lê o recorde local, determina se o jogo é jogável e qual componente renderizar. Exibe cabeçalho, HUD de 4 tiles de estatísticas, bloco "Como jogar" e a superfície de jogo (o componente real ou o placeholder). Para jogos não jogáveis, exibe o placeholder com nota explicativa. |

### Dashboard

| Arquivo | O que faz |
|---|---|
| `DashboardHero.tsx` | Banner do jogador: avatar, nome, handle, chips de nível / rank semanal / taxa de vitória / X-Coins, e botão "Continuar em [último jogo]". |
| `StatsOverview.tsx` | 4 tiles de HUD com dados reais: partidas jogadas (soma do localStorage de todos os jogos jogáveis), vitórias, derrotas e taxa de vitória. |
| `XpProgress.tsx` | Barra de XP animada (Framer Motion), mostra nível atual, XP dentro do nível e quanto falta para o próximo. |
| `DailyMissions.tsx` | Lista compacta das missões diárias/semanais com barras de progresso. Link "Ver todas" para `/missoes`. |
| `RankingSnapshot.tsx` | Dois tiles: ranking geral e ranking semanal do usuário atual. Link para `/ranking`. |
| `RecentAchievements.tsx` | Quatro medalhas desbloqueadas mais recentes em grade. Link "Ver todas" para `/conquistas`. |
| `MyGames.tsx` | Seção com abas Favoritos / Recentes que reutiliza `GameLibraryCard`. |

### Perfil

| Arquivo | O que faz |
|---|---|
| `ProfileHeader.tsx` | Banner grande com avatar XL, nome, handle, bio, e grid de 4 tiles (rank geral, rank semanal, partidas, vitórias). Botão "Editar perfil" (UI apenas). Blobs de glow neon no fundo. |
| `ProfileBadges.tsx` | Grade com as 8 primeiras medalhas do catálogo (desbloqueadas e bloqueadas). Link "Ver todas" para `/conquistas`. |
| `RealGameRecords.tsx` | Seção com os recordes reais do localStorage: lista os jogos em que o usuário já jogou neste navegador, com ícone do jogo, número de partidas e melhor recorde formatado. Exibe estado vazio se nunca jogou. |
| `ProfileStatsByGame.tsx` | Estatísticas mockadas (via hash determinístico) para os jogos favoritos e recentes do usuário: partidas, % de vitórias e recorde. |
| `MatchHistory.tsx` | Histórico das últimas 7 partidas (mockado) com ícone do jogo, resultado, data e pontuação. |

### Ranking

| Arquivo | O que faz |
|---|---|
| `RankingTable.tsx` | Tabela com 6 abas. Na aba "Por jogo": usa `useLocalRecord` para sobrepor a posição do usuário atual com seu recorde real do localStorage (marcado com ⚡). Suporta ordenação invertida para jogos de tempo (menor = melhor). |

### Loja

| Arquivo | O que faz |
|---|---|
| `ShopView.tsx` | Carteira de X-Coins + filtros por categoria + grid de cards. Conectado ao `useShopState`. |
| `ShopItemCard.tsx` | Card de item cosmético com ícone, raridade (Comum/Raro/Épico/Lendário), preço, e três estados: Comprar / Equipar / Equipado. |

### Missões e Conquistas

| Arquivo | O que faz |
|---|---|
| `MissionsView.tsx` | Abas Diárias/Semanais com resumo de conclusão. |
| `MissionRow.tsx` | Linha de missão com ícone do jogo relacionado, barra de progresso e botão "Resgatar" funcional (persiste no localStorage). |
| `AchievementsView.tsx` | Grid com filtro de status. |
| `AchievementCard.tsx` | Card de conquista com barra de raridade, ícone, status (desbloqueada/bloqueada) e hint de como desbloquear. |

### Autenticação

| Arquivo | O que faz |
|---|---|
| `AuthShell.tsx` | Layout de duas colunas: painel de marca (scanlines, blobs de glow, lista de benefícios) à esquerda e slot de formulário à direita. Em mobile, só o formulário. |
| `AuthField.tsx` | Input reutilizável com ícone, label em estilo mono, estado de erro em âmbar e toggle de visibilidade para campos de senha. |
| `LoginForm.tsx` | Formulário de login com validação de e-mail e senha. Spinner durante o submit. Nota explícita que é protótipo. |
| `SignupForm.tsx` | Formulário de cadastro com validação de nome, e-mail, senha (≥8 chars), confirmação e checkbox de termos. |

### Utilitários

| Arquivo | O que faz |
|---|---|
| `Avatar.tsx` | Círculo com gradiente e iniciais. Aceita `size: "sm" | "md" | "lg" | "xl"`. |
| `Toggle.tsx` | Switch acessível (`role="switch"`, `aria-checked`) usado na página de configurações. |
| `XpProgress.tsx` | Barra de XP com animação de entrada. |

---

## 7. Jogos — `components/games/`

Todos os componentes de jogo seguem o mesmo contrato de prop:

```typescript
onGameOver: (score: number, updateBest?: boolean) => void
```

O `GameDetailView` passa o `submitScore` do hook `useLocalRecord` como `onGameOver`. Quando `updateBest = false`, a partida é contada mas o recorde não é atualizado — útil em derrotas de jogos onde "menor é melhor" (Campo Minado, Labirinto, Batalha Naval).

### `SnakeNeonGame.tsx` — Snake Neon
Loop de jogo via `requestAnimationFrame` em canvas (20×20 grid, células de 18px). Estado do jogo inteiramente em refs para evitar stale closures no rAF. Comida bônus (âmbar) aparece aleatoriamente a cada 4 comidas normais e expira em 5 segundos. Velocidade aumenta a cada 5 pontos (mín. 80ms/tick). Controles: teclado (setas/WASD), swipe e D-pad touch. Tela de "Novo recorde!" ao superar o localStorage.

### `TicTacToeGame.tsx` — Jogo da Velha X
Grid 3×3. IA com heurística simples: (1) vence se puder, (2) bloqueia se o jogador for vencer, (3) escolhe o centro, (4) escolhe um canto, (5) qualquer outra. Placar de V/E/D salvo no localStorage separado do recorde de `useLocalRecord`.

### `Game2048.tsx` — 2048 Evolution
Algoritmo clássico de slide-e-fusão com geração de tabuleiro por coluna e linha. Estado inteiramente em refs para evitar o bug de stale closure no handler de teclado (registrado uma vez no `useEffect` com dependências vazias). Spawna tiles com 90% de chance de ser 2 e 10% de ser 4. Detecção de derrota quando não há mais movimentos válidos.

### `MinesweeperGame.tsx` — Campo Minado Cyber
Geração segura: o primeiro clique nunca revela uma mina (área 3×3 ao redor do primeiro clique é protegida antes do sorteio). Flood-fill iterativo para revelar células em cascata. Modo bandeira para touch. Recorde por menor tempo.

### `Connect4Game.tsx` — Lig 4 Turbo
Tabuleiro 7×6 com gravidade (detecta a linha mais baixa disponível). Detecção de 4-em-linha nas quatro direções. IA com a mesma heurística da Jogo da Velha adaptada: vence, bloqueia, centro, aleatório.

### `HangmanGame.tsx` — Forca Challenge
5 categorias (Tecnologia, Games, Animais, Países, Esportes). 6 tentativas. Teclado QWERTY na tela. Sequência de acertos salva em estado local (não no `useLocalRecord` — é uma "streak", não um score). Detecção de vitória/derrota movida para dentro do event handler (não no render body) para evitar o bug de `setState` durante renderização.

### `MemoryGame.tsx` — Memória Quest
3 dificuldades (6, 8 ou 12 pares) e 3 temas de emojis. Sistema de combo: acertos consecutivos multiplicam os pontos. Rating de 1-3 estrelas por jogada baseado na proporção (movimentos / pares). Lock de `ref` para evitar duplo-clique enquanto as cartas estão viradas.

### `QuizGame.tsx` — Quiz Battle
8 perguntas por rodada sorteadas de um banco de 30 (5 categorias). Timer de 15s por pergunta. Bônus de velocidade (`timeLeft × 6` pontos) mais bônus de combo. Tela de resultado mostra cada questão com acerto/erro e pontuação individual.

### `PalavraSecretaGame.tsx` — Palavra Secreta X
Palavra do dia derivada deterministicamente da data via `wordOfTheDay()` — todos os usuários veem a mesma palavra no mesmo dia. 6 tentativas. Feedback por célula: verde (correta), amarelo (presente, posição errada), cinza (ausente). Teclado QWERTY na tela com estado de letras já usadas. Streak diária no localStorage.

### `ReflexArenaGame.tsx` — Reflex Arena
5 rodadas. Delay aleatório de 1.5–4s antes do alvo aparecer. Penalidade de +500ms por false start (clicar antes do alvo). Alvo em posição aleatória a cada rodada. Resultado final em ms com rating textual (Imbatível ⚡ / Excelente / Bom / Médio).

### `TowerGame.tsx` — Torre de Blocos
Canvas (320×480px). Bloco oscilante de lado a lado. Ao clicar, calcula o overlap com o topo da pilha — a parte que sai é cortada. Encaixe perfeito (< 4px de diferença) = combo bônus e mantém o tamanho. Velocidade aumenta a cada 5 blocos (máx. 7px/frame). Loop rAF lê e escreve apenas em refs.

### `WordSearchGame.tsx` — Caça-Palavras Rush
Grid 10×10. Seleção por clique-e-arraste via `onMouseDown` / `onMouseEnter` / `onMouseUp`. `selectedLetters()` valida se a seleção é uma linha reta (horizontal, vertical ou diagonal) e constrói a palavra. Suporta palavras ao contrário. 3 puzzles pré-gerados com categorias diferentes. Recorde por menor tempo.

### `PegSolitaireGame.tsx` — Resta Um Journey
Tabuleiro clássico de 33 casas em formato de cruz num grid 7×7. Posições inválidas são células vazias não clicáveis. Saltos calculados em 4 direções (±2 linhas/colunas). Desfazer ilimitado via stack de estados anteriores. Recorde por menor número de peças restantes (modo "min").

### `MazeGame.tsx` — Labirinto Diário
Geração por backtracking recursivo iterativo com RNG seeded pela data (`seededRng(year*10000 + month*100 + day)`). Grid 13×13. Renderização via SVG vetorial com paredes como `<line>`. Jogador como `<circle>` SVG com sombra de drop. D-pad para mobile. Recorde por menor tempo.

### `NavalBattleGame.tsx` — Batalha Naval Radar
Fase 1 (posicionamento): auto-posiciona os 5 navios (5, 4, 3, 3, 2 casas) com botão de reembaralhar. Fase 2 (batalha): turno a turno com a IA. IA usa sorteio aleatório (não hunt/target por simplicidade). Recorde por menor número de tiros para vencer — derrotas **não** atualizam o recorde (modo min + `updateBest = false` na derrota).

### `DotsBoxesGame.tsx` — Pontinhos Arena
Grid de 5×5 pontos (4×4 caixas, 40 arestas). Renderização em SVG. IA heurística em 3 prioridades: (1) complete caixas com 3 lados, (2) evite criar caixas com 3 lados, (3) qualquer aresta disponível. Captura em cadeia: fechar uma caixa dá outro turno ao mesmo jogador.

### `CheckersGame.tsx` — Dama Elite
Dama brasileira completa: captura obrigatória, multi-captura, promoção a dama (movimento em todas as diagonais). IA via minimax com alpha-beta pruning em profundidade 3. Função `evaluate()` pondera peças normais (1) vs damas (3). Placar V/D salvo no localStorage.

### `ChessPuzzleGame.tsx` — Xadrez Rápido
5 puzzles de xeque-mate pré-definidos. Board como array 8×8 de strings (peças unicode). Validação de lance: o jogador seleciona uma peça branca e um destino; se o par `[from, to]` bater com a solução pré-definida, o puzzle é resolvido. Sem motor de xadrez completo — os puzzles foram verificados manualmente.

---

## 8. Painel Admin — `components/admin/`

### `AdminSidebar.tsx`
Sidebar fixa com links ativos detectados por `usePathname()`. Seções: Visão geral, Jogos, Usuários, Conquistas & Missões, Itens da loja. Link "Voltar para o site" no rodapé.

### `AdminTopbar.tsx`
Cabeçalho de cada sub-página com título, subtítulo e badge "Protótipo · dados somente leitura" em âmbar, deixando explícito que ações de edição dependem do backend.

### `StatusBadge.tsx`
Pill colorida (`"Ativo" | "Inativo" | "Publicado" | "Ativa"`) usada nas tabelas. Verde para estados positivos, cinza para inativos.

---

## 9. Dados e Lógica — `lib/`

### `games-data.ts` (~444 linhas)

O catálogo central de todos os 18 jogos. Cada jogo tem:

```typescript
type Game = {
  id: string;           // slug usado nas rotas
  name: string;
  category: Category;   // "Estratégia" | "Raciocínio" | "Palavras" | "Arcade"
  tagline: string;      // frase curta para cards
  description: string;  // parágrafo para a página do jogo
  howTo: string[];      // 3-4 passos de como jogar
  difficulty: "Fácil" | "Médio" | "Difícil";
  avgTime: string;      // ex: "3 min"
  mode: string;         // ex: "Solo (vs IA) ou 1x1 local"
  players: "1 jogador" | "1-2 jogadores";
  bestRecordLabel: string; // ex: "recorde pessoal"
  accent: Accent;       // "violet" | "cyan" | "amber" — rotaciona pelo índice
  icon: LucideIcon;     // ícone único por jogo
  featured?: boolean;   // aparece nos "destaques" da home
  badge?: "Novo" | "Popular" | "Desafio do dia";
};
```

Também exporta:
- `categories` — array das 4 categorias
- `featuredGames` — jogos com `featured: true`
- `cartridgeGames` — 3 jogos para o rack da home
- `getGameById(id)` — busca por slug
- `TIME_BASED_RECORD_GAME_IDS` — Set dos jogos onde menor score = melhor (campo-minado, reflex-arena, caca-palavras-rush, labirinto-diario, resta-um-journey, batalha-naval-radar)

### `accent.ts`

Mapas de classes Tailwind por accent. Consulte a seção 3 para o detalhamento.

### `hash.ts`

```typescript
function hashTo(seed: string, min: number, max: number): number
```

Hash determinístico (sem `Math.random` ou `Date.now`). Garante que o mesmo seed sempre produz o mesmo número — essencial para evitar erros de hidratação no SSR. Usado em `ranking-data.ts`, `game-stats.ts` e `admin-data.ts`.

### `user-data.ts`

Usuário mockado `currentUser` (Marina Castro, nível 24, 2450 X-Coins). Exporta `winRatePercent(user)`. Todos os componentes que mostram dados "logados" leem daqui.

### `ranking-data.ts`

Lista de 12 jogadores mock com `score`, `weeklyScore`, `monthlyScore`, `wins`, `winStreak`. Função `sortedRanking(tab, gameId)` ordena por qualquer aba. Função `gameScoreFor(playerName, gameId)` usa `hashTo` para gerar pontuações por jogo consistentes.

### `missions-data.ts`

8 missões (5 diárias + 3 semanais). Cada missão tem progresso mockado entre 0 e o target, com um `gameId` opcional para exibir o ícone do jogo relacionado.

### `achievements-data.ts`

16 conquistas com raridade (Comum / Raro / Épico / Lendário), 5 desbloqueadas e 11 bloqueadas. Inclui `unlockHint` para as bloqueadas.

### `shop-data.ts`

16 itens cosméticos em 7 categorias (Avatar, Moldura, Tema de perfil, Tema de tabuleiro, Efeito de vitória, Badge especial, Fundo de perfil). Preços entre 150 e 2000 X-Coins. 2 itens com `ownedByDefault: true` (Badge Fundador e Moldura Circuito).

### `match-history.ts`

7 partidas recentes mockadas para o histórico do perfil.

### `game-stats.ts`

Gera estatísticas (partidas, % de vitórias, recorde) por jogo usando `hashTo` — números diferentes por combinação jogador+jogo, mas sempre iguais entre server e client.

### `admin-data.ts`

KPIs da plataforma (total de players, partidas hoje, etc.), lista de usuários para as tabelas admin (derivada do ranking + `hashTo`) e top 6 jogos mais jogados (também derivados).

### `hangman-words.ts`

5 categorias × 6 palavras. Função `randomWord(category)`.

### `palavra-secreta-words.ts`

Lista de palavras válidas de 5 letras, função `wordOfTheDay()` (semente = `ano*10000 + mês*100 + dia`), `isAcceptableWord(w)` e `evaluateGuess(guess, target)` que retorna array de `LetterState` ("correct" / "present" / "absent" / "empty").

### `quiz-questions.ts`

30 perguntas em 5 categorias (Tecnologia, Games, Matemática, Geografia, Cultura geral). Função `shuffledQuestions(count)` sorteia aleatoriamente.

### `wordsearch-data.ts`

3 grids 10×10 pré-gerados com palavras embutidas em diferentes direções.

---

## 10. Hooks de Persistência Local

Nenhum dado da sessão é enviado a um servidor. Tudo fica em `localStorage` do navegador — o que significa que é por dispositivo e não sincroniza entre usuários diferentes.

### `useLocalRecord.ts`

O hook central para recordes por jogo.

```typescript
useLocalRecord(gameId: string, mode: "max" | "min" = "max")
// → { record: LocalRecord | null, submitScore: (score, updateBest?) => LocalRecord }
```

- Leitura do localStorage apenas depois da hidratação (via `useEffect`) para evitar mismatch de SSR.
- `mode: "max"` → recorde = maior score (Snake, 2048, Quiz, etc.)
- `mode: "min"` → recorde = menor score/tempo (Campo Minado, Labirinto, etc.)
- `updateBest: false` → conta a partida mas não toca no recorde (usado em derrotas de jogos min).
- Estado em `ref` + `state` para ser lido em handlers sem stale closure.

**Chave de armazenamento:** `arcadex:record:{gameId}`

### `useAllGameRecords.ts`

Lê os recordes de todos os 18 jogos jogáveis de uma só vez (para o Dashboard e o Perfil).

```typescript
useAllGameRecords()
// → { records, totalMatches, gamesWithRecord, formatRecord }
```

Retorna `null` até a hidratação ser concluída — os componentes consumidores exibem skeletons nesse estado.

### `useShopState.ts`

```typescript
useShopState(startingBalance: number)
// → { state, buyItem, equipItem }
```

Mantém saldo de X-Coins, lista de IDs de itens possuídos e qual item está equipado por categoria. `buyItem` debita o saldo, adiciona o item e equipa automaticamente. `equipItem` só equipa se o item já foi comprado.

**Chave:** `arcadex:shop`

### `useMissionClaims.ts`

```typescript
useMissionClaims()
// → { claimed, claim, isClaimed }
```

Rastreia quais missões já foram resgatadas (para não poder resgatar duas vezes).

**Chave:** `arcadex:missions:claimed`

### `useMotionPreference.ts`

```typescript
useMotionPreference()
// → { enabled: boolean | null, toggle: (next: boolean) => void }
```

Quando `toggle(true)` é chamado, adiciona `.reduce-motion` ao `document.documentElement`, o que ativa as regras CSS em `globals.css` que desativam todas as animações. Funciona independente da preferência do sistema operacional (`prefers-reduced-motion`).

**Chave:** `arcadex:reduce-motion`

---

## 11. Sistema de Recordes por Jogo

| Jogo | Modo | O que é salvo | Chave localStorage |
|---|---|---|---|
| Snake Neon | max | maior pontuação | `arcadex:record:snake-neon` |
| Jogo da Velha X | max | (wins contados separado) | `arcadex:record:jogo-da-velha-x` |
| 2048 Evolution | max | maior pontuação | `arcadex:record:2048-evolution` |
| Campo Minado Cyber | min | menor tempo (s) | `arcadex:record:campo-minado-cyber` |
| Lig 4 Turbo | max | vitórias | `arcadex:record:lig4-turbo` |
| Forca Challenge | max | maior sequência | `arcadex:record:forca-challenge` |
| Memória Quest | max | maior pontuação | `arcadex:record:memoria-quest` |
| Quiz Battle | max | maior pontuação | `arcadex:record:quiz-battle` |
| Palavra Secreta X | max | sequência diária | `arcadex:record:palavra-secreta-x` |
| Reflex Arena | min | menor média (ms) | `arcadex:record:reflex-arena` |
| Torre de Blocos | max | maior altura | `arcadex:record:torre-de-blocos` |
| Caça-Palavras Rush | min | menor tempo (s) | `arcadex:record:caca-palavras-rush` |
| Resta Um Journey | min | menor nº de peças | `arcadex:record:resta-um-journey` |
| Labirinto Diário | min | menor tempo (s) | `arcadex:record:labirinto-diario` |
| Batalha Naval Radar | min | menor nº de tiros | `arcadex:record:batalha-naval-radar` |
| Pontinhos Arena | max | vitórias | `arcadex:record:pontinhos-arena` |
| Dama Elite | max | vitórias | `arcadex:record:dama-elite` |
| Xadrez Rápido | max | puzzles resolvidos | `arcadex:record:xadrez-rapido` |

---

## 12. Arquivos de Configuração

### `package.json`

Scripts: `dev` (Next.js em modo de desenvolvimento), `build` (produção), `start` (servidor de produção) e `lint`.

### `tailwind.config.ts`

- Scan de conteúdo em `app/`, `components/` e `lib/`
- Tokens de cor, tipografia, sombras e animações customizadas (marquee, float, pulse-glow, flicker)

### `tsconfig.json`

Modo estrito. Path alias `@/*` mapeado para a raiz do projeto, permitindo imports como `@/lib/games-data`.

### `next.config.mjs`

Configuração mínima (sem customizações especiais).

### `postcss.config.mjs`

Apenas `tailwindcss` e `autoprefixer`.

### `app/globals.css`

Estilos base, utilitários e animações. Consulte a seção 3.

---

## 13. Os 18 Jogos — Referência Completa

| # | Slug | Nome | Categoria | Componente | Mecânica principal | Tipo de recorde |
|---|---|---|---|---|---|---|
| 1 | `jogo-da-velha-x` | Jogo da Velha X | Estratégia | `TicTacToeGame` | Heurística IA | max (wins) |
| 2 | `dama-elite` | Dama Elite | Estratégia | `CheckersGame` | Minimax α-β depth 3 | max (wins) |
| 3 | `xadrez-rapido` | Xadrez Rápido | Estratégia | `ChessPuzzleGame` | Puzzles pré-definidos | max (puzzles) |
| 4 | `forca-challenge` | Forca Challenge | Palavras | `HangmanGame` | Teclado on-screen | max (streak) |
| 5 | `memoria-quest` | Memória Quest | Raciocínio | `MemoryGame` | Combo de pares | max (score) |
| 6 | `snake-neon` | Snake Neon | Arcade | `SnakeNeonGame` | rAF canvas | max (score) |
| 7 | `2048-evolution` | 2048 Evolution | Raciocínio | `Game2048` | Slide-merge grid | max (score) |
| 8 | `campo-minado-cyber` | Campo Minado Cyber | Raciocínio | `MinesweeperGame` | Flood-fill, safe-first | min (tempo) |
| 9 | `lig4-turbo` | Lig 4 Turbo | Estratégia | `Connect4Game` | Heurística IA 7×6 | max (wins) |
| 10 | `batalha-naval-radar` | Batalha Naval Radar | Estratégia | `NavalBattleGame` | 2 fases, IA random | min (tiros) |
| 11 | `quiz-battle` | Quiz Battle | Palavras | `QuizGame` | Timer + combo | max (score) |
| 12 | `caca-palavras-rush` | Caça-Palavras Rush | Palavras | `WordSearchGame` | Click-drag SVG | min (tempo) |
| 13 | `pontinhos-arena` | Pontinhos Arena | Estratégia | `DotsBoxesGame` | SVG, heurística IA | max (wins) |
| 14 | `resta-um-journey` | Resta Um Journey | Raciocínio | `PegSolitaireGame` | Grid 7×7, desfazer | min (peças) |
| 15 | `labirinto-diario` | Labirinto Diário | Raciocínio | `MazeGame` | DFS seeded by date | min (tempo) |
| 16 | `palavra-secreta-x` | Palavra Secreta X | Palavras | `PalavraSecretaGame` | Wordle diário | max (streak) |
| 17 | `reflex-arena` | Reflex Arena | Arcade | `ReflexArenaGame` | Tempo de reação | min (ms médio) |
| 18 | `torre-de-blocos` | Torre de Blocos | Arcade | `TowerGame` | Canvas, precision | max (blocos) |

---

## 14. Sistemas Implementados

| Sistema | Status | Persistência |
|---|---|---|
| 18 jogos jogáveis | ✅ Completo | localStorage por jogo |
| Identidade visual (paleta, fontes, animações) | ✅ Completo | — |
| Home com efeito "wow" | ✅ Completo | — |
| Biblioteca com filtro e busca | ✅ Completo | — |
| Página individual de cada jogo | ✅ Completo | — |
| Dashboard do jogador | ✅ Completo (mock) | partidas: localStorage |
| Perfil com recordes reais | ✅ Completo | localStorage |
| Ranking com 6 abas + dados reais na aba por jogo | ✅ Completo | localStorage |
| Loja cosmética (X-Coins, comprar, equipar) | ✅ Completo | localStorage |
| Missões diárias e semanais (resgatar XP) | ✅ Completo | localStorage |
| Conquistas com raridade e hints | ✅ Completo | mock (desbloqueadas fixas) |
| Login e Cadastro (validação client-side) | ✅ Completo | não persistido |
| Configurações (notificações, reduzir animações) | ✅ Completo | localStorage |
| Painel admin (somente leitura) | ✅ Completo | mock |
| 404 personalizada | ✅ Completo | — |
| Sobre a ArcadeX | ✅ Completo | — |
| Responsividade mobile | ✅ Completo | — |
| Acessibilidade (foco, reduced motion, contrast) | ✅ Parcial | localStorage |
| SEO básico (metadata por página) | ✅ Completo | — |

---

## 15. O Que Ainda Falta

Esta seção detalha o que precisa ser construído para transformar o frontend em um produto real.

---

### 15.1 Backend e Autenticação (Alta Prioridade)

Atualmente não existe backend. Tudo que parece "funcionar" usa dados mockados em `lib/` e persistência local. Para um produto real, é necessário:

**Autenticação**
- Sessão real (JWT ou cookies httpOnly)
- Hash de senha (bcrypt)
- Proteção de rotas privadas via middleware Next.js
- OAuth opcional (Google, GitHub)
- Refresh token

**Stack recomendada:** Supabase (Auth + PostgreSQL + Row Level Security) ou Next.js + Prisma + PostgreSQL no Railway.

---

### 15.2 Banco de Dados

Estrutura de tabelas necessária:

```sql
-- Usuários
users (id, name, email, password_hash, avatar_url, bio, level, xp, x_coins, created_at)

-- Jogos (já existem no código, mas precisam estar no BD para edição no admin)
games (id, name, category, description, status, created_at)

-- Partidas (hoje só mockadas)
matches (id, user_id, game_id, score, result, duration_seconds, mode, created_at)

-- Rankings calculados (ou views materializadas)
rankings (user_id, game_id, period, score, position, updated_at)

-- Conquistas
achievements (id, name, description, icon, rarity, requirement_type, requirement_value)
user_achievements (user_id, achievement_id, unlocked_at)

-- Missões
missions (id, title, description, reward_xp, frequency, game_id)
user_missions (user_id, mission_id, progress, claimed, reset_at)

-- Loja
shop_items (id, name, category, rarity, price, active)
user_inventory (user_id, item_id, equipped, acquired_at)
```

---

### 15.3 Sincronização dos Recordes

Hoje os recordes ficam no `localStorage` do navegador de cada usuário — não são compartilhados, não aparecem no ranking real, e são perdidos ao limpar o cache.

O que precisa ser feito:
1. Ao finalizar uma partida, chamar `POST /api/matches` com o score
2. O backend calcula e atualiza o ranking
3. A aba "Por jogo" do ranking passa a buscar dados reais
4. O Dashboard passa a mostrar estatísticas reais do banco

---

### 15.4 Ranking em Tempo Real

A aba "Por jogo" já usa dados reais do localStorage para o usuário logado, mas os outros jogadores ainda são mockados. Para um ranking real:

1. API: `GET /api/ranking?tab=semanal&gameId=snake-neon`
2. Calcular posições no servidor a cada X minutos (ou em tempo real via Redis)
3. O `RankingTable.tsx` já está preparado para receber dados externos — basta trocar `sortedRanking()` por uma chamada à API

---

### 15.5 Sistema de XP Real

O XP, nível e X-Coins do usuário são mock em `user-data.ts`. O sistema precisa:

1. Calcular XP ganho por partida no servidor (não no cliente — para evitar cheating)
2. Subir de nível automaticamente ao atingir o threshold
3. Creditar X-Coins ao completar missões
4. A `XpProgress.tsx` já está preparada para receber `level`, `xpIntoLevel` e `xpForLevel` — basta alimentar com dados reais

---

### 15.6 Conquistas Dinâmicas

Hoje as conquistas são fixas em `achievements-data.ts`. Para um sistema real:

1. Eventos de jogo disparam checks de conquistas no servidor
2. Ao desbloquear, gravar em `user_achievements`
3. Notificação toast na UI ("Conquista desbloqueada!")
4. `ProfileBadges.tsx` e `AchievementsView.tsx` buscam do banco

---

### 15.7 Missões com Reset Automático

Hoje as missões têm progresso estático. Para um sistema real:

1. Missões diárias resetam à meia-noite
2. Progresso gravado em `user_missions.progress` e incrementado por evento de jogo
3. `MissionRow.tsx` e `MissionsView.tsx` estão prontos para receber dados reais

---

### 15.8 Loja com Transações Reais

Hoje a loja persiste no `localStorage` — se limpar o cache, perde tudo. Para um sistema real:

1. `POST /api/shop/buy` — debita X-Coins e registra no inventário
2. `POST /api/shop/equip` — atualiza item equipado
3. `GET /api/shop/inventory` — retorna o inventário do usuário
4. `useShopState.ts` pode ser substituído por um hook que chama esses endpoints

---

### 15.9 Painel Admin Funcional

Hoje o admin é 100% leitura. Para torná-lo funcional:

1. Autenticação de admin (role separado no banco)
2. CRUD de missões (criar, ativar, desativar)
3. CRUD de conquistas
4. Moderar usuários (banir, resetar senha)
5. Gerenciar itens da loja (adicionar, alterar preço)
6. O layout e as tabelas já existem — falta conectar com formulários e APIs

---

### 15.10 Multiplayer Online

Os jogos com modo "1x1 local" (Jogo da Velha, Lig 4, Dama, etc.) funcionam apenas na mesma tela. Para multiplayer online real:

1. WebSockets (Socket.io ou Supabase Realtime)
2. Salas privadas com código de convite
3. Sincronização de estado de jogo entre clientes
4. Timeout e desconexão

---

### 15.11 Melhorias nos Jogos Existentes

Funcionalidades descritas no briefing original que ainda não foram implementadas:

| Jogo | Funcionalidade faltante |
|---|---|
| Jogo da Velha X | Modo 4x4, poderes especiais (bloquear, desfazer, trocar) |
| Dama Elite | Dicas para iniciantes, replay de partida, skins de tabuleiro |
| Xadrez Rápido | Puzzles mate-em-2, dicas de peças ameaçadas, partida completa |
| Forca Challenge | Dicas pagas, palavras raras, mais categorias |
| Campo Minado Cyber | Modo hardcore (1 chance), bandeiras obrigatórias |
| Labirinto Diário | Itens coletáveis, obstáculos dinâmicos |
| Snake Neon | Power-ups (ímã, escudo, atravessar parede) |
| Batalha Naval | Posicionamento manual, acerto crítico, navios especiais |
| 2048 Evolution | Temas desbloqueáveis, modo movimentos limitados |

---

### 15.12 Funcionalidades de UX Restantes

- **Skeleton loading** — As páginas carregam direto; não há estados de loading com placeholders
- **Toast de notificação** — "Novo recorde!", "Missão concluída!", "Conquista desbloqueada!" — não existe sistema de toasts global
- **Tela de vitória elaborada** — Cada jogo tem sua tela de game over, mas sem confetes ou animações especiais
- **Sons** — Nenhum efeito sonoro implementado (os jogos são silenciosos)
- **PWA** — Não há manifest, service worker ou ícones para instalação como app

---

### 15.13 Melhorias de Acessibilidade

- ARIA labels nas grades dos jogos de tabuleiro
- Navegação por teclado nos jogos touch (Caça-Palavras, Labirinto)
- Anunciar mudanças de estado via `aria-live`
- Testar com screen readers

---

## 16. Como Rodar

### Pré-requisitos

- Node.js 18+
- npm 9+ (ou yarn/pnpm)
- Conexão com a internet na **primeira** execução (para baixar as fontes do Google)

### Instalação e desenvolvimento

```bash
# 1. Extraia o zip e entre na pasta
cd arcadex

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev

# 4. Abra no navegador
# http://localhost:3000
```

### Build de produção

```bash
npm run build   # Gera as 38 páginas estáticas
npm start       # Inicia o servidor de produção
```

### Deploy (recomendado)

1. Suba o repositório para o GitHub
2. Conecte ao [Vercel](https://vercel.com) — detecta Next.js automaticamente
3. O build roda na Vercel e as fontes são baixadas em build time

### Notas importantes

- As **fontes** são baixadas via `next/font/google` no build. Em ambientes sem internet (sandbox), substitua temporariamente por uma `layout.tsx` sem as importações do Google.
- Todos os dados são **mockados** — não há banco de dados nem API externa.
- A persistência de recordes, loja e missões usa `localStorage` — dados ficam no navegador.

---

## 17. Decisões Técnicas Relevantes

### Geração estática das 18 páginas de jogo

Usamos `generateStaticParams()` em `app/jogos/[slug]/page.tsx` para pré-gerar todas as 18 páginas no build. Isso garante que não há tempo de espera ao navegar para qualquer jogo.

### Passagem de `gameId` em vez de `game` para o Client Component

O `GameDetailView` é um Client Component. Passar o objeto `Game` inteiro como prop quebraria a serialização do Next.js, porque o tipo `Game` contém `icon: LucideIcon` (uma função React). A solução foi passar apenas o `gameId` (uma string) e resolver o objeto dentro do Client Component.

### Hash determinístico para dados gerados

`lib/hash.ts` implementa um hash bit-a-bit que sempre produz o mesmo número para o mesmo seed. Isso é necessário para gerar "estatísticas por jogo" que parecem reais (números diferentes por jogador+jogo) mas são idênticas no servidor e no cliente — evitando erros de hidratação que ocorreriam com `Math.random()`.

### Refs para estado lido em `requestAnimationFrame` e event handlers

Nos jogos com loop de rAF (Snake, Torre de Blocos) e nos jogos com listeners de teclado registrados com dependências vazias (2048, Campo Minado), o estado do jogo fica em `useRef`. O `useState` é usado apenas para forçar re-renders da UI. Isso evita o bug clássico de stale closure onde o handler captura o estado da primeira renderização.

### `prefers-reduced-motion` + classe manual

O CSS já responde ao `prefers-reduced-motion: reduce` do sistema. Mas a página de Configurações adiciona um toggle que aplica `.reduce-motion` no `<html>` — as mesmas regras CSS são duplicadas para essa classe, permitindo que o usuário ative/desative animações independente da preferência do SO.

### Tailwind JIT e classes dinâmicas

Classes Tailwind com variantes (`hover:`, `focus:`) não funcionam com concatenação em runtime (`"hover:" + variable`). O arquivo `accent.ts` guarda strings literais completas (`"hover:border-violet/50"`) que o scanner estático do Tailwind consegue detectar.

---

## 18. Bugs Conhecidos e Limitações

### Bugs conhecidos

| Localização | Descrição | Severidade |
|---|---|---|
| `MazeGame.tsx` | Em dispositivos iOS, o SVG pode não responder perfeitamente ao D-pad se o evento `touchstart` não for suprimido adequadamente | Baixa |
| `NavalBattleGame.tsx` | A IA usa sorteio puramente aleatório (sem modo "hunt" para células adjacentes a hits) — pode parecer burra | Baixa |
| `CheckersGame.tsx` | Minimax depth 3 pode causar uma pausa perceptível (~300ms) no primeiro lance da IA em dispositivos muito lentos | Baixa |
| `WordSearchGame.tsx` | A seleção diagonal não funciona em mobile (eventos de touch não estão implementados no grid SVG) | Média |

### Limitações conhecidas

- **Sem multiplayer:** jogos com modo "1x1 local" requerem dois jogadores na mesma tela.
- **localStorage é por navegador:** recordes não sincronizam entre dispositivos ou usuários.
- **Dados do ranking são mockados:** os outros 11 jogadores do ranking são fictícios.
- **XP e X-Coins não sobem de verdade:** completar missões e jogar não altera os dados mockados do usuário.
- **Conquistas desbloqueadas são estáticas:** as 5 medalhas mostradas como desbloqueadas são sempre as mesmas, independente do que você joga.
- **Puzzles de xadrez são validados apenas contra a solução exata:** movimentos alternativos que também resultariam em xeque-mate não são reconhecidos.
- **Palavra Secreta X:** o banco de palavras válidas é pequeno (~40 palavras) e não valida palavras digitadas pelo usuário contra um dicionário completo.
