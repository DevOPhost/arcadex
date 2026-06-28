# Setup Supabase do ArcadeX

Este guia explica como ativar a base real de backend do ArcadeX usando Supabase. A implementação atual não inclui chaves reais no repositório; cada ambiente deve configurar suas próprias variáveis.

## O que já existe

- Supabase Auth com login e cadastro por e-mail/senha.
- Middleware de sessão para proteger rotas privadas.
- Proteção de `/admin` por role `admin` ou `owner`.
- Schema SQL inicial em `database/migrations/001_initial_schema.sql`.
- Seed dos 18 jogos em `database/seed/001_games.sql`.
- Seed dos 16 itens cosmeticos em `database/seed/002_shop_items.sql`.
- Seeds de missoes e conquistas em `database/seed/003_missions.sql` e `database/seed/004_achievements.sql`.
- Tabelas para perfis, jogos, partidas, recordes, roles, auditoria, conquistas, missões, loja e inventário.
- RLS habilitado nas tabelas públicas principais.
- Função transacional `record_match` para registrar partida e atualizar recorde.
- Funções transacionais de loja para comprar e equipar itens com X-Coins reais.
- Funcoes transacionais de missoes e conquistas para progresso, resgate e desbloqueio.
- Função `has_role` para checagem de permissões.
- Endpoint `POST /api/matches` para salvar partidas autenticadas.
- Endpoints `/api/shop`, `/api/shop/purchase` e `/api/shop/equip` para loja autenticada.
- Endpoints `/api/missions`, `/api/missions/claim` e `/api/achievements`.
- Endpoints `/api/admin/*` para CRUD administrativo protegido por role.
- Endpoint `/api/admin/security` para revisao de partidas suspeitas e eventos de seguranca.
- Camada anti-cheat em `record_match`, com regras por jogo e quarentena/rejeicao de partidas invalidas.
- Rankings reais geral, semanal, mensal, por jogo, por vitorias e por sequencia.
- Fallback local via `localStorage` quando o Supabase não está configurado ou quando o usuário não está logado.

## Variáveis de ambiente

Crie um arquivo `.env.local` a partir de `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica

# Opcional. Use apenas em scripts server-side confiáveis.
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
```

Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` no navegador.

## Instalação

As dependências necessárias já estão no `package.json`:

```bash
npm install
```

Pacotes usados:

- `@supabase/supabase-js`
- `@supabase/ssr`

## Criar projeto no Supabase

1. Crie um projeto no Supabase Dashboard.
2. Anote a Project URL.
3. Copie a chave pública anon/publishable para `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Mantenha a service role key fora do frontend. Use apenas em scripts ou rotas server-side confiáveis quando uma etapa futura realmente precisar.
5. Em Authentication, revise se confirmação de e-mail ficará ativa ou não.

## Criar o banco

No Supabase Dashboard, abra o SQL Editor e execute:

1. `database/migrations/001_initial_schema.sql`
2. `database/migrations/002_progression_and_rankings.sql`
3. `database/migrations/003_public_api_permissions.sql`
4. `database/migrations/004_service_role_permissions.sql`
5. `database/migrations/005_shop_inventory.sql`
6. `database/migrations/006_missions_achievements_admin.sql`
7. `database/migrations/007_security_anticheat_rankings.sql`
8. `database/migrations/008_gameplay_rewards_quality.sql`
9. `database/migrations/009_launch_performance_security.sql`
10. `database/seed/001_games.sql`
11. `database/seed/002_shop_items.sql`
12. `database/seed/003_missions.sql`
13. `database/seed/004_achievements.sql`

As migrations criam extensões, tabelas, índices, triggers, funções, políticas RLS, regras anti-cheat e rankings reais. Os seeds preenchem o catálogo inicial com 18 jogos, 16 itens cosméticos, 8 missões e 16 conquistas.

## Auth

Ative e configure o provedor de e-mail/senha em Authentication no Supabase.

Se a confirmação de e-mail estiver ativa, o cadastro exibirá uma mensagem pedindo confirmação antes do login. Se estiver desativada, o usuário é autenticado imediatamente e redirecionado para o dashboard.

O trigger `on_auth_user_created` cria um registro em `profiles` sempre que um usuário nasce em `auth.users`.

### Templates de e-mail e recuperação de senha

Os templates prontos ficam em `docs/email-templates/`:

- `confirm-signup.html`
- `reset-password.html`
- `magic-link.html`
- `change-email.html`
- `invite.html`

