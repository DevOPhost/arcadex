# Relatório da macrofase backend Supabase

## Comandos executados

- `npm.cmd run lint`
- `npm.cmd run build`
- `npm.cmd install @supabase/supabase-js @supabase/ssr`
- `npm.cmd run lint`
- `npm.cmd run build`

Resultado final:

- Lint: sem warnings ou erros.
- Build: concluído com sucesso, 39 rotas no total. A rota nova é `ƒ /api/matches`; as páginas de jogos continuam geradas para os 18 jogos.

## Dependências instaladas

- `@supabase/supabase-js`
- `@supabase/ssr`

## Arquivos criados

- `.env.example`
- `middleware.ts`
- `lib/supabase/env.ts`
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/middleware.ts`
- `lib/supabase/types.ts`
- `lib/server/matches.ts`
- `lib/server/records.ts`
- `lib/server/profiles.ts`
- `lib/server/rankings.ts`
- `app/api/matches/route.ts`
- `database/README.md`
- `database/migrations/001_initial_schema.sql`
- `database/seed/001_games.sql`
- `docs/SUPABASE_SETUP.md`
- `docs/BACKEND_PHASE_REPORT.md`

## Arquivos alterados

- `package.json`
- `package-lock.json`
- `components/LoginForm.tsx`
- `components/SignupForm.tsx`
- `components/SettingsView.tsx`
- `app/dashboard/page.tsx`
- `app/perfil/page.tsx`
- `app/configuracoes/page.tsx`
- `lib/useLocalRecord.ts`
- `lib/useAllGameRecords.ts`
- `README.md`
- `docs/BACKEND_PLAN.md`

## Schema criado

A migration inicial cria:

- `profiles`
- `games`
- `matches`
- `user_game_records`
- `roles`
- `user_roles`
- `admin_audit_logs`
- `achievements`
- `user_achievements`
- `missions`
- `user_missions`
- `shop_items`
- `user_inventory`

Também foram criados índices, triggers de `updated_at`, trigger para criar `profiles` a partir de `auth.users`, função `has_role` e função transacional `record_match`.

## RLS

As policies iniciais cobrem:

- leitura e edição do próprio perfil;
- leitura de jogos ativos por qualquer usuário;
- leitura das próprias partidas e recordes;
- leitura controlada de roles;
- logs administrativos restritos a `admin` ou `owner`;
- catálogos públicos ativos para conquistas, missões e loja;
- progresso/inventário restrito ao próprio usuário.

## Configuração do Supabase

1. Criar projeto no Supabase.
2. Copiar URL e anon key para `.env.local`.
3. Rodar `database/migrations/001_initial_schema.sql`.
4. Rodar `database/seed/001_games.sql`.
5. Configurar e-mail/senha no Supabase Auth.
6. Promover admin manualmente via `user_roles` quando necessário.

O passo a passo completo está em `docs/SUPABASE_SETUP.md`.

## O que já funciona com backend real

- Cadastro via Supabase Auth.
- Login via Supabase Auth.
- Logout real nas configurações.
- Middleware de sessão para rotas privadas.
- Proteção de `/admin` por role `admin` ou `owner`.
- Perfil real em dashboard, perfil e configurações quando há sessão.
- Registro autenticado de partidas em `POST /api/matches`.
- Atualização de `user_game_records` respeitando `recordMode` `max` e `min`.
- Hook de recordes buscando dados do banco quando possível.
- Estrutura server-side inicial para ranking por jogo a partir de `user_game_records`.

## O que ainda está mockado

- Ranking global completo da página `/ranking`.
- XP, nível e X-Coins calculados por eventos reais.
- Missões dinâmicas.
- Conquistas dinâmicas.
- Loja e inventário server-side funcionais.
- Ações administrativas de escrita.
- Anti-cheat por regras específicas de cada jogo.

## Fallback localStorage

Os jogos continuam chamando `useLocalRecord`.

- Primeiro o hook salva no `localStorage`, preservando a experiência offline/protótipo.
- Depois tenta enviar a partida para `/api/matches`.
- Se o usuário estiver logado e o Supabase estiver configurado, o servidor grava a partida e devolve o recorde atualizado.
- Se não houver sessão ou configuração, o jogo continua funcionando localmente.

## Como testar

Cadastro/login/logout:

1. Configure `.env.local`.
2. Rode os SQLs no Supabase.
3. Execute `npm run dev`.
4. Crie conta em `/cadastro`.
5. Entre por `/login`.
6. Abra `/configuracoes` e use "Sair da conta".

Registro de partida:

1. Faça login.
2. Jogue qualquer jogo que registre recorde.
3. Confira as tabelas `matches` e `user_game_records`.
4. Saia da conta e jogue novamente para validar fallback local.

Admin:

1. Tente abrir `/admin` sem login.
2. Faça login sem role admin e tente novamente.
3. Promova o usuário no banco.
4. Acesse `/admin`.

## Riscos e limitações

- A migration ainda precisa ser aplicada manualmente no Supabase.
- Não houve teste manual com credenciais reais neste ambiente.
- O endpoint valida formato, unidade e jogo, mas ainda não valida plausibilidade profunda de score por jogo.
- Ranking global real precisa de modelagem de snapshots ou queries server-side dedicadas.
- Operações de economia, missões e loja ainda não são transacionais no backend.

## Próximos passos recomendados

1. Aplicar o schema em um projeto Supabase real e testar Auth ponta a ponta.
2. Migrar `/ranking` para dados reais de `user_game_records`.
3. Criar cálculo server-side de XP, nível e X-Coins.
4. Implementar missões e conquistas por eventos de partida.
5. Transformar o admin em painel funcional com policies para roles elevadas.
6. Adicionar testes automatizados para `record_match`, route handler e validações.
7. Criar anti-cheat básico por jogo.