No Supabase Dashboard, use Authentication > Email Templates para colar cada HTML no template correspondente.

Em Authentication > URL Configuration:

- configure a Site URL do ambiente atual;
- adicione `/redefinir-senha` nas Redirect URLs;
- mantenha os links usando `{{ .ConfirmationURL }}`.

O fluxo público é:

1. `/recuperar-senha` envia o e-mail de recuperação.
2. O link do Supabase redireciona para `/redefinir-senha`.
3. A tela troca a senha usando a sessão temporária do link.

## Roles e admin

As roles iniciais são:

- `user`
- `moderator`
- `admin`
- `owner`

Para transformar um usuário em admin, pegue o UUID dele em Authentication e rode:

```sql
insert into public.user_roles (user_id, role_id)
select 'COLE_O_USER_ID_AQUI'::uuid, id
from public.roles
where name = 'admin'
on conflict do nothing;
```

Para owner:

```sql
insert into public.user_roles (user_id, role_id)
select 'COLE_O_USER_ID_AQUI'::uuid, id
from public.roles
where name = 'owner'
on conflict do nothing;
```

## Rotas protegidas

Quando o Supabase está configurado, o middleware protege:

- `/dashboard`
- `/perfil`
- `/configuracoes`
- `/admin`

Usuários não autenticados são enviados para `/login?next=rota-original`. O painel admin exige role `admin` ou `owner`. As rotas `/loja`, `/missoes` e `/conquistas` ficam abertas para preservar fallback de visitante; compras reais, resgates reais e progresso real exigem sessão.

## Registro de partidas

Jogos que usam `useLocalRecord` continuam salvando no navegador e também tentam sincronizar com o servidor.

Fluxo:

1. O jogo chama `submitScore`.
2. O hook atualiza `localStorage` imediatamente.
3. O hook envia `POST /api/matches`.
4. O route handler valida sessão e payload.
5. A função SQL `record_match` chama `arcadex_validate_match_submission`.
6. Se a partida for aceita, o banco grava recorde, XP, X-Coins, missoes, conquistas e ranking.
7. Se a partida for suspeita ou rejeitada, ela fica registrada para auditoria, mas não gera recompensa nem entra em ranking.
8. O hook atualiza o estado local com a resposta do servidor.

Se o usuário não estiver logado, a partida continua válida localmente e a API retorna `401`.

## RLS

As políticas iniciais seguem estas regras:

- Usuário só lê e atualiza o próprio `profile`.
- Usuário só lê as próprias `matches` e `user_game_records`.
- Catálogos ativos de jogos, conquistas, missões e loja são públicos para leitura.
- Roles podem ser consultadas, mas associação de roles é limitada ao próprio usuário.
- Logs administrativos só podem ser lidos por `admin` ou `owner`.
- Regras e eventos de seguranca sao lidos pela aplicacao via server-side/admin.

Qualquer evolução administrativa que edite jogos, loja, missões ou conquistas deve adicionar políticas específicas para roles elevadas.

## Validação local

Depois de configurar `.env.local` e rodar os SQLs:

```bash
npm run lint
npm run build
npm run test:games
npm run smoke:security
npm run dev
```

Teste mínimo:

1. Crie uma conta em `/cadastro`.
2. Faça login em `/login`.
3. Abra `/dashboard` e `/perfil`.
4. Jogue um jogo que registre recorde.
5. Confira `matches` e `user_game_records` no Supabase.
6. Promova seu usuário para admin.
7. Acesse `/admin`.

## Loja e inventário

A loja usa backend real quando existe sessão Supabase.

Fluxo de listagem:

1. A tela `/loja` chama `GET /api/shop`.
2. Visitantes recebem itens públicos e estado local.
3. Usuários autenticados recebem itens, inventário, itens equipados e saldo real de `profiles.x_coins`.
4. A RPC `ensure_default_inventory()` garante itens marcados como `owned_by_default`.

Fluxo de compra:

1. O client chama `POST /api/shop/purchase` com `itemId`.
2. O route handler valida sessão.
3. A RPC `purchase_shop_item(p_item_id text)` valida item ativo, posse e saldo.
4. O banco debita `profiles.x_coins`.
5. O banco insere `user_inventory`.
6. O banco registra `x_coin_transactions`.

Fluxo de equipar:

1. O client chama `POST /api/shop/equip` com `itemId`.
2. A RPC `equip_shop_item(p_item_id text)` valida que o item pertence ao usuário.
3. O banco desequipa outro item da mesma categoria.
4. O banco equipa o item escolhido.

O client nunca deve alterar `profiles.x_coins` diretamente.

## Missões e conquistas

`record_match` agora tambem:

1. atualiza progresso de missões ativas do período;
2. verifica conquistas por evento real;
3. retorna `missionsProgress`;
4. retorna `unlockedAchievements`.

O resgate passa por `claim_mission(p_mission_id text)`, que valida conclusão, impede duplicidade por período e aplica XP/X-Coins no servidor.

## Admin funcional

O admin usa rotas server-side protegidas por role `admin` ou `owner`:

- `GET/PATCH /api/admin/games`;
- `GET/PATCH /api/admin/users`;
- `GET/POST/PATCH /api/admin/shop-items`;
- `GET/POST/PATCH /api/admin/missions`;
- `GET/POST/PATCH /api/admin/achievements`;
- `GET/PATCH /api/admin/security`;
- `GET /api/admin/overview`.

Alterações importantes registram `admin_audit_logs`. Bloqueio de usuário usa `profiles.status`; usuários bloqueados são redirecionados ao tentar acessar áreas privadas/admin. A area `/admin/seguranca` permite revisar eventos recentes, marcar partidas como revisadas e invalidar partidas suspeitas.

## Seguranca, anti-cheat e ranking

A migration `007_security_anticheat_rankings.sql` adiciona:

- colunas de validacao em `matches`;
- tabela `game_security_rules` com limites por jogo;
- tabela `security_events` para auditoria de abuso;
- RPC `arcadex_validate_match_submission`;
- quarentena/rejeicao em `record_match`;
- rankings semanal e mensal por periodo;
- ranking de sequencia por vitorias consecutivas;
- filtros para remover partidas suspeitas de XP, moedas, missoes, conquistas e ranking.

A migration `008_gameplay_rewards_quality.sql` ajusta a função `arcadex_match_rewards` para que toda partida aceita possa gerar X-Coins: vitória gera mais, empate gera recompensa intermediária, derrota gera uma recompensa menor e novo recorde mantém bônus.

A migration `009_launch_performance_security.sql` adiciona as RPCs agregadas da navbar, middleware e overview administrativo. Ela também exige duração e contexto nas partidas e valida velocidade de score, eventos do client, repetição e frequência. O frontend envia esses dados por `POST /api/matches`; partidas fora das regras permanecem em quarentena sem progressão.

Os limites sao heuristicas iniciais. Antes de abrir trafego publico real, revise `game_security_rules` com dados reais de partidas e ajuste limites por jogo.

## Limites atuais

- Anti-cheat valida plausibilidade e frequencia, mas ainda nao simula a regra completa de cada jogo no servidor.
- Ranking semanal/mensal ainda usa consulta transacional em tempo real; em alto volume, prefira snapshots ou materialized views.
- O smoke test cobre as RPCs criticas, mas ainda nao substitui uma suite completa de integracao e UI.

## Atualização: progressão e ranking

Depois das macrofases de progressão, ranking, loja, missões, conquistas e admin, a ordem completa é:

1. `database/migrations/001_initial_schema.sql`
2. `database/migrations/002_progression_and_rankings.sql`
3. `database/migrations/003_public_api_permissions.sql`
4. `database/migrations/004_service_role_permissions.sql`
5. `database/migrations/005_shop_inventory.sql`
6. `database/migrations/006_missions_achievements_admin.sql`
7. `database/migrations/007_security_anticheat_rankings.sql`
8. `database/migrations/008_gameplay_rewards_quality.sql`
9. `database/migrations/009_launch_performance_security.sql`
10. `database/seed/001_games.sql`
11. `database/seed/002_shop_items.sql`
12. `database/seed/003_missions.sql`
13. `database/seed/004_achievements.sql`

Essa segunda migration adiciona XP, level, X-Coins e rankings reais iniciais. A terceira adiciona os grants necessários para que `anon` e `authenticated` consigam acessar as tabelas através das policies RLS. A quarta libera permissões para scripts confiáveis com `service_role`. A quinta adiciona loja, inventário, transações de X-Coins e RPCs de compra/equipar. A sexta consolida missões, conquistas, bloqueio de usuários e integração com `record_match`. A sétima adiciona anti-cheat, eventos de segurança e rankings completos. A oitava recalibra recompensas. A nona otimiza contextos de acesso e fortalece validações de partida. Use `NEXT_PUBLIC_SUPABASE_URL` como Project URL raiz, sem `/rest/v1` no final.
